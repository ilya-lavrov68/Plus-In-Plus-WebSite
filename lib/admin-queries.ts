import { toRubles } from "@/lib/admin-money";
import { rows as queryPayloadRows, run } from "@/lib/db";

/**
 * Read/write helpers для собственной админ-панели.
 *
 * Запросы идут напрямую в SQLite (та же база, что у сайта), чтобы админка не
 * зависела от CMS-слоя: таблицы — обычный SQL, а не API конкретного продукта.
 * Все запросы параметризованы; строки с `cart` (корзина) в выборки заказов не
 * попадают.
 */

export interface AdminOrderRow {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  currency: string;
  createdAt: string;
  /** Последнее изменение записи: по нему датируется текущий шаг таймлайна. */
  updatedAt: string;
  /** Срок из брифа, если клиент его указал. */
  deadline: string | null;
  /** Момент оплаты: шаг «оплачен» на таймлайне. */
  paidAt: string | null;
  customer: string;
  email: string;
  /** Заметка менеджера к заказу: поле формы в шторке. */
  note: string;
  /** Что просит клиент: первая строка карточки в колонке. */
  description: string;
}

export interface AdminServiceRow {
  id: string;
  title: string;
  slug: string;
  category: string;
  basePrice: number;
  priceType: string;
  published: boolean;
  active: boolean;
}

export interface AdminProductRow {
  id: string;
  name: string;
  slug: string;
  category: string;
  price: number;
  stock: number;
  active: boolean;
}

export interface AdminPostRow {
  id: string;
  title: string;
  slug: string;
  published: boolean;
  date: string;
  source: string;
}

export interface AdminAccountRow {
  id: string;
  email: string;
  name: string;
  role: string;
  blocked: boolean;
  createdAt: string;
}

export interface AdminActivityRow {
  id: string;
  action: string;
  title: string;
  entityType: string;
  createdAt: string;
}

export interface AdminRevenuePoint {
  date: string;
  revenue: number;
  orders: number;
}

export interface AdminStatusCount {
  status: string;
  count: number;
}

const ORDER_SCOPE = "o.status <> 'cart'";
const REVENUE_SCOPE = "o.status in ('paid', 'in_progress', 'completed')";

const text = (value: unknown): string => (value == null ? "" : String(value));
const num = (value: unknown): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};
const bool = (value: unknown): boolean => value === 1 || value === true || value === "1";

/** Даты в базе бывают ISO-строкой и миллисекундами — приводим к ISO. */
function isoDate(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "number") return new Date(value).toISOString();
  const asString = String(value);
  if (/^\d+$/.test(asString)) return new Date(Number(asString)).toISOString();
  return asString;
}

export async function getOrders(options: { limit?: number; status?: string } = {}): Promise<AdminOrderRow[]> {
  const limit = Math.min(Math.max(options.limit ?? 25, 1), 200);
  const args: unknown[] = [];
  let filter = ORDER_SCOPE;
  if (options.status) {
    filter += " and o.status = ?";
    args.push(options.status);
  }
  args.push(limit);
  const rows = await queryPayloadRows<Record<string, unknown>>(
    `select o.id, coalesce(o.order_number, o.number, substr(o.id, 1, 8)) order_number,
            o.status, o.total, o.currency, coalesce(o.created_at, o.updated_at) created_at,
            o.updated_at updated_at, o.deadline deadline, o.paid_at paid_at,
            coalesce(o.manager_note, '') note, coalesce(o.description, '') description,
            a.email, trim(coalesce(a.first_name, '') || ' ' || coalesce(a.last_name, '')) customer
     from orders o
     left join accounts a on a.id = o.user_id_id
     where ${filter}
     order by coalesce(o.created_at, o.updated_at) desc
     limit ?`,
    args,
  );
  return rows.map((row) => ({
    id: text(row.id),
    orderNumber: text(row.order_number),
    status: text(row.status),
    // В базе сумма в копейках; админка показывает рубли.
    total: toRubles(num(row.total)),
    currency: text(row.currency) || "RUB",
    createdAt: isoDate(row.created_at),
    updatedAt: isoDate(row.updated_at),
    deadline: row.deadline ? isoDate(row.deadline) : null,
    paidAt: row.paid_at ? isoDate(row.paid_at) : null,
    customer: text(row.customer),
    email: text(row.email),
    note: text(row.note),
    description: text(row.description),
  }));
}

export async function getOrderStatusCounts(): Promise<AdminStatusCount[]> {
  const rows = await queryPayloadRows<Record<string, unknown>>(
    `select o.status status, count(*) count from orders o where ${ORDER_SCOPE} group by o.status`,
  );
  return rows.map((row) => ({ status: text(row.status), count: num(row.count) }));
}

export async function getRevenueSeries(days = 30): Promise<AdminRevenuePoint[]> {
  const span = Math.min(Math.max(days, 1), 365);
  const rows = await queryPayloadRows<Record<string, unknown>>(
    `select substr(replace(coalesce(o.created_at, o.updated_at), ' ', 'T'), 1, 10) date,
            sum(case when ${REVENUE_SCOPE} then o.total else 0 end) revenue,
            count(*) orders
     from orders o
     where ${ORDER_SCOPE}
       and coalesce(o.created_at, o.updated_at) >= ?
     group by date
     order by date asc`,
    [new Date(Date.now() - span * 24 * 60 * 60 * 1000).toISOString()],
  );
  return rows.map((row) => ({ date: text(row.date), revenue: toRubles(num(row.revenue)), orders: num(row.orders) }));
}

export async function getServices(query: AdminTableQuery = {}): Promise<AdminTableSlice<AdminServiceRow>> {
  const rows = await queryPayloadRows<Record<string, unknown>>(
    `select id, title, slug, category, base_price, price_type, is_published, is_active
     from services order by sort_order asc, title asc limit 200`,
  );
  const services = rows.map((row) => ({
    id: text(row.id),
    title: text(row.title),
    slug: text(row.slug),
    category: text(row.category),
    basePrice: num(row.base_price),
    priceType: text(row.price_type),
    published: bool(row.is_published),
    active: bool(row.is_active),
  }));
  return sliceTable(services, query, {
    search: (service, needle) =>
      `${service.title} ${service.category} ${service.slug}`.toLocaleLowerCase().includes(needle),
    status: (service, status) => (status === "published" ? service.published : !service.published),
  });
}

export async function getProducts(query: AdminTableQuery = {}): Promise<AdminTableSlice<AdminProductRow>> {
  const rows = await queryPayloadRows<Record<string, unknown>>(
    `select id, name, slug, category, price, stock, is_active from products order by name asc limit 200`,
  );
  const products = rows.map((row) => ({
    id: text(row.id),
    name: text(row.name),
    slug: text(row.slug),
    category: text(row.category),
    price: num(row.price),
    stock: num(row.stock),
    active: bool(row.is_active),
  }));
  return sliceTable(products, query, {
    search: (product, needle) =>
      `${product.name} ${product.category ?? ""} ${product.slug}`
        .toLocaleLowerCase()
        .includes(needle),
    status: (product, status) => (status === "visible" ? product.active : !product.active),
  });
}

/**
 * Срез серверной таблицы: поиск, фильтр и страницы.
 *
 * Данные таблиц кабинета ограничены списком (200 товаров, 100 статей), поэтому
 * фильтрация идёт в памяти: SQLite без ICU сравнивает `like` только по ASCII, и
 * русские названия в поиске не находились бы. Когда список перерастёт страницу,
 * сюда придёт `where` в запрос — интерфейс функции от этого не изменится.
 */
export type AdminTableQuery = {
  search?: string;
  status?: string;
  page?: number;
  perPage?: number;
};

export type AdminTableSlice<T> = {
  rows: T[];
  /** Сколько строк совпало с поиском (без учёта фильтра статуса). */
  matched: number;
  page: number;
  pages: number;
  from: number;
  to: number;
  /** Счётчики для вкладок-фильтров, считаются по поиску. */
  facets: Record<string, number>;
};

export function sliceTable<T>(
  rows: T[],
  query: AdminTableQuery,
  options: {
    search: (row: T, needle: string) => boolean;
    status?: (row: T, status: string) => boolean;
    perPage?: number;
  },
): AdminTableSlice<T> {
  const needle = (query.search ?? "").trim().toLocaleLowerCase();
  const searched = needle ? rows.filter((row) => options.search(row, needle)) : rows;

  const facets: Record<string, number> = { all: searched.length };
  if (options.status) {
    for (const key of ["visible", "hidden", "published", "draft"]) {
      facets[key] = 0;
    }
    for (const row of searched) {
      for (const key of Object.keys(facets)) {
        if (key !== "all" && options.status(row, key)) facets[key] += 1;
      }
    }
  }

  const status = query.status && query.status !== "all" ? query.status : null;
  const filtered =
    status && options.status ? searched.filter((row) => options.status!(row, status)) : searched;

  const perPage = Math.min(Math.max(query.perPage ?? options.perPage ?? 25, 1), 100);
  const pages = Math.max(Math.ceil(filtered.length / perPage), 1);
  const page = Math.min(Math.max(Math.trunc(query.page ?? 1), 1), pages);
  const start = (page - 1) * perPage;
  const rows_ = filtered.slice(start, start + perPage);

  return {
    rows: rows_,
    matched: filtered.length,
    page,
    pages,
    from: filtered.length === 0 ? 0 : start + 1,
    to: start + rows_.length,
    facets,
  };
}


export async function getPosts(query: AdminTableQuery = {}): Promise<AdminTableSlice<AdminPostRow>> {
  const rows = await queryPayloadRows<Record<string, unknown>>(
    `select id, title, slug, is_published, coalesce(published_at, created_at) date, source
     from posts order by coalesce(published_at, created_at) desc limit 100`,
  );
  const posts = rows.map((row) => ({
    id: text(row.id),
    title: text(row.title),
    slug: text(row.slug),
    published: bool(row.is_published),
    date: isoDate(row.date),
    source: text(row.source),
  }));
  return sliceTable(posts, query, {
    search: (post, needle) =>
      `${post.title} ${post.slug} ${post.source}`.toLocaleLowerCase().includes(needle),
    status: (post, status) => (status === "published" ? post.published : !post.published),
  });
}

export async function getAccounts(limit = 50): Promise<AdminAccountRow[]> {
  const rows = await queryPayloadRows<Record<string, unknown>>(
    `select id, email, trim(coalesce(first_name, '') || ' ' || coalesce(last_name, '')) name,
            role, is_blocked, created_at
     from accounts order by created_at desc limit ?`,
    [Math.min(Math.max(limit, 1), 200)],
  );
  return rows.map((row) => ({
    id: text(row.id),
    email: text(row.email),
    name: text(row.name),
    role: text(row.role),
    blocked: bool(row.is_blocked),
    createdAt: isoDate(row.created_at),
  }));
}

export async function getActivity(limit = 20): Promise<AdminActivityRow[]> {
  const rows = await queryPayloadRows<Record<string, unknown>>(
    `select id, action, title, entity_type, created_at from activity_logs order by created_at desc limit ?`,
    [Math.min(Math.max(limit, 1), 100)],
  );
  return rows.map((row) => ({
    id: text(row.id),
    action: text(row.action),
    title: text(row.title),
    entityType: text(row.entity_type),
    createdAt: isoDate(row.created_at),
  }));
}

export async function getContentCounts(): Promise<{ services: number; products: number; posts: number; accounts: number }> {
  const rows = await queryPayloadRows<Record<string, unknown>>(
    `select
       (select count(*) from services) services,
       (select count(*) from products) products,
       (select count(*) from posts) posts,
       (select count(*) from accounts) accounts`,
  );
  const row = rows[0] ?? {};
  return { services: num(row.services), products: num(row.products), posts: num(row.posts), accounts: num(row.accounts) };
}

/**
 * Заметка менеджера к заказу.
 *
 * Пишется в уже существующее поле `orders.manager_note` — отдельная таблица
 * заметок здесь не нужна: у заказа одна рабочая заметка, её и правит шторка.
 * Пустая строка очищает поле.
 */
export async function saveOrderNote(input: { orderId: string; note: string; actorId: string }): Promise<boolean> {
  const changed = await run("update orders set manager_note = ?, updated_at = ? where id = ?", [
    input.note.trim() ? input.note.trim() : null,
    new Date().toISOString(),
    input.orderId,
  ]);
  if (changed === 0) return false;
  await logAdminAction({
    action: "order.note_saved",
    entityType: "order",
    entityId: input.orderId,
    // Код вместо фразы: подпись шага берётся из словаря админки.
    title: "",
    actorId: input.actorId,
  });
  return true;
}

export async function logAdminAction(input: {
  action: string;
  entityType:
    | "order"
    | "service"
    | "product"
    | "studioProduct"
    | "post"
    | "story"
    | "user"
    | "setting"
    | "media"
    | "task"
    | "inquiry";
  entityId: string;
  title: string;
  actorId: string | null;
}): Promise<void> {
  await queryPayloadRows(
    `insert into activity_logs (id, action, entity_type, entity_id, title, actor_id_id, created_at, updated_at)
     values (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      crypto.randomUUID(),
      input.action,
      input.entityType,
      input.entityId,
      input.title,
      input.actorId,
      new Date().toISOString(),
      new Date().toISOString(),
    ],
  );
}

/**
 * История заказа для таймлайна.
 *
 * Источник — журнал активности: смена статуса и сохранённый ответ клиенту
 * пишутся туда серверными экшенами (`app/(admin)/admin/orders/actions.ts`).
 * У статуса `title` хранит код статуса, а не текст: подпись подставляет
 * словарь, иначе английская локаль получила бы русскую строку из базы.
 */
export interface AdminOrderEvent {
  id: string;
  action: string;
  /** Код статуса для `order.status_changed`, иначе — как есть. */
  title: string;
  at: string;
  actor: string;
}

export async function listOrderTimeline(orderId: string): Promise<AdminOrderEvent[]> {
  const rows = await queryPayloadRows<Record<string, unknown>>(
    `select l.id, l.action, l.title, l.created_at,
            coalesce(nullif(l.actor_pseudonym, ''), a.email, '') actor
     from activity_logs l
     left join accounts a on a.id = l.actor_id_id
     where l.entity_type = 'order' and l.entity_id = ?
     order by l.created_at asc
     limit 100`,
    [orderId],
  );
  return rows.map((row) => ({
    id: text(row.id),
    action: text(row.action),
    title: text(row.title),
    at: isoDate(row.created_at),
    actor: text(row.actor),
  }));
}

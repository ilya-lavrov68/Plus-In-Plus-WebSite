import type { Metadata } from "next";
import Link from "next/link";

import {
  Badge,
  Band,
  Button,
  Card,
  Field,
  GlassPanel,
  Input,
  SectionHead,
  SiteFooter,
  Stat,
  StatGrid,
  SiteHeader,
  Textarea,
} from "@pip/design-system";

import { getRequestLocale } from "@/lib/request-locale";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return createPageMetadata({
    title:
      locale === "ru"
        ? "Дизайн-система — Plus In Plus"
        : "Design system — Plus In Plus",
    description:
      locale === "ru"
        ? "Токены Material Design 3, матовое стекло и компоненты студии Plus In Plus: как устроена система и как перенести её в другой проект."
        : "Material Design 3 tokens, matte glass, and Plus In Plus components: how the system works and how to port it.",
    path: "/design-system",
    locale,
  });
}

/** Образцы материала: стекло поверх поля, чтобы видеть, что оно размывает. */
const GLASS_SAMPLES = [
  { tone: "quiet" as const, name: "quiet", note: "0.50 — крупные полотна" },
  { tone: "base" as const, name: "base", note: "0.66 — текст на поле" },
  { tone: "strong" as const, name: "strong", note: "0.78 — шапка, шторки" },
];

const SURFACES = [
  { token: "surface-container-lowest", value: "#0C0A0B" },
  { token: "surface-container-low", value: "#151314" },
  { token: "surface-container", value: "#1A1819" },
  { token: "surface-container-high", value: "#1C1A1B" },
  { token: "surface-container-highest", value: "#242122" },
  { token: "surface", value: "#110F10" },
  { token: "primary", value: "#DCF4CA" },
];

const TYPE_SCALE = [
  { className: "pip-type-display-medium", name: "display-medium", sample: "Форма" },
  { className: "pip-type-headline", name: "headline-large", sample: "От смысла к форме" },
  { className: "pip-type-title", name: "title-large", sample: "Айдентика и сайты" },
  { className: "pip-type-body", name: "body-large", sample: "Проектируем айдентику и сайты для брендов, которым нужно говорить ясно." },
  { className: "pip-type-label-small", name: "label-small", sample: "Дизайн-студия" },
];

export default async function DesignSystemPage() {
  const locale = await getRequestLocale();
  const isRu = locale === "ru";
  const t = (ru: string, en: string) => (isRu ? ru : en);

  return (
    <div className="pb-20">
      <section className="section-y">
        <div className="container">
          <div className="pip-section-head__rail">
            <span className="pip-section-head__label">
              {t("Дизайн-система", "Design system")}
            </span>
            <span className="pip-rule" aria-hidden="true" />
          </div>

          <h1 className="pip-type-display-medium max-w-[18ch]">
            {t("Материал, токены, компоненты", "Material, tokens, components")}
          </h1>

          <p className="pip-type-body mt-6 max-w-[62ch] text-[var(--md-sys-color-on-surface-variant)]">
            {t(
              "Одна страница про то, из чего собран интерфейс: токены Material Design 3, матовое стекло как единственный спецэффект и библиотека компонентов, которую можно перенести в другой проект. Полная инструкция — в пакете @pip/design-system (README и docs).",
              "One page about how the interface is built: Material Design 3 tokens, matte glass as the only special effect, and a component library you can port to another project. The full manual lives in the @pip/design-system package (README and docs).",
            )}
          </p>

          <div className="pip-cluster mt-8">
            <Button href="/contact" icon="→" iconShift="x">
              {t("Обсудить проект", "Start a project")}
            </Button>
            <Button variant="quiet" href="/work">
              {t("Смотреть работы", "See the work")}
            </Button>
          </div>
        </div>
      </section>

      {/* ── Стекло ─────────────────────────────────────────────────────────── */}
      <Band
        head={
          <SectionHead
            label={t("Стекло", "Glass")}
            title={t("Один рецепт на всю систему", "One recipe for the whole system")}
            lead={t(
              "Полупрозрачный тёмный тон, blur 24 px и лёгкая насыщенность. Без свечения, рамок и теней: границу держит только тон.",
              "A translucent dark tint, 24 px blur, and slight saturation. No glow, no frames: only the tint holds the edge.",
            )}
          />
        }
      >
        <div className="dither-field mt-12 grid gap-4 rounded-2xl p-6 md:grid-cols-3 md:p-10">
          {GLASS_SAMPLES.map((sample) => (
            <GlassPanel
              key={sample.name}
              tone={sample.tone}
              className="flex min-h-40 flex-col justify-between p-6"
            >
              <span className="pip-type-label-small text-[var(--md-sys-color-on-surface-variant)]">
                {sample.name}
              </span>
              <p className="pip-type-title mt-6">pip-glass</p>
              <p className="pip-type-body-small mt-1 text-[var(--md-sys-color-on-surface-variant)]">
                {sample.note}
              </p>
            </GlassPanel>
          ))}
        </div>
      </Band>

      {/* ── Токены ─────────────────────────────────────────────────────────── */}
      <Band
        head={
          <SectionHead
            label={t("Токены", "Tokens")}
            title={t("Поверхности, форма, типографика", "Surfaces, shape, typography")}
            lead={t(
              "Иерархия строится тоном, а не тенью. Радиусы — по шкале M3: чем крупнее поверхность, тем больше угол.",
              "Hierarchy is built with tone and radius. Radii follow the M3 scale: the bigger the surface, the larger the corner.",
            )}
          />
        }
      >
        <div className="mt-12 grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {SURFACES.map((surface) => (
            <div key={surface.token} className="flex flex-col gap-2">
              <span
                aria-hidden="true"
                className="block h-20 rounded-lg"
                style={{ backgroundColor: surface.value }}
              />
              <span className="pip-type-label">{surface.token}</span>
              <span className="pip-type-body-small text-[var(--md-sys-color-on-surface-variant)]">
                {surface.value}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-5">
          {[
            { value: 4, note: "клетка / raster" },
            { value: 8, note: "поле / field" },
            { value: 12, note: "панель / panel" },
            { value: 14, note: "действие / action" },
            { value: 16, note: "карточка / card" },
          ].map((radius) => (
            <div key={radius.value} className="flex flex-col gap-2">
              <span
                aria-hidden="true"
                className="block h-16 bg-[var(--md-sys-color-surface-container-high)]"
                style={{ borderRadius: radius.value }}
              />
              <span className="pip-type-label-small text-[var(--md-sys-color-on-surface-variant)]">
                corner · {radius.value} · {radius.note}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-6">
          {TYPE_SCALE.map((type) => (
            <div key={type.name} className="flex flex-col gap-1">
              <span className="pip-type-label-small text-[var(--md-sys-color-on-surface-variant)]">
                {type.name}
              </span>
              <span className={type.className}>{type.sample}</span>
            </div>
          ))}
        </div>
      </Band>

      {/* ── Действия ───────────────────────────────────────────────────────── */}
      <Band
        head={
          <SectionHead
            label={t("Действия", "Actions")}
            title={t("Одна главная кнопка на экран", "One primary button per screen")}
            lead={t(
              "Заливка — у главного действия, тональ — у второго, тихая — у навигации, стекло — у действия поверх поля.",
              "Filled for the primary action, tonal for the second, quiet for navigation, glass for actions on top of the field.",
            )}
          />
        }
      >
        <div className="mt-12 grid gap-10 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <span className="pip-type-label-small text-[var(--md-sys-color-on-surface-variant)]">
              {t("Варианты", "Variants")}
            </span>
            <div className="pip-cluster">
              <Button>Filled</Button>
              <Button variant="tonal">Tonal</Button>
              <Button variant="quiet">Quiet</Button>
            </div>
            <div className="dither-field flex flex-wrap gap-3 rounded-xl p-5">
              <Button variant="glass">{t("На стекле", "On glass")}</Button>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <span className="pip-type-label-small text-[var(--md-sys-color-on-surface-variant)]">
              {t("Размеры и состояния", "Sizes and states")}
            </span>
            <div className="pip-cluster">
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
            </div>
            <div className="pip-cluster">
              <Button disabled>Disabled</Button>
              <Button variant="tonal" disabled>
                Disabled
              </Button>
            </div>
            <p className="pip-type-body-small text-[var(--md-sys-color-on-surface-variant)]">
              {t(
                "Цель нажатия не меньше 40 px, фокус — внешний контур сигнального цвета.",
                "Touch targets are at least 40 px; focus is an outer signal-coloured outline.",
              )}
            </p>
          </div>
        </div>
      </Band>

      {/* ── Карточки ───────────────────────────────────────────────────────── */}
      <Band
        head={
          <SectionHead
            label={t("Карточки", "Cards")}
            title={t("Тон вместо контура", "Tone instead of an outline")}
            lead={t(
              "Карточка поднимается по тональной лестнице при наведении. Кадр держит собственные пропорции и не обрезается.",
              "The card climbs the tonal ladder on hover. Media keeps its own proportions and is never cropped.",
            )}
          />
        }
      >
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card
            href="/work/line-launcher"
            flush
            title="Line Launcher"
            text={t(
              "Лаунчер Minecraft со своим интерфейсом.",
              "A Minecraft launcher with its own interface.",
            )}
            meta={<Badge>2024—2026</Badge>}
            media={
              <span className="dither-field block aspect-[4/3] w-full" aria-hidden="true" />
            }
          />
          <Card
            title={t("Проект с цифрами", "A project with numbers")}
            text={t(
              "Крупные числа — приём из референсов: карточка показывает результат, а не обещание.",
              "Big numbers come from the references: the card shows a result, not a promise.",
            )}
            stats={[
              { value: "3", label: t("платформы", "platforms") },
              { value: "12", label: t("недель", "weeks") },
            ]}
          />
          <Card
            size="statement"
            eyebrow={t("Бренд-карточка", "Brand card")}
            title={t(
              "Форма — это аргумент, а не украшение.",
              "Form is an argument, not decoration.",
            )}
            meta={<Badge tone="signal">statement</Badge>}
          />
          <Card
            title={t("Тональная карточка", "Tonal card")}
            text={t(
              "Без кадра карточка работает как текстовый блок: заголовок, пояснение, метки.",
              "Without media the card works as a text block: title, caption, labels.",
            )}
            meta={<Badge tone="quiet">surface-container-high</Badge>}
          />
        </div>
      </Band>

      {/* ── Цифры ──────────────────────────────────────────────────────────── */}
      <Band
        head={
          <SectionHead
            label={t("Цифры", "Stats")}
            title={t("Доказательство рядом с утверждением", "Proof next to the claim")}
            lead={t(
              "Число, подпись, пояснение. Без карточек и без выдуманных метрик: пока своих цифр нет, блок не показывается.",
              "Number, label, note. No cards and no invented metrics: if you have no numbers, the block is not shown.",
            )}
          />
        }
      >
        <div className="mt-12 grid gap-10">
          <StatGrid
            columns={3}
            items={[
              { value: "30", unit: "+", label: t("оценок за день", "assessments per day") },
              { value: "1", unit: "из 6", label: t("находят важное", "discover something urgent") },
              { value: "96", unit: "%", label: t("возвращаются", "come back") },
            ]}
          />

          <div className="pip-cluster">
            <Stat value="4" unit="px" label={t("клетка dither", "dither cell")} note={t("Один размер на всех фонах", "One size on every background")} />
            <Stat value="24" unit="px" label={t("blur стекла", "glass blur")} note={t("tokens.css → --pip-glass-blur", "tokens.css → --pip-glass-blur")} />
          </div>
        </div>
      </Band>

      {/* ── Поля ───────────────────────────────────────────────────────────── */}
      <Band
        head={
          <SectionHead
            label={t("Поля", "Fields")}
            title={t("Форма без обводок", "A form without outlines")}
            lead={t(
              "Поле живёт на поверхности surface-container-low. Ошибка показывается контуром сигнального цвета ошибки и текстом, а не только цветом.",
              "The field sits on surface-container-low. An error is shown with an outline and text, not colour alone.",
            )}
          />
        }
      >
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <Field id="ds-name" label={t("Имя", "Name")} hint={t("Как к вам обращаться", "How to address you")}>
            <Input id="ds-name" placeholder={t("Анна", "Anna")} />
          </Field>
          <Field id="ds-email" label={t("Почта", "Email")} error={t("Проверьте адрес", "Check the address")}>
            <Input id="ds-email" type="email" aria-invalid="true" defaultValue="anna@" />
          </Field>
          <Field id="ds-brief" label={t("Задача", "Brief")} hint={t("Одно-два предложения", "One or two sentences")}>
            <Textarea id="ds-brief" />
          </Field>
        </div>
      </Band>

      {/* ── Полосы ─────────────────────────────────────────────────────────── */}
      <Band
        head={
          <SectionHead
            label={t("Полосы", "Bands")}
            title={t("Ритм длинной страницы", "The rhythm of a long page")}
            lead={t(
              "Номер, имя раздела, волосяная линия, крупное утверждение и лид. Шапки полос одинаковые — тела разные.",
              "Number, section name, hairline, a big statement, and a lead. Section heads repeat; the bodies differ.",
            )}
            action={
              <Button variant="quiet" href="/work">
                {t("Пример в работах", "See it in the work")}
              </Button>
            }
          />
        }
      >
        <div className="mt-12">
          <GlassPanel className="p-6" tone="quiet">
            <p className="pip-type-body">
              {t(
                "Band задаёт вертикальный ритм и контейнер, SectionHead — счёт и акцент. Всё остальное — дело полосы.",
                "Band sets the vertical rhythm and container; SectionHead sets the count and accent. Everything else is up to the band.",
              )}
            </p>
          </GlassPanel>
        </div>
      </Band>

      {/* ── Шапка ──────────────────────────────────────────────────────────── */}
      <Band
        head={
          <SectionHead
            label={t("Шапка", "Header")}
            title={t("Матовое стекло над контентом", "Matte glass above the content")}
            lead={t(
              "Знак, крупное меню и одно главное действие. Материал — pip-header-surface: плоский тон без размытия, раскрытие меню работает без JavaScript. Метка «Новое» у журнала — факт о свежем материале, не украшение.",
              "Logo, a large menu, and one primary action. The material is pip-header-surface: a flat tone with no blur; the menu opens without JavaScript. The “New” mark on the journal is a fact about fresh content, not decoration.",
            )}
          />
        }
      >
        <div className="relative mt-12 overflow-hidden rounded-2xl">
          <SiteHeader
            className="pip-header--static"
            /* Демо-шапка живёт рядом с настоящей: у навигаций разные имена. */
            navLabel={t("Навигация примера", "Example navigation")}
            /* Демонстрация: шапка стоит в потоке страницы, а не поверх неё. */
            logo={<span className="pip-type-title">PLUS</span>}
            nav={[
              { label: t("Продукты", "Products"), href: "/products" },
              { label: t("Работы", "Work"), href: "/work" },
              { label: t("Услуги", "Services"), href: "/services" },
              {
                label: t("Журнал", "Journal"),
                href: "/blog",
                badge: t("Новое", "New"),
              },
            ]}
            actions={
              <>
                <Button variant="quiet" size="sm" href="/login">
                  {t("Войти", "Log in")}
                </Button>
                <Button size="sm" href="/contact">
                  {t("Обсудить проект", "Start a project")}
                </Button>
              </>
            }
          />
          <div className="dither-field min-h-56 p-6 md:p-10">
            <span className="pip-type-body text-[var(--md-sys-color-on-surface-variant)]">
              {t(
                "Поле под шапкой: текст и действия всегда на подложке.",
                "The field under the header: text and actions always sit on a plate.",
              )}
            </span>
          </div>
        </div>
      </Band>

      {/* ── Подвал ─────────────────────────────────────────────────────────── */}
      <Band
        head={
          <SectionHead
            label={t("Подвал", "Footer")}
            title={t("Основание страницы", "The base of the page")}
            lead={t(
              "Самый тёмный тон системы: подвал читается как основание, а не как ещё одна карточка.",
              "The darkest tone in the system: the footer reads as a base, not as another card.",
            )}
          />
        }
      >
        <div className="mt-12 overflow-hidden rounded-2xl">
          <SiteFooter
            brand={<span className="pip-type-title">PLUS</span>}
            tagline={t("Дизайн-студия: айдентики, сайты, вывески.", "Design studio: identities, websites, signage.")}
            columns={[
              {
                title: t("Услуги", "Services"),
                links: [
                  { label: t("Айдентика", "Identity"), href: "/services" },
                  { label: t("Сайты", "Websites"), href: "/services" },
                ],
              },
              {
                title: t("Студия", "Studio"),
                links: [
                  { label: t("Работы", "Work"), href: "/work" },
                  { label: t("Журнал", "Journal"), href: "/blog" },
                ],
              },
            ]}
            baseline={
              <>
                <span>© 2026 Plus In Plus</span>
                <Link href="/privacy">{t("Политика конфиденциальности", "Privacy policy")}</Link>
              </>
            }
          />
        </div>
      </Band>
    </div>
  );
}

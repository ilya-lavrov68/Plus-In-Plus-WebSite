import { withTransaction } from "@/lib/db";
import type { SqlExecutor } from "@/lib/accounts";

/**
 * Сроки хранения и их исполнение (152-ФЗ, GDPR ст. 5.1(e)).
 *
 * Сроки продублированы в политике конфиденциальности (`/privacy`): там
 * написано 90 дней аналитики, 12 месяцев журналов и 30 дней сессий — ровно
 * столько, сколько вычищает этот модуль. Меняются только вместе.
 */
export const RETENTION = {
  /** Посещения: квартал отчётов плюс запас. */
  pageViewsDays: 90,
  /** Журнал действий: история изменений для разбора инцидентов. */
  activityLogsDays: 365,
  /** Истёкшие и отозванные сессии: месяц на разбор, потом удаление. */
  authSessionsDays: 30,
  /** Неподтверждённые входы живут минуты. */
  pendingLoginsDays: 1,
} as const;

export interface RetentionTarget {
  table: "page_views" | "activity_logs" | "auth_sessions" | "pending_logins";
  where: string;
  params: string[];
  days: number;
}

export interface RetentionReport {
  table: RetentionTarget["table"];
  retentionDays: number;
  matched: number;
  deleted: number;
}

function cutoff(now: number, days: number): string {
  return new Date(now - days * 24 * 60 * 60 * 1000).toISOString();
}

/** Условия отбора на момент `now`: чистые данные, без обращения к базе. */
export function retentionTargets(now: number = Date.now()): RetentionTarget[] {
  const sessionCutoff = cutoff(now, RETENTION.authSessionsDays);
  return [
    {
      table: "page_views",
      where: "created_at < ?",
      params: [cutoff(now, RETENTION.pageViewsDays)],
      days: RETENTION.pageViewsDays,
    },
    {
      table: "activity_logs",
      where: "created_at < ?",
      params: [cutoff(now, RETENTION.activityLogsDays)],
      days: RETENTION.activityLogsDays,
    },
    {
      table: "auth_sessions",
      where: "(expires_at < ? or (revoked_at is not null and revoked_at < ?))",
      params: [sessionCutoff, sessionCutoff],
      days: RETENTION.authSessionsDays,
    },
    {
      table: "pending_logins",
      where: "expires_at < ?",
      params: [cutoff(now, RETENTION.pendingLoginsDays)],
      days: RETENTION.pendingLoginsDays,
    },
  ];
}

export async function countRetention(
  db: SqlExecutor,
  targets: RetentionTarget[] = retentionTargets(),
): Promise<Array<{ target: RetentionTarget; matched: number }>> {
  const result: Array<{ target: RetentionTarget; matched: number }> = [];
  for (const target of targets) {
    const [row] = await db.rows<{ total: number }>(
      `select count(*) as total from ${target.table} where ${target.where}`,
      target.params,
    );
    result.push({ target, matched: Number(row?.total ?? 0) });
  }
  return result;
}

const DEFAULT_BATCH = 1000;

/**
 * Удаляет просроченные строки порциями.
 *
 * Порции нужны, чтобы одна большая транзакция не держала блокировку и не
 * останавливала сайт на время чистки.
 */
export async function pruneRetention(
  db: SqlExecutor,
  options: { now?: number; batchSize?: number } = {},
): Promise<RetentionReport[]> {
  const targets = retentionTargets(options.now);
  const batchSize = options.batchSize ?? DEFAULT_BATCH;
  const report: RetentionReport[] = [];

  for (const target of targets) {
    let matched = 0;
    let deleted = 0;
    for (;;) {
      const batch = await db.rows<{ id: string }>(
        `select id from ${target.table} where ${target.where} limit ?`,
        [...target.params, batchSize],
      );
      if (matched === 0) {
        // Первая порция показывает общий объём выборки — для отчёта достаточно.
        const [row] = await db.rows<{ total: number }>(
          `select count(*) as total from ${target.table} where ${target.where}`,
          target.params,
        );
        matched = Number(row?.total ?? 0);
      }
      if (!batch.length) break;
      await withTransaction(async (tx) => {
        for (const item of batch) await tx.run(`delete from ${target.table} where id = ?`, [item.id]);
      });
      deleted += batch.length;
      if (batch.length < batchSize) break;
    }
    report.push({ table: target.table, retentionDays: target.days, matched, deleted });
  }

  return report;
}

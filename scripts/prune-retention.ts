import type { SqlExecutor } from "@/lib/accounts";
import { closeDb, rows, run } from "@/lib/db";
import { countRetention, pruneRetention, RETENTION, retentionTargets } from "@/lib/retention";

/**
 * CLI ретенции: по умолчанию только считает (dry-run).
 *
 * Удаление требует двух подтверждений — `--apply` и `--confirm=PRUNE`.
 * Это необратимая операция над продакшн-базой, и запускать её случайно нельзя.
 */
function argument(name: string): string | undefined {
  const prefix = `--${name}=`;
  return process.argv.slice(3).find((value) => value.startsWith(prefix))?.slice(prefix.length);
}

const db: SqlExecutor = { rows, run };

async function main(): Promise<void> {
  const apply = process.argv.includes("--apply");
  if (apply && argument("confirm") !== "PRUNE") {
    throw new Error("Apply requires --confirm=PRUNE");
  }

  const targets = retentionTargets();
  if (!apply) {
    const counted = await countRetention(db, targets);
    console.log(JSON.stringify({
      mode: "dry-run",
      generatedAt: new Date().toISOString(),
      retention: RETENTION,
      tables: counted.map(({ target, matched }) => ({
        table: target.table,
        retentionDays: target.days,
        matched,
      })),
      note: "Nothing was deleted. Review counts, take a backup, then rerun with --apply --confirm=PRUNE.",
    }, null, 2));
    return;
  }

  const report = await pruneRetention(db);
  console.log(JSON.stringify({
    mode: "apply",
    generatedAt: new Date().toISOString(),
    retention: RETENTION,
    tables: report.map(({ table, retentionDays, matched, deleted }) => ({
      table,
      retentionDays,
      matched,
      deleted,
    })),
    note: "Expired rows were deleted. Verify the privacy page matches RETENTION and run the audit retention job separately.",
  }, null, 2));
}

main()
  .catch(() => {
    // Без стека и параметров: в логи не должны попадать данные строк.
    console.error("Retention job failed. Check database health and the retention runbook.");
    process.exitCode = 1;
  })
  .finally(closeDb);

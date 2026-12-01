import { TableCell, TableRow } from "@/components/ui/table";

/**
 * Пустое состояние раздела.
 *
 * Раньше в пустом списке стояла одна строка словаря («Файлов пока нет»), и
 * человек не понимал, это норма или что-то сломалось. Заголовок объясняет
 * положение, подсказка — что делать дальше.
 */
export function AdminEmpty({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="admin-card flex flex-col items-start gap-1.5 px-4 py-5">
      <p className="text-[13px] font-medium text-white">{title}</p>
      {hint ? <p className="max-w-prose text-[12px] text-on-surface-variant">{hint}</p> : null}
    </div>
  );
}

/** То же внутри таблицы: строка на всю ширину, без пустых ячеек. */
export function AdminTableEmpty({
  colSpan,
  title,
  hint,
}: {
  colSpan: number;
  title: string;
  hint?: string;
}) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} className="py-6">
        <p className="text-[13px] text-on-surface-variant">{title}</p>
        {hint ? <p className="mt-1 text-[11px] text-on-surface-variant/80">{hint}</p> : null}
      </TableCell>
    </TableRow>
  );
}

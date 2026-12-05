import { cn } from "@/lib/utils";

/**
 * Артефакт этапа процесса — макет того, что студия передаёт клиенту.
 *
 * На месте этого блока стояла изометрическая сцена студии: красивый, но
 * чужой по смыслу рисунок — он не показывал ни одного этапа и висел в пустоте.
 * Теперь справа липнет артефакт выбранного шага, и его содержимое — честная
 * абстракция работы: лист брифа, три направления концепта, макет страницы,
 * список исходников. Всё нарисовано разметкой: плоские тона, без стока и без
 * градиентов.
 */
export type ProcessArtifactKind = "brief" | "concept" | "layout" | "handover";

export function processArtifactKind(index: number): ProcessArtifactKind {
  return (
    (["brief", "concept", "layout", "handover"] as const)[index] ?? "brief"
  );
}

/** Строки-заготовки: ширина в процентах, чтобы лист выглядел написанным. */
const BRIEF_LINES = [92, 74, 86, 58];
const HANDOVER_FILES = ["brand.ai", "logo.svg", "palette.pdf", "site.zip"];

export function ProcessArtifact({
  kind,
  title,
  className,
}: {
  kind: ProcessArtifactKind;
  /** Название этапа — оно же подпись листа. */
  title?: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute inset-0 flex flex-col overflow-hidden bg-[#141213] p-5 sm:p-7",
        className,
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[12px] font-semibold text-white/45">{title}</span>
        <span className="font-mono text-[11px] text-white/25">
          Plus In Plus
        </span>
      </div>

      <div className="mt-5 flex min-h-0 flex-1 flex-col">
        {kind === "brief" ? <Brief /> : null}
        {kind === "concept" ? <Concept /> : null}
        {kind === "layout" ? <Layout /> : null}
        {kind === "handover" ? <Handover /> : null}
      </div>
    </div>
  );
}

/** Бриф: лист с заголовком, задачами и отметками. */
function Brief() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 rounded-[var(--radius-sm)] bg-white/[0.04] p-4 sm:p-5">
      <span className="h-3 w-1/2 rounded-[var(--radius-xs)] bg-white/70" />
      <span className="mt-1 flex flex-col gap-2">
        {BRIEF_LINES.map((width) => (
          <span
            key={width}
            className="h-2 rounded-[var(--radius-xs)] bg-white/[0.12]"
            style={{ width: `${width}%` }}
          />
        ))}
      </span>
      <span className="mt-auto flex flex-col gap-2">
        {[0, 1, 2].map((row) => (
          <span key={row} className="flex items-center gap-2">
            <span className="size-3 shrink-0 rounded-[var(--radius-xs)] bg-white/[0.10]" />
            <span className="h-2 w-1/3 rounded-[var(--radius-xs)] bg-white/[0.10]" />
          </span>
        ))}
      </span>
    </div>
  );
}

/** Концепция: три направления рядом, у каждого свой характер. */
function Concept() {
  return (
    <div className="grid min-h-0 flex-1 grid-cols-3 gap-2 sm:gap-3">
      {[0, 1, 2].map((variant) => (
        <div
          key={variant}
          className="flex flex-col justify-between rounded-[var(--radius-sm)] bg-white/[0.04] p-3"
        >
          <span className="font-mono text-[10px] text-white/30">
            {String.fromCharCode(65 + variant)}
          </span>
          <span className="flex flex-col gap-1.5">
            <span
              className={cn(
                "rounded-[var(--radius-xs)]",
                variant === 0 && "h-3 w-4/5 bg-white/70",
                variant === 1 && "h-3 w-3/5 bg-white/45",
                variant === 2 && "h-3 w-full bg-[#DCF4CA]/70",
              )}
            />
            <span className="h-1.5 w-2/3 rounded-[var(--radius-xs)] bg-white/[0.14]" />
            <span className="h-1.5 w-1/2 rounded-[var(--radius-xs)] bg-white/[0.10]" />
          </span>
        </div>
      ))}
    </div>
  );
}

/** Макет: страница с шапкой, крупной строкой и полосой изображения. */
function Layout() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 rounded-[var(--radius-sm)] bg-white/[0.04] p-3 sm:p-4">
      <span className="flex items-center justify-between">
        <span className="h-2 w-10 rounded-[var(--radius-xs)] bg-white/40" />
        <span className="flex gap-1.5">
          <span className="h-2 w-6 rounded-[var(--radius-xs)] bg-white/[0.12]" />
          <span className="h-2 w-6 rounded-[var(--radius-xs)] bg-white/[0.12]" />
        </span>
      </span>
      <span className="mt-2 h-4 w-3/4 rounded-[var(--radius-xs)] bg-white/75" />
      <span className="h-2 w-1/2 rounded-[var(--radius-xs)] bg-white/[0.14]" />
      <span className="mt-auto flex min-h-0 flex-1 gap-2 pt-3">
        <span className="flex-1 rounded-[var(--radius-xs)] bg-white/[0.08]" />
        <span className="w-1/4 rounded-[var(--radius-xs)] bg-[#FF5F01]/70" />
      </span>
    </div>
  );
}

/** Передача: исходники списком, как в папке проекта. */
function Handover() {
  return (
    <div className="flex min-h-0 flex-1 flex-col divide-y divide-white/[0.06] rounded-[var(--radius-sm)] bg-white/[0.04]">
      {HANDOVER_FILES.map((file) => (
        <span key={file} className="flex items-center gap-2.5 px-3 py-3">
          <span className="grid size-5 shrink-0 place-items-center rounded-[var(--radius-xs)] bg-white/[0.08] font-mono text-[9px] text-white/50">
            {file.split(".").pop()}
          </span>
          <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-white/65">
            {file}
          </span>
          <span className="size-1.5 shrink-0 rounded-full bg-[#DCF4CA]/70" />
        </span>
      ))}
    </div>
  );
}

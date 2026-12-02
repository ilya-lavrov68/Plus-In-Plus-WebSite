import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Таблица админки — строки на панели #141414, без обводок вокруг ячеек.
 *
 * План §6.2: строка 44px, волосяная линия между строками, hover `white 4%`,
 * выделение — `white 7%` и полоска акцента 2px слева; шапка — 11px моно,
 * uppercase, `white 45%`. Поэтому линии живут на `divide-y` тела таблицы, а не
 * на каждой ячейке: так они не задваиваются и не «рвут» строку.
 */
function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    /*
      Таблица шире колонки прокручивается по горизонтали — с клавиатуры это
      возможно только у элемента с tabIndex. role="group" не делает контейнер
      ориентиром страницы, поэтому подписи не задваиваются с section-заголовками.
    */
    <div className="admin-card relative w-full overflow-x-auto" role="group" tabIndex={0}>
      <table
        className={cn("w-full caption-bottom text-sm text-on-surface", className)}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead className={cn("[&_tr]:hover:bg-transparent", className)} {...props} />;
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      className={cn("[&_tr:last-child]:border-0 divide-y divide-white/[0.08]", className)}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return <tfoot className={cn("font-medium", className)} {...props} />;
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      className={cn(
        "relative h-11 transition-colors hover:bg-white/[0.04] data-[state=selected]:bg-white/[0.07]",
        "data-[state=selected]:before:absolute data-[state=selected]:before:inset-y-0 data-[state=selected]:before:left-0 data-[state=selected]:before:w-0.5 data-[state=selected]:before:bg-[var(--pip-accent-signal)]",
        className,
      )}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      className={cn(
        "h-9 px-4 text-left align-middle font-mono text-[11px] font-medium tracking-[0.12em] whitespace-nowrap text-white/50 uppercase",
        className,
      )}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td className={cn("h-11 px-4 align-middle", className)} {...props} />
  );
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption className={cn("mt-4 text-sm text-on-surface-variant", className)} {...props} />
  );
}

export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow };

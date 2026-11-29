import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Таблица админки — плотная панель без обводок: тон, скругление и воздух.
 * Шапка говорит тихим текстом в обычном регистре, строки разделяются тоном,
 * а не линиями. Таблицы живут только в панели, поэтому стиль задан здесь.
 */
function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div className="admin-card relative w-full overflow-x-auto">
      <table className={cn("w-full caption-bottom text-sm text-on-surface", className)} {...props} />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead className={cn("[&_tr]:hover:bg-transparent", className)} {...props} />;
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody className={cn("[&_tr:last-child]:border-0", className)} {...props} />;
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return <tfoot className={cn("font-medium", className)} {...props} />;
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      className={cn("transition-colors hover:bg-on-surface/4 data-[state=selected]:bg-on-surface/6", className)}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      className={cn(
        "h-11 px-4 text-left align-middle text-[11px] font-normal text-on-surface-variant",
        className,
      )}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return <td className={cn("px-4 py-3.5 align-middle", className)} {...props} />;
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return <caption className={cn("mt-4 text-sm text-on-surface-variant", className)} {...props} />;
}

export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow };

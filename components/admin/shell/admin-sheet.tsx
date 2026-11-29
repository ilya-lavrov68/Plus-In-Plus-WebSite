"use client";

import * as React from "react";
import { ChevronDown, PanelRight, X } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Правая шторка — редактор записи, как панель «Salesforce» на референсе.
 *
 * Панель стоит поверх рабочей области и не отнимает место у контента: её
 * можно свернуть кнопкой, тогда справа остаётся узкая ручка. На узких экранах
 * шторка накрывает рабочую область целиком.
 */
export function AdminSheet({
  title,
  hint,
  children,
  actions,
  defaultOpen = true,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = React.useState(defaultOpen);

  return (
    <>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="absolute top-4 right-4 z-20 hidden items-center gap-2 rounded-full bg-on-surface/8 px-3 py-2 text-xs text-white transition-colors hover:bg-on-surface/12 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary xl:flex"
        >
          <PanelRight className="size-3.5" aria-hidden="true" />
          {title}
        </button>
      ) : null}

      <aside
        aria-label={title}
        className={cn(
          "admin-sheet z-20 flex flex-col",
          "absolute inset-y-2.5 right-2.5 w-[20rem] max-w-[calc(100%-1.25rem)]",
          open ? "flex" : "hidden",
        )}
      >
        <div className="flex items-start gap-2 px-4 pt-4 pb-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[15px] font-medium text-white">
              <span className="truncate">{title}</span>
              <ChevronDown className="size-3.5 shrink-0 text-on-surface-variant" aria-hidden="true" />
            </div>
            {hint ? <p className="mt-0.5 text-[11px] text-on-surface-variant">{hint}</p> : null}
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={title}
            className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full bg-on-surface/8 text-on-surface-variant transition-colors hover:bg-on-surface/14 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">{children}</div>

        {actions ? <div className="flex items-center justify-end gap-2 px-4 pb-4">{actions}</div> : null}
      </aside>
    </>
  );
}

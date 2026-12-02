"use client";

import * as React from "react";
import { Check, Copy } from "@/components/ui/icons";

/**
 * Плитка быстрого действия «скопировать номер».
 *
 * Копирование — единственное действие шторки, которому нужен клиент:
 * буфер обмена недоступен из серверного компонента. Обратная связь живёт
 * в самой плитке, чтобы не поднимать состояние всей панели.
 */
export function CopyTile({ value, label, copiedLabel }: { value: string; label: string; copiedLabel: string }) {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      // Буфер обмена может быть запрещён политикой браузера: плитка просто
      // остаётся в исходном виде, ничего не обещая.
    }
  };

  return (
    <button type="button" onClick={copy} title={value} className="admin-quick">
      <span className="admin-tile size-7 rounded-lg bg-on-surface/8" aria-hidden="true">
        {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      </span>
      <span className="min-w-0 truncate">{copied ? copiedLabel : label}</span>
    </button>
  );
}

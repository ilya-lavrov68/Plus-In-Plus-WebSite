"use client";

import * as React from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "@/components/ui/icons";

import { cn } from "@/lib/utils";

/**
 * Отклик на действие в админке.
 *
 * Формы отправляются серверными экшенами, поэтому без обратной связи нажатие
 * «Сохранить» до перерисовки выглядит как проглоченный клик. Здесь два уровня:
 *
 * 1. `AdminForm` — обёртка над `<form>`: пока экшен в полёте, по верхней кромке
 *    формы бежит тонкая полоса, а сама форма получает `aria-busy`. Работает и
 *    тогда, когда кнопка отправки стоит вне формы (шторка заказа связывает себя
 *    с формой через атрибут `form`).
 * 2. `AdminSubmit` — кнопка, которая внутри формы знает о её состоянии сама:
 *    блокируется от повторного клика, крутит индикатор и меняет подпись.
 *
 * `useFormStatus` читает состояние ближайшей формы, поэтому обёртка не требует
 * ни контекста, ни ручных состояний: провайдерский код здесь не нужен.
 */

/** Полоса ожидания: 2 px по верхней кромке формы. */
function FormProgress() {
  const { pending } = useFormStatus();

  return (
    <span
      aria-hidden="true"
      data-pending={pending}
      className="pointer-events-none absolute inset-x-0 -top-px h-px overflow-hidden opacity-0 transition-opacity duration-150 data-[pending=true]:opacity-100"
    >
      <span className="block h-full w-full animate-pulse bg-primary" />
    </span>
  );
}

/** Зеркалит состояние формы в `aria-busy`, чтобы скринридер слышал ожидание. */
function FormBusyFlag({ form }: { form: React.RefObject<HTMLFormElement | null> }) {
  const { pending } = useFormStatus();

  React.useEffect(() => {
    const node = form.current;
    if (!node) return;
    if (pending) node.setAttribute("aria-busy", "true");
    else node.removeAttribute("aria-busy");
  }, [pending, form]);

  return null;
}

export function AdminForm({
  action,
  className,
  children,
  ...rest
}: React.ComponentPropsWithoutRef<"form"> & { action: (formData: FormData) => void | Promise<void> }) {
  const ref = React.useRef<HTMLFormElement>(null);

  return (
    <form ref={ref} action={action} className={cn("relative", className)} {...rest}>
      <FormBusyFlag form={ref} />
      <FormProgress />
      {children}
    </form>
  );
}

/**
 * Кнопка отправки с состоянием ожидания.
 *
 * `idle` — подпись в покое, `busy` — пока экшен в полёте. Пока кнопка занята,
 * она недоступна: повторный клик по «Сохранить» не создаст второй записи.
 */
export function AdminSubmit({
  idle,
  busy,
  className,
  children,
  ...rest
}: React.ComponentPropsWithoutRef<"button"> & { idle: string; busy?: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      {...rest}
      disabled={pending || rest.disabled}
      aria-busy={pending || undefined}
      data-pending={pending}
      className={cn(
        "relative inline-flex items-center justify-center gap-2",
        "transition-opacity disabled:cursor-progress",
        className,
      )}
    >
      {pending ? <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden="true" /> : null}
      <span className={pending ? "opacity-90" : undefined}>{pending ? (busy ?? idle) : (children ?? idle)}</span>
    </button>
  );
}

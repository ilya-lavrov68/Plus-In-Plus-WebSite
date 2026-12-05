"use client";

import * as React from "react";
import Link from "next/link";
import { Loader2, PanelRight, X } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

const DESKTOP_QUERY = "(min-width: 1024px)";

function subscribeDesktop(onChange: () => void) {
  const media = window.matchMedia(DESKTOP_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function desktopSnapshot() {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

/**
 * Правая шторка — редактор записи, как панель «Salesforce» на референсе.
 *
 * Сверху — заголовок с номером записи и квадратная кнопка закрытия, ниже пара
 * пилюль «Отмена / Сохранить», ряд быстрых действий и форма. Панель стоит
 * поверх рабочей области и не отнимает место у контента: её можно свернуть,
 * тогда справа остаётся белая пилюля возврата. На узких экранах шторка
 * накрывает рабочую область целиком и по умолчанию закрыта.
 */
export function AdminSheet({
  title,
  badge,
  hint,
  quickActions,
  cancelLabel,
  cancelHref,
  primaryLabel,
  busyLabel,
  formId,
  footer,
  children,
  defaultOpen = true,
}: {
  title: string;
  /** Короткая метка справа от заголовка: номер заказа. */
  badge?: string;
  hint?: string;
  /** Ряд быстрых действий под шапкой. */
  quickActions?: React.ReactNode;
  /** Вторая кнопка: закрывает панель, ничего не сохраняя. */
  cancelLabel?: string;
  /**
   * Куда уйти по «Отмена». Если панель открывается из адреса (`?product=…`),
   * закрытие без перехода оставило бы параметр в строке — и панель вернулась бы
   * после перезагрузки. Ссылка убирает его из адреса.
   */
  cancelHref?: string;
  /** Главная кнопка: отправляет форму с этим id. */
  primaryLabel?: string;
  /** Подпись ожидания: показывается, пока форма в полёте. */
  busyLabel?: string;
  formId?: string;
  /** Нижняя строка панели: ссылки и вторичные действия. */
  footer?: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  // На телефоне шторка не должна закрывать страницу сразу: она открывается
  // только по кнопке. Сервер отдаёт разметку как для широкого экрана, поэтому
  // гидрация не расходится, а после неё состояние уточняется по медиазапросу.
  const isDesktop = React.useSyncExternalStore(subscribeDesktop, desktopSnapshot, () => true);
  const [requested, setRequested] = React.useState<boolean | null>(null);
  const open = requested ?? (defaultOpen && isDesktop);
  const showActions = Boolean(cancelLabel) || Boolean(primaryLabel);

  // Esc закрывает шторку: это ожидаемое поведение любой панели поверх контента,
  // а на узком экране ещё и единственный способ уйти из неё с клавиатуры.
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setRequested(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      {!open ? (
        <button
          type="button"
          onClick={() => setRequested(true)}
          className="absolute right-4 bottom-4 z-20 flex items-center gap-2 rounded-md bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground transition-colors duration-[var(--pip-motion-hover)] hover:bg-brand-signal-strong focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary max-lg:fixed max-lg:right-3 max-lg:bottom-24"
        >
          <PanelRight className="size-3.5" aria-hidden="true" />
          {title}
        </button>
      ) : null}

      <aside
        aria-label={title}
        aria-hidden={!open}
        inert={!open}
        data-open={open}
        className={cn(
          "admin-sheet z-20 w-[20.5rem] shrink-0 flex-col bg-[var(--admin-sheet)] max-xl:absolute max-xl:inset-y-2.5 max-xl:right-2.5 max-xl:left-2.5 max-xl:w-auto max-xl:max-w-none xl:my-2.5 xl:mr-2.5",
          /*
            Закрытая шторка исчезает из потока: раньше она только гасла и
            продолжала занимать 20.5rem, поэтому рабочая область не
            расширялась. `hidden` — утилита слоя utilities, правило слоя
            компонентов её не перебивает.
          */
          open ? "flex" : "hidden",
        )}
      >
        {/* Шапка: заголовок, номер записи, квадратное закрытие. */}
        <div className="flex items-start gap-2 px-4 pt-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-[15px] font-medium text-white">{title}</h2>
              {badge ? <span className="admin-badge">{badge}</span> : null}
            </div>
            {hint ? <p className="mt-0.5 text-[11px] text-on-surface-variant">{hint}</p> : null}
          </div>
          {cancelHref ? (
            <Link
              href={cancelHref}
              onClick={() => setRequested(false)}
              aria-label={cancelLabel ?? title}
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl bg-on-surface/6 text-on-surface-variant transition-colors hover:bg-on-surface/12 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <X className="size-4" aria-hidden="true" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setRequested(false)}
              aria-label={cancelLabel ?? title}
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl bg-on-surface/6 text-on-surface-variant transition-colors hover:bg-on-surface/12 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Пилюли: отмена слева, главное действие справа. */}
        {showActions ? (
          <div className="flex items-center justify-end gap-2 px-4 pt-3">
            {cancelLabel ? (
              cancelHref ? (
                <Link href={cancelHref} onClick={() => setRequested(false)} className="admin-btn admin-btn-ghost">
                  {cancelLabel}
                </Link>
              ) : (
                <button type="button" onClick={() => setRequested(false)} className="admin-btn admin-btn-ghost">
                  {cancelLabel}
                </button>
              )
            ) : null}
            {primaryLabel ? (
              /*
                Кнопка стоит вне формы (форма — внутри `children`), поэтому
                `useFormStatus` ей недоступен. Состояние ожидания берём из
                разметки: `AdminForm` ставит `aria-busy` на форму, а тема
                гасит и блокирует кнопку через `:has()` и подменяет подпись
                индикатором. Так клик не может уйти дважды, и ожидание видно.
              */
              <button
                type="submit"
                form={formId}
                data-sheet-primary=""
                className="admin-btn admin-btn-primary"
              >
                <span data-sheet-idle="">{primaryLabel}</span>
                <span data-sheet-busy="" className="items-center gap-2">
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  {busyLabel ?? primaryLabel}
                </span>
              </button>
            ) : null}
          </div>
        ) : null}

        {quickActions ? <div className="flex items-center gap-1.5 px-4 pt-3">{quickActions}</div> : null}

        <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-3">{children}</div>

        {/*
          Подвал отделён от прокручиваемой части воздухом, а не линией: тело
          шторки обрезает форму по своей границе, и без отступа кнопка казалась
          наклеенной поверх поля.
        */}
        {footer ? (
          <div className="flex items-center justify-end gap-2 px-4 pt-3 pb-4">{footer}</div>
        ) : null}
      </aside>
    </>
  );
}

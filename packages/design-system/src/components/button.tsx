import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "../lib/cn";

export type ButtonVariant = "filled" | "tonal" | "quiet" | "glass";
export type ButtonSize = "sm" | "md" | "lg";

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  /** Куда едет иконка при наведении: вправо или по диагонали вверх. */
  iconShift?: "none" | "x" | "diagonal";
  className?: string;
  children?: ReactNode;
}

type ButtonAsButton = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> & { href?: undefined };

type ButtonAsLink = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className"> & { href: string };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

/**
 * Кнопка системы.
 *
 * Один компонент на все действия: заливка — только у главного, тональ — у
 * второго, «тихая» — у навигации. Состояния наведения и нажатия описаны в CSS,
 * фокус — внешний `outline`.
 */
export function Button({
  variant = "filled",
  size = "md",
  icon,
  iconShift = "none",
  className,
  children,
  ...rest
}: ButtonProps) {
  const classes = cn(
    "pip-btn",
    `pip-btn--${variant}`,
    size !== "md" && `pip-btn--${size}`,
    className,
  );

  const content = (
    <>
      {children}
      {icon ? (
        <span className="pip-btn__icon" data-shift={iconShift} aria-hidden="true">
          {icon}
        </span>
      ) : null}
    </>
  );

  if (typeof (rest as ButtonAsLink).href === "string") {
    const { href, ...anchorProps } = rest as ButtonAsLink;
    return (
      <a href={href} className={classes} {...anchorProps}>
        {content}
      </a>
    );
  }

  const buttonProps = rest as ButtonAsButton;
  return (
    <button
      type={buttonProps.type ?? "button"}
      className={classes}
      {...buttonProps}
    >
      {content}
    </button>
  );
}

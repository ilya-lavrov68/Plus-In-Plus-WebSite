import type {
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from "react";

import { cn } from "../lib/cn";

export interface FieldProps {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  children: ReactNode;
}

/**
 * Обёртка поля: подпись, подсказка и ошибка связаны с контролом через id.
 * Сам контрол приходит ребёнком — `Input` или `Textarea`.
 */
export function Field({ id, label, hint, error, children }: FieldProps) {
  return (
    <div className="pip-field">
      <label className="pip-field__label" htmlFor={id}>
        {label}
      </label>
      {children}
      {error ? (
        <span className="pip-field__error" id={`${id}-error`} role="alert">
          {error}
        </span>
      ) : null}
      {hint && !error ? (
        <span className="pip-field__hint" id={`${id}-hint`}>
          {hint}
        </span>
      ) : null}
    </div>
  );
}

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className"> & {
  className?: string;
};

export function Input({ className, ...rest }: InputProps) {
  return <input className={cn("pip-input", className)} {...rest} />;
}

export type TextareaProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "className"
> & { className?: string };

export function Textarea({ className, ...rest }: TextareaProps) {
  return <textarea className={cn("pip-textarea", className)} {...rest} />;
}

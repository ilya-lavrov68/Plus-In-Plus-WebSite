import { cva, type VariantProps } from "class-variance-authority";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-[background-color,color,border-color,outline-color,transform] duration-[var(--pip-motion-hover)] ease-[var(--md-sys-motion-easing-standard)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        /*
         * Главное действие — M3 filled button: заливка primary (фисташковый
         * акцент #DCF4CA) с тёмным on-primary #10140D, форма по шкале проекта.
         * При наведении заливка просто темнеет (`--pip-accent-signal-strong`
         * #BFD6AD): оттенок и насыщенность те же, меняется одна светлота,
         * поэтому реакция читается как отклик на курсор, а не как смена цвета.
         */
        default:
          "bg-primary text-primary-foreground hover:bg-brand-signal-strong",
        primary:
          "bg-primary text-primary-foreground hover:bg-brand-signal-strong",
        cta:
          "bg-primary text-primary-foreground hover:bg-brand-signal-strong",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/85",
        outline:
          "bg-transparent text-foreground hover:bg-white/[0.08] hover:text-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-white/[0.14] hover:text-foreground",
        /*
         * Вторичное действие — M3 tonal button, но в тёмной теме: тон
         * поверхности (white 10%) и обычный текст. Светлая плашка #EEEEEE
         * спорила с фисташковым акцентом и читалась второй заливкой, поэтому
         * на холсте её нет. Наведение только приподнимает тон.
         */
        neutral:
          "bg-white/[0.10] text-foreground hover:bg-white/[0.14] hover:text-foreground",
        ghost:
          "text-foreground hover:bg-white/[0.07] hover:text-foreground",
        // Ссылка-кнопка: подчёркивание у кнопок не рисуем вообще — меняется цвет.
        link: "text-signal hover:text-signal/80",
      },
      size: {
        // Радиус задаётся размером, а не базой: иначе крупная кнопка
        // перекрывается базовым 12 px и остаётся одинаковой со всеми.
        default: "h-10 rounded-md px-5 py-2",
        sm: "h-9 rounded-md px-3.5 text-xs",
        lg: "h-12 rounded-cta px-7 text-sm",
        icon: "h-10 w-10 rounded-md",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export const headerButtonVariants = cva(
  "inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-md px-4 text-sm font-medium transition-[background-color,color,border-color,outline-color] duration-[var(--pip-motion-hover)] ease-out focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        outline:
          "bg-transparent text-foreground hover:bg-white/[0.08] hover:text-foreground",
        primary:
          "bg-primary text-primary-foreground hover:bg-brand-signal-strong",
      },
    },
    defaultVariants: {
      variant: "primary",
    },
  }
);

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;
export type HeaderButtonVariantProps = VariantProps<typeof headerButtonVariants>;

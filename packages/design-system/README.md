# @pip/design-system

Дизайн-система Plus In Plus: токены Material Design 3, матовое стекло и
библиотека компонентов, которую можно перенести в другой проект без сайта
студии.

Версия 0.1.0. Лицензия: внутренняя (UNLICENSED). Автор решений по внешнему виду
— владелец бренда; правила системы описаны в `docs/` и не переопределяются
локально.

---

## 1. Что внутри

| Слой | Файл | Зачем |
| --- | --- | --- |
| Токены | `src/styles/tokens.css` | Цвет, форма, движение, отступы, пятнадцать ролей типографики |
| Типографика | `src/styles/typography.css` | Классы `pip-type-*` поверх токенов |
| Стекло | `src/styles/glass.css` | Эталонный эффект: `.pip-glass*` |
| Цифры | `src/components/stat.tsx` | Ряд доказательств: число → подпись → пояснение |
| Компоненты | `src/styles/components.css` | Стили кнопки, карточки, поля, полосы, шапки, подвала |
| React-библиотека | `src/components/*` | `Button`, `Card`, `Badge`, `Field`, `Input`, `Textarea`, `GlassPanel`, `SectionHead`, `Band`, `SiteHeader`, `SiteFooter` |
| Сборка | `dist/` | ESM + `.d.ts`, собирается `npm run build` |

Точка входа в стили — `src/styles/styles.css`; в JavaScript — `src/index.ts`.

---

## 2. Установка

В монорепозитории сайта пакет уже подключён как workspace:

```jsonc
// package.json в корне
"workspaces": ["packages/*"]
```

В другом проекте — либо `npm i ../Plus-In-Plus-WebSite/packages/design-system`,
либо скопировать папку и добавить в `dependencies` с путём `file:`.

```tsx
// app/layout.tsx
import "@pip/design-system/styles.css";
import type { ReactNode } from "react";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body className="pip-root">{children}</body>
    </html>
  );
}
```

`pip-root` задаёт фон, текст, шрифты и правила фокуса. Без него компоненты
отрисуются, но фон и фокус придётся задать самому.

### Next.js

```js
// next.config.mjs
const nextConfig = {
  // Сборка пакета кладётся в dist, поэтому транспиляция нужна только если
  // проект импортирует исходники напрямую (в монорепо сайта так и есть).
  transpilePackages: ["@pip/design-system"],
};
```

### Без Tailwind

Стили пакета — обычный CSS. Tailwind не требуется: классы `pip-*` самодостаточны.

### С Tailwind v4

Если проект уже на Tailwind, добавьте источник, чтобы утилиты видели классы
пакета:

```css
@import "tailwindcss";
@source "../../node_modules/@pip/design-system/src";
@import "@pip/design-system/styles.css";
```

---

## 3. Три правила, на которых держится система

1. **Токены вместо чисел.** В разметке нет ни hex-цветов, ни пиксельных
   радиусов, ни самодельных длительностей: только `var(--md-sys-*)` и
   `var(--pip-*)`.
2. **Иерархия тоном, а не тенью.** Уровни M3 — это `surface-container-lowest…
   highest`. `box-shadow`, `border`, `ring` запрещены (в сайте это проверяет
   тест).
3. **Один expressive-момент на экран.** Крупная типографика — акцент первого
   экрана; остальное подчинено ей.

Подробно: [docs/01-principles.md](docs/01-principles.md).

---

## 4. Стекло — эталон эффекта

Матовое стекло — подпись бренда. Один рецепт на всю систему:

```css
background-color: rgb(var(--pip-glass-tint) / var(--pip-glass-alpha));
backdrop-filter: blur(var(--pip-glass-blur)) saturate(var(--pip-glass-saturate));
```

Чего в рецепте нет: свечения, подсветки кромки, рамок, теней, градиентов.
Границу держит только тон.

| Класс | Тон | Где применять |
| --- | --- | --- |
| `.pip-glass` | 0.66 | Рабочая панель под текстом поверх цветного поля |
| `.pip-glass-strong` | 0.78 | Шапка, шторки, выпадающие меню |
| `.pip-glass-quiet` | 0.50 | Крупные декоративные полотна |
| `.pip-glass-rail` | 0.78 + линия | Панель, прижатая к краю экрана |
| `.pip-glass-chip` | 0.66 | Метки и компактные кнопки поверх поля |

Бюджет: не больше трёх стеклянных слоёв в одном экране — каждый слой это
отдельный blur-проход.

Если браузер не умеет `backdrop-filter`, панель становится почти непрозрачной;
при `prefers-reduced-transparency: reduce` эффект отключается полностью.

Подробно: [docs/03-glass.md](docs/03-glass.md).

---

## 5. Компоненты

```tsx
import {
  Badge,
  Band,
  Button,
  Card,
  Field,
  GlassPanel,
  Input,
  SectionHead,
  SiteFooter,
  Stat,
  StatGrid,
  SiteHeader,
} from "@pip/design-system";
```

| Компонент | Роли | Состояния |
| --- | --- | --- |
| `Button` | `filled`, `tonal`, `quiet`, `glass` × `sm`, `md`, `lg` | hover, active, focus-visible, disabled |
| `Card` | обычная, `flush` (кадр в край), `statement` (крупное заявление), `href` (вся карточка — ссылка) | hover (тон), focus |
| `Stat` / `StatGrid` | цифра-доказательство: значение, единица, подпись, пояснение; ряд на 2–4 колонки | — |
| `Badge` | `default`, `signal`, `quiet` | — (статичная метка) |
| `Field` + `Input` / `Textarea` | подпись, подсказка, ошибка | hover, focus, invalid, disabled |
| `GlassPanel` | `base`, `strong`, `quiet`, `rail`, `chip` | — |
| `SectionHead` | номер, имя раздела, заголовок, лид, действие | — |
| `Band` | полоса с ритмом и контейнером | — |
| `SiteHeader` | знак, меню, статус продукта, действия, мобильный слот | hover, focus, `aria-current` |
| `SiteFooter` | бренд, колонки, нижняя строка | hover, focus |

Полное описание API: [docs/04-components.md](docs/04-components.md).

### Пример: полоса с карточками

```tsx
<Band
  head={
    <SectionHead
      index="03"
      label="Работы"
      title="Проекты, где форма отвечает задаче"
      lead="Брендинг, сайты и носители — от первого эскиза до передачи."
      action={<Button variant="quiet" href="/work" icon="→">Все работы</Button>}
    />
  }
>
  <div style={{ display: "grid", gap: "var(--md-sys-spacing-6)", gridTemplateColumns: "repeat(auto-fit, minmax(18rem, 1fr))" }}>
    <Card
      href="/work/line-launcher"
      title="Line Launcher"
      text="Лаунчер Minecraft со своим интерфейсом."
      media={<img src="/assets/work/cover.webp" alt="" />}
      stats={[{ value: "3", label: "платформы" }]}
    />
  </div>
</Band>
```

---

## 6. Перенос в другой проект

1. Скопировать `packages/design-system` (или подключить как пакет).
2. Импортировать `@pip/design-system/styles.css` в корневой layout.
3. Навесить `pip-root` на `<body>`.
4. Заменить свои кнопки/карточки/поля на компоненты пакета.
5. Стекло брать только из `.pip-glass*`.
6. Пройти чек-лист [docs/05-porting.md](docs/05-porting.md).

Что нужно заменить при смене бренда — только примитивы `--pip-accent-*` и
`--pip-surface-dark`; роли M3 пересчитаются сами.

---

## 7. Версии

- Патч — правка стилей без изменения API (`0.1.1`).
- Минор — новый компонент или вариант (`0.2.0`).
- Мажор — изменение токенов, ломающее внешний вид, или удаление API (`1.0.0`).

Правило: токены меняются только по решению владельца бренда, а не по ходу
задачи.

---

## 8. Проверки

```bash
npm run build -w @pip/design-system   # tsc → dist
npm test                              # тесты сайта и пакета
npm run typecheck
npm run lint
```

Тесты системы лежат в `tests/design-system.test.cjs` (токены сайта) и
`tests/design-system-package.test.cjs` (пакет: экспорт, рецепт стекла, запрет
теней и рамок, контраст пар «текст/фон», наличие документации).

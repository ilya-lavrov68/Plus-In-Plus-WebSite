# 04. Компоненты

Справочник API. Все компоненты — обычные функции без контекста и без роутера:
их можно использовать в server components, в клиентских компонентах и в
обычном React-проекте.

## Button

```tsx
<Button variant="filled" size="md" href="/contact" icon={<ArrowRight />} iconShift="x">
  Обсудить проект
</Button>
```

| Проп | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `variant` | `filled \| tonal \| quiet \| glass` | `filled` | Заливка главного действия / тональ / тихое / на стекле |
| `size` | `sm \| md \| lg` | `md` | 40 / 44 / 52 px высоты |
| `href` | `string` | — | Если задан, рендерится `<a>`, иначе `<button type="button">` |
| `icon` | `ReactNode` | — | Иконка после текста |
| `iconShift` | `none \| x \| diagonal` | `none` | Сдвиг иконки при наведении |
| `disabled` | `boolean` | — | Недоступное состояние (только для `<button>`) |

Правило: **одна `filled` кнопка на экран**. Второе действие — `tonal`, навигация
и «показать все» — `quiet`, действие поверх поля — `glass`.

## GlassPanel

```tsx
<GlassPanel tone="strong" as="aside" aria-label="Состояние продукта">…</GlassPanel>
```

`tone`: `base`, `strong`, `quiet`, `rail`, `chip`. `as` — любой тег.
Подробности материала — в [03-glass.md](03-glass.md).

## Card

```tsx
<Card
  href="/work/line-launcher"
  title="Line Launcher"
  text="Лаунчер Minecraft со своим интерфейсом."
  meta={<Badge>2024—2026</Badge>}
  stats={[{ value: "3", label: "платформы" }]}
  media={<img src="/cover.webp" alt="Список серверов" />}
/>
```

| Проп | Тип | Описание |
| --- | --- | --- |
| `title` | `ReactNode` | Заголовок роли `title-large` |
| `text` | `ReactNode` | Описание, приглушённый тон |
| `meta` | `ReactNode` | Верхняя строка: метки, год |
| `stats` | `{ value, label }[]` | Крупные числа — приём из референсов Biograph/MetricAi |
| `media` | `ReactNode` | Кадр; пропорции держит сам кадр, обрезки нет |
| `href` | `string` | Делает карточку ссылкой |
| `flush` | `boolean` | Кадр в край, текст внутри с отступами |
| `size` | `default \| statement` | `statement` — карточка-заявление: крупная типографика на всю площадь |
| `eyebrow` | `ReactNode` | Служебная подпись над заголовком |

Состояние наведения — смена тона `high → highest`. Карточка не «всплывает»:
тень запрещена.

## Badge

```tsx
<Badge tone="signal">v2.4</Badge>
```

`tone`: `default` (тональная поверхность), `signal` (жёлтая), `quiet`
(полупрозрачная).

## Stat, StatGrid

```tsx
<StatGrid
  columns={3}
  items={[
    { value: "30", unit: "+", label: "оценок за день" },
    { value: "1", unit: "из 6", label: "находят важное" },
    { value: "96", unit: "%", label: "возвращаются" },
  ]}
/>

<Stat value="4" unit="px" label="клетка dither" note="Один размер на всех фонах" />
```

Приём из референсов владельца (Biograph, Vexel AI): сначала число, затем
подпись, затем пояснение. Цифры стоят рядом без карточек, разделённые
волосяными линиями. Жёлтым помечено только значение — акцент один.

| Проп | Тип | Описание |
| --- | --- | --- |
| `value` | `string` | Крупное значение: `30+`, `1 из 6`, `96%` |
| `unit` | `string` | Единица рядом со значением, мелким кеглем |
| `label` | `string` | Подпись под числом |
| `note` | `ReactNode` | Пояснение в одну-две строки |
| `columns` (`StatGrid`) | `2 \| 3 \| 4` | Колонок на широком экране |

Правило: цифры только настоящие. Нет данных — блок не выводится.

## Field, Input, Textarea

```tsx
<Field id="email" label="Почта" hint="Ответим в течение дня" error={errors.email}>
  <Input id="email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} />
</Field>
```

`Field` связывает подпись и сообщения через `id`: ошибка — `aria-invalid` +
`role="alert"`, подсказка — `id="<id>-hint"`. Ошибка важнее подсказки: они не
показываются одновременно.

## SectionHead

```tsx
<SectionHead
  index="04"
  label="Процесс"
  title="От смысла к форме"
  lead="Четыре шага: бриф, концепция, макет, передача."
  action={<Button variant="quiet" href="/process">Подробнее</Button>}
/>
```

Номер и имя раздела стоят на волосяной линии, заголовок — `headline-large` на
7 колонок, лид — на 5. Один и тот же ритм на всех полосах, разные тела полос.

## Band

```tsx
<Band id="work" head={<SectionHead … />}>…</Band>
```

Вертикальный ритм `clamp(6rem, 4rem + 7vw, 9.5rem)` и контейнер до 1400 px.

## SiteHeader

```tsx
<SiteHeader
  logo={<img src="/logo.svg" alt="Plus In Plus" height={28} />}
  nav={[
    { label: "Продукты", href: "/products", items: [
      { label: "Line Launcher", href: "/line-launcher", description: "Лаунчер Minecraft", badge: "v2.4" },
    ]},
    { label: "Работы", href: "/work" },
    { label: "Услуги", href: "/services" },
  ]}
  actions={<><Button variant="quiet" href="/login">Войти</Button><Button href="/contact">Обсудить проект</Button></>}
  mobileNav={<MobileNav />}
  currentPath="/work"
/>
```

| Проп | Тип | Описание |
| --- | --- | --- |
| `logo` | `ReactNode` | Знак проекта |
| `brandHref` | `string` | Ссылка знака, по умолчанию `/` |
| `nav` | `HeaderNavItem[]` | Пункты; `items` раскрывают панель |
| `actions` | `ReactNode` | Язык, корзина, вход, главное действие |
| `mobileNav` | `ReactNode` | Шторка/нижняя панель проекта |
| `currentPath` | `string` | Помечает пункт `aria-current="page"` |

Материал — `pip-glass-rail`. Раскрытие панели — `<details>`, поэтому шапка
работает без JavaScript; если нужен hover-мегаменю, проект подменяет `nav`
своей реализацией и оставляет материал из системы.

Чипов и статусов продукта в шапке нет: владелец убрал их как шум. Шапка — это
навигация и одно главное действие. Одна метка у пункта допустима, если она
сообщает факт: `badge: "Новое"` у журнала, пока свежий материал действительно
свежий. Постоянная метка «новое» врёт и потому не используется.

## SiteFooter

```tsx
<SiteFooter
  brand={<img src="/logo.svg" alt="Plus In Plus" height={24} />}
  tagline="Дизайн-студия: айдентики, сайты, вывески."
  columns={[{ title: "Услуги", links: [{ label: "Айдентика", href: "/services/brand" }] }]}
  baseline={<><span>© 2026 Plus In Plus</span><a href="/privacy">Политика конфиденциальности</a></>}
/>
```

## Раскладки-утилиты

- `.pip-stack` — вертикальный поток с шагом `--pip-stack-gap`;
- `.pip-cluster` — горизонтальный поток с переносом;
- `.pip-measure` — длина строки ~68 символов;
- `.pip-rule` — волосяная линия;
- `.pip-visually-hidden` — скрыто визуально, доступно скринридеру.

## Чего в библиотеке нет и почему

| Нет | Причина |
| --- | --- |
| `Avatar`, `Tabs`, `Accordion` | Поведение и разметка зависят от проекта; материал для них — те же токены |
| `Select`, `Dialog`, `Tooltip` | Тянут за собой поведение и зависимости; проект берёт Radix и оборачивает своими стилями |
| Иконки | Набор иконок — решение проекта, а не системы |
| Тема светлая | Бренд тёмный; светлая тема потребует второй проверки контраста |

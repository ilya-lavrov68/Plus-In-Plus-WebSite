# MD3 Compliance Audit Report

Target: главная `/` и страница лаунчера `/line-launcher` (исходники — `app/(site)`, `components/blocks/hero138.tsx`, `components/site/*-band.tsx`, `components/site/line-launcher-view.tsx`, `styles/globals.css`)
Date: 2026-11-02
Skill: `.agents/skills/material-3` (hamen/material-3-skill, commit `14385f2b`)
Overall Score: **80/100**

Аудит проведён по процедуре навыка: категории из `SKILL.md → MD3 Compliance Audit`,
проверка по исходникам, а не по скриншотам (в headless-браузере canvas-фон
отдаёт `opacity: 0`, поэтому визуальная оценка фона недостоверна).

## Scores by Category

| Category | Score | Status |
|----------------|-------|--------|
| Color tokens | 9/10 | pass |
| Typography | 9/10 | pass |
| Shape | 8/10 | pass |
| Elevation | 7/10 | pass |
| Components | 8/10 | pass |
| Layout | 8/10 | pass |
| Navigation | 7/10 | pass |
| Motion | 8/10 | pass |
| Accessibility | 8/10 | pass |
| Theming | 8/10 | pass |

## Critical Issues

Нет ни одной категории в зоне 0–3.

## Warnings

1. **Радиус карточек — `corner-large` (16px), а не `corner-medium` (12px).**
   Каталог навыка рекомендует карточкам среднюю ступень. У нас 16px — прямое
   решение владельца по эталону карточки (`docs/redesign`), ступень берётся из
   шкалы (`rounded-lg` → `--radius-lg: 16px` → `corner-large`), не из головы.
2. **Высота целей нажатия.** Кнопки и поля — 40px, строчные текстовые ссылки
   ещё ниже. WCAG 2.2 AA требует 24px, M3 рекомендует 48dp. Исключение
   осознанное: публичный сайт управляется указателем, 40px — компромисс между
   плотностью и доступностью; проверяется вручную при правках шапки.
3. **Нет expressive-пружин.** Навык описывает spring-токены M3 Expressive;
   владелец просил строгий, «jetbrains-овый» интерфейс, поэтому движение
   ограничено `standard`/`emphasized` кривыми и длительностями 50–1000 мс.

## Passing

- **Color tokens (9).** Компоненты аудируемых страниц не содержат hex-значений:
  `grep -rn '#[0-9a-f]\{3,8\}'` по ним даёт только комментарий. Все поверхности,
  текст и акцент приходят из `--md-sys-color-*`, роли собраны из брендовых
  примитивов (`primary: var(--pip-accent-signal)`), пары `on-*` подобраны по тону.
- **Typography (9).** Пятнадцать ролей M3 объявлены полным набором
  `size` / `line-height` / `tracking` / `weight`, компоненты берут роль через
  утилиты `type-display|display-medium|headline|headline-small|title|
  title-medium|body|body-medium|label`, а не набор размеров. Display и headline
  сжимаются по ширине окна тем же шагом шкалы.
- **Shape (8).** Шкала из семи ступеней плюс три expressive-значения; ступени
  совпадают с `--radius-*`, произвольные `rounded-[…]` запрещены тестом.
  Кнопки — `corner-full`, карточки — `corner-large`, медиа-рамки — `corner-extra-large`.
- **Elevation (7).** Теней нет по решению владельца, поэтому высота выражена
  тональной лестницей `surface-container-lowest…highest` (уровни 0–4) плюс
  состояния: покой → наведение → нажатие → `surface-container-highest`.
  Тест запрещает слово `shadow` в стилях и разметке.
- **Components (8).** Разметка spec-совместимая (карточка — `<article>` внутри
  ссылки, `dl` для фактов, `figure/figcaption` для кадров). `@material/web` не
  подключён осознанно: навык прямо помечает пакет как maintenance mode и
  предлагает CSS custom properties — они и используются.
- **Layout (8).** Один контейнер 1400px, вертикальный ритм `section-y`; полосы
  перестраиваются на `md`, первый экран занимает `100svh` за вычетом шапки и
  нижней навигации на телефоне.
- **Navigation (7).** Десктоп — горизонтальная шапка, телефон — нижняя панель
  (`--mobile-bottom-nav-height`), фокус и состояния заданы навигационными
  утилитами. Rail/drawer не нужны: разделов шесть.
- **Motion (8).** Полная шкала кривых (`linear`, `standard`, `standard-decelerate`,
  `standard-accelerate`, `emphasized`, `emphasized-decelerate`,
  `emphasized-accelerate`) и длительностей 50–1000 мс; `prefers-reduced-motion`
  отключает анимации, reveal и параллакс.
- **Accessibility (8).** Контраст пересчитан: подписи на карточке —
  `on-surface-variant` 6.46:1 (было `foreground/45` = 4.04:1, ниже AA), на фоне —
  7.13:1, основной текст 16.46:1, акцент на фоне 17.78:1, текст на жёлтой
  заливке 17.72:1. Фокус — `outline` 2px с отступом, не тень и не кольцо.
  `outline`-линии (2.62:1) используются только как декор, не как текст.
- **Theming (8).** Все роли — CSS custom properties на `:root`, тёмная схема
  зафиксирована; админка живёт в отдельном `.admin-md` со своей нейтральной
  палитрой и не наследует брендовый жёлтый.

## Recommended Fixes (Priority Order)

1. ~~Поднять контраст подписей~~ — сделано в этом же изменении: `foreground/40…55`
   заменены на роль `on-surface-variant` (4.04 → 6.46:1 на карточке).
2. ~~Добавить состояние нажатия~~ — сделано: карточки получили `active:`-тон,
   а не только `hover:`.
3. Довести цели нажатия до 48px в шапке и нижней навигации (отдельная задача:
   правка затрагивает навигацию всех страниц, а не только главной).
4. Если владелец захочет expressive-движение — вводить spring-токены
   (`--md-sys-motion-spring-*`) точечно на первом экране, не по всему сайту.

## Что проверяется автоматически

- `tests/design-system.test.cjs` — шкала форм, состояния, кривые и длительности,
  отступы 8dp, пятнадцать ролей типографики с четырьмя свойствами, цветовые
  роли, запрет произвольных радиусов и теней.
- `tests/site-components.test.cjs` — карточки полос: роль поверхности, ступень
  формы, отсутствие теней и обводок, реальный контент без выдуманных данных.
- `tests/skills.test.cjs` — навык `material-3` на месте: коммит, лицензия,
  шесть референсов, sha256.

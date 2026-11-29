# 02. Токены

Все значения живут в `src/styles/tokens.css`. Ниже — справочник: имя, значение,
где применять.

## Примитивы бренда

| Токен | Значение | Смысл |
| --- | --- | --- |
| `--pip-accent-signal` | `#FFFF01` | Сигнальный жёлтый: заливка главного действия, текст-сигнал, фокус |
| `--pip-accent-signal-strong` | `#E2E200` | Наведение и нажатие жёлтого |
| `--pip-accent-neutral` | `#EEEEEE` | Нейтральный светлый (текст на тёмном) |
| `--pip-ink-light` | `#0E1015` | Тёмный текст на жёлтом |
| `--pip-ink-dark` | `#EEEEEE` | Светлый текст на тёмном |
| `--pip-surface-dark` | `#110F10` | Базовая поверхность |
| `--pip-surface-gray` | `#2B292A` | Поднятая нейтральная поверхность |

## Семантика

| Токен | Значение | Применение |
| --- | --- | --- |
| `--pip-surface` | `#110F10` | Фон страницы |
| `--pip-surface-raised` | `#2B292A` | Вторичные панели вне M3-лестницы |
| `--pip-ink` | `#EEEEEE` | Основной текст |
| `--pip-ink-muted` | `rgb(238 238 238 / 64%)` | Подписи, лид, пояснения |
| `--pip-action` | жёлтый | Главное действие |
| `--pip-action-ink` | `#0E1015` | Текст на действии |
| `--pip-action-hover` | `#E2E200` | Наведение действия |
| `--pip-focus` | жёлтый | Контур фокуса |
| `--pip-line` | `rgb(238 238 238 / 18%)` | Служебная линия |
| `--pip-line-strong` | `rgb(238 238 238 / 32%)` | Линия, заметная на стекле |

## Цветовые роли M3

| Роль | Значение | Где |
| --- | --- | --- |
| `--md-sys-color-primary` | `#FFFF01` | Главное действие, номер полосы, акцент числа |
| `--md-sys-color-on-primary` | `#0E1015` | Текст на жёлтом |
| `--md-sys-color-primary-container` | `#3D3A00` | Тональный акцентный контейнер |
| `--md-sys-color-on-primary-container` | `#FFFFB0` | Текст в нём |
| `--md-sys-color-secondary` | `#EEEEEE` | Второстепенное действие |
| `--md-sys-color-surface` | `#110F10` | Фон |
| `--md-sys-color-surface-container-lowest` | `#0C0A0B` | Подвал, самый тёмный |
| `--md-sys-color-surface-container-low` | `#151314` | Поля ввода |
| `--md-sys-color-surface-container` | `#1A1819` | Панели |
| `--md-sys-color-surface-container-high` | `#1C1A1B` | Карточка (покой) |
| `--md-sys-color-surface-container-highest` | `#242122` | Карточка (наведение), тональная кнопка |
| `--md-sys-color-on-surface` | `#EEEEEE` | Основной текст (контраст 16.46:1) |
| `--md-sys-color-on-surface-variant` | `64%` | Второстепенный текст (7.13:1) |
| `--md-sys-color-outline` | `32%` | Декоративная линия (2.62:1 — не текст) |
| `--md-sys-color-outline-variant` | `14%` | Волосяные разделители |
| `--md-sys-color-error` | `#FFB4AB` | Ошибка поля |

## Формы

| Токен | Значение | Применение |
| --- | --- | --- |
| `corner-extra-small` | 4 | Метки, чипы |
| `corner-small` | 8 | Поля ввода |
| `corner-medium` | 12 | Кнопки, бейджи-контейнеры |
| `corner-large` | 16 | Карточки, стеклянные панели |
| `corner-large-increased` | 20 | Крупные панели |
| `corner-extra-large` | 28 | Медиа-рамки, полотна |
| `corner-full` | 999 | Пилюли, точки |

## Типографика

Пятнадцать ролей. В разметке — классы `pip-type-*`, значения — токены.

| Роль | Размер | Интерлиньяж | Вес | Класс |
| --- | --- | --- | --- | --- |
| display-large | `clamp(44px, 11.2vw, 144px)` | 0.9 | 500 | `.pip-type-display` |
| display-medium | `clamp(40px, 7vw, 88px)` | 0.95 | 500 | `.pip-type-display-medium` |
| display-small | `clamp(36px, 5.4vw, 56px)` | 1 | 500 | `.pip-type-display-small` |
| headline-large | `clamp(32px, 4.4vw, 52px)` | 1.05 | 500 | `.pip-type-headline` |
| headline-medium | `clamp(28px, 3.4vw, 36px)` | 1.15 | 500 | `.pip-type-headline-medium` |
| headline-small | 24px | 1.25 | 500 | `.pip-type-headline-small` |
| title-large | 22px | 1.3 | 500 | `.pip-type-title` |
| title-medium | 16px | 1.4 | 500 | `.pip-type-title-medium` |
| title-small | 14px | 1.4 | 500 | `.pip-type-title-small` |
| body-large | 16px | 1.65 | 400 | `.pip-type-body` |
| body-medium | 14px | 1.6 | 400 | `.pip-type-body-medium` |
| body-small | 12px | 1.5 | 400 | `.pip-type-body-small` |
| label-large | 14px | 1.4 | 500 | `.pip-type-label` |
| label-medium | 12px | 1.3 | 500 | `.pip-type-label-medium` |
| label-small | 11px | 1.4 | 400 + регистр | `.pip-type-label-small` |

Шрифты: `--pip-font-heading` (Geist) и `--pip-font-body` (Inter). Обе гарнитуры
подключены в сайте с кириллицей; в другом проекте достаточно переопределить две
переменные.

## Движение

| Токен | Значение |
| --- | --- |
| `--md-sys-motion-easing-standard` | `cubic-bezier(0.2, 0, 0, 1)` |
| `--md-sys-motion-easing-emphasized` | `cubic-bezier(0.05, 0.7, 0.1, 1)` |
| `--md-sys-motion-duration-short4` | 200 ms |
| `--md-sys-motion-duration-medium2` | 300 ms |
| `--md-sys-motion-duration-long2` | 500 ms |

Правило: смена тона и цвета — `short4`, раскрытие панели — `medium2`, крупные
переходы — `long2`. Дольше 600 ms в интерфейсе не используется; анимации
выключены при `prefers-reduced-motion`.

## Отступы

Сетка 8: 4, 8, 12, 16, 24, 32, 48, 64. Первый шаг 4 px — только для плотных
подписей и иконок.

## Стекло

| Токен | Значение | Смысл |
| --- | --- | --- |
| `--pip-glass-tint` | `17 15 16` | RGB-каналы тона |
| `--pip-glass-alpha` | 0.66 | Рабочая панель |
| `--pip-glass-alpha-strong` | 0.78 | Шапка, шторки |
| `--pip-glass-alpha-quiet` | 0.5 | Декоративные полотна |
| `--pip-glass-blur` | 24px | Размытие |
| `--pip-glass-saturate` | 1.1 | Насыщенность |
| `--pip-glass-fallback-alpha` | 0.94 | Без `backdrop-filter` |
| `--pip-glass-hairline` | `rgb(255 255 255 / 14%)` | Линия рейки |

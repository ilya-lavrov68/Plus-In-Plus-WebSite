const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");

/**
 * Решения владельца из итерации «Butter Cream»: акцент, форма, площадь
 * градиента, шапка с мега-панелью, подвал на страницах продукта, спокойная
 * прокрутка и сайдбар кабинета с группами-дропдаунами.
 */

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const exists = (file) => fs.existsSync(path.join(root, file));

const tokens = read("packages/design-system/src/styles/tokens.css");
const globals = read("styles/globals.css");
const glass = read("packages/design-system/src/styles/glass.css");

test("акцент — фисташковый, Butter Cream остаётся знаком", () => {
  // Решение владельца: акцент берём у Liner (#DCF4CA), крем остаётся тоном
  // знака и градиентов.
  assert.match(tokens, /--pip-pistachio: #dcf4ca/, "акцент объявлен примитивом");
  // Владелец (итерация 35): наведение — та же фисташка, только темнее.
  assert.match(tokens, /--pip-pistachio-strong: #bfd6ad/, "наведение темнит фисташку");
  assert.match(tokens, /--pip-ink-on-accent: #10140d/, "текст на акценте — тёмный");
  assert.match(tokens, /--pip-accent-signal: #dcf4ca/, "сигнал сайта — фисташковый");
  assert.match(tokens, /--pip-accent-signal-strong: #bfd6ad/, "сигнал при наведении тем же оттенком");
  assert.match(tokens, /--pip-ink-light: #10140d/, "текст на акценте — тот же тёмный");
  assert.match(tokens, /--pip-butter-cream: #f4e4b8/, "крем остался примитивом знака");
  assert.match(tokens, /--pip-canvas: #000000/, "холст — чистый чёрный, как у Liner");
  assert.match(tokens, /--pip-elevated: #141414/, "поднятая поверхность — #141414");
  assert.match(tokens, /--pip-panel: #1a1a1a/, "панель — #1A1A1A");
  assert.doesNotMatch(tokens, /#ffff01/i, "кислотного жёлтого в системе больше нет");

  // Роли приложения читают акцент, а не своё значение.
  assert.match(globals, /--ring: 95 58% 87%/, "фокусное кольцо фисташковое");
  assert.match(globals, /--md-primary: var\(--pip-accent-signal\)/, "акцент кабинета — тот же сигнал");
  assert.match(globals, /--md-on-primary: var\(--pip-soft-ink\)/, "текст на акценте кабинета тёмный");
});

test("форма: капсул в интерфейсе нет, капсула осталась только аватару", () => {
  // Ни одной пилюли вне «настоящих кругов»: точек, аватаров, переключателей
  // и дорожек прогресса. Чипы, ярлыки, кнопки и фильтры — по шкале радиусов.
  // `h-[2px]` — такая же дорожка-показатель, как `h-[2.2px]`: шкала свежести
  // в виджете журнала. Пилюлей её делает только радиус, а не высота.
  const allowCircle = /size-1\b|size-1\.5|size-2\.5|size-25|user-avatar|ui\/avatar|ui\/switch|cookie-banner|cart-icon|mobile-bottom-nav|h-\[2\.2px\]|h-\[2px\]|admin-meter|story-timeline|rounded-full bg-destructive|animate-pulse|size-7 shrink-0 place-items-center|grid size-7|product-frame\.tsx|product-demo\.tsx|site-frame\.tsx/;
  const walk = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return walk(full);
      if (!/\.(tsx)$/.test(entry.name)) return [];
      return [full];
    });
  const offenders = [];
  for (const file of [...walk(path.join(root, "components")), ...walk(path.join(root, "app\/(site)"))]) {
    const relative = path.relative(root, file).replaceAll("\\", "/");
    if (allowCircle.test(relative)) continue;
    read(relative)
      .split("\n")
      .forEach((line, index) => {
        if (!line.includes("rounded-full")) return;
        if (allowCircle.test(line)) return;
        offenders.push(`${relative}:${index + 1}`);
      });
  }
  assert.deepEqual(offenders, [], "пилюли остались только у настоящих кругов");

  assert.match(tokens, /--md-sys-shape-corner-avatar: 999px/, "капсула вынесена отдельным именем");
  const adminBlock = globals.slice(globals.indexOf(".admin-md {"));
  assert.doesNotMatch(adminBlock, /border-radius: 999px/, "в кабинете нет пилюль");
  assert.doesNotMatch(adminBlock, /border-radius: 1\.625rem/, "у панелей больше нет «мягких» 26 px");

  const components = read("packages/design-system/src/styles/components.css");
  assert.doesNotMatch(components, /\.pip-badge \{[^}]*corner-full/, "метка — не таблетка");
});

test("поле снято: фон рисует только шейдер", () => {
  // Итерация 21: круговые градиенты и CSS-свечения убраны, поэтому поле
  // страниц удалено целиком — вместе с реестром пресетов и дрейфом.
  assert.equal(
    fs.existsSync(path.resolve(__dirname, "..", "lib/gradient-fields.ts")),
    false,
    "реестр пресетов поля удалён",
  );
  assert.equal(
    fs.existsSync(path.resolve(__dirname, "..", "components/site/gradient-field.tsx")),
    false,
    "компонент поля удалён",
  );
  assert.doesNotMatch(globals, /pip-field-drift/, "дрейф поля удалён из темы");

  // Зоны остались типом: по нему подписывается слой шейдера.
  const palette = read("lib/glow-palette.ts");
  const presets = [...palette.matchAll(/^  \| "([a-z]+)"/gm)].map((match) => match[1]).sort();
  assert.deepEqual(
    presets,
    ["contact", "hero", "journal", "legal", "product", "quiet", "services", "studio", "work"],
    "восемь страниц плюс тихий пресет",
  );
});

test("свет собран из красок студии, без кислотного жёлтого и белого", () => {
  const palette = read("lib/glow-palette.ts");
  for (const paint of ["#F4E4B8", "#6B4A2F", "#A0B2CF", "#2B292A"]) {
    assert.ok(palette.toUpperCase().includes(paint), `краска студии на месте: ${paint}`);
  }
  assert.doesNotMatch(palette, /#ffff01/i, "кислотного жёлтого нет");
  assert.doesNotMatch(palette, /#fff\b|#ffffff|255, 255, 255/i, "белого в палитре нет");

  // Краску рисует материал темы: линейные переливы и вуаль с размытием.
  const aurora = read("components/site/aurora-layer.tsx");
  assert.match(aurora, /pip-aurora/, "подложка — материал темы, а не локальный стиль");
  assert.match(aurora, /pip-aurora-veil/, "поверх краски лежит вуаль с размытием");
  assert.doesNotMatch(aurora, /radial-gradient|conic-gradient/, "круговых градиентов нет");
});

test("мега-панель — силуэт стекла, а не набор объектов", () => {
  const navbar = read("components/blocks/navbar10.tsx");
  const glass = read("packages/design-system/src/styles/glass.css");

  // Панель открывается состоянием шапки, а не порталом Radix.
  assert.match(navbar, /const megaOpen = openSection === MEGA_VALUE/, "панель открывается состоянием шапки");
  assert.doesNotMatch(navbar, /NavigationMenuContent|NavigationMenuViewport/, "Radix-портал больше не используется");

  // Владелец (итерация 35): «нужно сделать морфинг canvas или что-то подобное,
  // иначе выглядит как наложение объектов друг на друга». Стекло шапки и листа
  // — один слой с силуэтом: `clip-path` из `lib/header-shape.ts`.
  assert.match(navbar, /className="pip-header-glass"/, "стекло шапки — один слой");
  assert.match(
    navbar,
    /style=\{geometry\.width > 0 \? \{ clipPath: headerClip \} : undefined\}/,
    "форму задаёт силуэт, а до первого замера — обычная полоса шапки",
  );
  assert.match(
    navbar,
    /megaOpen && geometry\.panelHeight > 0[\s\S]{0,320}headerShapeClip\(\{/,
    "открытая форма собирается из геометрии листа",
  );
  assert.match(
    navbar,
    /: headerRectClip\(\{ width: geometry\.width, height: geometry\.height \}\)/,
    "закрытая форма — полоса шапки",
  );
  assert.match(navbar, /import \{ headerRectClip, headerShapeClip \} from "@\/lib\/header-shape"/, "геометрия морфа — в своём модуле");
  assert.match(navbar, /const filletRadius = 14|filletRadius: 14/, "выгиб стыка — 14 px");
  assert.match(navbar, /bottomRadius: 16/, "нижние углы листа — 16 px");

  // Второго объекта нет: ни наплывов, ни массы, ни воротника.
  assert.doesNotMatch(navbar, /pip-notch|pip-mega-collar|className="pip-goo|pip-unfurl/, "лишних слоёв нет");
  assert.doesNotMatch(navbar, /<filter id="pip-goo"|feGaussianBlur|feColorMatrix/, "gooey-фильтра нет: стыка нет");
  assert.doesNotMatch(navbar, /setGooVisible|gooVisible|pip-goo-drain/, "JS-расписания массы нет");
  assert.doesNotMatch(glass, /pip-notch|pip-mega-collar|pip-goo|pip-unfurl/, "сварки и наплывов в системе нет");
  assert.doesNotMatch(navbar, /maskSize|maskPosition|maskComposite/, "масок нет: силуэт — это clip-path");
  assert.doesNotMatch(glass, /999px/, "огромной тени, обрезанной квадратом, нет");

  // Один backdrop-filter на всю шапку и лист.
  assert.match(
    glass,
    /\.pip-header-glass \{[\s\S]{0,900}backdrop-filter: blur\(var\(--pip-glass-blur\)\) saturate\(var\(--pip-glass-saturate\)\)/,
    "стекло шапки — тот же рецепт системы",
  );
  assert.match(
    glass,
    /\.pip-header-glass\[data-open="true"\] \{\s*height: calc\(var\(--pip-header-height[^)]*\) \+ var\(--pip-mega-height, 0px\)\);/,
    "открытое стекло равно шапке плюс листу",
  );
  assert.match(
    glass,
    /\.pip-header-glass \{[\s\S]{0,900}transition:\s*height 200ms var\(--pip-motion-jelly\),\s*clip-path 200ms var\(--pip-motion-jelly\)/,
    "высота и силуэт морфятся одной кривой",
  );
  assert.match(
    glass,
    /\.pip-header-glass \{[\s\S]{0,900}min-height: var\(--pip-header-height, 4rem\)/,
    "кромка шапки не подпрыгивает на закрытии: высота не ниже 4rem",
  );

  // Телефон и планшет: тело шапки ничего не обрезает, иначе выпадающие меню
  // строки шапки (язык, счёт) срезались по высоте 4rem.
  const body = glass.slice(glass.indexOf(".pip-header-body {"), glass.indexOf(".pip-header-glass {"));
  assert.doesNotMatch(body, /overflow:\s*hidden/, "тело шапки не режет выпадающие меню");

  // Лист обрезает только своё содержимое и раскрывается по высоте.
  const sheet = glass.slice(glass.indexOf(".pip-mega {"), glass.indexOf(".pip-mega-sheet {"));
  assert.match(sheet, /height: 0;/, "закрытый лист схлопнут");
  assert.match(sheet, /overflow: hidden;/, "лист обрезает своё содержимое");
  assert.match(
    glass,
    /\.pip-mega\[data-open="true"\] \{\s*height: var\(--pip-mega-height, 0px\);/,
    "открытый лист равен своей высоте",
  );

  // Содержимое и состояния.
  assert.match(navbar, /aria-hidden=\{!megaOpen\}/, "закрытый лист не читается скринридером");
  assert.match(navbar, /inert=\{!megaOpen\}/, "закрытый лист не ловит фокус и указатель");
  assert.match(
    navbar,
    /id="header-mega-panel"[\s\S]{0,600}className="container"[\s\S]{0,200}className="pip-mega-sheet"/,
    "содержимое листа выровнено по сетке контента",
  );
  assert.match(navbar, /data-lifted=\{megaOpen \? "true" : "false"\}/, "волосок гаснет вместе с листом");
  assert.match(navbar, /top-\[var\(--pip-header-height\)\] h-px bg-white\/\[0\.08\]/, "волосок на границе шапки");

  // Геометрия — из раскладки, а не из констант.
  assert.match(navbar, /const sheetRef = useRef<HTMLDivElement \| null>\(null\)/, "лист измеряется ссылкой");
  assert.match(navbar, /const rowRef = useRef<HTMLDivElement \| null>\(null\)/, "строка шапки измеряется ссылкой");
  assert.match(navbar, /new ResizeObserver\(measure\)/, "геометрию отдаёт ResizeObserver");
  assert.match(navbar, /panelLeft: sheetRect \? Math\.round\(sheetRect\.left - bodyRect\.left\) : 0/, "края листа — из раскладки");

  // Запасные режимы.
  assert.match(
    glass,
    /@media \(prefers-reduced-motion: reduce\) \{\s*\.pip-header-glass \{\s*transition: none;/,
    "без движения морф выключен",
  );
  assert.match(
    glass,
    /prefers-reduced-transparency: reduce[\s\S]{0,400}\.pip-header-glass/,
    "без прозрачности стекло становится плотным",
  );
});

test("кнопка главного действия при наведении только темнеет", () => {
  const tokens = read("packages/design-system/src/styles/tokens.css");
  const variants = read("components/ui/button-variants.ts");

  // Владелец (итерация 35): «кнопки фисташкового цвета должны просто темнеть,
  // а не меняться на тот цвет, что предлагался раньше». Прежняя ступень
  // #c4e8a8 была насыщеннее акцента и читалась сменой цвета.
  assert.match(tokens, /--pip-accent-signal: #dcf4ca/, "заливка — фисташка");
  assert.match(tokens, /--pip-accent-signal-strong: #bfd6ad/, "наведение — та же фисташка темнее");
  assert.doesNotMatch(
    tokens.slice(tokens.indexOf("--pip-pistachio:"), tokens.indexOf("--pip-ink-on-accent:")),
    /#e2e200|#ffff01/i,
    "жёлтого наведения в палитре нет",
  );
  for (const variant of ["default", "primary", "cta"]) {
    const match = variants.match(new RegExp(`\\b${variant}:\\s*"([^"]*)"`));
    assert.ok(match, `не найден вариант ${variant}`);
    assert.match(match[1], /hover:bg-brand-signal-strong/, `${variant}: наведение темнит заливку`);
  }
  assert.match(
    variants.slice(variants.indexOf("headerButtonVariants"), variants.indexOf("defaultVariants", variants.indexOf("headerButtonVariants"))),
    /hover:bg-brand-signal-strong/,
    "кнопка шапки темнеет так же",
  );
});

test("виджет журнала в шапке — спокойный блок без автолистания", () => {
  const news = read("components/site/header-news.tsx");
  // Таймер есть, но он двигает только возраст материала: сам список не
  // перелистывается и не меняется под курсором.
  assert.doesNotMatch(news, /setIndex|activeIndex|DURATION|animationPlayState/, "автолистания нет");
  assert.match(news, /NEWS_TIMER_INTERVAL_MS/, "отсчёт времени идёт по таймеру");
  assert.doesNotMatch(news, /HazeSurface|hazeglow/, "у виджета нет анимированного поля");
  assert.match(news, /divide-y/, "строки разделены волосяными линиями");
  assert.match(news, /slice\(0, 3\)/, "показывается не больше трёх материалов");
  assert.doesNotMatch(news, /MediaPlaceholder/, "заглушки вместо превью нет");
});

test("подвал стоит везде, а «Расскажите о задаче» — не на продукте", () => {
  const layout = read("app/(site)/layout.tsx");

  assert.match(layout, /<Footer \/>/, "подвал стоит на всех страницах");
  assert.match(
    layout,
    /const isProductPage =\s*pathname === "\/line-launcher"/,
    "страницы продукта определены по адресу",
  );
  assert.match(
    layout,
    /isProductPage \? null : <ClosingBand/,
    "полоса «Расскажите о задаче» на продукте не рендерится",
  );
  assert.match(read("lib/request-pathname.ts"), /x-pip-pathname/, "адрес приходит из прокси");
  // Языковой сегмент не должен возвращать полосу на /ru/line-launcher.
  assert.match(read("lib/request-pathname.ts"), /export function stripLocale/, "адрес нормализуется без языка");
  assert.match(read("lib/request-pathname.ts"), /if \(!isLocale\(first\)\) return pathname/, "язык снимается только если он есть");
  assert.match(read("proxy.ts"), /headers\.set\("x-pip-pathname", pathname\)/, "прокси кладёт адрес в заголовок");
});

test("прокрутка не мигает: стекло теряет blur только на время движения", () => {
  const scroll = read("components/site/motion/scroll-glass.tsx");
  assert.match(scroll, /dataset\.scrolling = "1"/, "движение помечается на <html>");
  assert.match(scroll, /\{ passive: true \}/, "слушатель прокрутки пассивный");
  assert.match(scroll, /140/, "пометка снимается после остановки");

  assert.match(
    glass,
    /html\[data-scrolling="1"\] \.pip-glass-lift[\s\S]{0,120}backdrop-filter: none/,
    "во время прокрутки размытие выключено",
  );
  // Шапки это не касается: она плоская и размытия не держит вовсе.
  assert.doesNotMatch(glass, /pip-glass-rail/, "стеклянной рейки шапки в системе нет");
  assert.match(glass, /transform: translateZ\(0\)/, "стекло живёт на своём слое");
  assert.match(read("app/providers.tsx"), /<ScrollGlass \/>/, "наблюдатель подключён на сайте");
});

test("кабинет: простой сайдбар с группами-дропдаунами", () => {
  const rail = read("components/admin/shell/admin-rail.tsx");

  assert.match(rail, /aria-expanded=\{isExpanded\}/, "группа — кнопка-дропдаун");
  assert.match(rail, /aria-controls=\{`admin-group-\$\{section.key\}`\}/, "раскрытая группа связана с кнопкой");
  assert.match(rail, /const expandedKey = manualKey === null/, "активная группа раскрыта по умолчанию");
  assert.doesNotMatch(rail, /SectionDock|AdminDock/, "иконного дока и второй колонки больше нет");
  assert.match(rail, /aria-current=\{isActiveSection \? "page"/, "активный раздел помечен для скринридера");

  const layout = read("app/(admin)/admin/layout.tsx");
  assert.match(layout, /<AdminRail/, "панель собирается одним сайдбаром");
  assert.doesNotMatch(layout, /dockLabel=\{/, "подпись дока больше не передаётся");
});

test("витрина работ: крупный кадр и миниатюры вместо лестницы", () => {
  const showcase = read("components/site/work-showcase.tsx");
  assert.match(showcase, /aria-pressed/, "выбор работы доступен скринридеру");
  assert.match(showcase, /setActiveIndex/, "витрина переключает крупный кадр");
  assert.match(showcase, /h-auto w-full/, "кадр не обрезается");
  assert.doesNotMatch(showcase, /lg:col-span-7|lg:mt-20/, "лестницы из карточек больше нет");
  assert.match(read("components/site/work-band.tsx"), /<WorkShowcase/, "полоса отдаёт витрину отдельному компоненту");
  // По умолчанию выбирается работа с готовым кадром, а не пустой слот.
  assert.match(
    showcase,
    /const withCover = items\.findIndex\(\(item\) => item\.hasCover\)/,
    "витрина открывается на работе с кадром",
  );
});

test("заказы: история шагов и рабочая кнопка «что дальше»", () => {
  const page = read("app/(admin)/admin/orders/page.tsx");
  const actions = read("app/(admin)/admin/orders/actions.ts");
  const timeline = read("components/admin/orders/status-timeline.tsx");

  // Таймлайн — история, а не строка «что дальше»: шаги строятся из журнала.
  assert.match(page, /<OrderTimeline/, "карточка заказа показывает историю шагов");
  assert.match(page, /listOrderTimeline\(selected\.id\)/, "история читается по выбранному заказу");
  assert.match(timeline, /activity_logs|AdminOrderEvent/, "источник шагов — журнал активности");
  assert.match(timeline, /labels\.statuses\[event\.title\]/, "подпись статуса берётся из словаря, а не из базы");

  // Кнопки «что дальше» шлют своё поле: дубль `status` перекрывался селектом,
  // и переход статуса не срабатывал вовсе.
  assert.match(page, /name="nextStatus"/, "у кнопки перехода своё поле");
  assert.match(actions, /formData\.get\("nextStatus"\) \?\? formData\.get\("status"\)/, "экшен читает оба поля");

  // Ожидание на главной кнопке шторки: форма в полёте помечена, кнопка гаснет.
  const sheet = read("components/admin/shell/admin-sheet.tsx");
  assert.match(sheet, /data-sheet-primary/, "кнопка шторки помечена для состояния ожидания");
  assert.match(sheet, /data-sheet-busy/, "у кнопки есть индикатор ожидания");
  assert.match(
    read("styles/globals.css"),
    /\.admin-sheet:has\(form\[aria-busy="true"\]\) \[data-sheet-primary\]/,
    "состояние формы переносится на кнопку через :has()",
  );
});

test("очередь заказов: массовые действия с честными правилами", () => {
  const list = read("components/admin/shell/list-column.tsx");
  const page = read("app/(admin)/admin/orders/page.tsx");
  const actions = read("app/(admin)/admin/orders/actions.ts");

  // Отметка строк и подвал действий появляются только при выборе.
  assert.match(list, /export interface ListBulk/, "массовые действия описаны типом");
  assert.match(list, /selected\.length > 0/, "подвал не занимает место, пока ничего не отмечено");
  assert.match(list, /name="orderIds"/, "отмеченные заказы уходят в форму скрытыми полями");
  assert.match(list, /<AdminSubmit/, "кнопки пачки показывают ожидание");

  // Пачка использует те же правила статусов: недопустимый переход пропускается.
  assert.match(actions, /export async function bulkOrderStatus/, "есть серверный экшен пачки");
  assert.match(actions, /for \(const orderId of ids\)/, "каждый заказ обрабатывается отдельно");
  assert.match(actions, /OrderRuleError[\s\S]{0,120}continue/, "недопустимый переход не ломает пачку");
  assert.match(page, /action: bulkOrderStatus/, "страница подключает экшен к колонке");
  assert.match(page, /value: "negotiating"/, "«в работу» — переход, разрешённый из открытых статусов");
  assert.match(page, /value: "cancelled"/, "«отменить» рядом");
  assert.doesNotMatch(page, /value: "in_progress", label: t\.orders\.bulk/, "платный переход не предлагается пачкой");
});

test("задачи: доска по статусам рядом с календарём", () => {
  const board = read("components/admin/tasks/task-board.tsx");
  const page = read("app/(admin)/admin/tasks/page.tsx");
  const actions = read("app/(admin)/admin/tasks/actions.ts");
  const nav = read("app/(admin)/admin/layout.tsx");

  // Три колонки из тех же статусов, что и в словаре/схеме.
  assert.match(board, /TASK_STATUSES\.map/, "колонки строятся из списка статусов");
  assert.match(board, /aria-label=\{t\.statuses\[status\]\}/, "колонка подписана для скринридера");
  assert.doesNotMatch(board, /draggable|onDragStart/, "нет перетаскивания: оно недоступно с клавиатуры");
  assert.match(board, /action=\{toggleTaskAction\}/, "переход статуса — серверная операция");
  assert.match(board, /name="status"/, "кнопка несёт целевой статус");
  assert.match(board, /overdue/, "просроченный срок подсвечивается");

  // Вид живёт в адресе: ссылки его сохраняют, шторка не выбрасывает в календарь.
  assert.match(page, /params\.board === "1"/, "доска включается адресом");
  assert.match(page, /const suffix =[\s\S]{0,120}board \? "&board=1"/, "вид переносится во все ссылки");
  assert.match(page, /<TaskBoard/, "страница рендерит доску");
  assert.match(page, /aria-current=\{board \? "page" : undefined\}/, "выбранный вид отмечен");
  assert.match(nav, /\/admin\/tasks\?board=1/, "доска есть в навигации кабинета");

  // Переход статуса пишется в журнал: в доске он в один клик.
  assert.match(actions, /action: "task\.status_changed"/, "смена статуса задачи попадает в журнал");
});

test("каталог и контент: серверные таблицы с поиском и страницами", () => {
  const tools = read("components/admin/shell/table-tools.tsx");
  const queries = read("lib/admin-queries.ts");
  const products = read("app/(admin)/admin/products/page.tsx");
  const posts = read("app/(admin)/admin/posts/page.tsx");

  // Поиск — обычный GET: работает до гидрации и пересылается ссылкой.
  assert.match(tools, /export function TableSearch/, "есть поиск");
  assert.match(tools, /<form action=\{action\}/, "поиск отправляется формой, без клиентского состояния");
  assert.match(tools, /hidden\.map|Object\.entries\(hidden\)/, "фильтр сохраняется при новом поиске");
  assert.match(tools, /export function TableTabs/, "есть вкладки-фильтры");
  assert.match(tools, /aria-current=\{tab\.active \? "page"/, "активная вкладка отмечена");
  assert.match(tools, /export function TablePager/, "есть переход по страницам");

  // Данные режет серверная функция, а не страница.
  assert.match(queries, /export function sliceTable/, "разбиение на страницы — в lib");
  assert.match(queries, /toLocaleLowerCase\(\)/, "поиск учитывает регистр кириллицы");
  assert.match(queries, /facets\[key\] \+= 1/, "счётчики вкладок считаются по поиску");
  assert.match(queries, /Math\.min\(Math\.max\(Math\.trunc\(query\.page/, "страница не уезжает за пределы списка");
  assert.match(products, /getProducts\(\{ search: q, status, page \}\)/, "товары фильтруются на сервере");
  assert.match(posts, /getPosts\(\{ search: q, status, page \}\)/, "статьи тоже");
  assert.doesNotMatch(products, /getProducts\(\)/, "страница не тянет весь список");
  assert.match(products, /searchParams/, "запрос приходит из адреса");
  assert.match(products, /t\.table\.notFound/, "пустой результат поиска отличается от пустой базы");
});

test("товары: правка в шторке поверх списка, отдельных страниц нет", () => {
  const page = read("app/(admin)/admin/products/page.tsx");
  const form = read("components/admin/products/product-form.tsx");
  const sheet = read("components/admin/shell/admin-sheet.tsx");
  const actions = read("app/(admin)/admin/products/actions.ts");

  // Шторка открывается из адреса и живёт рядом со списком.
  assert.match(page, /params\.product/, "правка включается параметром адреса");
  assert.match(page, /const isNew = sheet === "new"/, "создание — тоже шторка");
  assert.match(page, /<AdminSheet/, "список рендерит шторку");
  assert.match(page, /returnTo=\{listHref\}/, "форма помнит, откуда её открыли");
  assert.match(page, /cancelHref=\{listHref\}/, "«Отмена» убирает параметр из адреса");
  assert.ok(!exists("app/(admin)/admin/products/new/page.tsx"), "страницы создания больше нет");
  assert.ok(!exists("app/(admin)/admin/products/[id]/page.tsx"), "карточки отдельной страницей больше нет");

  // Главная кнопка — внутри формы: внешняя кнопка шторки не отправляла
  // серверное действие на этой странице (проверено замером).
  assert.match(form, /<AdminSubmit idle=\{t\.table\.save\}/, "«Сохранить» стоит внутри формы");
  assert.match(form, /name="returnTo"/, "адрес возврата уходит вместе с формой");

  // Возврат в список с сохранением поиска и фильтра.
  assert.match(actions, /returnTo\(formData, "\/admin\/products"\)/, "адрес возврата проверяется");
  assert.match(read("lib/admin-return.ts"), /raw === section \|\| raw\.startsWith\(`\$\{section\}\?`\)/, "принимаются только пути этого раздела");
  assert.match(actions, /withParams\(back, \{ product: id, saved: "1" \}\)/, "успех ведёт в шторку того же товара");

  // Шторка умеет закрываться ссылкой.
  assert.match(sheet, /cancelHref\?: string/, "у шторки есть адрес отмены");
  assert.match(sheet, /<Link href=\{cancelHref\}/, "отмена ведёт по ссылке, когда адрес задан");
});

test("материалы: правка и галерея в шторке поверх списка", () => {
  const page = read("app/(admin)/admin/posts/page.tsx");
  const form = read("components/admin/posts/post-form.tsx");
  const actions = read("app/(admin)/admin/posts/actions.ts");

  assert.match(page, /params\.post/, "шторка включается параметром адреса");
  assert.match(page, /const isNew = sheet === "new"/, "создание — тоже шторка");
  assert.match(page, /listGallery\(sheet\)/, "галерея читается вместе со списком");
  assert.match(page, /cancelHref=\{listHref\}/, "«Отмена» убирает параметр из адреса");
  assert.ok(!exists("app/(admin)/admin/posts/new/page.tsx"), "страницы создания больше нет");
  assert.ok(!exists("app/(admin)/admin/posts/[id]/page.tsx"), "карточки отдельной страницей больше нет");

  // Две формы: текст и галерея. У каждой своя кнопка внутри формы.
  assert.match(form, /export function PostForm/, "есть форма материала");
  assert.match(form, /export function PostGalleryForm/, "есть отдельная форма галереи");
  assert.equal(form.match(/<AdminSubmit idle=\{t\.table\.save\}/g)?.length, 2, "кнопки сохранения внутри обеих форм");

  assert.match(actions, /returnTo\(formData, "\/admin\/posts"\)/, "адрес возврата проверяется");
  assert.match(actions, /withParams\(back, \{ post: id, saved: "1" \}\)/, "успех ведёт в шторку того же материала");
  assert.match(actions, /withParams\(back, \{ post: "new", error:/, "ошибка создания возвращает в пустую шторку");
});

test("услуги: таблица и шторка вместо отдельных страниц", () => {
  const page = read("app/(admin)/admin/services/page.tsx");
  const form = read("components/admin/services/service-form.tsx");
  const actions = read("app/(admin)/admin/services/actions.ts");
  const queries = read("lib/admin-queries.ts");

  assert.match(queries, /export async function getServices\(query: AdminTableQuery/, "каталог услуг режется на сервере");
  assert.match(page, /params\.service/, "шторка включается параметром адреса");
  assert.match(page, /const isNew = sheet === "new"/, "создание — тоже шторка");
  assert.match(page, /cancelHref=\{listHref\}/, "«Отмена» убирает параметр из адреса");
  assert.ok(!exists("app/(admin)/admin/services/new/page.tsx"), "страницы создания больше нет");
  assert.ok(!exists("app/(admin)/admin/services/[id]/page.tsx"), "карточки отдельной страницей больше нет");

  assert.match(form, /<AdminSubmit idle=\{t\.table\.save\}/, "«Сохранить» внутри формы");
  assert.match(form, /name="returnTo"/, "адрес возврата уходит с формой");
  assert.match(actions, /returnTo\(formData, "\/admin\/services"\)/, "принимаются только пути кабинета услуг");
  assert.match(actions, /withParams\(back, \{ service: id, saved: "1" \}\)/, "успех ведёт в шторку той же услуги");
});

test("медиатека: поиск, страницы и удаление с ожиданием", () => {
  const page = read("app/(admin)/admin/media/page.tsx");
  const actions = read("app/(admin)/admin/media/actions.ts");
  const ignore = read(".gitignore");

  assert.match(page, /searchParams/, "поиск и страница приходят из адреса");
  assert.match(page, /toLocaleLowerCase\(\)/, "поиск не зависит от регистра кириллицы");
  assert.match(page, /PAGE_SIZE/, "список разбит на страницы");
  assert.match(page, /t\.media\.notFound/, "пустой результат поиска отличается от пустой медиатеки");
  assert.match(page, /<AdminSubmit[\s\S]{0,160}busy=\{t\.media\.deleting\}/, "удаление показывает ожидание");
  assert.match(page, /name="returnTo"/, "адрес выборки уходит с формой удаления");
  assert.match(page, /target="_blank"/, "картинка ведёт на сам файл");

  assert.match(actions, /returnTo\(formData, "\/admin\/media"\)/, "возврат только в медиатеку");
  assert.match(actions, /withParams\(back, \{ deleted: "1" \}\)/, "после удаления человек остаётся в той же выборке");

  // Загруженные файлы не должны попадать в репозиторий.
  assert.match(ignore, /\/public\/uploads\/media\/\*/, "медиафайлы игнорируются гитом");
});

test("фаза 5: у каждой админской кнопки есть состояние ожидания", () => {
  const adminFiles = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
      const relative = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walk(relative);
      else if (entry.name.endsWith(".tsx")) adminFiles.push(relative);
    }
  };
  walk("app/(admin)");
  walk("components/admin");

  // Голые submit-кнопки остались только в самих примитивах ожидания.
  const offenders = adminFiles.filter((file) => {
    if (file.endsWith("pending.tsx") || file.endsWith("admin-sheet.tsx") || file.endsWith("table-tools.tsx")) return false;
    return /<button[^>]*type="submit"/.test(read(file));
  });
  assert.deepEqual(offenders, [], "кнопки без отклика остались");

  // Те места, где отклик нельзя было показать иначе, переведены на AdminSubmit.
  assert.match(read("components/admin/shell/order-reply.tsx"), /<AdminSubmit[\s\S]{0,120}busy=\{labels\.saving\}/, "ответ клиенту показывает ожидание");
  assert.match(read("app/(admin)/admin/settings/page.tsx"), /<AdminSubmit[\s\S]{0,160}formAction=\{testNotifications\}/, "проверка уведомлений показывает ожидание");
  assert.match(read("app/(admin)/admin/studio-products/page.tsx"), /<AdminSubmit[\s\S]{0,120}busy=\{t\.common\.saving\}/, "публикация продукта показывает ожидание");
  assert.match(read("app/(admin)/admin/tasks/page.tsx"), /<AdminSubmit[\s\S]{0,120}busy=\{t\.tasks\.saving\}/, "удаление задачи показывает ожидание");
});

test("фаза 5: пустые состояния объясняют себя", () => {
  const empty = read("components/admin/shell/empty-state.tsx");
  assert.match(empty, /export function AdminEmpty/, "есть блок пустого состояния");
  assert.match(empty, /export function AdminTableEmpty/, "есть строка для таблиц");

  for (const file of [
    "app/(admin)/admin/accounts/page.tsx",
    "app/(admin)/admin/activity/page.tsx",
    "app/(admin)/admin/studio-products/page.tsx",
    "app/(admin)/admin/products/page.tsx",
    "app/(admin)/admin/posts/page.tsx",
    "app/(admin)/admin/services/page.tsx",
    "app/(admin)/admin/media/page.tsx",
  ]) {
    assert.match(read(file), /AdminTableEmpty|AdminEmpty/, `${file}: пустое состояние вместо голого текста`);
  }
  // У пустого экрана есть подсказка, а не только «ничего нет».
  assert.match(read("app/(admin)/admin/accounts/page.tsx"), /hint=\{t\.accounts\.emptyHint\}/, "аккаунты подсказывают, откуда берутся");
  assert.match(read("app/(admin)/admin/activity/page.tsx"), /hint=\{t\.activity\.emptyHint\}/, "журнал объясняет, что в него попадает");
});

test("выход из кабинета — действие, а не ссылка на несуществующую страницу", () => {
  const rail = read("components/admin/shell/admin-rail.tsx");
  assert.ok(!rail.includes('href="/logout"'), "ссылки на /logout больше нет");
  assert.match(rail, /const result = await logout\(\)/, "выход идёт через серверный экшен");
  assert.match(rail, /router\.replace\("\/login"\)/, "после выхода человек попадает на вход");
  assert.match(rail, /aria-busy=\{loggingOut\}/, "кнопка сообщает, что сессия закрывается");
});

test("заказы: шторка предлагает только допустимые шаги и отвечает на сохранение", () => {
  const page = read("app/(admin)/admin/orders/page.tsx");
  const actions = read("app/(admin)/admin/orders/actions.ts");

  // Селект строится из правил перехода, а не из полного списка статусов.
  assert.match(page, /\[selected\.status, \.\.\.\(ORDER_TRANSITIONS\[selected\.status\] \?\? \[\]\)\]/, "в списке только разрешённые шаги");
  assert.ok(!/ORDER_STATUSES\.map\(/.test(page.split("id=\"order-status\"")[1] ?? ""), "недопустимые статусы не предлагаются");
  assert.match(page, /name="returnTo"/, "адрес списка уходит с формой");
  assert.match(page, /t\.orders\.statusSaved/, "после сохранения видно подтверждение");
  assert.match(page, /AdminStatus tone="error"/, "отказ правил тоже виден");

  // Отказ правил больше не проглатывается молча.
  assert.ok(!/order status rejected/.test(actions), "отказ не уходит только в консоль");
  assert.match(actions, /redirect\(withParams\(back, \{ order: orderId, error: error\.message \}\)\)/, "отказ ведёт обратно в шторку с текстом");
  assert.match(actions, /redirect\(withParams\(back, \{ order: orderId, saved: "1" \}\)\)/, "успех подтверждается адресом");
});

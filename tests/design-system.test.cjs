const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

/*
 * Токены системы живут в пакете `@pip/design-system`, прикладные переменные
 * сайта — в `styles/globals.css`. Проверки читают оба файла вместе: так они
 * ловят и рассинхрон, и потерю токена при переносе.
 */
const styles = () =>
  [
    read("packages/design-system/src/styles/tokens.css"),
    read("packages/design-system/src/styles/glass.css"),
    read("styles/globals.css"),
  ].join("\n");

function filesUnder(dir) {
  const full = path.join(root, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full, { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory()
        ? filesUnder(path.join(dir, entry.name))
        : /\.tsx?$/.test(entry.name)
          ? [path.join(dir, entry.name)]
          : [],
    );
}

const publicSources = [
  ...filesUnder("components/site"),
  ...filesUnder("components/blocks"),
  ...filesUnder("components/ui"),
  ...filesUnder("app/(site)"),
];

/**
 * Обводка не является декором. Единственные исключения — нулевые и невидимые
 * служебные значения (`border-0`, `border-transparent`), разделители на
 * `bg-border` и focus-обводка для клавиатуры.
 */
const BORDER_TOKEN =
  /(?<![\w-])(?:[\w[\]&="'-]*:)*border(?:-[a-z0-9-]+)*(?:\/[\d.]+)?(?![\w-])/g;
const ALLOWED_BORDER =
  /(?:^|:)border(?:-0|-transparent|-collapse|-none|-color|-width|-style)$/;

function borderOffenders(source) {
  return (source.match(BORDER_TOKEN) || []).filter((token) => {
    const core = token.slice(token.lastIndexOf(":") + 1);
    if (ALLOWED_BORDER.test(core)) return false;
    if (core.startsWith("border-") && core.endsWith("-0")) return false;
    return true;
  });
}

test("акцентная заливка живёт у действий, а не в секциях", () => {
  // Оранжевый #FF5F01 — цвет действия (решение владельца). В секциях сайта он
  // не заливает блоки: иначе страница превращается в оранжевые поля и
  // иерархия пропадает. Заливка допустима только у кнопок и бейджей.
  const sections = [
    ...filesUnder("components/site"),
    ...filesUnder("components/blocks"),
    ...filesUnder("app/(site)"),
  ];
  const offenders = [];
  for (const file of sections) {
    for (const match of read(file).matchAll(/(?<![\w-])bg-primary(?![\w-])/g)) {
      offenders.push(`${file}: ${match[0]}`);
    }
  }
  assert.deepEqual(offenders, [], "акцентная заливка вернулась в секции сайта");

  const variants = read("components/ui/button-variants.ts");
  assert.match(
    variants,
    /default:\s*"bg-primary text-primary-foreground/,
    "заливка акцентом закреплена за действием",
  );
});

test("главное действие — жёлтая кнопка с тёмным текстом", () => {
  // Контраст пары #0E1015 на #FFFF01 — 16.6:1: текст читается и на заливке,
  // и на ховере #E2E200. Оттенок при наведении не меняется, только темнеет.
  const variants = read("components/ui/button-variants.ts");
  for (const variant of ["default", "primary", "cta"]) {
    const match = variants.match(new RegExp(`\\b${variant}:\\s*"([^"]*)"`));
    assert.ok(match, `не найден вариант ${variant}`);
    assert.match(
      match[1],
      /bg-primary text-primary-foreground/,
      `${variant}: заливка акцентом и тёмный текст`,
    );
    assert.match(
      match[1],
      /hover:bg-brand-signal-strong/,
      `${variant}: ховер — тот же оттенок, но темнее`,
    );
    assert.equal(
      match[1].includes("text-signal"),
      false,
      `${variant}: текст действия не перекрашивается в акцент`,
    );
  }

  const globals = styles();
  assert.match(
    globals,
    /--primary: var\(--pip-action\)/,
    "primary читает semantic-роль действия",
  );
  assert.match(
    globals,
    /--primary-foreground: var\(--pip-action-ink\)/,
    "текст действия — из палитры",
  );
});

test("вторичные кнопки остаются нейтральными", () => {
  const variants = read("components/ui/button-variants.ts");
  for (const variant of ["outline", "secondary", "ghost"]) {
    const match = variants.match(new RegExp(`\\b${variant}:\\s*"([^"]*)"`));
    assert.ok(match, `не найден вариант ${variant}`);
    assert.equal(
      match[1].includes("bg-primary"),
      false,
      `${variant}: акцентная заливка только у действия`,
    );
    assert.match(
      match[1],
      /hover:bg-white\//,
      `${variant}: ховер остаётся нейтральным`,
    );
  }

  const headerVariants = variants.slice(
    variants.indexOf("headerButtonVariants"),
  );
  const outline = headerVariants.match(/outline:\s*"([^"]*)"/);
  assert.equal(
    outline[1].includes("bg-primary"),
    false,
    "прозрачная кнопка шапки остаётся нейтральной",
  );
  const headerPrimary = headerVariants.match(/primary:\s*"([^"]*)"/);
  assert.match(
    headerPrimary[1],
    /bg-primary text-primary-foreground/,
    "главная кнопка шапки — действие",
  );
});

test("вторичное действие — светлая плашка #EEEEEE с тёмным текстом", () => {
  const variants = read("components/ui/button-variants.ts");
  const neutral = variants.match(/\bneutral:\s*"([^"]*)"/);
  assert.ok(neutral, "не найден вариант neutral для вторичного действия");
  assert.match(
    neutral[1],
    /bg-\[var\(--pip-accent-neutral\)\]/,
    "заливка — нейтральный #EEEEEE",
  );
  assert.match(
    neutral[1],
    /text-\[var\(--pip-ink-light\)\]/,
    "текст на светлом — тёмный #0E1015",
  );
  assert.match(
    neutral[1],
    /hover:bg-\[var\(--pip-accent-neutral-strong\)\]/,
    "ховер только темнит светлую плашку",
  );
  assert.equal(
    neutral[1].includes("bg-primary"),
    false,
    "акцентная заливка остаётся у главного действия",
  );

  const hero = read("components/blocks/hero138.tsx");
  // Одно главное действие: второго не осталось — владелец убрал чипы над полем.
  assert.equal(
    (hero.match(/<Button\b/g) ?? []).length,
    1,
    "на первом экране ровно одна кнопка",
  );
  assert.doesNotMatch(
    hero,
    /headingMuted|secondaryCta/,
    "над полем нет служебных чипов и тихой ссылки — они убраны как шум",
  );

  const globals = styles();
  assert.match(
    globals,
    /--pip-accent-neutral: #eeeeee/,
    "примитив светлой поверхности",
  );
  assert.match(
    globals,
    /--pip-accent-neutral-strong: #e2e2e2/,
    "затемнение светлой поверхности",
  );
});

test("у интерфейса нет декоративных обводок", () => {
  const offenders = [];
  for (const file of publicSources) {
    for (const token of borderOffenders(read(file)))
      offenders.push(`${file}: ${token}`);
  }
  for (const file of [
    ...filesUnder("components/admin"),
    ...filesUnder("components/orders"),
    ...filesUnder("app/(admin)"),
    ...filesUnder("components/ai"),
  ]) {
    for (const token of borderOffenders(read(file)))
      offenders.push(`${file}: ${token}`);
  }
  assert.deepEqual([...new Set(offenders)], [], "рамки вернулись в интерфейс");
});

test("состояние читается подложкой, а не рамкой", () => {
  const input = read("components/ui/input.tsx");
  assert.match(input, /bg-secondary\/60/, "поле ввода отделяется подложкой");
  assert.equal(borderOffenders(input).length, 0, "у поля ввода нет рамки");

  const badge = read("components/ui/badge.tsx");
  assert.match(
    badge,
    /bg-secondary\/70 text-foreground/,
    "вариант outline стал тихой подложкой",
  );

  const accountModal = read("components/site/account-modal.tsx");
  assert.match(
    accountModal,
    /adminMode && "bg-secondary"/,
    "включённый режим админа подсвечен фоном",
  );

  const serviceCard = read("components/site/service-card.tsx");
  assert.match(
    serviceCard,
    /selected \? "\s*bg-secondary/,
    "выбранная карточка отличается подложкой",
  );
});

test("меню шапки — нейтральный текст без чипов и рамок", () => {
  const navbar = read("components/blocks/navbar10.tsx");
  assert.ok(
    navbar.includes("pip-glass-rail"),
    "шапка сайта — матовое стекло из дизайн-системы с волосяной линией",
  );
  assert.equal(
    navbar.includes("site-header-glass"),
    false,
    "у шапки нет второго, локального рецепта стекла",
  );
  assert.match(
    navbar,
    /text-foreground\/75[^"]*hover:text-foreground/,
    "пункты меню — спокойный текст",
  );
  assert.ok(
    navbar.includes("onPointerEnter"),
    "подменю открывается при наведении, а не только по клику",
  );
  assert.equal(
    navbar.includes("menuItemClass"),
    false,
    "кнопок-чипов в шапке нет",
  );
  assert.equal(
    navbar.includes("text-signal"),
    false,
    "триггер меню не перекрашивается в жёлтый",
  );
  assert.equal(
    borderOffenders(navbar).length,
    0,
    "у шапки и её элементов нет обводок",
  );
});

test("интерактивные элементы показывают, что они интерактивны", () => {
  const globals = styles();
  assert.match(
    globals,
    /button:not\(:disabled\)[^{]*\{[^}]*cursor: pointer/,
    "кнопки показывают курсор-руку",
  );
  assert.match(
    globals,
    /cursor: not-allowed/,
    "недоступное действие показывает запрет",
  );

  const sidebar = read("components/ui/sidebar.tsx");
  assert.ok(
    sidebar.includes("hover:bg-surface-container-high"),
    "пункт панели подсвечивается при наведении",
  );
  assert.ok(
    sidebar.includes("data-[active=true]:bg-surface-container-highest"),
    "активный пункт отличается подложкой",
  );
  assert.ok(
    sidebar.includes("before:bg-on-surface"),
    "активный пункт помечен полосой слева",
  );
  assert.ok(
    sidebar.includes("cursor-pointer"),
    "пункт панели выглядит кликабельным",
  );

  const hoverMenu = read("components/ui/use-hover-menu.ts");
  assert.ok(
    hoverMenu.includes("onPointerEnter"),
    "меню открывается наведением",
  );
  assert.ok(
    hoverMenu.includes("onPointerLeave"),
    "меню закрывается с задержкой после ухода указателя",
  );

  const adminRail = read("components/admin/shell/admin-rail.tsx");
  assert.ok(adminRail.includes("cursor-pointer"), "пункт рельса выглядит кликабельным");
  assert.ok(adminRail.includes("aria-current"), "активный раздел помечен для скринридера");
  assert.ok(
    adminRail.includes("bg-white/[0.08]"),
    "активный пункт отличается подложкой, а не обводкой",
  );
  assert.ok(
    adminRail.includes("--pip-accent-signal"),
    "иконка активного пункта берёт акцент бренда",
  );

  const serviceCard = read("components/site/service-card.tsx");
  assert.ok(
    serviceCard.includes("hover:bg-white/[0.04]"),
    "карточка услуги реагирует на наведение целиком",
  );
});

test("плавающие панели остаются стеклянными", () => {
  const globals = styles();
  const settings = read("app/(admin)/admin/settings/page.tsx");
  assert.ok(
    settings.includes("backdrop-blur"),
    "панель сохранения парит над контентом",
  );

  const layout = read("app/(admin)/admin/layout.tsx");
  assert.ok(
    layout.includes("AdminRail") && layout.includes("admin-workspace"),
    "раскладка админки собрана на рельсе и рабочей области",
  );

  assert.doesNotMatch(
    globals,
    /\.admin-md \.admin-rail \{[\s\S]{0,200}outline:/,
    "у рельса нет декоративной обводки: плоскости различаются тоном",
  );
  // Градиент в проекте рисует только hazeglow: у выбранной карточки заливка
  // приходит из HazeSurface, а в CSS остаётся лишь цвет текста и подложка.
  assert.doesNotMatch(
    globals,
    /\.admin-md \.admin-card-hot \{[\s\S]{0,160}linear-gradient/,
    "выбранная карточка не заливается CSS-градиентом",
  );
  const listColumn = read("components/admin/shell/list-column.tsx");
  assert.match(
    listColumn,
    /HazeSurface[\s\S]{0,80}preset="violet"/,
    "выбранная карточка залита поверхностью hazeglow",
  );

  const navbar = read("components/blocks/navbar10.tsx");
  assert.match(
    navbar,
    /flex h-16 items-center/,
    "шапка сайта плотная и низкая, как у продуктовых сайтов",
  );
  assert.match(globals, /site-header-glass/, "утилита стекла остаётся в теме");
  assert.match(
    globals,
    /backdrop-filter: blur\(24px\) saturate\(140%\)/,
    "блюр шапки заметен",
  );
});

test("палитра проходит контраст на всех парах текст/поверхность", () => {
  const globals = styles();

  const primitive = (name) => {
    const match = globals.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
    assert.ok(match, `не найден примитив --${name}`);
    return match[1];
  };

  const luminance = (hex) => {
    const [r, g, b] = hex
      .replace("#", "")
      .match(/../g)
      .map((part) => parseInt(part, 16) / 255)
      .map((value) =>
        value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
      );
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (foreground, background) => {
    const [light, dark] = [luminance(foreground), luminance(background)].sort(
      (a, b) => b - a,
    );
    return (light + 0.05) / (dark + 0.05);
  };

  const pairs = [
    ["pip-ink-dark", "pip-surface-dark", "текст на базовой тёмной поверхности"],
    ["pip-ink-dark", "pip-surface-gray", "текст на приподнятой поверхности"],
    ["pip-ink-light", "pip-accent-signal", "текст на жёлтом действии"],
    ["pip-ink-light", "pip-accent-neutral", "текст на светлом акценте"],
  ];
  for (const [foreground, background, label] of pairs) {
    const value = ratio(primitive(foreground), primitive(background));
    assert.ok(value >= 4.5, `${label}: контраст ${value.toFixed(2)}:1 ниже AA`);
  }

  // Роли приложения читают палитру, а не собственные hex-значения.
  assert.match(
    globals,
    /--primary: var\(--pip-action\)/,
    "primary — из semantic-роли",
  );
  assert.match(
    globals,
    /--brand-signal: var\(--pip-accent-signal\)/,
    "brand-signal — из палитры",
  );
  assert.match(
    globals,
    /--ring: 43 70% 84%/,
    "focus-обводка — Butter Cream",
  );
  // Админка остаётся нейтральной: в ней акцента бренда нет.
  assert.doesNotMatch(
    globals,
    /--md-signal: #ece38a/,
    "жёлтый акцент админки убран",
  );
});

test("радиусы заданы иерархией, а вложенный угол считается по формуле", () => {
  const globals = styles();

  // Шкала: строго возрастает и покрывает все ступени, которыми пользуется UI.
  const scale = ["xs", "sm", "md", "cta", "lg", "xl", "2xl", "3xl"].map((step) => {
    const match = globals.match(new RegExp(`--radius-${step}:\\s*(\\d+)px;`));
    assert.ok(match, `ступень --radius-${step} должна быть в px`);
    return Number(match[1]);
  });
  for (let i = 1; i < scale.length; i += 1) {
    assert.ok(
      scale[i] > scale[i - 1],
      "каждая следующая ступень больше предыдущей",
    );
  }
  assert.ok(scale.at(-1) >= 28, "крупные полотна получают свой радиус");

  // Кнопки: 12 px в шапке и виджетах, 14 px у крупных CTA. Капсулы у кнопок нет.
  const buttons = read("components/ui/button-variants.ts");
  assert.match(buttons, /default: "h-10 rounded-md/, "обычные кнопки — 12 px");
  assert.match(buttons, /sm: "h-9 rounded-md/, "кнопки шапки — 12 px");
  assert.match(buttons, /lg: "h-12 rounded-cta/, "крупные CTA — 14 px");
  assert.doesNotMatch(
    buttons,
    /rounded-full/,
    "капсульное скругление кнопок убрано",
  );

  // Вложенный угол: внутренний = внешний − отступ, с нижним клампом.
  assert.match(
    globals,
    /@utility nested-radius\s*{/,
    "утилита вложенного угла объявлена",
  );
  assert.match(
    globals,
    /--pip-radius-outer/,
    "внешний радиус читается из переменной",
  );
  assert.match(
    globals,
    /--pip-nest-gap/,
    "отступ до края читается из переменной",
  );
  assert.match(
    globals,
    /calc\(\s*var\(--pip-radius-outer[\s\S]*?-\s*var\(--pip-nest-gap/,
    "формула вычитает отступ из внешнего радиуса",
  );
  assert.match(
    globals,
    /max\(\s*var\(--radius-xs\)/,
    "угол не становится острее базовой метки",
  );

  // Произвольные радиусы в разметке запрещены: только ступени шкалы.
  const offenders = [];
  for (const file of [...filesUnder("components"), ...filesUnder("app")]) {
    if (file.endsWith(".css")) continue;
    for (const match of read(file).matchAll(/rounded-\[(?!var\(--radius-|var\(--md-sys-shape-corner-avatar\))[^\]]+\]/g)) {
      offenders.push(`${file}: ${match[0]}`);
    }
  }
  assert.deepEqual(offenders, [], "радиус вернулся произвольным значением");
});

test("тема админки доходит до элементов: цветовые роли объявлены inline", () => {
  const globals = styles();

  // Обычный @theme фиксирует var(--md-*) на :root, где палитры .admin-md ещё нет:
  // в панели управления все поверхности и поля становились прозрачными.
  const inlineStart = globals.indexOf("@theme inline {");
  assert.ok(inlineStart > 0, "цветовые роли должны жить в @theme inline");
  const inlineBlock = globals.slice(
    inlineStart,
    globals.indexOf("\n}\n", inlineStart),
  );

  for (const token of [
    "--color-surface: var(--md-surface);",
    "--color-surface-container-low: var(--md-surface-container-low);",
    "--color-surface-container-lowest: var(--md-surface-container-lowest);",
    "--color-surface-container-high: var(--md-surface-container-high);",
    "--color-on-surface: var(--md-on-surface);",
    "--color-on-surface-variant: var(--md-on-surface-variant);",
    "--color-outline-variant: var(--md-outline-variant);",
    "--color-background: hsl(var(--background));",
  ]) {
    assert.ok(inlineBlock.includes(token), `в inline-блоке нет ${token}`);
  }

  const plainTheme = globals.slice(globals.indexOf("@theme {"), inlineStart);
  assert.equal(
    /--color-[\w-]+:/.test(plainTheme),
    false,
    "цветовые токены не должны оставаться в обычном @theme",
  );

  const admin = globals.slice(globals.indexOf(".admin-md {"));
  for (const token of [
    "--md-surface:",
    "--md-surface-container-lowest:",
    "--md-on-surface:",
  ]) {
    assert.ok(admin.includes(token), `.admin-md задаёт ${token}`);
  }
});

test("поле ввода читается: тёмная поверхность, хайрлайн и многострочный вариант", () => {
  const ui = read("components/admin/ui.tsx");
  const input = ui.match(/export const adminInputClass = `([^`]*)`/);
  assert.ok(input, "adminInputClass объявлен");
  assert.equal(
    input[1].includes("h-11"),
    true,
    "однострочное поле высотой h-11",
  );
  // Поверхность поля общая для input и textarea — проверяем её объявление.
  const surface = ui.match(/const adminFieldSurface =\s*\n?\s*"([^"]*)"/);
  assert.ok(surface, "adminFieldSurface объявлен");
  assert.match(surface[1], /bg-white\/6/, "поле отделяется подложкой, а не рамкой");
  assert.equal(
    /ring-/.test(surface[1]),
    false,
    "кольцо-рамка у поля убрано вместе с остальными обводками",
  );
  assert.match(
    surface[1],
    /focus-visible:outline-2/,
    "фокус показывается контуром",
  );
  const textarea = ui.match(/export const adminTextareaClass = `([^`]*)`/);
  assert.ok(textarea, "есть класс textarea");
  assert.match(
    textarea[1],
    /min-h-24/,
    "многострочное поле выше однострочного",
  );
  assert.equal(
    textarea[1].includes("h-11"),
    false,
    "высота не конфликтует с h-11",
  );
  assert.match(
    ui,
    /export function AdminFieldGroup\(/,
    "есть группа полей с подписью",
  );
  assert.match(
    ui,
    /hover:bg-white\/88/,
    "светлая кнопка панели темнеет, а не перекрашивается",
  );
  assert.equal(
    /filled: "[^"]*text-signal/.test(ui),
    false,
    "жёлтого текста на кнопках панели нет",
  );
});

test("Hazeglow: крупная ячейка, dither и ascii по типу страницы", () => {
  // Растр крупный (16–24 CSS px), эффект зависит от типа страницы, жёлтый —
  // акцентная ступень палитры.
  assert.equal(
    fs.existsSync(
      path.resolve(__dirname, "../components/site/hazeglow-field.tsx"),
    ),
    false,
    "статичных полей Hazeglow старого образца нет",
  );

  const scale = read("lib/hazeglow-scale.ts");
  for (const [key, min] of [
    ["section", 4],
    ["hero", 4],
    ["ascii", 40],
    ["hover", 4],
  ]) {
    const match = scale.match(new RegExp(`${key}: (\\d+)`));
    assert.ok(match, `в HAZEGLOW_CELL нет ${key}`);
    assert.ok(
      Number(match[1]) >= min,
      `ячейка ${key} должна быть не меньше ${min} px`,
    );
  }
  assert.match(
    scale,
    /effectSizeFor/,
    "размер ячейки считается от стороны элемента",
  );

  const section = read("components/site/section-glow.tsx");
  assert.match(
    section,
    /effect: ascii \? "ascii" : "dither"/,
    "dither на сайте, ascii на софте — для фона без присланного градиента",
  );
  // Присланный градиент идёт на сайт как в редакторе — краски, ступени и зерно.
  // Исключение — размер клетки: dither должен быть одинаковым везде.
  assert.match(
    section,
    /if \(!colors\) return field \? \{ \.\.\.builtIn, \.\.\.field \} : builtIn;/,
    "без присланного градиента секция может задать форму поверх правил проекта",
  );
  assert.match(
    section,
    /return \{ \.\.\.colors, \.\.\.\(field \?\? \{\}\), effectSize \};/,
    "пресет владельца применяется целиком, но клетка считается от размера блока",
  );
  // Фон поля — из пресета. CSS-переменная в шейдер не уходит: WebGL не умеет
  // читать var(), получал бы чёрный и растр вырождался в серую сетку.
  assert.doesNotMatch(
    section,
    /background:\s*"var\(/,
    "фон поля не подменяется CSS-переменной",
  );
  assert.doesNotMatch(section, /FIELD_BASE/, "обёртка базы холста удалена");
  assert.match(section, /palette: PALETTE/, "палитра вынесена в константу");
  assert.match(
    section,
    /preset\?: HazeglowPreset/,
    "фон секции выбирается пресетом",
  );
  const pageGlow = read("components/site/page-glow.tsx");
  assert.match(
    pageGlow,
    /fixed inset-0/,
    "общий фон закреплён по вьюпорту: длинная страница не считается целым полотном",
  );
  assert.match(
    pageGlow,
    /presetConfig\(preset\)/,
    "краски берутся из пресета владельца",
  );
  // Фон продукта выбирается в админке ссылкой и приоритетнее пресета.
  assert.match(pageGlow, /link \? linkConfig\(link\)/, "ссылка из админки важнее пресета");
  assert.match(
    pageGlow,
    /const base: GradientConfig = colors \?\? fallback \?\? \{/,
    "общий фон берёт присланные краски",
  );
  assert.match(
    pageGlow,
    /fieldRules\(\{ \.\.\.base, effectSize \}\)/,
    "клетка и форма общего фона проходят через правила поля",
  );
  // Акцент интерфейса — фисташка, но встроенная палитра полей пока тёплая:
  // её пресеты владелец меняет отдельно (этап 4 плана).
  assert.match(section, /#f4e4b8/i, "тёплая ступень палитры полей на месте");
  assert.doesNotMatch(section, /#ffff01/i, "кислотного жёлтого нет");
  // Решение владельца: масок нет, но и краски с мягкостью владельца не
  // переписываются — если нужно шире поле, растягивается сам блок.
  assert.doesNotMatch(section, /maskImage|mask-image/, "масок по краям секций нет");
  assert.doesNotMatch(
    section,
    /softness: Math\.max|dissolveEdge/,
    "секция не подменяет мягкость присланного градиента",
  );
  assert.match(section, /motion: "flow"/, "фон секции анимирован");
  assert.equal(
    (section.match(/#[0-9a-f]{6}/gi) ?? []).filter(
      (hex) => !/^#(110f10|ffff01)$/i.test(hex),
    ).length >= 5,
    true,
    "палитра — ряд ступеней по одной тёплой оси",
  );
  assert.equal(
    /#eeeeee|#6b6364/i.test(section),
    false,
    "белого и серого в фоновом шейдере нет",
  );

  const hover = read("components/site/hover-glow.tsx");
  assert.match(hover, /motion: "none"/, "hover показывает статичный кадр");
  assert.match(hover, /speed: 0/, "hover не анимируется");
  // Паттерны подсветки присылает владелец: своя ссылка на каждый, палитра
  // сводится к одной оси, кадр статичный.
  const patterns = read("lib/hover-patterns.ts");
  assert.match(patterns, /HOVER_PATTERN_LINKS/, "реестр паттернов объявлен");
  assert.match(
    patterns,
    /monochromePalette/,
    "палитра паттерна сводится к одному оттенку",
  );
  assert.match(
    hover,
    /hoverPatternFor\(pattern\)/,
    "паттерн выбирается по ключу карточки",
  );
  assert.match(
    hover,
    /if \(!config\) return null;/,
    "без присланного паттерна подсветка не рисуется",
  );
  assert.doesNotMatch(hover, /maskImage|mask-image/, "у подсветки нет маски по краям");
  assert.doesNotMatch(
    hover,
    /dissolveEdge|softness: Math\.max/,
    "паттерн подсветки применяется как прислан",
  );
  const hoverAmounts = [...hover.matchAll(/effectAmount: ([\d.]+)/g)].map(
    (match) => Number(match[1]),
  );
  for (const amount of hoverAmounts) {
    assert.ok(
      amount <= 0.9,
      `effectAmount ${amount} под курсором слишком плотный`,
    );
  }

  assert.match(
    read("components/blocks/hero138.tsx"),
    /<SectionGlow[\s\S]{0,400}variant="dither"[\s\S]{0,400}preset="hero"/,
    "первый экран получает свой dither-фон секции",
  );
  const launcher = read("components/site/line-launcher-view.tsx");
  assert.match(
    launcher,
    /<PageGlow[\s\S]{0,120}variant="ascii"/,
    "страницы софта получают общий ascii-фон страницы",
  );
  assert.equal(
    /<SectionGlow/.test(launcher),
    false,
    "фон не размножается по секциям: он один на страницу",
  );

  // Пиксельные спрайты сняты с сайта целиком: компонент, генератор, ассеты и кадровая анимация.
  for (const retired of [
    "components/site/pixel-direction-sprite.tsx",
    "scripts/generate-direction-sprites.cjs",
    "tests/direction-sprites.test.cjs",
    "public/assets/pixels",
  ]) {
    assert.equal(
      fs.existsSync(path.join(root, retired)),
      false,
      `${retired} не должен возвращаться`,
    );
  }
  const globals = styles();
  assert.doesNotMatch(
    globals,
    /pixel-direction|pixel-sprite/,
    "CSS пиксельных спрайтов удалён",
  );
  assert.equal(
    JSON.parse(read("package.json")).scripts["sprites:directions"],
    undefined,
    "скрипт генерации спрайтов удалён",
  );

  // Направления студии показываются тем же полем, а не собственными картинками.
  const directions = read("components/site/brand-directions.tsx");
  assert.match(
    directions,
    /HoverGlow/,
    "направления светятся только при наведении",
  );
  assert.equal(
    directions.includes("HazeglowField"),
    false,
    "постоянных полей Hazeglow в направлениях нет: в покое поверхность чистая",
  );
  assert.doesNotMatch(
    directions,
    /Pixel|sprite/i,
    "пиксельных спрайтов в направлениях нет",
  );
});

test("обложки-заглушки нарисованы в растровом стиле, а не пиксельными спрайтами", () => {
  for (const file of [
    "public/assets/placeholders/service-cover.svg",
    "public/assets/placeholders/post-cover.svg",
  ]) {
    const source = read(file);
    assert.match(source, /pattern/, `${file}: растровая сетка точек`);
    assert.match(source, /radialGradient/, `${file}: мягкая световая масса`);
    assert.equal(
      source.includes('width="5.99992"'),
      false,
      `${file}: блоки пиксельного спрайта сняты`,
    );
  }
  assert.equal(
    fs.existsSync(path.join(root, "public/assets/shop")),
    false,
    "ретайджед-стоковые мокапы удалены из public",
  );
});

test("M3: семантические токены формы, движения и типографики", () => {
  const globals = styles();

  // Шкала форм M3: канонические имена навыка material-3 плюс expressive-шаг.
  for (const token of [
    "none",
    "extra-small",
    "small",
    "medium",
    "large",
    "extra-large",
    "large-increased",
    "extra-large-increased",
    "extra-extra-large",
    "full",
  ]) {
    assert.match(
      globals,
      new RegExp(`--md-sys-shape-corner-${token}:`),
      `нет токена формы ${token}`,
    );
  }
  // Произвольных радиусов у карточек нет: форма приходит из токена.
  assert.match(
    read("components/site/services-band.tsx"),
    /rounded-lg/,
    "карточки берут радиус из ступени corner-large",
  );

  // Слои состояний и кривые движения — из системы, не из компонентов.
  assert.match(globals, /--md-sys-state-hover-opacity: 0\.08/);
  assert.match(globals, /--md-sys-state-focus-opacity: 0\.1/);
  assert.match(globals, /--md-sys-motion-easing-standard: cubic-bezier/);
  assert.match(globals, /--md-sys-motion-easing-standard-decelerate:/);
  assert.match(globals, /--md-sys-motion-easing-standard-accelerate:/);
  assert.match(globals, /--md-sys-motion-easing-emphasized: cubic-bezier/);
  assert.match(globals, /--md-sys-motion-easing-emphasized-decelerate:/);
  assert.match(globals, /--md-sys-motion-easing-emphasized-accelerate:/);
  assert.match(globals, /--md-sys-motion-duration-short1: 50ms/);
  assert.match(globals, /--md-sys-motion-duration-medium2: 300ms/);
  assert.match(globals, /--md-sys-motion-duration-long4: 600ms/);
  assert.match(globals, /--md-sys-motion-duration-extra-long4: 1000ms/);
  assert.match(globals, /--md-sys-motion-duration-medium:/);
  // Сетка отступов 8dp: шаги берутся из системы, а не из головы.
  for (const step of [1, 2, 3, 4, 6, 8, 12, 16]) {
    assert.match(globals, new RegExp(`--md-sys-spacing-${step}:`), `нет шага отступов ${step}`);
  }

  // Цветовые роли M3 собраны из брендовых примитивов: жёлтый — primary.
  assert.match(globals, /--md-sys-color-primary: var\(--pip-accent-signal\)/);
  assert.match(globals, /--md-sys-color-on-primary: var\(--pip-ink-light\)/);
  assert.match(globals, /--md-sys-color-surface-container-high: #1c1a1b/);
  assert.match(globals, /--md-sys-color-on-surface-variant:/);

  // Пятнадцать ролей типографики M3: у каждой размер, интерлиньяж, трекинг, вес.
  for (const role of [
    "display-large",
    "display-medium",
    "display-small",
    "headline-large",
    "headline-medium",
    "headline-small",
    "title-large",
    "title-medium",
    "title-small",
    "body-large",
    "body-medium",
    "body-small",
    "label-large",
    "label-medium",
    "label-small",
  ]) {
    for (const part of ["size", "line-height", "tracking", "weight"]) {
      assert.match(
        globals,
        new RegExp(`--md-sys-typescale-${role}-${part}:`),
        `нет ${role}-${part}`,
      );
    }
  }

  // Роли типографики используются компонентами, а не набором размеров.
  assert.match(globals, /@utility type-display/);
  assert.match(globals, /@utility type-display-medium/);
  assert.match(globals, /@utility type-headline-small/);
  assert.match(globals, /@utility type-title-medium/);
  assert.match(globals, /@utility type-body-medium/);
  assert.match(globals, /@utility type-headline/);
  assert.match(globals, /@utility type-title/);
  assert.match(globals, /@utility type-label/);

  const hero = read("components/blocks/hero138.tsx");
  assert.match(hero, /type-display/, "первый экран использует роль display");
  assert.match(
    hero,
    /min-h-\[calc\(100svh-4\.5rem\)\][\s\S]{0,80}lg:min-h-\[calc\(100svh\+1rem\)\]/,
    "первый экран занимает окно целиком с учётом нижней панели",
  );
  // Плашка фактов вынесена за секцию: она висит ниже кромки первого экрана,
  // а поле растра уходит под неё с запасом растворения.
  assert.match(
    hero,
    /facts\.length[\s\S]{0,80}container[\s\S]{0,80}mt-6/,
    "плашка фактов стоит за первым экраном, а не поверх него",
  );
  assert.match(
    hero,
    /-mt-20[\s\S]{0,200}pt-20/,
    "поле заходит под стеклянную шапку: растр начинается сразу под ней",
  );
  assert.match(hero, /preset="hero"/, "фон первого экрана — из пресета владельца");
  assert.doesNotMatch(hero, /HERO_FIELD|field=/, "секция не подменяет фон владельца");
  assert.match(hero, /<dl/, "факты — указатель из строк");
  assert.doesNotMatch(hero, /surface-container-high/, "факты больше не карточки-близнецы");
  assert.match(hero, /pip-glass/, "текст на dither стоит на подложке из дизайн-системы");
  assert.doesNotMatch(hero, /Ticker|ticker/, "бегущей строки направлений больше нет");
  assert.doesNotMatch(hero, /0\{index \+ 1\}/, "у фактов нет служебных номеров");

  // Карточки — на семантической роли поверхности, без теней.
  for (const file of [
    "components/site/services-band.tsx",
    "components/site/work-showcase.tsx",
    "components/site/journal-band.tsx",
  ]) {
    const source = read(file);
    assert.match(source, /surface-container-high/, `${file}: роль поверхности M3`);
    assert.doesNotMatch(source, /shadow|bg-card/, `${file}: без теней и своей подложки`);
  }
});

test("MD3-аудит зафиксирован и покрывает десять категорий", () => {
  const doc = read("docs/redesign/m3-audit.md");
  for (const category of [
    "Color tokens",
    "Typography",
    "Shape",
    "Elevation",
    "Components",
    "Layout",
    "Navigation",
    "Motion",
    "Accessibility",
    "Theming",
  ]) {
    assert.match(
      doc,
      new RegExp(`\\| ${category}\\s*\\|\\s*\\d+/10`),
      `в отчёте нет категории ${category}`,
    );
  }
  assert.match(doc, /Overall Score: \*\*\d+\/100\*\*/, "у отчёта есть общий счёт");
  assert.match(doc, /Recommended Fixes/, "у отчёта есть план исправлений");
});

test("шапки полос главной: один компонент и без служебных номеров", () => {
  const bands = [
    "components/site/services-band.tsx",
    "components/site/home-product.tsx",
    "components/site/work-band.tsx",
    "components/site/process-section.tsx",
    "components/site/journal-band.tsx",
    "components/site/closing-band.tsx",
  ];
  for (const file of bands) {
    const source = read(file);
    assert.match(source, /SectionHead|type-display-medium/, `${file}: шапка полосы`);
    assert.doesNotMatch(source, /\bindex="\d+"/, `${file}: номера полосы нет — это шум`);
  }

  // Тела полос не повторяют друг друга: у каждой свой приём композиции.
  assert.match(read("components/site/services-band.tsx"), /lg:col-span-3 lg:mt-24/);
  assert.match(
    read("components/site/work-showcase.tsx"),
    /surface-container-high/,
    "витрина работ держит роль поверхности M3",
  );
  assert.match(read("components/site/journal-band.tsx"), /lg:col-span-3/);
  assert.match(read("components/site/closing-band.tsx"), /type-display-medium/);
});

test("клетка растра — стандарт 4 px на всех поверхностях", () => {
  // Решение владельца: dither всегда рисуется клеткой 4 CSS px, кроме
  // ascii-глифов на страницах софта — там единица измерения это глиф.
  const scale = read("lib/hazeglow-scale.ts");
  for (const key of ["section", "hero", "hover"]) {
    assert.match(scale, new RegExp(`${key}: 4,`), `${key}: стандартная клетка 4 px`);
  }

  const files = filesUnder("components").filter((file) => /\.tsx$/.test(file));
  for (const file of files) {
    const source = read(file);
    const cells = [...source.matchAll(/(?<!HAZEGLOW_)\bcell=\{?(\d+)\}?/g)]
      .map((match) => match[1])
      .filter((value) => value !== "4");
    assert.deepEqual(cells, [], `${file}: крупная клетка вместо стандартной`);
  }
});

test("админка: активная карточка заказа — эталон градиента", () => {
  // Стиль снят с референса владельца и зафиксирован: фиолетовое поле hazeglow
  // в неподвижном режиме, клетка 4 px, dither; тёмная плашка заметки внутри.
  const list = read("components/admin/shell/list-column.tsx");
  assert.match(list, /preset="violet"/, "поле активной карточки — фиолетовый пресет");
  assert.match(list, /cell=\{HAZEGLOW_CELL\.section\}/, "клетка поля — стандартные 4 px");
  assert.doesNotMatch(list, /linear-gradient|radial-gradient/, "градиент не собран руками в CSS");

  const surface = read("components/ui/haze-surface.tsx");
  const violet = surface.slice(surface.indexOf("violet:"), surface.indexOf("news:"));
  assert.match(violet, /"#8b6bff"/, "фиолетовый акцент кабинета на месте");
  assert.match(violet, /motion: "none"/, "поле неподвижно");
  assert.match(violet, /effect: "dither"/, "фактура — dither, как на референсе");
});

test("шапка: новости живут в открытой mega menu, а не в строке навигации", () => {
  const navbar = read("components/blocks/navbar10.tsx");
  const news = read("components/site/header-news.tsx");

  // Логотип не схлопывается в тесной строке.
  assert.match(navbar, /max-h-9 w-fit shrink-0/, "логотип держит ширину в строке навигации");

  // В строке шапки плашки нет — только в панели.
  const headerRow = navbar.slice(navbar.indexOf("ml-auto"), navbar.indexOf("MobileNavigationMenu"));
  assert.doesNotMatch(headerRow, /<HeaderNews/, "в строке навигации сниппета нет");
  assert.match(
    navbar,
    /xl:grid-cols-\[minmax\(0,1fr\)_17rem\]/,
    "панель разбита на раздел и колонку новостей",
  );
  assert.match(navbar, /journal\?\.length \?[\s\S]{0,80}<HeaderNews/, "сниппет стоит в открытой панели");
  assert.match(navbar, /posts=\{journal\}/, "в панель уходят те же материалы журнала");

  // Сниппет: тихий список с миниатюрами, без таймера и автолистания.
  assert.match(news, /divide-y/, "материалы разделены волосяными линиями");
  assert.match(news, /slice\(0, 3\)/, "в сниппете не больше трёх материалов");
  assert.doesNotMatch(news, /setInterval|animationPlayState|DURATION/, "автолистания нет");
  assert.doesNotMatch(news, /HazeSurface|hazeglow/, "у сниппета нет анимированного поля");
  assert.match(news, /aria-label/, "блок подписан для скринридера");

  // Ссылка ведёт на материал и закрывает панель: ручного листания больше нет.
  assert.match(news, /onNavigate/, "переход из сниппета закрывает панель");
  // Подписи приходят из словаря: в английской версии нет русских слов.
  const enHeader = JSON.parse(
    fs.readFileSync(path.resolve(__dirname, "../messages/en.json"), "utf8"),
  ).header;
  assert.equal(enHeader.read, "Read");
  assert.equal(enHeader.prevPost, "previous article");
  assert.equal(enHeader.nextPost, "next article");
  assert.equal(
    (news.match(/<button/g) ?? []).length,
    0,
    "декоративных зон-переключателей в сниппете нет",
  );
});

test("дизайн-система: правила растра зафиксированы токеном", () => {
  const tokens = read("packages/design-system/src/styles/tokens.css");
  assert.match(tokens, /--pip-glow-cell: 4px/, "стандартная клетка растра объявлена в токенах");
  assert.match(
    tokens,
    /--admin-tone-3/,
    "правило поля подвала ссылается на синий кабинет",
  );
  // Прикладной код берёт клетку из шкалы, а не из магических чисел.
  assert.match(read("lib/hazeglow-scale.ts"), /export const HAZEGLOW_CELL/, "шкала клетки живёт в одном месте");
});

test("отклик интерфейса: короткие переходы состояний", () => {
  const globals = styles();
  // Смена hover/active у кнопок и ссылок — 120 ms: ещё анимация, но уже не
  // задержка. Длинные ступени M3 остаются для раскрытия панелей и секций.
  assert.match(globals, /--pip-motion-hover: 120ms/);

  const slow = [];
  for (const file of [...filesUnder("components"), ...filesUnder("app")]) {
    if (file.endsWith(".css")) continue;
    const source = read(file);
    // Интерактивные элементы не должны переключать состояние за 200 мс и больше.
    for (const match of source.matchAll(/(?:transition-colors|transition-\[background-color[^\]]*\])[^"`]*duration-(\d{3})/g)) {
      if (Number(match[1]) > 150) slow.push(`${file}: ${match[0].slice(0, 60)}`);
    }
  }
  assert.deepEqual(slow, [], "состояние кнопки переключается дольше 150 ms");
});

test("скелетоны закрывают переход на новую страницу", () => {
  // Каждый самостоятельный маршрут получает скелетон: пользователь видит, что
  // грузится новая страница, а не остаётся на старой.
  for (const file of [
    "app/(site)/(home)/loading.tsx",
    "app/(site)/work/(index)/loading.tsx",
    "app/(site)/services/(index)/loading.tsx",
    "app/(site)/blog/(index)/loading.tsx",
    "app/(site)/studio/loading.tsx",
    "app/(site)/contact/loading.tsx",
    "app/(site)/line-launcher/loading.tsx",
    "app/(site)/line-launcher/changelog/loading.tsx",
    "app/(site)/cart/loading.tsx",
    "app/(site)/profile/loading.tsx",
    "app/(admin)/admin/loading.tsx",
  ]) {
    assert.ok(fs.existsSync(path.join(root, file)), `нет скелетона: ${file}`);
  }

  // Скелетон не должен становиться предком динамических страниц: там своя
  // семантика статуса (404 вместо оболочки 200).
  for (const file of [
    "app/loading.tsx",
    "app/(site)/loading.tsx",
    "app/(site)/blog/loading.tsx",
    "app/(site)/blog/[slug]/loading.tsx",
    "app/(site)/services/loading.tsx",
    "app/(site)/services/[slug]/loading.tsx",
    "app/(site)/work/loading.tsx",
    "app/(site)/work/[slug]/loading.tsx",
  ]) {
    assert.equal(
      fs.existsSync(path.join(root, file)),
      false,
      `граница загрузки накрыла динамический маршрут: ${file}`,
    );
  }

  const adminLoading = read("app/(admin)/admin/loading.tsx");
  assert.match(adminLoading, /AdminPageSkeleton/, "админка показывает скелетон рабочей области");

  const page = read("app/(admin)/admin/page.tsx");
  assert.doesNotMatch(page, /<Suspense/, "дашборд не собирается по частям");
});

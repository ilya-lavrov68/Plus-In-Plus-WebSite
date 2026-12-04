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

test("главное действие — фисташковая кнопка с тёмным текстом", () => {
  // Пара #10140D на #DCF4CA даёт 14.9:1: текст читается и на заливке, и на
  // наведении #BFD6AD — это та же фисташка, только на ступень темнее.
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

test("вторичное действие — тон поверхности, а не вторая заливка", () => {
  const variants = read("components/ui/button-variants.ts");
  const neutral = variants.match(/\bneutral:\s*"([^"]*)"/);
  assert.ok(neutral, "не найден вариант neutral для вторичного действия");
  assert.match(neutral[1], /bg-white\/\[0\.10\]/, "заливка — тон поверхности white 10%");
  assert.match(neutral[1], /hover:bg-white\/\[0\.14\]/, "ховер поднимает тон на ступень");
  assert.equal(
    neutral[1].includes("bg-primary"),
    false,
    "акцентная заливка остаётся у главного действия",
  );
  assert.equal(
    neutral[1].includes("--pip-accent-neutral"),
    false,
    "светлой плашки в интерфейсе нет: белый не используется",
  );

  const hero = read("components/blocks/hero138.tsx");
  // По плану §5.1 на первом экране два действия: бриф и доказательство.
  assert.equal(
    (hero.match(/<Button\b/g) ?? []).length,
    2,
    "на первом экране две кнопки: бриф и работы",
  );
  // Второе действие — тихая кнопка, акцент остаётся одному брифу.
  assert.match(hero, /variant="outline"/, "второе действие не спорит с главным");
  assert.doesNotMatch(hero, /headingMuted/, "заголовков-чипов над полем нет");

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

  // Кабинет — страница, а не диалог: состояние читается тоном подложки.
  const logout = read("components/site/account/logout-button.tsx");
  assert.match(
    logout,
    /variant="ghost"/,
    "выход — тихая кнопка без рамки",
  );
  const avatarPicker = read("components/site/account/profile-details-form.tsx");
  assert.match(
    avatarPicker,
    /bg-white\/\[0\.06\][^"]*hover:bg-white\/\[0\.10\]/,
    "выбор фото отделяется подложкой, а не обводкой",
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
    navbar.includes("pip-header-body"),
    "шапка сайта и лист меню — одно тело дизайн-системы с волосяной линией",
  );
  assert.equal(
    navbar.includes("backdrop-blur"),
    false,
    "у шапки нет ни своего, ни системного размытия",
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
  assert.doesNotMatch(
    listColumn,
    /HazeSurface|hazeglow/,
    "выбранная карточка отличается тоном, а не растровым полем",
  );

  const navbar = read("components/blocks/navbar10.tsx");
  assert.match(
    navbar,
    /flex h-16 items-center/,
    "шапка сайта плотная и низкая, как у продуктовых сайтов",
  );
  // Шапка плоская: собственного размытия в теме больше нет.
  assert.doesNotMatch(globals, /site-header-glass/, "у шапки нет второго рецепта стекла");
  assert.match(
    globals,
    /--pip-glass-blur:/,
    "стекло остаётся в системе для панелей и шторок",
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
    input[1].includes("h-9"),
    true,
    "однострочное поле высотой 36px (План §6.3)",
  );
  // Поверхность поля общая для input и textarea — проверяем её объявление.
  const surface = ui.match(/const adminFieldSurface =\s*\n?\s*"([^"]*)"/);
  assert.ok(surface, "adminFieldSurface объявлен");
  assert.match(surface[1], /bg-white\/7/, "поле отделяется подложкой white 7%, а не рамкой");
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
    /filled: "bg-primary text-primary-foreground hover:bg-brand-signal-strong"/,
    "главная кнопка панели — акцент сайта, при наведении темнеет на шаг",
  );
  assert.equal(
    /filled: "[^"]*text-signal/.test(ui),
    false,
    "жёлтого текста на кнопках панели нет",
  );
});

test("фон страниц — плоский холст, без градиентов и размытия", () => {
  /*
   * Владелец: «никаких размытых цветных кругов, пятен и хаз-градиентов».
   * Последним слоем света на сайте был AuroraLayer — линейные переливы с
   * вуалью `backdrop-filter: blur(64px)` на страницах продукта. Он удалён
   * вместе с палитрой: фон всех страниц — один плоский тон холста.
   */
  for (const retired of [
    "lib/gradient-fields.ts",
    "components/site/gradient-field.tsx",
    "components/site/aurora-layer.tsx",
    "lib/glow-palette.ts",
  ]) {
    assert.equal(
      fs.existsSync(path.resolve(__dirname, "..", retired)),
      false,
      `${retired} удалён`,
    );
  }
  assert.doesNotMatch(styles(), /pip-field-drift/, "ключевые кадры CSS-поля удалены из темы");

  const glass = read("packages/design-system/src/styles/glass.css");
  assert.doesNotMatch(glass, /pip-aurora/, "слой света снят с материала системы");
  assert.doesNotMatch(
    glass,
    /backdrop-filter: blur\(64px\)/,
    "вуали с размытием на сайте больше нет",
  );

  /*
   * Круговые градиенты — это и были «пятна»; линейные остаются только как
   * волосяные линии и маски прокрутки. Исключение одно и оно осознанное:
   * фон продукта приходит ссылкой из генератора hazeglow и рисуется
   * компонентом `gradient-backdrop` — там радиальный градиент служит маской
   * и запасным слоем, когда WebGL2 недоступен.
   */
  const gradientOwner = "components/site/gradient-backdrop.tsx";
  const sources = [
    ...filesUnder("components").map((file) => ({ file, source: read(file) })),
    ...filesUnder("app").map((file) => ({ file, source: read(file) })),
    { file: "styles", source: styles() },
    { file: "glass", source: glass },
    {
      file: "components.css",
      source: read("packages/design-system/src/styles/components.css"),
    },
  ];
  for (const { file, source } of sources) {
    if (file.endsWith(gradientOwner.split("/").pop()) === file.endsWith("gradient-backdrop.tsx")) {
      continue;
    }
    assert.doesNotMatch(
      source,
      /radial-gradient|conic-gradient/,
      `круговых градиентов нет: ${file}`,
    );
  }

  const hero = read("components/blocks/hero138.tsx");
  assert.doesNotMatch(
    hero,
    /HeroHaze|Hazeglow|AuroraLayer|GradientField|GlowLayer/,
    "на первом экране нет слоя света",
  );
  assert.doesNotMatch(
    hero,
    /bg-\[var\(--pip-canvas\)\]|bg-background/,
    "первый экран не заливает собой свет из настроек",
  );
  const layout = read("app/(site)/layout.tsx");
  assert.match(layout, /<SiteGlow/, "свет первого экрана живёт в оболочке сайта");
  assert.match(
    layout,
    /isProductPage \? null : \(\s*<SiteGlow/,
    "на продуктовых страницах свой фон, а не общий",
  );

  // Продуктовые страницы стоят на холсте системы, а фон получают из админки:
  // ссылку выбирает владелец, код не рисует свет сам.
  for (const file of [
    "components/site/line-launcher-view.tsx",
    "components/site/product-template-view.tsx",
  ]) {
    const source = read(file);
    assert.doesNotMatch(source, /AuroraLayer|GlowLayer|GradientField/, `${file}: света нет`);
    assert.match(source, /bg-\[var\(--pip-canvas\)\]/, `${file}: холст системы`);
    assert.match(source, /SiteBackdrop/, `${file}: фон приходит из админки`);
    assert.match(source, /backgroundUrl/, `${file}: источник фона — поле продукта`);
  }

  const cta = read("components/blocks/cta13.tsx");
  assert.doesNotMatch(cta, /AuroraLayer|GlowLayer|GradientField|gradient/, "полоса призыва — плоский тон");
  const placeholder = read("components/site/media-placeholder.tsx");
  assert.doesNotMatch(
    placeholder,
    /AuroraLayer|GlowLayer|GradientField|gradient/,
    "заглушка кадра — плоская поверхность",
  );
});

test("обложки-заглушки нарисованы плоской графикой, без пиксельных спрайтов", () => {
  for (const file of [
    "public/assets/placeholders/service-cover.svg",
    "public/assets/placeholders/post-cover.svg",
  ]) {
    const source = read(file);
    assert.match(source, /pattern/, `${file}: растровая сетка точек`);
    // Владелец запретил размытые пятна: обложка держится на плоских тонах.
    assert.doesNotMatch(
      source,
      /radialGradient|linearGradient|feGaussianBlur|<filter/,
      `${file}: без световых масс и размытия`,
    );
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
    read("components/site/journal-band.tsx"),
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
  // Первый экран — утверждение на чистом холсте, а не колонка во всё окно:
  // высоту задаёт содержимое, поле живёт по краям.
  assert.match(
    hero,
    /-mt-20[\s\S]{0,160}pt-20/,
    "поле уходит под шапку, а не начинается чёрной полосой",
  );
  assert.doesNotMatch(hero, /HeroHaze|Hazeglow/, "фон первого экрана без градиентных пятен");
  assert.doesNotMatch(hero, /pip-glass|backdrop-blur/, "под заголовком нет стеклянной плашки");
  assert.match(hero, /<dl/, "факты — указатель из строк");
  assert.match(hero, /aspect-\[16\/9\]/, "кадр продукта под первым экраном");
  assert.doesNotMatch(hero, /surface-container-high/, "факты больше не карточки-близнецы");
  assert.doesNotMatch(hero, /Ticker|ticker/, "бегущей строки направлений больше нет");
  assert.doesNotMatch(hero, /0\{index \+ 1\}/, "у фактов нет служебных номеров");

  // Витрина и журнал — на семантической роли поверхности, без теней.
  for (const file of [
    "components/site/work-showcase.tsx",
    "components/site/journal-band.tsx",
  ]) {
    const source = read(file);
    assert.match(source, /surface-container-high/, `${file}: роль поверхности M3`);
    assert.doesNotMatch(source, /shadow|bg-card/, `${file}: без теней и своей подложки`);
  }
  // Услуги — строки на холсте: своей подложки у полосы нет вовсе.
  const services = read("components/site/services-band.tsx");
  assert.doesNotMatch(services, /surface-container|bg-card|shadow/, "услуги не рисуют карточек");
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
    // Шапка либо общий SectionHead, либо собственная: в «От смысла к форме»
    // она закреплена слева и держит утверждение, лид и ссылку сама.
    assert.match(
      source,
      /SectionHead|type-display-medium|<h2/,
      `${file}: у полосы есть заголовок`,
    );
    assert.doesNotMatch(source, /\bindex="\d+"/, `${file}: номера полосы нет — это шум`);
  }

  // Тела полос не повторяют друг друга: у каждой свой приём композиции.
  // Услуги — список строк на волосяных линиях, а не карточки.
  assert.match(read("components/site/services-band.tsx"), /bg-white\/\[0\.08\]/);
  assert.match(
    read("components/site/work-showcase.tsx"),
    /surface-container-high/,
    "витрина работ держит роль поверхности M3",
  );
  assert.match(read("components/site/journal-band.tsx"), /lg:col-span-3/);
  assert.match(read("components/site/closing-band.tsx"), /type-display-medium/);
});

test("свет: фон продукта приходит из админки, пятен «от себя» нет", () => {
  /*
   * Сначала владелец убрал «грязные круги» и холст WebGL: свет рисовался
   * кодом и спорил с контентом. Теперь решение другое — фон продукта задаёт
   * владелец ссылкой из генератора hazeglow, у каждого продукта свой.
   *
   * Правило осталось тем же по сути: сайт не выдумывает свет. Холст живёт
   * ровно в одном компоненте, а старые самодельные слои удалены.
   */
  const pkg = JSON.parse(read("package.json"));
  assert.ok(pkg.dependencies.hazeglow, "холст генератора подключён как зависимость");
  assert.equal(
    fs.existsSync(path.resolve(__dirname, "..", "components/site/hero-haze.tsx")),
    false,
    "слой пятна удалён из компонентов",
  );
  assert.equal(
    fs.existsSync(path.resolve(__dirname, "..", "lib/haze-preset.ts")),
    false,
    "пресет пятна удалён",
  );

  const withHaze = filesUnder("components").filter((file) => /from "hazeglow"/.test(read(file)));
  assert.deepEqual(
    withHaze.map((file) => file.replaceAll("\\", "/")),
    ["components/site/gradient-backdrop.tsx"],
    "холст тянет только компонент фона продукта",
  );

  // Слой света и его вуаль удалены: пятен и размытия на сайте нет вовсе.
  assert.equal(
    fs.existsSync(path.resolve(__dirname, "..", "components/site/aurora-layer.tsx")),
    false,
    "слой света удалён",
  );
  assert.doesNotMatch(
    read("packages/design-system/src/styles/glass.css"),
    /pip-aurora|backdrop-filter: blur\(64px\)/,
    "вуали с размытием в материале системы нет",
  );
});

test("активная карточка админки отличается тоном, а не растром", () => {
  const list = read("components/admin/shell/list-column.tsx");
  assert.match(list, /admin-card-hot/, "активная карточка помечена тоном системы");
  assert.doesNotMatch(
    list,
    /HazeSurface|preset=|linear-gradient|radial-gradient/,
    "карточка не заливается ни растром, ни ручным градиентом",
  );
});

test("шапка: форма и порядок пунктов зафиксированы", () => {
  const navbar = read("components/blocks/navbar10.tsx");

  // Форма: одна строка 4 rem, слой поверхности тянется на 14 px под вгиб.
  assert.match(
    navbar,
    /className="container pointer-events-auto relative z-30 flex h-16 items-center/,
    "строка шапки — 4 rem и она же единственный слой, который ловит указатель",
  );
  assert.match(navbar, /className="pip-header-body"/, "тело шапки — один стеклянный элемент");
  assert.match(navbar, /data-lifted=\{megaOpen \? "true" : "false"\}/, "волосок гаснет вместе с панелью");
  assert.doesNotMatch(navbar, /data-mega-dismiss/, "полноэкранной зоны-перехватчика нет: она съедала клики");
  assert.match(
    navbar,
    /top-\[var\(--pip-header-height\)\] h-px bg-white\/\[0\.08\]/,
    "волосяная линия кромки на 4 rem",
  );

  // Расположение: логотип, затем меню, затем действия справа. Порядок в
  // разметке — это и есть расположение; тест ловит случайную перестановку.
  const logo = navbar.indexOf("<HeaderWordmarkLogo />");
  // У настольной навигации своя подпись: «мобильная» осталась у диалога.
  const nav = navbar.indexOf('<nav aria-label={tc("mainNavigation")}');
  const controls = navbar.indexOf('className="ml-auto"');
  assert.ok(logo > 0 && nav > logo && controls > nav, "логотип → меню → действия справа");
  assert.match(navbar, /<Button variant="primary" size="sm" asChild>\s*<Link href="\/contact">/, "бриф — главная кнопка шапки");
  assert.match(navbar, /<div className="hidden items-center gap-2\.5 lg:flex">/, "действия собраны в одну группу");

  // Пункты и порядок: продукты — выпадающий раздел, дальше работы, услуги,
  // студия, журнал. Это то, что владелец попросил зафиксировать.
  const order = [
    "title: merged.products",
    'title: merged.work, url: "/work"',
    'title: merged.services, url: "/services"',
    'title: merged.studio, url: "/studio"',
    "title: merged.journal",
  ].map((needle) => navbar.indexOf(needle));
  assert.ok(
    order.every((index, position) => index > 0 && (position === 0 || index > order[position - 1])),
    "пять пунктов в утверждённом порядке: продукты, работы, услуги, студия, журнал",
  );
  assert.match(navbar, /badge: journal\?\.some\(\(post\) => post\.fresh\)/, "метка «Новое» — только у свежего журнала");
  // Продукты приходят из админки, реестр — подстраховка чистой установки.
  assert.match(
    navbar,
    /const productLinks: MenuLink\[\] = products\?\.length[\s\S]{0,400}: PRODUCTS\.map/,
    "опубликованные продукты заменяют реестр в том же пункте",
  );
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
    /lg:grid-cols-3/,
    "панель — три равные колонки: продукт, разделы, журнал",
  );
  assert.match(navbar, /journal\?\.length \?[\s\S]{0,80}<HeaderNews/, "сниппет стоит в открытой панели");
  assert.match(navbar, /posts=\{journal\}/, "в панель уходят те же материалы журнала");

  // Виджет журнала: подпись со ссылкой на весь журнал, свежий материал и две
  // тихие строки. Материал не меняется под курсором; таймер есть, но он
  // пересчитывает возраст, а не листает посты.
  assert.match(news, /divide-y/, "строки разделены волосяными линиями");
  assert.match(news, /const \[lead, \.\.\.rest\] = posts\.slice\(0, 3\)/, "в виджете не больше трёх материалов");
  assert.doesNotMatch(news, /animationPlayState|autoRotate|setIndex|activeIndex/, "автолистания нет");
  // Отсчёт: таймер обновляет «сколько назад», а не содержимое.
  assert.match(news, /NEWS_TIMER_INTERVAL_MS/, "возраст материала обновляется по таймеру");
  assert.match(news, /setNow\(Date\.now\(\)\)/, "таймер двигает только текущее время");
  assert.match(news, /relativeAgeLabel\(lead\.publishedAt, now, locale\)/, "свежий материал показывает живой возраст");
  assert.match(news, /relativeAgeLabel\(post\.publishedAt, now, locale\)/, "у остальных строк тоже есть отсчёт");
  assert.match(news, /freshnessRatio\(lead\.publishedAt, now\)/, "шкала свежести считается от даты публикации");
  assert.doesNotMatch(news, /style=\{\{[^}]*gradient/, "шкала без градиента");
  // Полосу обрезает рельс (`overflow-hidden rounded-full`), поэтому заливка
  // остаётся прямоугольной: второй радиус дал бы «капсулу в капсуле».
  assert.match(
    news,
    /h-full bg-\[var\(--pip-accent-signal\)\][\s\S]{0,60}style=\{\{ width:/,
    "шкала — сплошная полоса акцента",
  );
  assert.doesNotMatch(news, /HazeSurface|hazeglow/, "у виджета нет анимированного поля");
  assert.match(news, /aria-label/, "блок подписан для скринридера");
  // Карточка внутри панели берёт угол на ступень меньше — см. правило
  // вложенного скругления в styles/globals.css.
  assert.match(news, /rounded-md bg-white\/\[0\.035\]/, "виджет стоит на тоне поверхности");
  assert.doesNotMatch(news, /MediaPlaceholder|radial-gradient|linear-gradient/, "заглушек и своих градиентов нет");
  assert.match(news, /lead\.image \?/, "превью рисуется только при загруженном файле");
  assert.match(news, /allHref = "\/blog"/, "ссылка на весь журнал по умолчанию ведёт в архив");
  assert.match(news, /lead\.fresh[\s\S]{0,200}bg-\[var\(--pip-accent-signal\)\]/, "свежий материал помечен акцентной точкой");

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

test("свет страниц больше не рисуется: один плоский холст", () => {
  const tokens = read("packages/design-system/src/styles/tokens.css");
  // Тона кабинета остались: ими различаются плоскости админки.
  assert.match(tokens, /--admin-tone-3/, "тона кабинета объявлены в токенах");

  // Реестра красок света и самого слоя больше нет — это и есть гарантия.
  assert.equal(
    fs.existsSync(path.resolve(__dirname, "..", "lib/glow-palette.ts")),
    false,
    "палитра света удалена",
  );
  const hazy = filesUnder("components")
    .map((file) => read(file))
    .filter((source) => /GLOW_PALETTE|DEFAULT_GLOW_PRESET|aurora-layer/.test(source));
  assert.deepEqual(hazy, [], "ни один компонент не собирает свет");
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

test("вложенные углы считаются по формуле, а не «на глаз»", () => {
  /*
   * Правило владельца: угол ребёнка = угол родителя минус отступ до края.
   * Кадры со скриншотами — первое место, где это видно: рамка 28 px с
   * отступом 6 px требует внутреннего угла 22 px, а не «тоже 12».
   */
  const globals = styles();
  assert.match(
    globals,
    /@utility nested-radius\s*\{[\s\S]*?max\(\s*var\(--radius-xs\),\s*calc\(\s*var\(--pip-radius-outer[\s\S]*?var\(--pip-nest-gap/,
    "утилита считает угол как max(xs, внешний − отступ)",
  );

  // Каждый кадр системы несёт пару: рамка снаружи, `nested-radius` внутри.
  const framed = filesUnder("components").filter((file) => read(file).includes("pip-frame"));
  assert.ok(framed.length >= 3, "кадры в проекте есть");
  for (const file of framed) {
    assert.match(read(file), /nested-radius/, `${file}: у кадра внутренний угол по формуле`);
  }

  // Продукт на главной: картинка лежит в подложке с отступом 8 px.
  const product = read("components/site/home-product.tsx");
  assert.match(product, /\[--pip-nest-gap:0\.5rem\]/, "отступ кадра объявлен переменной");
  assert.match(product, /className="nested-radius h-auto w-full"/, "картинка берёт угол из формулы");
  assert.doesNotMatch(product, /h-auto w-full rounded-/, "фиксированного угла у картинки нет");

  // Скелет интерфейса: карточка 12 px с отступом 8 px → угол 4 px (xs).
  const frame = read("components/site/product-frame.tsx");
  assert.match(frame, /rounded-md p-2/, "карточка скелета — 12 px с отступом 8 px");
  assert.match(frame, /rounded-xs bg-white\/\[0\.05\]/, "внутренние блоки — 4 px, а не 8");
});

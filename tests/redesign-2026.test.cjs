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

const tokens = read("packages/design-system/src/styles/tokens.css");
const globals = read("styles/globals.css");
const glass = read("packages/design-system/src/styles/glass.css");

test("акцент — фисташковый, Butter Cream остаётся знаком", () => {
  // Решение владельца: акцент берём у Liner (#DCF4CA), крем остаётся тоном
  // знака и градиентов.
  assert.match(tokens, /--pip-pistachio: #dcf4ca/, "акцент объявлен примитивом");
  assert.match(tokens, /--pip-pistachio-strong: #c4e8a8/, "наведение — ступень фисташки");
  assert.match(tokens, /--pip-ink-on-accent: #10140d/, "текст на акценте — тёмный");
  assert.match(tokens, /--pip-accent-signal: #dcf4ca/, "сигнал сайта — фисташковый");
  assert.match(tokens, /--pip-accent-signal-strong: #c4e8a8/, "сигнал при наведении");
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
  const allowCircle = /size-1\b|size-1\.5|size-2\.5|size-25|user-avatar|ui\/avatar|ui\/switch|cookie-banner|cart-icon|mobile-bottom-nav|h-\[2\.2px\]|admin-meter|story-timeline|rounded-full bg-destructive|animate-pulse|size-7 shrink-0 place-items-center|grid size-7|product-frame\.tsx|site-frame\.tsx/;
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

  // Шейдер берёт краски из палитры и смешивает их на чёрном холсте.
  const glow = read("components/site/glow-layer.tsx");
  assert.match(glow, /background: "#000000"/, "холст шейдера чёрный");
  assert.match(glow, /GLOW_PALETTE\.brown/, "в сетку уходит коричневый студии");
  assert.match(glow, /GLOW_PALETTE\.blue/, "и холодная примесь");
});

test("мега-панель — лист под шапкой с быстрым появлением", () => {
  const navbar = read("components/blocks/navbar10.tsx");

  // Панель живёт в той же секции, что и шапка, а не в отдельном портале.
  assert.match(navbar, /const megaOpen = openSection === MEGA_VALUE/, "панель открывается состоянием шапки");
  assert.doesNotMatch(navbar, /NavigationMenuContent|NavigationMenuViewport/, "Radix-портал больше не используется");
  assert.match(
    navbar,
    /id="header-mega-panel"[\s\S]{0,400}className="container"/,
    "панель выровнена по ширине контента",
  );
  assert.doesNotMatch(navbar, /w-dvw/, "панель больше не на всю ширину окна");

  // Лист проявляется из состояния, а не монтируется заново: поэтому анимация
  // успевает проиграться и на открытии, и на закрытии.
  assert.match(navbar, /data-open=\{megaOpen \? "true" : "false"\}/, "состояние листа — атрибут");
  assert.match(navbar, /className="pip-mega relative z-10 hidden lg:block"/, "анимация живёт в теме");
  assert.match(navbar, /aria-hidden=\{!megaOpen\}/, "закрытый лист не читается скринридером");
  assert.match(navbar, /inert=\{!megaOpen\}/, "закрытый лист не ловит фокус и указатель");
  assert.match(navbar, /rounded-b-\[var\(--radius-lg\)\]/, "скруглён только низ листа");

  // Вгибание кромки вернулось, но как отдельная полоса под шапкой, а не как
  // маска на всей её поверхности: шапка при открытии не пересобирается.
  assert.match(navbar, /data-notch=""/, "полоса вгиба — своя деталь шапки");
  assert.match(navbar, /pip-notch-flare-left/, "левый наплыв кромки");
  assert.match(navbar, /pip-notch-flare-right/, "правый наплыв кромки");
  assert.match(navbar, /--pip-notch-left/, "левый край листа измеряется");
  assert.match(navbar, /--pip-notch-right/, "правый край листа измеряется");
  assert.doesNotMatch(
    navbar,
    /maskSize|maskPosition|maskComposite|maskImage/,
    "масок на шапке нет: вгиб нарисован геометрией",
  );
  assert.match(
    read("packages/design-system/src/styles/glass.css"),
    /\.pip-notch \{\n  --pip-notch-depth: 14px;\n  height: 0;\n  transition: height 260ms var\(--pip-motion-jelly\)/,
    "полоса растёт по пружинной кривой — вгиб «прилипает» к листу",
  );

  // Шапка отличается от закрытой тоном, но не высотой: страница не прыгает.
  assert.match(navbar, /pip-header-surface/, "шапка — плоская поверхность системы");
  assert.match(navbar, /data-lifted=\{megaOpen \? "true" : "false"\}/, "шапка поднимается вместе с панелью");
  assert.match(navbar, /h-16 \[--pip-header-height:4rem\]/, "слой поверхности по высоте шапки");
  assert.match(navbar, /top-16 h-px bg-white\/\[0\.08\]/, "волосяная линия кромки на 4 rem");
  assert.doesNotMatch(navbar, /pip-glass|backdrop-blur|backdrop-filter/, "в шапке нет ни стекла, ни размытия");
  assert.match(navbar, /bg-\[var\(--pip-elevated\)\]/, "лист — поднятый тон, тот же, что у открытой шапки");

  const glass = read("packages/design-system/src/styles/glass.css");
  const surface = glass.slice(glass.indexOf(".pip-header-surface {"), glass.indexOf(".pip-header-hairline {"));
  assert.doesNotMatch(surface, /backdrop-filter/, "у шапки нет размытия");
  assert.doesNotMatch(surface, /mask-image|mask-size/, "маски на слое шапки больше нет");
  assert.match(surface, /height: var\(--pip-header-height\)/, "слой ровно по высоте шапки");
  assert.match(surface, /background-color: var\(--pip-surface-dark\)/, "закрытая шапка на ступень выше холста");
  assert.match(
    glass,
    /\.pip-header-surface\[data-lifted="true"\] \{\n  background-color: var\(--pip-elevated\)/,
    "открытая шапка переходит в тон листа",
  );
  assert.match(
    glass,
    /\.pip-header-hairline\[data-lifted="true"\] \{\n  opacity: 0/,
    "линия гаснет: шапка и лист — одна деталь",
  );

  // Появление быстрое: 120 мс на проявление, 140 мс на сдвиг в 4 px.
  assert.match(glass, /\.pip-mega \{[\s\S]{0,260}opacity 120ms/, "проявление — 120 мс");
  assert.match(glass, /\.pip-mega \{[\s\S]{0,360}transform 180ms var\(--pip-motion-jelly\)/, "сдвиг — 180 мс на пружине");
  assert.match(glass, /\.pip-mega \{[\s\S]{0,160}transform: translateY\(-4px\)/, "лист въезжает на 4 px");
  assert.match(glass, /visibility 0s linear 180ms/, "закрытый лист выключается после анимации");
  assert.match(
    glass,
    /prefers-reduced-motion: reduce[\s\S]{0,200}\.pip-mega/,
    "при «меньше движения» лист не едет",
  );
});

test("виджет журнала в шапке — спокойный блок без автолистания", () => {
  const news = read("components/site/header-news.tsx");
  assert.doesNotMatch(news, /setInterval|DURATION|animationPlayState/, "автолистания нет");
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

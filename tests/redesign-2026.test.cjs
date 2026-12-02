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

  // Краску рисует материал темы: линейные переливы и вуаль с размытием.
  const aurora = read("components/site/aurora-layer.tsx");
  assert.match(aurora, /pip-aurora/, "подложка — материал темы, а не локальный стиль");
  assert.match(aurora, /pip-aurora-veil/, "поверх краски лежит вуаль с размытием");
  assert.doesNotMatch(aurora, /radial-gradient|conic-gradient/, "круговых градиентов нет");
});

test("мега-панель — лист, который разворачивается из шапки", () => {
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

  // Лист позиционирован абсолютно: секция шапки остаётся высотой 4 rem и не
  // накрывает первый экран — иначе на лендинге перестают нажиматься ссылки.
  assert.match(
    navbar,
    /className="pip-mega pointer-events-auto absolute inset-x-0 top-16 z-20 hidden lg:block"/,
    "лист вынут из потока: он не растягивает секцию шапки",
  );
  assert.match(navbar, /<section className="pointer-events-none fixed top-0 z-50 w-full">/, "секция шапки не ловит указатель");
  assert.match(navbar, /className="container pointer-events-auto relative z-30/, "указатель ловит только строка шапки");
  assert.doesNotMatch(navbar, /data-mega-dismiss/, "полноэкранного перехватчика под шапкой нет");

  // Лист раскрывается из состояния, а не монтируется заново.
  assert.match(navbar, /data-open=\{megaOpen \? "true" : "false"\}/, "состояние листа — атрибут");
  assert.match(navbar, /aria-hidden=\{!megaOpen\}/, "закрытый лист не читается скринридером");
  assert.match(navbar, /inert=\{!megaOpen\}/, "закрытый лист не ловит фокус и указатель");
  assert.match(navbar, /className="pip-mega-sheet"/, "лист — стеклянная поверхность системы");

  // Стык шапки и листа варит gooey-фильтр: отдельных наплывов-путей больше нет.
  assert.match(navbar, /className="pip-unfurl"/, "лист разворачивается по своей высоте");
  const glass = read("packages/design-system/src/styles/glass.css");
  // Сварку держат двое: массу — фильтр, покой — наплывы-пути того же тона.
  assert.match(navbar, /className="pip-notch pip-notch-left"/, "левый наплыв кромки");
  assert.match(navbar, /className="pip-notch pip-notch-right"/, "правый наплыв кромки");
  // Левая дуга идёт от нижней кромки шапки к боковой кромке листа, касаясь
  // обеих: материал расширяется к шапке и сходит на нет к листу. Обратный
  // наплыв (широкий внизу, шип вверху) читался загнутым углом.
  assert.match(
    navbar,
    /viewBox="0 0 14 14"[\s\S]{0,160}<path d="M0 0A14 14 0 0 1 14 14L14 0Z" \/>/,
    "левый наплыв вписан в угол стыка",
  );
  assert.match(
    navbar,
    /pip-notch pip-notch-right[\s\S]{0,200}<path d="M14 0A14 14 0 0 0 0 14L0 0Z" \/>/,
    "правый наплыв — зеркало левого",
  );
  assert.match(
    glass,
    /\.pip-notch path \{[\s\S]{0,200}fill: rgb\(var\(--pip-glass-tint\) \/ var\(--pip-glass-alpha-strong\)\)/,
    "наплыв залит тем же тоном, что стекло",
  );
  assert.match(
    glass,
    /\.pip-notch \{[\s\S]{0,260}transition: transform 200ms var\(--pip-motion-jelly\)/,
    "наплывы растут вместе с листом",
  );
  assert.match(navbar, /className="pip-mega-collar"/, "шов между двумя backdrop-filter растирает воротник");
  assert.doesNotMatch(navbar, /--pip-notch-left|--pip-notch-right/, "края листа не измеряются скриптом");
  assert.doesNotMatch(navbar, /notchRef|--pip-notch/, "края листа не измеряются скриптом");
  assert.doesNotMatch(
    navbar,
    /maskSize|maskPosition|maskComposite|maskImage/,
    "масок на шапке нет: стык варит фильтр",
  );

  assert.match(
    glass,
    /\.pip-mega\[data-open="true"\] \.pip-unfurl \{\n  grid-template-rows: 1fr;/,
    "лист растёт строкой сетки: он выезжает из шапки, а не накрывает её",
  );
  assert.match(glass, /transition: grid-template-rows 200ms var\(--pip-motion-jelly\)/, "раскрытие — 200 мс");
  assert.doesNotMatch(glass, /999px/, "огромной тени, обрезанной квадратом, больше нет");
  assert.match(
    glass,
    /\.pip-goo \{[\s\S]{0,900}filter: url\("#pip-goo"\)/,
    "стык собран одним фильтром",
  );

  // Шапка — стекло того же рецепта, что лист и шторки: владелец потребовал
  // вернуть размытие в шапку (итерация 27), отказавшись от плоской плашки.
  assert.match(navbar, /pip-header-surface/, "шапка — поверхность системы");
  assert.doesNotMatch(navbar, /pip-header-surface[\s\S]{0,120}data-lifted/, "тон шапки не зависит от меню");
  assert.match(navbar, /h-16 \[--pip-header-height:4rem\]/, "слой поверхности по высоте шапки");
  assert.match(navbar, /top-16 h-px bg-white\/\[0\.08\]/, "волосяная линия кромки на 4 rem");
  assert.doesNotMatch(navbar, /bg-\[var\(--pip-elevated\)\]/, "у листа нет своей заливки");
  const header = glass.slice(glass.indexOf(".pip-header-surface {"), glass.indexOf(".pip-header-hairline {"));
  assert.match(
    header,
    /background-color: rgb\(var\(--pip-glass-tint\) \/ var\(--pip-glass-alpha-strong\)\)/,
    "шапка — тот же тон стекла, что у листа",
  );
  assert.match(
    header,
    /backdrop-filter: blur\(var\(--pip-glass-blur\)\) saturate\(var\(--pip-glass-saturate\)\)/,
    "в шапке есть размытие подложки",
  );
  assert.match(read("packages/design-system/src/styles/glass.css"), /\.pip-mega \{[\s\S]{0,160}opacity: 0/, "закрытый лист скрыт состоянием темы");
});

test("gooey: лист выливается из шапки единым материалом", () => {
  const navbar = read("components/blocks/navbar10.tsx");
  const glass = read("packages/design-system/src/styles/glass.css");

  // Фильтр: размытие сводит фигуры, матрица по альфе возвращает им плотный
  // край — классическая «жидкая» сварка двух тел.
  assert.match(navbar, /<filter id="pip-goo"/, "фильтр объявлен в разметке шапки");
  assert.match(navbar, /feGaussianBlur in="SourceGraphic" stdDeviation="9"/, "первый шаг — размытие");
  assert.match(navbar, /feColorMatrix[\s\S]{0,200}0 0 0 22 -9/, "альфа поднимается порогом, а не маской");

  // Масса налива — тело шапки и тело листа одного тона.
  assert.match(navbar, /<div className="pip-goo-bar" \/>/, "в массе есть тело шапки");
  assert.match(navbar, /className="pip-goo-sheet"/, "и тело листа");
  assert.match(
    navbar,
    /className="pip-goo-sheet"[\s\S]{0,220}animationName === "pip-goo-drain"/,
    "тело листа снимает себя только по концу втягивания",
  );
  assert.match(
    navbar,
    /<div className="container">\s*<div className="relative">[\s\S]{0,400}className="pip-goo-sheet"/,
    "тело листа лежит в том же контейнере, что и лист: шов не съезжает",
  );
  assert.match(
    glass,
    /\.pip-goo \{[\s\S]{0,900}height: calc\(var\(--pip-header-height, 4rem\) \+ var\(--pip-mega-height, 0px\)\)/,
    "масса считается от шапки и высоты листа",
  );
  for (const part of ["pip-goo-bar", "pip-goo-sheet"]) {
    assert.match(
      glass,
      new RegExp(`\\.${part} \\{[\\s\\S]{0,320}rgb\\(var\\(--pip-glass-tint\\) \\/ var\\(--pip-glass-alpha-strong\\)\\)`),
      `${part} того же тона, что стекло: третьего цвета нет`,
    );
  }

  // Высота листа приходит из раскладки, а не из магического числа.
  assert.match(navbar, /const sheetRef = useRef<HTMLDivElement \| null>\(null\)/, "лист измеряется ссылкой");
  assert.match(navbar, /new ResizeObserver/, "высоту отдаёт ResizeObserver");
  assert.match(navbar, /"--pip-mega-height": `\$\{sheetHeight\}px`/, "масса получает высоту листа");
  assert.match(
    navbar,
    /onAnimationEnd=\{\(event\) => \{\s*if \(event\.animationName === "pip-goo-drain"\) setGooVisible\(false\);/,
    "по событию снимается только втягивание: налив снимает CSS",
  );
  assert.match(navbar, /setGooVisible\(false\), 700/, "и страховочный таймер, если анимации отключены");

  // Масса лежит над листом и не требует гасить его стекло: подмены слоёв нет.
  assert.match(navbar, /data-visible=\{gooVisible \? "true" : "false"\}/, "видимость массы — атрибут");
  assert.match(glass, /\.pip-goo \{[\s\S]{0,700}z-index: 25;/, "масса выше листа (z-20)");
  assert.doesNotMatch(glass, /data-goo/, "стекло листа больше не гасится на время налива");
  assert.doesNotMatch(
    glass,
    /\.pip-mega\[data-open="true"\] \.pip-mega-sheet[\s\S]{0,80}animation:/,
    "стекло листа не анимируется ключевыми кадрами: с backdrop-filter Chrome его не рисует",
  );

  // Налив — анимация: она стартует вместе со слоем и отыгрывает целиком.
  assert.match(glass, /\.pip-goo-sheet \{[\s\S]{0,600}transform: scaleX\(0\.94\) scaleY\(0\)/, "в покое тело стянуто");
  assert.match(glass, /animation: pip-goo-pour 200ms var\(--pip-motion-jelly\) both/, "налив идёт по пружинной кривой");
  assert.match(
    glass,
    /\.pip-goo\[data-pour="true"\] \.pip-goo-sheet \{\s*\/\*[\s\S]{0,300}animation: pip-goo-pour/,
    "налив держится на конечной форме, пока виден слой: иначе тело схлопывается",
  );
  // Уход массы расписан в CSS и не ждёт рендера React: иначе между наливом и
  // стеклом оставался пустой промежуток, и смена фона читалась как тормоз.
  assert.match(
    glass,
    /animation: pip-goo-give-way 140ms ease-out 170ms both/,
    "масса уходит по расписанию CSS, с задержкой на конец налива",
  );
  assert.match(
    glass,
    /@keyframes pip-goo-give-way \{\s*0% \{\s*opacity: 1;\s*visibility: visible;/,
    "в начале ухода масса ещё видна",
  );
  assert.match(
    glass,
    /\.pip-mega-collar \{[\s\S]{0,400}backdrop-filter: blur\(var\(--pip-glass-blur\)\) saturate\(var\(--pip-glass-saturate\)\)/,
    "воротник растирает шов тем же размытием",
  );
  assert.match(
    glass,
    /@keyframes pip-goo-pour \{\s*0% \{\s*transform: scaleX\(0\.94\) scaleY\(0\)/,
    "тело выходит уже и вытягивается",
  );
  assert.match(glass, /animation: pip-goo-drain 130ms var\(--pip-motion-hover\) both/, "втягивание короче налива");
  assert.match(navbar, /data-pour=\{megaOpen \? "true" : "false"\}/, "направление налива — атрибут");

  // Запасные режимы: без движения масса не нужна вовсе.
  assert.match(
    glass,
    /@media \(prefers-reduced-motion: reduce\) \{\s*\.pip-goo \{\s*display: none;/,
    "при reduce масса выключена: сразу стекло",
  );
  assert.match(glass, /prefers-reduced-transparency: reduce[\s\S]{0,600}\.pip-mega-sheet/, "без прозрачности лист становится плотным");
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

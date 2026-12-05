const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const ds = path.join(root, "packages", "design-system");
const readDs = (relative) => fs.readFileSync(path.join(ds, relative), "utf8");

const tokens = readDs("src/styles/tokens.css");
const glass = readDs("src/styles/glass.css");
const components = readDs("src/styles/components.css");
const index = readDs("src/index.ts");

const strip = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");

test("пакет объявляет версию, точку входа, стили и сборку", () => {
  const pkg = JSON.parse(readDs("package.json"));
  assert.equal(pkg.name, "@pip/design-system");
  assert.match(pkg.version, /^\d+\.\d+\.\d+$/, "версия по semver");
  assert.ok(pkg.exports["."], "есть точка входа JavaScript");
  assert.ok(pkg.exports["./styles.css"], "есть точка входа стилей");
  assert.ok(pkg.exports["./tokens.css"], "токены экспортируются отдельно");
  assert.ok(pkg.files.includes("dist"), "собранный пакет попадает в публикацию");
  assert.match(pkg.scripts.build, /tsc/, "сборка — через tsc");
  assert.ok(fs.existsSync(path.join(ds, "tsconfig.build.json")), "есть конфиг сборки");
});

test("публичный API экспортирует все компоненты системы", () => {
  for (const name of [
    "Button",
    "GlassPanel",
    "Badge",
    "Card",
    "Field",
    "Input",
    "Textarea",
    "Stat",
    "StatGrid",
    "SectionHead",
    "Band",
    "SiteHeader",
    "SiteFooter",
    "cn",
  ]) {
    assert.match(index, new RegExp(`\\b${name}\\b`), `${name} экспортируется из пакета`);
  }
});

test("компоненты не тянут Next, next-intl и роутер: пакет переносим", () => {
  const componentDir = path.join(ds, "src", "components");
  for (const file of fs.readdirSync(componentDir)) {
    const source = fs.readFileSync(path.join(componentDir, file), "utf8");
    assert.doesNotMatch(source, /from "next\//, `${file}: ни одного импорта Next`);
    assert.doesNotMatch(source, /next-intl|next-auth/, `${file}: нет зависимости от приложения`);
    assert.doesNotMatch(source, /@\//, `${file}: только относительные импорты`);
  }
});

test("токены: примитивы, семантика и пятнадцать ролей M3 на месте", () => {
  for (const token of [
    "--pip-accent-signal: #dcf4ca",
    "--pip-accent-neutral: #eeeeee",
    "--pip-pistachio: #dcf4ca",
    "--pip-butter-cream: #f4e4b8",
    "--pip-soft-ink: #23201b",
    "--pip-ink-on-accent: #10140d",
    "--pip-canvas: #000000",
    "--pip-surface-dark: #0a0a0a",
    "--pip-elevated: #141414",
    "--pip-panel: #1a1a1a",
    "--pip-ink-light: #10140d",
    "--md-sys-color-primary: var(--pip-accent-signal)",
    "--md-sys-color-surface-container-high",
    "--md-sys-shape-corner-large: 16px",
    "--md-sys-motion-duration-medium2",
    "--md-sys-spacing-8: 32px",
  ]) {
    assert.ok(tokens.includes(token), `токен на месте: ${token}`);
  }

  const roles = [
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
  ];
  for (const role of roles) {
    for (const part of ["size", "line-height", "tracking", "weight"]) {
      assert.ok(
        tokens.includes(`--md-sys-typescale-${role}-${part}:`),
        `${role}-${part} объявлен`,
      );
    }
  }
});

test("стекло: один рецепт, четыре роли и резервные режимы", () => {
  const css = strip(glass);

  // Рецепт: тон из токена + blur + насыщенность.
  assert.match(css, /rgb\(var\(--pip-glass-tint\) \/ var\(--pip-glass-alpha\)\)/);
  assert.match(css, /backdrop-filter: blur\(var\(--pip-glass-blur\)\) saturate\(var\(--pip-glass-saturate\)\)/);

  for (const role of ["pip-glass", "pip-glass-strong", "pip-glass-quiet", "pip-glass-chip"]) {
    assert.match(css, new RegExp(`\\.${role}\\b`), `роль ${role} объявлена`);
  }
  assert.doesNotMatch(css, /pip-glass-rail/, "стеклянной рейки в системе больше нет");
  // Шапка — стекло, а не плоская плашка: владелец вернул размытие в шапку
  // (итерация 27), чтобы лист меню выливался из того же материала.
  const surface = css.slice(css.indexOf(".pip-header-surface"), css.indexOf(".pip-header-hairline {"));
  assert.match(
    surface,
    /background-color: rgb\(var\(--pip-glass-tint\) \/ var\(--pip-glass-alpha-strong\)\)/,
    "шапка — тон стекла системы",
  );
  assert.match(
    surface,
    /backdrop-filter: blur\(var\(--pip-glass-blur\)\) saturate\(var\(--pip-glass-saturate\)\)/,
    "в шапке есть размытие подложки",
  );
  assert.doesNotMatch(surface, /data-lifted|--pip-elevated/, "тон шапки не зависит от меню: маски нет");
  assert.doesNotMatch(surface, /box-shadow|drop-shadow/, "шапка без тени");
  // Одно тело вместо сварки: у шапки и листа общий слой, поэтому стыка нет.
  // Шапка сайта — плоскость без blur: живой свет под ней иначе давал шов.
  assert.doesNotMatch(
    css.slice(css.indexOf(".pip-header-glass {"), css.indexOf(".pip-header-body {")),
    /^\s*(-webkit-)?backdrop-filter:/m,
    "у шапки нет размытия подложки",
  );
  assert.match(
    css.slice(css.indexOf(".pip-header-glass {"), css.indexOf(".pip-header-body {")),
    /background-color: rgb\(var\(--pip-glass-tint\) \/ 0\.98\)/,
    "шапка — плотный тон без просвета",
  );
  assert.match(
    css,
    /\.pip-header-glass\[data-open="true"\] \{\s*height: calc\(var\(--pip-header-height[^)]*\) \+ var\(--pip-mega-height/,
    "стекло растёт по высоте листа",
  );
  assert.match(
    css,
    /\.pip-header-glass \{[\s\S]{0,900}clip-path 200ms var\(--pip-motion-jelly\)/,
    "силуэт морфится вместе с высотой",
  );
  assert.doesNotMatch(
    css,
    /pip-goo|pip-notch|pip-mega-collar|pip-unfurl/,
    "сварки, наплывов и воротника больше нет: объект один",
  );
  assert.match(
    css,
    /\.pip-header-hairline \{[\s\S]{0,260}rgb\(255 255 255 \/ 0\.08\)/,
    "кромку держит волосяная линия",
  );

  assert.match(css, /prefers-reduced-transparency: reduce/, "уважается настройка прозрачности");

  // Светлячков нет: ни свечения, ни тени, ни рамки, ни блика. Кромка шапки
  // нарисована путём, поэтому теней в теме не осталось вовсе.
  assert.doesNotMatch(css, /box-shadow|drop-shadow|text-shadow/, "стекло без теней и свечения");
  assert.doesNotMatch(css, /\bborder:\s*\d/, "стекло без рамок");
  assert.doesNotMatch(css, /inset 0 1px/, "нет блика по кромке");
});

test("компоненты системы не используют тени, рамки и произвольные радиусы", () => {
  const css = strip(components);
  assert.doesNotMatch(css, /box-shadow/, "компоненты без теней");
  assert.doesNotMatch(css, /\bborder:\s*[1-9]/, "компоненты без рамок");
  for (const value of css.matchAll(/border-radius:\s*([^;]+);/g)) {
    assert.match(
      value[1].trim(),
      /^(0|var\(--md-sys-shape-corner-[a-z-]+\)|calc\(|50%|999px)/,
      `радиус только из шкалы: ${value[1].trim()}`,
    );
  }
  // Цели нажатия: кнопки и поля не меньше 40 px.
  assert.match(css, /\.pip-btn \{[\s\S]*?min-height: 44px/, "кнопка держит 44 px");
  assert.match(css, /\.pip-btn--sm \{[\s\S]*?min-height: 40px/, "малая кнопка не ниже 40 px");
  assert.match(css, /\.pip-input,[\s\S]*?min-height: 44px/, "поле не ниже 44 px");
});

test("шапка — плоская поверхность без свечения", () => {
  const source = readDs("src/components/site-header.tsx");
  assert.match(source, /pip-header-surface/, "материал шапки — плоский тон системы");
  assert.match(source, /pip-header-hairline/, "кромка шапки — волосяная линия");
  assert.doesNotMatch(source, /backdrop-blur|backdrop-filter/, "в шапке нет размытия");
  assert.doesNotMatch(source, /HeaderStatus|pip-header__status/, "чипов статуса в шапке нет");
  assert.match(source, /badge\?: string/, "метка «Новое» у пункта меню — часть эталона");
  assert.match(source, /pip-header__badge/, "метка выводится компактным чипом шапки");
  assert.match(source, /aria-current/, "текущий раздел помечен для скринридера");
  assert.match(source, /<details/, "меню раскрывается без JavaScript");
  assert.doesNotMatch(source, /box-shadow|drop-shadow/, "никакого свечения");
});

test("подвал держит бренд, колонки и нижнюю строку", () => {
  const source = readDs("src/components/site-footer.tsx");
  for (const part of ["brand", "tagline", "columns", "baseline", "social"]) {
    assert.match(source, new RegExp(part), `подвал поддерживает ${part}`);
  }
  assert.match(source, /pip-footer__baseline/, "нижняя строка с волосяной линией");
});

test("документация описывает систему целиком: инструкция, токены, стекло, компоненты, перенос", () => {
  const docs = [
    "README.md",
    "docs/01-principles.md",
    "docs/02-tokens.md",
    "docs/03-glass.md",
    "docs/04-components.md",
    "docs/05-porting.md",
  ];
  for (const file of docs) {
    const source = readDs(file);
    assert.ok(source.length > 1200, `${file} — содержательная инструкция`);
    assert.match(source, /[А-Яа-я]/, `${file} написан по-русски`);
  }

  const readme = readDs("README.md");
  assert.match(readme, /Установка/, "в инструкции есть установка");
  assert.match(readme, /Перенос в другой проект/, "есть раздел переноса");
  assert.match(readme, /Версии/, "описаны правила версий");
  assert.match(readme, /styles\.css/, "указана точка входа стилей");

  const porting = readDs("docs/05-porting.md");
  assert.match(porting, /prefers-reduced-motion/, "чек-лист проверяет движение");
  assert.match(porting, /≥ 40 px/, "чек-лист проверяет цели нажатия");
});

test("контраст ключевых пар системы проходит WCAG AA", () => {
  // Часть ролей объявлена через var(--pip-*), поэтому палитра собирается из
  // двух уровней: сначала примитивы, затем роли с прямыми hex-значениями.
  const primitives = Object.fromEntries(
    [...tokens.matchAll(/--pip-([a-z-]+):\s*(#[0-9a-fA-F]{6})/g)].map((match) => [match[1], match[2]]),
  );
  const roles = Object.fromEntries(
    [...tokens.matchAll(/--md-sys-color-([a-z-]+):\s*(#[0-9a-fA-F]{6})/g)].map((match) => [match[1], match[2]]),
  );
  const hex = {
    "on-surface": primitives["ink-dark"],
    "primary": primitives["accent-signal"],
    "on-primary": primitives["ink-light"],
    "surface": primitives["surface-dark"],
    ...roles,
  };
  const luminance = (value) => {
    const [r, g, b] = value
      .replace("#", "")
      .match(/../g)
      .map((part) => parseInt(part, 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => {
    const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (high + 0.05) / (low + 0.05);
  };

  // Основной текст на поверхностях: ждём не ниже 7:1.
  const onSurface = hex["on-surface"];
  for (const surface of [
    "surface-container-low",
    "surface-container-high",
    "surface-container-highest",
    "surface-container-lowest",
  ]) {
    assert.ok(
      ratio(onSurface, hex[surface]) >= 7,
      `${surface}: текст читается (${ratio(onSurface, hex[surface]).toFixed(2)}:1)`,
    );
  }

  // Текст на главном действии: тёмный на фисташке.
  assert.ok(
    ratio(hex["on-primary"], hex["primary"]) >= 7,
    "текст на главном действии читается",
  );
});

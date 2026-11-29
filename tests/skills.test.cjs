// Проверка происхождения агентских навыков.
//
// `skills-lock.json` — единственный источник правды о том, откуда навык взят,
// на каком коммите он остановлен и совпадает ли локальная копия `SKILL.md`
// с зафиксированным sha256. Чужой `SKILL.md` не редактируется: локальные
// решения бренда живут в `AGENTS.md` и `docs/`.
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const lock = JSON.parse(fs.readFileSync(path.join(root, "skills-lock.json"), "utf8"));

function sha256(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

// hashScope: "local" помечает навыки, у которых computedHash считается
// по локальной копии SKILL.md. У навыков, взятых из чужого репозитория и
// зафиксированных по коммиту, hash остаётся хешем исходника.
function localHashSkills() {
  return Object.entries(lock.skills).filter(
    ([, entry]) => entry.hashScope === "local" || entry.sourceType === "local",
  );
}

test("каждый навык из skills-lock.json лежит в репозитории", () => {
  for (const [name, entry] of Object.entries(lock.skills)) {
    const local = path.join(root, ".agents", "skills", name, "SKILL.md");
    assert.ok(fs.existsSync(local), `навык ${name}: нет ${path.relative(root, local)}`);
    assert.equal(typeof entry.source, "string", `навык ${name}: не указан источник`);
  }
});

test("локальные SKILL.md совпадают с зафиксированными sha256", () => {
  const entries = localHashSkills();
  assert.ok(entries.length > 0, "в skills-lock.json нет ни одного локально проверяемого навыка");
  for (const [name, entry] of entries) {
    assert.match(entry.computedHash, /^[0-9a-f]{64}$/, `навык ${name}: битый hash`);
    const local = path.join(root, ".agents", "skills", name, "SKILL.md");
    assert.equal(
      sha256(local),
      entry.computedHash,
      `навык ${name}: SKILL.md изменён — чужой навык не редактируется, см. AGENTS.md`,
    );
  }
});

test("навык anatomy: лицензия, kit и правила внедрения на месте", () => {
  const entry = lock.skills.anatomy;
  assert.ok(entry, "anatomy отсутствует в skills-lock.json");
  assert.equal(entry.source, "wheresryan22/anatomy");
  assert.equal(entry.license, "MIT");
  assert.match(entry.sourceCommit, /^[0-9a-f]{40}$/);

  const dir = path.join(root, ".agents", "skills", "anatomy");
  for (const file of [
    "LICENSE",
    "kit/iso-kit.ts",
    "kit/iso.css",
    "kit/react/draw.tsx",
    "kit/react/live.tsx",
    "references/react.md",
    "references/craft.md",
  ]) {
    assert.ok(fs.existsSync(path.join(dir, file)), `anatomy: нет ${file}`);
  }

  // Собранные примеры — артефакты: они не должны попадать в репозиторий.
  assert.ok(
    fs.readFileSync(path.join(root, ".gitignore"), "utf8").includes(
      "/.agents/skills/anatomy/examples/**/*.html",
    ),
    "anatomy: собранные примеры не исключены из Git",
  );

  // Инструкция проекта обязана ссылаться на правила внедрения фигур.
  const agents = fs.readFileSync(path.join(root, "AGENTS.md"), "utf8");
  assert.ok(agents.includes(".agents/skills/anatomy"), "AGENTS.md: навык не описан");
  assert.ok(
    fs.existsSync(path.join(root, "docs", "iso-figures.md")),
    "docs/iso-figures.md: правила внедрения фигур отсутствуют",
  );
});

test("главный дизайн-скилл: material-3 с референсами и лицензией", () => {
  const entry = lock.skills["material-3"];
  assert.ok(entry, "material-3 отсутствует в skills-lock.json");
  assert.equal(entry.source, "hamen/material-3-skill");
  assert.equal(entry.license, "MIT");
  assert.match(entry.sourceCommit, /^[0-9a-f]{40}$/, "навык зафиксирован по коммиту");

  const dir = path.join(root, ".agents", "skills", "material-3");
  for (const file of [
    "SKILL.md",
    "LICENSE",
    "references/color-system.md",
    "references/typography-and-shape.md",
    "references/component-catalog.md",
    "references/layout-and-responsive.md",
    "references/navigation-patterns.md",
    "references/theming-and-dynamic-color.md",
  ]) {
    assert.ok(fs.existsSync(path.join(dir, file)), `нет ${file}`);
  }
  assert.equal(
    fs.existsSync(path.join(root, ".agents/skills/material-design-3-ui")),
    false,
    "второго M3-навыка нет: источник дизайн-правил один",
  );

  const skill = fs.readFileSync(path.join(dir, "SKILL.md"), "utf8");
  assert.match(skill, /name: material-3/);
  assert.match(skill, /MD3 Compliance Audit/);
  assert.match(skill, /--md-sys-color-/);
  assert.match(skill, /accessibility/i);
});

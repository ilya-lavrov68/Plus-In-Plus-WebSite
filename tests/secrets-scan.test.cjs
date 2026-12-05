const assert = require("node:assert/strict");
const { test } = require("node:test");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

/**
 * Гейт против утечек (`scripts/secrets-scan.cjs`) проверяется на одноразовых
 * каталогах: тест кладёт файл, запускает сканер и смотрит код возврата и
 * правило. Так проверяется и то, что гейт ловит настоящий секрет, и то, что
 * он не срабатывает на документации с примерами заполнения.
 */
const rootDir = path.join(__dirname, "..");
const scanner = path.join(rootDir, "scripts", "secrets-scan.cjs");

const fixtures = [];

// Литералы собираются из частей: файл с настоящим на вид ключом в исходниках
// сам стал бы находкой другого сканера (scripts/security-audit.cjs), а копируют
// такие строки из тестов чаще всего.
const PEM_HEADER = ["-----BEGIN", "RSA PRIVATE KEY-----"].join(" ");
const AWS_KEY = ["AKIA", "IOSFODNN7EXAMPLE"].join("");
// Валидный IBAN и ИНН в исходниках — это и есть персональные данные, поэтому
// фикстуры тоже собираются из частей.
const IBAN = ["DE89", "3704", "0044", "0532", "0130", "00"].join(" ");
const INN = ["7707", "083893"].join("");

function fixture(files) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "pip-secrets-"));
  fixtures.push(directory);
  for (const [name, content] of Object.entries(files)) {
    const absolute = path.join(directory, name);
    fs.mkdirSync(path.dirname(absolute), { recursive: true });
    fs.writeFileSync(absolute, content);
  }
  return directory;
}

test.after(() => {
  for (const directory of fixtures) fs.rmSync(directory, { recursive: true, force: true });
});

/** Сканер печатает путь относительно корня проекта, поэтому смотрим на JSON. */
function scan(directory, extra = []) {
  try {
    const stdout = execFileSync(process.execPath, [scanner, "--dir", directory, "--json", ...extra], {
      cwd: rootDir,
      encoding: "utf8",
    });
    return { status: 0, report: JSON.parse(stdout) };
  } catch (error) {
    assert.equal(error.status, 1, `сканер упал не по правилу: ${error.stderr}`);
    return { status: error.status, report: JSON.parse(error.stdout) };
  }
}

const rulesOf = (report) => report.findings.map((finding) => finding.rule).sort();

test("ключи облака и приватные ключи не проходят", () => {
  const directory = fixture({
    "config.ts": `const key = "${AWS_KEY}";\n`,
    "id.pem": `${PEM_HEADER}\nMIIEow...\n-----END RSA PRIVATE KEY-----\n`,
  });
  const { status, report } = scan(directory);
  assert.equal(status, 1);
  assert.ok(rulesOf(report).includes("cloud-access-key"), "ключ AWS найден");
  assert.ok(rulesOf(report).includes("private-key"), "приватный ключ найден");
  assert.ok(rulesOf(report).includes("key-material-file"), "файл ключа запрещён целиком");
});

test("токены GitHub, Slack и Stripe ловятся по формату", () => {
  const suffix = "A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8";
  const directory = fixture({
    "tokens.txt": [
      `ghp_${suffix}`,
      `xoxb-1234567890-${suffix.toLowerCase()}`,
      `sk_live_${suffix.replace(/[^A-Za-z0-9]/g, "")}`,
    ].join("\n"),
  });
  const { status, report } = scan(directory);
  assert.equal(status, 1);
  const rules = rulesOf(report);
  assert.ok(rules.includes("github-token"));
  assert.ok(rules.includes("slack-token"));
  assert.ok(rules.includes("stripe-key"));
});

test("персональные данные: карта по Луну, IBAN и ИНН рядом со словом", () => {
  // 4111 1111 1111 1111 — публичная тестовая карта, контрольная сумма сходится.
  const valid = fixture({ "payment.txt": "card 4111 1111 1111 1111\n" });
  assert.deepEqual(rulesOf(scan(valid).report), ["payment-card"]);

  // 4111 1111 1111 1112 не проходит Луна: это не номер карты, а случайные цифры.
  const invalid = fixture({ "payment.txt": "card 4111 1111 1111 1112\n" });
  assert.equal(scan(invalid).status, 0, "невалидная карта не считается находкой");

  const iban = fixture({ "bank.txt": `${IBAN}\n` });
  assert.deepEqual(rulesOf(scan(iban).report), ["iban"]);

  const inn = fixture({ "anketa.txt": `ИНН ${INN}\n` });
  assert.deepEqual(rulesOf(scan(inn).report), ["inn"]);

  const bare = fixture({ "anketa.txt": `заказ ${INN}\n` });
  assert.equal(scan(bare).status, 0, "без слова «ИНН» это не документ");
});

test("примеры заполнения и CI-заглушки не считаются секретами", () => {
  const directory = fixture({
    ".env.example": 'AUTH_SECRET=""\nDATABASE_AUTH_TOKEN=""\n',
    "README.md": 'AUTH_SECRET="результат_генератора"\nROBOKASSA_PASSWORD1="пароль_1"\n',
    "ci.yml": 'AUTH_SECRET: "ci-only-secret-used-by-the-test-suite-32ch"\n',
    "code.ts": 'const AUTH_SECRET = process.env.AUTH_SECRET ?? "";\n',
  });
  const { status, report } = scan(directory);
  assert.equal(status, 0, `ложные срабатывания: ${JSON.stringify(report.findings)}`);
});

test("настоящий секрет в присваивании отличается от заглушки", () => {
  const directory = fixture({
    "settings.ts": 'const STRIPE_API_KEY = "9f2Kd83mQz7Lp0Xc4Vb1";\n',
  });
  const { status, report } = scan(directory);
  assert.equal(status, 1);
  assert.deepEqual(rulesOf(report), ["hardcoded-secret"]);
  assert.equal(report.findings[0].line, 1, "указывается строка");
});

test("конфиденциальное значение не печатается в выводе", () => {
  const directory = fixture({ "leak.ts": 'const API_TOKEN = "Zx81Qp09Lm27Rt54Yu";\n' });
  let output = "";
  try {
    execFileSync(process.execPath, [scanner, "--dir", directory], { cwd: rootDir, encoding: "utf8" });
  } catch (error) {
    output = `${error.stdout}${error.stderr}`;
  }
  assert.ok(output.includes("hardcoded-secret"), "правило названо");
  assert.ok(!output.includes("Zx81Qp09Lm27Rt54Yu"), "само значение в лог не попадает");
});

test("исключение из allowlist снимает находку только для своей пары путь+правило", () => {
  const directory = fixture({
    "fixtures/known.txt": `ghp_${"Zz9".repeat(14)}`,
    "live/real.txt": `ghp_${"Yy8".repeat(14)}`,
  });
  const allowlist = path.join(directory, "allow.json");
  fs.writeFileSync(
    allowlist,
    JSON.stringify({ allow: [{ path: `${directory}/fixtures/`, rule: "github-token", reason: "тест" }] }),
  );
  const { status, report } = scan(directory, ["--allowlist", allowlist]);
  assert.equal(status, 1, "второй файл по-прежнему запрещён");
  assert.equal(report.findings.length, 1);
  assert.ok(report.findings[0].file.endsWith("live/real.txt"), "сработало на настоящем файле");
});

test("репозиторий чист: отслеживаемые файлы без секретов и персональных данных", () => {
  const stdout = execFileSync(process.execPath, [scanner, "--tracked"], {
    cwd: rootDir,
    encoding: "utf8",
  });
  assert.match(stdout, /чисто/);
});

test("pre-commit проверяет индекс, а не рабочую копию", () => {
  const hook = fs.readFileSync(path.join(rootDir, ".githooks", "pre-commit"), "utf8");
  assert.match(hook, /scripts\/secrets-scan\.cjs --staged/, "хук вызывает сканер с --staged");
  assert.doesNotMatch(hook, /--no-verify/, "хук не обходит сам себя");
  const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, "package.json"), "utf8"));
  assert.equal(manifest.scripts["security:secrets"], "node scripts/secrets-scan.cjs --tracked");
  assert.match(manifest.scripts["hooks:install"], /core\.hooksPath \.githooks/);
  assert.ok(fs.existsSync(path.join(rootDir, ".github", "secrets-scan-allowlist.json")));
});

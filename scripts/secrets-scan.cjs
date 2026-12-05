#!/usr/bin/env node
/**
 * Гейт против утечек: секреты, ключи и персональные данные в Git.
 *
 * Задача шире, чем «нет .env в индексе». В репозиторий не должны попадать
 * ни рабочие токены, ни приватные ключи, ни дампы и базы, ни номера карт и
 * документов — ни файлом, ни строкой внутри кода или документации.
 *
 * Режимы:
 *
 *   node scripts/secrets-scan.cjs                    # все отслеживаемые файлы
 *   node scripts/secrets-scan.cjs --staged           # только индекс (pre-commit)
 *   node scripts/secrets-scan.cjs --history          # все коммиты в истории
 *   node scripts/secrets-scan.cjs --dir docs/example # каталог без Git (тесты)
 *
 * Коды возврата: 0 — чисто, 1 — есть находки, 2 — ошибка запуска.
 *
 * Найденное значение никогда не печатается: только путь, строка и правило.
 * Секрет в логе терминала или CI — такая же утечка, как в коммите.
 */
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const allowlistFile = path.join(root, ".github", "secrets-scan-allowlist.json");

/** Файлы, которым в Git места нет независимо от содержимого одной строки. */
const FORBIDDEN_PATHS = [
  { pattern: /(^|\/)\.env($|\.)/, rule: "env-file", except: /\.env\.example$/ },
  { pattern: /\.(db|db-wal|db-shm|db-journal|sqlite|sqlite3)$/i, rule: "database-file" },
  { pattern: /\.(pem|key|p12|pfx|jks|keystore|kdbx|asc|gpg)$/i, rule: "key-material-file" },
  { pattern: /(^|\/)id_(rsa|dsa|ecdsa|ed25519)(\.pub)?$/, rule: "ssh-private-key" },
  { pattern: /(^|\/)(\.npmrc|\.netrc|\.pypirc|\.git-credentials|credentials|secrets)\.(json|yml|yaml|txt)?$/i, rule: "credentials-file" },
  { pattern: /(^|\/)(service[-_]?account|firebase[-_]?adminsdk)[^/]*\.json$/i, rule: "service-account-file" },
  { pattern: /(^|\/)(dump|backup)[-_a-z0-9]*\.(sql|dump|tar|gz|zip|7z)$/i, rule: "database-dump-file" },
  { pattern: /(^|\/)\.envrc$/, rule: "env-file" },
];

/** Значения-заглушки: инструкции в документации и фикстуры тестов. */
const PLACEHOLDERS = [
  /^$/,
  /^[*x•.\-_\s]+$/i,
  /^(your|ваш|укажите|сгенерируйте|вставьте)/i,
  /^(change|замените)[-_ ]?me/i,
  /^(example|sample|placeholder|dummy|fake|demo|test)([-_].*)?$/i,
  // CI и локальные стенды подставляют заведомо нерабочие секреты.
  /^(?:ci|test|dev|local|e2e|screenshot)[-_]/i,
  /^(todo|fixme|none|null|undefined|true|false)$/i,
  // Описания на русском: «результат_генератора», «токен-базы». Значение-подсказка,
  // а не секрет; настоящий секрет всегда base64/hex и без кириллицы.
  /[а-яё]/i,
  /^(\.{3}|<.*>|\$\{.*\}|process\.env\..*)$/i,
  /^[A-Z_]+$/, // имя переменной, а не значение
];

function isPlaceholder(value) {
  const trimmed = value.trim().replace(/^["'`]|["'`]$/g, "");
  if (trimmed.length < 8) return true;
  return PLACEHOLDERS.some((pattern) => pattern.test(trimmed));
}

/** Луна: контрольная сумма номера карты. Без неё 16 цифр — не карта. */
function passesLuhn(digits) {
  let sum = 0;
  let double = false;
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }
  return sum % 10 === 0;
}

/** IBAN: mod 97 должен дать 1. Случайные буквы и цифры его не проходят. */
function isValidIban(candidate) {
  const value = candidate.replace(/\s+/g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(value)) return false;
  const rearranged = `${value.slice(4)}${value.slice(0, 4)}`;
  const numbers = rearranged.replace(/[A-Z]/g, (letter) => String(letter.charCodeAt(0) - 55));
  let remainder = 0;
  for (const digit of numbers) remainder = (remainder * 10 + Number(digit)) % 97;
  return remainder === 1;
}

/** ИНН: две контрольные цифры (10 знаков — юрлицо, 12 — физлицо). */
function isValidInn(value) {
  const digits = value.split("").map(Number);
  const checksum = (weights) =>
    (weights.reduce((sum, weight, index) => sum + weight * digits[index], 0) % 11) % 10;
  if (digits.length === 10) {
    return checksum([2, 4, 10, 3, 5, 9, 4, 6, 8]) === digits[9];
  }
  if (digits.length === 12) {
    const first = checksum([7, 2, 4, 10, 3, 5, 9, 4, 6, 8]) === digits[10];
    const second = checksum([3, 7, 2, 4, 10, 3, 5, 9, 4, 6, 8]) === digits[11];
    return first && second;
  }
  return false;
}

/** СНИЛС: сумма цифр с весами, контрольное число не больше 100. */
function isValidSnils(value) {
  const digits = value.replace(/\D/g, "");
  if (digits.length !== 11) return false;
  let sum = 0;
  for (let index = 0; index < 9; index += 1) sum += Number(digits[index]) * (9 - index);
  if (sum < 100) return sum === Number(digits.slice(9));
  if (sum === 100 || sum === 101) return Number(digits.slice(9)) === 0;
  const rest = sum % 101;
  return (rest === 100 ? 0 : rest) === Number(digits.slice(9));
}

const RULES = [
  {
    id: "private-key",
    // Сам заголовок ключа, без тела: тело может быть в любом переносе строк.
    pattern: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----/,
  },
  {
    id: "cloud-access-key",
    pattern: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/,
  },
  {
    id: "github-token",
    pattern: /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,})\b/,
  },
  {
    id: "slack-token",
    pattern: /\bxox[baprs]-[A-Za-z0-9-]{20,}\b/,
  },
  {
    id: "openai-key",
    pattern: /\bsk-(?:proj-)?[A-Za-z0-9_-]{24,}\b/,
    // `sk-` встречается в CSS-классах и именах, поэтому требуем длину и
    // отсутствие повторяющегося хвоста вида `sk-xxxxxxxx`.
    reject: (match) => /^(?:x+|\.+|-+)$/i.test(match.slice(3)),
  },
  {
    id: "stripe-key",
    // Тестовые ключи Stripe тоже не хранят в Git: они открывают доступ к
    // тестовому аккаунту и путаются с боевыми при аудите.
    pattern: /\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{20,}\b/,
  },
  {
    id: "google-api-key",
    pattern: /\bAIza[0-9A-Za-z_-]{35}\b/,
  },
  {
    id: "telegram-bot-token",
    pattern: /\b\d{8,10}:[A-Za-z0-9_-]{35}\b/,
  },
  {
    id: "json-web-token",
    pattern: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/,
  },
  {
    id: "hardcoded-secret",
    pattern: /\b([A-Z0-9_]*(?:SECRET|TOKEN|PASSWORD|PASSWD|API_KEY|PRIVATE_KEY|ACCESS_KEY)[A-Z0-9_]*)\b\s*[:=]\s*["'`]([^"'`\r\n]{8,})["'`]/,
    value: (match) => match[2],
    reject: (match) => isPlaceholder(match[2]),
  },
  {
    id: "connection-string-with-password",
    pattern: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqp):\/\/[^\s:@/]+:[^\s@/]{6,}@/,
  },
  {
    id: "payment-card",
    pattern: /\b(?:\d[ -]?){13,19}\b/,
    accept: (match) => {
      const digits = match.replace(/\D/g, "");
      return digits.length >= 13 && digits.length <= 19 && passesLuhn(digits);
    },
  },
  {
    id: "iban",
    pattern: /\b[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]{4}){3,7}(?:[ ]?[A-Z0-9]{1,4})?\b/,
    accept: (match) => isValidIban(match),
  },
  {
    id: "inn",
    // ИНН ищется только рядом со словом: 10 случайных цифр проходят контрольную
    // сумму с вероятностью 1/10, и без контекста это шум, а не персональные данные.
    pattern: /(?:ИНН|INN)[^\n]{0,16}?\b(\d{10}|\d{12})\b/i,
    accept: (_text, match) => isValidInn(match[1]),
  },
  {
    id: "snils",
    pattern: /(?<!\d)\d{3}-\d{3}-\d{3}[ -]?\d{2}(?!\d)/,
    accept: (match) => isValidSnils(match),
  },
  {
    id: "ru-passport",
    // Серия и номер имеют смысл только рядом со словом «паспорт»: иначе это
    // любые 10 цифр из номера заказа.
    pattern: /(?:паспорт|passport)[^\n]{0,24}?\b\d{2}\s?\d{2}\s?[№N]?\s?\d{6}\b/i,
  },
];

/** Расширения, где поиск секретов имеет смысл: бинарники не читаем. */
const TEXT_EXTENSIONS = new Set([
  ".ts", ".tsx", ".js", ".jsx", ".cjs", ".mjs", ".json", ".jsonc", ".yml", ".yaml",
  ".md", ".mdx", ".txt", ".sql", ".sh", ".bash", ".zsh", ".env", ".example", ".css",
  ".scss", ".html", ".xml", ".toml", ".ini", ".conf", ".properties", ".csv", ".tsv",
  ".patch", ".diff", ".gitignore", ".gitattributes", ".dockerfile", ".prisma", ".pem", ".key", "",
]);
const MAX_BYTES = 2 * 1024 * 1024;

function isTextCandidate(file) {
  const extension = path.extname(file).toLowerCase();
  const basename = path.posix.basename(file);
  if (basename === "Dockerfile" || basename === "Makefile" || basename.startsWith(".env")) return true;
  return TEXT_EXTENSIONS.has(extension);
}

function loadAllowlist(file = allowlistFile) {
  if (!fs.existsSync(file)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    return Array.isArray(parsed.allow) ? parsed.allow : [];
  } catch (error) {
    throw new Error(`allowlist не разобран: ${error.message}`);
  }
}

/** Путь из записи может быть относительным корня проекта или абсолютным. */
function pathMatches(entryPath, file) {
  if (entryPath === file) return true;
  if (!entryPath.endsWith("/")) return false;
  if (file.startsWith(entryPath)) return true;
  // Сканер умеет ходить по каталогу вне репозитория (тесты): тогда в находках
  // путь относителен корня, а исключение задано абсолютным.
  return path.resolve(root, file).startsWith(entryPath);
}

function allowed(allowlist, file, rule) {
  return allowlist.some(
    (entry) => pathMatches(entry.path, file) && (entry.rule === rule || entry.rule === "*"),
  );
}

/** Проверка пути: запрещённые имена ловятся до чтения содержимого. */
function checkPath(file, allowlist, findings) {
  for (const { pattern, rule, except } of FORBIDDEN_PATHS) {
    if (!pattern.test(file)) continue;
    if (except && except.test(file)) continue;
    if (allowed(allowlist, file, rule)) continue;
    findings.push({ file, line: 0, rule });
  }
}

/** Все правила по строкам одного файла. */
function checkContent(file, content, allowlist, findings) {
  const lines = content.split(/\r?\n/);
  const seen = new Set();
  lines.forEach((text, index) => {
    if (!text || text.length > 4000) return;
    for (const rule of RULES) {
      const match = text.match(rule.pattern);
      if (!match) continue;
      if (rule.value ? rule.reject?.(match) : rule.reject?.(match[0])) continue;
      if (rule.accept && !rule.accept(match[0], match)) continue;
      if (allowed(allowlist, file, rule.id)) continue;
      const key = `${rule.id}:${index}`;
      if (seen.has(key)) continue;
      seen.add(key);
      findings.push({ file, line: index + 1, rule: rule.id });
    }
  });
}

function readText(file) {
  const absolute = path.join(root, file);
  let stat;
  try {
    stat = fs.statSync(absolute);
  } catch {
    return null;
  }
  if (!stat.isFile() || stat.size === 0 || stat.size > MAX_BYTES) return null;
  if (!isTextCandidate(file)) return null;
  const buffer = fs.readFileSync(absolute);
  // Управляющие байты — почти всегда бинарник; ещё и защита от гигантских строк.
  if (buffer.subarray(0, 8000).includes(0)) return null;
  return buffer.toString("utf8");
}

function git(args) {
  return execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
}

function trackedFiles() {
  return git(["ls-files", "-z"]).split("\0").filter(Boolean);
}

function stagedFiles() {
  return git(["diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"]).split("\0").filter(Boolean);
}

/** Содержимое из индекса: рабочая копия может отличаться от того, что уйдёт в коммит. */
function stagedContent(file) {
  try {
    return execFileSync("git", ["show", `:${file}`], {
      cwd: root,
      encoding: "utf8",
      maxBuffer: MAX_BYTES,
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch {
    return null;
  }
}

function directoryFiles(directory) {
  const absolute = path.resolve(root, directory);
  const files = [];
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name === ".git") continue;
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else files.push(path.relative(root, full).split(path.sep).join("/"));
    }
  };
  walk(absolute);
  return files;
}

/** История: то, что уже закоммичено. Секрет из старого коммита всё ещё утёк. */
function historyFindings(allowlist, findings) {
  const added = git(["log", "--all", "--diff-filter=A", "--name-only", "--pretty=format:"])
    .split(/\r?\n/)
    .filter(Boolean);
  const unique = [...new Set(added)];

  for (const file of unique) {
    const local = [];
    checkPath(file, allowlist, local);
    for (const finding of local) {
      findings.push({ ...finding, file: `(history) ${finding.file}` });
    }
  }

  // Содержимое исторических версий: `git grep` по всем коммитам сразу.
  const commits = git(["rev-list", "--all"]).split(/\r?\n/).filter(Boolean);
  const patterns = [
    { pattern: "-----BEGIN [A-Z ]*PRIVATE KEY-----", rule: "private-key" },
    { pattern: "(AKIA|ASIA)[0-9A-Z]{16}", rule: "cloud-access-key" },
    { pattern: "gh[pousr]_[A-Za-z0-9]{36,}", rule: "github-token" },
    { pattern: "xox[baprs]-[A-Za-z0-9-]{20,}", rule: "slack-token" },
    { pattern: "sk-(proj-)?[A-Za-z0-9_-]{24,}", rule: "openai-key" },
  ];
  for (const { pattern, rule } of patterns) {
    let output = "";
    try {
      output = execFileSync("git", ["grep", "-I", "-n", "-E", "-e", pattern, ...commits, "--"], {
        cwd: root,
        encoding: "utf8",
        maxBuffer: 256 * 1024 * 1024,
        stdio: ["ignore", "pipe", "ignore"],
      });
    } catch {
      continue; // git grep возвращает 1, когда совпадений нет.
    }
    for (const line of output.split(/\r?\n/).filter(Boolean)) {
      const [commit, file, lineNumber] = line.split(":");
      if (!file) continue;
      if (allowed(allowlist, file, rule)) continue;
      findings.push({
        file: `(history ${commit.slice(0, 8)}) ${file}`,
        line: Number(lineNumber) || 0,
        rule,
      });
    }
  }
}

function parseArgs(argv) {
  const parsed = { mode: "tracked" };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--staged") parsed.mode = "staged";
    else if (arg === "--tracked") parsed.mode = "tracked";
    else if (arg === "--history") parsed.mode = "history";
    else if (arg === "--dir") {
      parsed.mode = "dir";
      parsed.directory = argv[(index += 1)];
    }
    else if (arg === "--allowlist") parsed.allowlist = argv[(index += 1)];
    else if (arg === "--json") parsed.json = true;
    else if (arg === "--quiet") parsed.quiet = true;
    else if (arg === "--help" || arg === "-h") parsed.help = true;
    else throw new Error(`неизвестный аргумент: ${arg}`);
  }
  return parsed;
}

function main() {
  const cli = parseArgs(process.argv.slice(2));
  if (cli.help) {
    console.log(
      "usage: secrets-scan [--tracked|--staged|--history|--dir <path>] [--allowlist <path>] [--json] [--quiet]",
    );
    return 0;
  }

  const allowlist = loadAllowlist(cli.allowlist ? path.resolve(root, cli.allowlist) : allowlistFile);
  const findings = [];
  let scanned = 0;

  if (cli.mode === "history") {
    if (!fs.existsSync(path.join(root, ".git"))) {
      console.error("secrets-scan: история недоступна без .git");
      return 2;
    }
    historyFindings(allowlist, findings);
  } else {
    const files =
      cli.mode === "staged" ? stagedFiles() :
      cli.mode === "dir" ? directoryFiles(cli.directory ?? ".") :
      trackedFiles();

    for (const file of files) {
      checkPath(file, allowlist, findings);
      if (!isTextCandidate(file)) continue;
      const content = cli.mode === "staged" ? stagedContent(file) : readText(file);
      if (content === null) continue;
      scanned += 1;
      checkContent(file, content, allowlist, findings);
    }
  }

  const uniqueFindings = [...new Map(findings.map((f) => [`${f.file}:${f.line}:${f.rule}`, f])).values()];

  if (cli.json) {
    console.log(JSON.stringify({ scanned, findings: uniqueFindings }, null, 2));
  } else if (uniqueFindings.length) {
    console.error(`secrets-scan: ${uniqueFindings.length} находок — коммит запрещён.`);
    for (const finding of uniqueFindings) {
      const where = finding.line ? `${finding.file}:${finding.line}` : finding.file;
      console.error(`- ${where} [${finding.rule}]`);
    }
    console.error(
      "Значения намеренно не печатаются. Уберите данные из коммита, отзовите ключ, " +
        "а осознанные исключения добавьте в .github/secrets-scan-allowlist.json с причиной.",
    );
  } else if (!cli.quiet) {
    const scope =
      cli.mode === "history" ? "история коммитов" :
      cli.mode === "staged" ? "индекс" :
      cli.mode === "dir" ? `каталог ${cli.directory ?? "."}` : "отслеживаемые файлы";
    console.log(`secrets-scan: чисто — ${scope}, ${scanned} текстовых файлов, 0 находок.`);
  }

  return uniqueFindings.length ? 1 : 0;
}

if (require.main === module) {
  try {
    process.exitCode = main();
  } catch (error) {
    console.error(`secrets-scan: ${error.message}`);
    process.exitCode = 2;
  }
}

module.exports = { RULES, FORBIDDEN_PATHS, passesLuhn, isValidIban, isValidInn, isValidSnils };

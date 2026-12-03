/**
 * Безопасные адреса из базы и админки.
 *
 * Адрес из CMS — данные, а не код. `javascript:` в `href` выполняется в origin
 * сайта, поэтому проверка схемы стоит на границе: и при разборе строк сборок в
 * админке, и при отрисовке продукта.
 */
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const loader = pathToFileURL(path.join(__dirname, "..", "scripts", "lib", "ts-loader.mjs")).href;

test("пропускает только http и https", async () => {
  const { safeHttpUrl } = await import(
    pathToFileURL(path.join(__dirname, "..", "lib", "safe-url.ts")).href
  );

  assert.equal(safeHttpUrl("https://example.test/file.zip"), "https://example.test/file.zip");
  assert.equal(safeHttpUrl("http://example.test/a?b=1"), "http://example.test/a?b=1");
  assert.equal(safeHttpUrl("  https://example.test/x  "), "https://example.test/x");

  for (const bad of [
    "javascript:alert(document.cookie)",
    "JavaScript:alert(1)",
    "data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==",
    "vbscript:msgbox(1)",
    "file:///etc/passwd",
    "//example.test/x",
    "/uploads/media/a.webp",
    "https://user:pass@example.test/x",
    "https://example.test/a b.zip",
    "",
    null,
    undefined,
    42,
    {},
  ]) {
    assert.equal(safeHttpUrl(bad), null, `должно быть отклонено: ${String(bad)}`);
  }
});

test("слишком длинный адрес не проходит", async () => {
  const { safeHttpUrl } = await import(
    pathToFileURL(path.join(__dirname, "..", "lib", "safe-url.ts")).href
  );
  assert.equal(safeHttpUrl(`https://example.test/${"a".repeat(3000)}`), null);
});

test("строка сборки со схемой javascript: отбрасывается целиком", async () => {
  const { register } = require("node:module");
  register(loader);
  const { parseDownloadFields } = await import(
    pathToFileURL(path.join(__dirname, "..", "lib", "studio-downloads.ts")).href
  );

  const downloads = parseDownloadFields({
    source: ".zip | https://example.test/ok.zip | 1 МБ",
    files: ".jar | javascript:alert(1) | 2 МБ\n.jar | data:text/html,<script>alert(1)</script>",
    installers: "Windows | .msi | https://example.test/app.msi | 3 МБ\nWindows | .exe | javascript:alert(1)",
  });

  assert.equal(downloads.length, 2, "остались только http(s)-сборки");
  assert.deepEqual(
    downloads.map((row) => row.url),
    ["https://example.test/ok.zip", "https://example.test/app.msi"],
  );
});

test("витрина продукта берёт адрес репозитория только со схемой http(s)", () => {
  const source = require("node:fs").readFileSync(
    path.join(__dirname, "..", "lib", "studio-products.ts"),
    "utf8",
  );
  assert.match(source, /repoUrl: safeHttpUrl\(record\.repo_url\) \?\? ""/, "repoUrl проверяется при чтении из базы");
});

# Оценка безопасности Plus In Plus и план дальнейших работ

Первичная оценка: **2026-10-26**; архитектура актуализирована после удаления CMS-слоя и перевода данных на собственный SQL **2026-11-03**. База сравнения: `d583e92725c1c30095882af1e5d21ce06cb6799d`; оцениваемый delta находится в ветке, содержащей этот документ.

Это оценка исходников и автоматических проверок, **не** сертификация, внешний penetration test, infrastructure audit, юридическое заключение или production security rating. Не было доступа к настроенной non-production/production БД, реальному HTTPS endpoint, cloud account, SIEM, backup vault или live Robokassa. Mock repositories, in-memory doubles и disposable SQLite не выдаются за staging/production evidence.

## 1. Результат и объём изменений

В baseline уже были server-side RBAC/ownership, Auth.js credentials, bcrypt, generic login failures, bounded/shared rate limiting, Zod, parameterized SQLite/libSQL queries, HTML sanitization, image re-encoding, nonce CSP, payment signature/state checks и transactional ActivityLog.

Текущий hardening delta добавляет или завершает:

- **Additive MFA/session schema:** `pending_logins`, `auth_sessions`, `mfa_backup_codes`, `webauthn_credentials` и nullable `activity_logs.actorPseudonym`. Health проверяет обязательные прикладные таблицы. Схема принадлежит репозиторию (`db/schema.sql`) и применяется reviewed `db:migrate`; для managed/production окружения по-прежнему нужны backup и staging verification.
- **TOTP:** secrets шифруются AES-256-GCM с отдельным HKDF-derived key из `AUTH_SECRET`; pending setup действует десять минут и атомарно переиспользуется между вкладками. Форма привязана к timestamp конкретного enrollment: устаревший QR получает отдельное recovery-состояние, а invalid code оставляет только redacted event `auth.mfa.failed`. Verification throttled, `window: 1` не расширяется.
- **WebAuthn/passkeys:** registration/authentication через SimpleWebAuthn 14, user verification required, алгоритмы `-7` и `-257`; production требует HTTPS, `WEBAUTHN_ORIGIN` и `WEBAUTHN_RP_ID` с hostname/parent-domain validation.
- **Исправление MFA serialization:** `AuthenticationResponseJSON` явно кодируется в JSON перед URL-encoded Auth.js credentials boundary и строго декодируется с size/shape checks в `authorize`. Отсутствующее passkey-поле больше не превращается в строку `"undefined"`; malformed passkey payload не проваливается в TOTP/backup branch. Challenge/origin/RP ID/UV/replay/rate-limit проверки не ослаблены.
- **Backup codes:** десять одноразовых кодов, только SHA-256 hashes в БД, atomic `usedAt` consumption и regeneration после owner verification. Staff не может удалить последний second factor.
- **MFA login boundary:** пятиминутный pending login, пять попыток, одноразовое consumption. Staff без фактора получает только `USER` session и `/profile?mfa=required`; ordinary customer login сохранён. Role change во время challenge не повышает сессию автоматически.
- **Access/refresh sessions:** 15-минутный access, семидневный refresh с исходной absolute expiry и максимум три активные sessions. Единый источник чисел — `lib/session-policy.ts`. Refresh/device hashes, rotation, device binding, reuse/race revocation, logout/password revocation и persisted role downgrade реализованы в коде: позднее повышение не восстанавливает staff mode без нового входа.
- **Same-origin state changes:** создание платёжной ссылки и refresh принимают только POST. Payment требует `application/x-www-form-urlencoded`, auth, throttling, owner/staff checks, `awaiting_payment` и согласованную положительную цену. State-changing payment GET удалён.
- **SSRF:** protocol/port/credential restrictions, hostname/IP/DNS validation, connection-time pinning validated address через Undici dispatcher, redirect revalidation, timeout, streamed body cap и cancellation unread body.
- **CSP telemetry:** legacy и Reporting API bodies, включая camelCase directive fields; rate limit и body cap; structured event содержит только allowlisted directive, но не URLs, samples, cookies, IP или user agent.
- **Sanitized errors:** health и остальные reviewed server errors логируют fixed event и allowlisted code без provider messages/stacks/connection strings.
- **Audit retention CLI:** dry-run по умолчанию, HMAC pseudonyms для direct actor/email/IPv4, явный apply confirmation и отдельный ключ. Это не scheduled production retention и не universal GDPR deletion.
- **Supply-chain updates:** SimpleWebAuthn 14.0.x и совместимый `undici` 7.30.1 с lockfile/overrides; полный npm audit остаётся CI gate.
- **Постоянный UI/UX-стандарт:** `docs/ui-ux-pro-max.md` и обязательная ссылка в `AGENTS.md`; утверждённые PIP UI-решения сохранены.

Обычный вход клиента, отдельный staff mode, manager customer/order scope, правила quote/orderable services, database-authoritative CMS, author-controlled content, uploads и RU/EN UI не удалялись.

## 2. Подтверждённые репозиторные проверки и их границы

| Проверка | Последний репозиторный результат | Что это доказывает / чего не доказывает |
| --- | --- | --- |
| Полный `npm test` | **634/634 passed** (2026-11-02) | Включает прежние RBAC/payment/CMS/upload regressions и MFA/session/CSP/SSRF/health/origin tests, включая stable/stale/expired TOTP enrollment. Это не staging или external test. |
| Focused MFA/session regressions | Passed внутри полного suite | TOTP challenge consumption, backup-code single use, role-demotion/re-promotion semantics, refresh rotation/reuse/device binding, three-session limit и selective revocation на in-memory doubles. Не доказывает live authenticator или distributed DB race. |
| Реальная MFA ceremony integration | **4/4 passed** | `tests/mfa-ceremony-integration.test.cjs`: настоящие action functions, URL-encoded `@auth/core` parser, Credentials provider, SimpleWebAuthn, QR/TOTP, bcrypt и настоящий SQL-слой на disposable SQLite. Дополнительно проверены parallel/reopened setup, один `setupId`, отклонение stale enrollment, истечение TTL и успешное renewal. Это не физический/platform authenticator и не staging. |
| Локальный Next.js HTTP MFA smoke | **Passed** | До fix реальный `next dev` воспроизвёл `The verification code is invalid or expired.` для валидной signed assertion; после fix тот же flow завершился успешно. `beginTotpSetup` → QR → `enableTotp` также прошёл на HTTP в development и в собранном `next start`; pending secret очищен. Не доказывает чужой deployment, HTTPS-домен или браузерный authenticator. |
| Локальный HTTPS production browser MFA review | **Passed** | QR декодирован в `otpauth://`; код вычислен независимой HMAC-реализацией и принят. Проверены invalid recovery, server/client expiry, renewal и повторный Staff sign-in как `ADMIN`; RU/EN, 320–1440 px, keyboard и console. Disposable SQLite и самоподписанный TLS не являются production evidence. |
| Focused SSRF/CSP/health/origin | Passed внутри полного suite | Body-cap read stop/cancellation, redirect revalidation, modern CSP fields/redaction, health log redaction и cross-origin rejection до side effects. Не live DNS rebinding или browser CSP verification. |
| Focused WebAuthn config / audit retention | Passed внутри полного suite | Production origin/RP ID/HTTPS validation, deterministic pseudonyms, repeated regex safety и clean-record no-op. Не live authenticator или production retention job. |
| `npm run security:audit` | Passed: **494 source files**, no high-confidence findings | Focused policy checks выбранных secrets/CORS/raw-SQL/HTML/dynamic-execution patterns. Не полный SAST и не гарантия отсутствия секретов. |
| `npm run security:dependencies` | **0 vulnerabilities** | Point-in-time full npm audit. Не гарантия будущего отсутствия advisories или поддержки всех версий. |
| `npm run security:secrets` | **Passed: 750 текстовых файлов, 0 находок** (2026-11-02) | Секреты, ключи и персональные данные в отслеживаемых файлах: приватные ключи, AWS/GitHub/Slack/Stripe/OpenAI/Google-токены, JWT, пароли в строках подключения, номера карт (проверка Луна), IBAN (mod 97), ИНН и СНИЛС (контрольные суммы), паспорт рядом со словом, а также запрещённые файлы (`.env`, базы, дампы, `*.pem`, `id_rsa`). Не заменяет внешний secret-scanning и проверку утечек в сторонних сервисах. |
| `npm run security:secrets:history` | **Passed** | Те же правила по всем коммитам: `git log --diff-filter=A` для путей и `git grep` по истории для строк. Ограничение — локальная история: форки, удалённые ветки и форс-пуш не покрываются. |
| `pre-commit` (`npm run hooks:install`) | **Установлен и проверен** | Индекс проверяется перед коммитом: подставленный AWS-ключ и приватный ключ остановили коммит, значения в вывод не попали. Хук локальный, поэтому CI дополнительно повторяет скан — обход `--no-verify` не проходит незамеченным. |
| ESLint / TypeScript / production build | **Passed** | `npm run lint` без warnings/errors, `tsc --noEmit` и `next build` успешны. Это не заменяет browser/runtime checks и managed staging. |
| Disposable schema + local production smoke | **Passed** | `db:migrate`/`db:check`: 16 обязательных таблиц; health `ok`, `/`, `/shop`, `/blog`, `/sitemap.xml` — 200; payment GET — 405; cross-origin POST — 403; пустой refresh — 401; CSP reporting headers есть. Это не staging/Turso/production. |
| Managed Turso / remote concurrency | **Не выполнялись** | Реальные migrations и ceremonies выполняются на disposable SQLite; managed remote environment и distributed concurrency требуют отдельного reviewed staging run. |
| Operational MFA у всех staff | **Не подтверждено** | Код enforcement есть; реальные пользователи должны настроить факторы и пройти recovery drill. |
| Live HIBP / Upstash | **Не проверялись** | Protocol/atomic behavior покрыт mocks; production connectivity и outage behavior требуют smoke. |
| Live Robokassa | **Не выполнялась; реальные платежи не принимаются** | Нельзя заявлять successful payment. Цены и включение требуют manager/founder confirmation. |
| Browser design/performance review | **Passed для затронутых публичных маршрутов и auth flows** | Production browser: 8 публичных routes, AI video controls/fallback, mobile reduced motion, blog filter, admin/manager/customer. Slow frames >50 ms в финальном scroll profile не обнаружены; это не полный external design audit или проверка всех возможных states. |
| Security Headers / SSL Labs | **Не выполнялись** | A/A+ нельзя вывести из source headers; нужен реальный HTTPS endpoint. |
| External penetration test | **Не выполнялся** | Source review и unit tests не заменяют независимую проверку. |
| Backup restoration / IR/GDPR certification | **Не выполнялись** | Runbooks и CLI не доказывают recoverability, compliance или incident readiness. |

Сообщённый отказ TOTP на deployed-площадке локально **не воспроизвёлся**: формат URI совпал с независимыми HMAC/`pyotp`, а production browser scenario принял код. После повторного пользовательского отчёта добавлены привязка формы к enrollment, отдельное stale/expired recovery и redacted `auth.mfa.failed` для invalid setup code. Это устраняет подтверждённый stale-QR дефект, но не доказывает причину отказа на чужой инфраструктуре. Если invalid сохраняется на текущем QR после deploy, нужны только конкретный UI result и redacted server event `auth.mfa.failed`; также проверить `npm run db:check`, UTC/NTP на сервере, автоматическое время на authenticator-устройстве, одинаковый `AUTH_SECRET` на всех инстансах и отсутствие его ротации между setup и enable. Секреты, QR, TOTP codes и содержимое БД в тикет не включать.

Полный CI в `.github/workflows/ci.yml` дополнительно запускает install/doctor, audits, lint, TypeScript, tests, disposable `db:migrate`/`db:check`, production build и HTTP smoke. Он не имеет production secrets и не применяет реальную схему.

## 3. OWASP Top 10 mapping

**Partial** означает наличие полезных controls при остающейся потребности в production или independent assurance.

| Категория | Repository evidence | Оставшийся риск |
| --- | --- | --- |
| A01 Broken Access Control | Server-derived roles, DB/token effective roles, founder rules, manager scope, owned cart/order/support, staff MFA enforcement и regressions. Partial. | Нужны external horizontal/vertical tests и centralized permission-denied alerting. |
| A02 Cryptographic Failures | bcrypt cost 12, encrypted TOTP, hashed backup/refresh secrets, secure production cookies и HSTS при правильном HTTPS deployment. Partial. | TLS/ciphers, certificate automation, Turso/storage/backups encryption, key rotation и managed secret store не проверены. |
| A03 Injection | Parameterised SQL binds, Zod, sanitization, request caps/type checks и no runtime `child_process`. Partial. | Нужны independent SQL/command/template/fuzz tests. |
| A04 Insecure Design | Deny-by-default roles, server-authoritative prices/CMS, MFA/session architecture, abuse limits, audit records и IR/GDPR/DR templates. Partial. | Нужны approved threat model, RTO/RPO, operational recovery и periodic design reviews. |
| A05 Security Misconfiguration | Nonce CSP, anti-framing, nosniff/referrer/permissions, HSTS, production CSP enforcement и telemetry endpoint. Partial. | Proxy redirect/forwarded-header overwrite, CDN/WAF, TLS и host/container hardening требуют deployment verification. HSTS `includeSubDomains` требует all-subdomain review. |
| A06 Vulnerable and Outdated Components | Exact lockfile, `npm ci`, full audit в CI, текущий zero finding. Partial. | Нужны continuous advisory monitoring, SBOM, supported ESLint/dependency upgrades и dependency/action provenance. |
| A07 Identification and Authentication Failures | Strong/HIBP passwords, generic errors, throttling, TOTP/WebAuthn/backup codes, pending challenge limits, 15-minute access, rotating seven-day refresh, device binding и three-session limit. Repository controls реализованы; overall Partial. | Нужны real staff enrollment, authenticator/browser tests, staging concurrency/revocation, risk-based signals и incident recovery. |
| A08 Software and Data Integrity Failures | Lockfile/CI, schema/build checks, transactional audit, payment signature/amount/order/state validation. Partial. | Actions pinned by tags, не commit SHA; нет SBOM, artifact signing/provenance и independent integrity assessment. |
| A09 Security Logging and Monitoring Failures | ActivityLog, fixed-field auth/refresh events, sanitized errors, health и redacted CSP telemetry; retention CLI. Partial. | Нет подтверждённого central immutable logging, alerting/on-call и approved automated retention schedule. |
| A10 Server-Side Request Forgery | Public protocol/port/IP/DNS rules, connection-time validated-IP pinning, redirect revalidation, timeout/body cap и focused tests. Partial. | Нужны live rebinding/egress tests и при необходимости dedicated egress proxy; external network behavior не проверялся. |

XML parsing не обнаружен как application request path. CORS остаётся same-origin по умолчанию. JSON media-type checks и same-origin POST boundaries дополняют, но не заменяют Auth.js/Next.js Server Action protections и отдельную CSRF matrix для всех будущих routes.

## 4. NIST CSF 2.0 — все шесть функций

| Функция | Текущее evidence | Статус и следующее действие |
| --- | --- | --- |
| **Govern** | Эта оценка, reporting policy, IR/GDPR/DR и deployment runbooks | **Partial.** Назначить owners/deputies, risk acceptance, vendor ownership, approval и review cadence. |
| **Identify** | Data inventory, source/dependency review, documented assets/threats | **Partial.** Завершить production asset/data-flow inventory, processor register, BIA и external attack-surface validation. |
| **Protect** | RBAC/ownership, MFA/session controls, passwords, throttling, validation, headers, uploads, SSRF pinning, secrets rules и CI | **Partial.** Применить reviewed schema, включить staff MFA, проверить TLS/IAM/encryption, secret manager, WAF и retention. |
| **Detect** | Health, ActivityLog, structured auth/refresh/security events и redacted CSP endpoint | **Partial.** Centralize tamper-resistant logs, alert на spikes/role/payment/session anomalies и отрепетировать queries. |
| **Respond** | [IR runbook](incident-response.md), containment/revocation/rotation levers | **Template only.** Назначить on-call/legal contacts, off-site evidence и tabletop exercise. |
| **Recover** | Backup commands, session-revocation guidance и [DR runbook](disaster-recovery.md) | **Not proven.** Утвердить RTO/RPO, создать immutable off-site copies и выполнить isolated restore. |

## 5. MITRE ATT&CK defensive mapping

Это defensive coverage map, а не заявление о certification ATT&CK.

| Technique | Релевантные controls | Gap / validation |
| --- | --- | --- |
| T1110.001 Password Guessing; T1110.004 Credential Stuffing | bcrypt, dummy comparison, 5/10-attempt limits, progressive delay, HIBP/password policy, generic errors и MFA | Shared production limiter, distributed-attack tests, alerting и при необходимости risk-based CAPTCHA |
| T1078 Valid Accounts | Blocked users, effective roles, staff opt-in + MFA, pending limits, password/session revocation | Operational enrollment, stolen-session detection, device/risk signals и access recertification |
| T1550.004 Web Session Cookie | Short access JWT, hashed rotating refresh, device binding, reuse/race revocation, three-session limit и Secure/HttpOnly cookies | Cookie inspection и replay/concurrency tests на реальном deployment |
| T1136 Create Account | Registration всегда USER, input allowlist и registration limits | Abuse monitoring и optional risk-based challenge; self-service role assignment отсутствует |
| T1098 Account Manipulation | Admin/founder role restrictions, founder rules, last-staff-factor protection и audit | Alerts на role/password/block/MFA changes и periodic recertification |
| T1190 Exploit Public-Facing Application | Validation, caps, headers, sanitization, parameterized queries, dependency audit и tests | Independent SAST/DAST/fuzzing и external penetration test |
| T1059 Command and Scripting Interpreter; T1059.007 JavaScript | No runtime command execution identified, policy checks, nonce CSP и sanitizer | Browser exploit testing, real CSP telemetry review и trusted-types evaluation |
| T1105 Ingress Tool Transfer | Raster allowlist, signatures, Sharp re-encoding, UUID names, no SVG и path confinement | Aggregate multipart limits и malware scanning для будущих non-image formats |
| T1580 Cloud Infrastructure Discovery | SSRF private/metadata blocking, DNS pinning, redirect revalidation и capped reads | Live rebinding и egress-proxy validation |
| T1499 Endpoint Denial of Service | Bounded limiter map, optional shared limiting, body/pixel limits, timeout/capped SSRF reads | CDN/WAF global 100 requests/IP/minute policy, load tests и distributed availability decisions |
| T1070 Indicator Removal on Host | Append-oriented transaction-bound ActivityLog и optional pseudonymization | DB admins могут изменять local rows; нужен immutable off-site export и legal-hold process |
| T1485 Data Destruction; T1486 Data Encrypted for Impact | Backup/DR guidance, scoped permissions и session revocation after restore | Immutable/offline copies, separate backup credentials, restore drills и ransomware tabletop |
| T1567 Exfiltration Over Web Service | CSP `connect-src 'self'`, restricted/pinned import target и no arbitrary avatar fetching | Egress allowlisting, anomaly monitoring и vendor/data-transfer review |

## 6. Приоритетный оставшийся план

### P0 — до Internet-facing production release

1. **Схема и staging:** backup, reviewed `db:migrate`, `db:check`, health 16 и полный staging smoke на копии. Проверить MFA enrollment/login/recovery, passkeys в браузере, refresh rotation/reuse/race, logout/password revocation и четыре concurrent sessions.
2. **Operational MFA:** включить второй фактор у каждого FOUNDER/ADMIN/MANAGER, сохранить backup codes в approved manager, назначить recovery owners и убедиться, что ordinary customer login сохранён.
3. **Deployment security:** HTTPS-only redirect, trusted proxy headers, secure `__Secure-` cookies, `WEBAUTHN_*`, TLS/ciphers/certificate renewal и all-subdomain HSTS review. Выполнить external Security Headers/SSL Labs без выдумывания оценок.
4. **Abuse controls:** настроить и проверить Upstash/equivalent, CDN/WAF global limits, NAT exceptions, limiter outage alerts и при необходимости risk-based CAPTCHA.
5. **Secrets и payments:** managed secret store для payment/provider credentials, rotation drill, Turso/IAM/encryption review. Robokassa оставить без реальных платежей до manager/founder confirmation и successful live verification.
6. **Monitoring/privacy:** central off-site logs, alerting/on-call, approved CSP/log retention, legal bases/processors и отдельный monitored schedule для retention CLI. Не запускать cleanup поверх incident/legal hold.
7. **Recoverability:** encrypted immutable off-site backups БД/uploads и successful isolated restore, включая restored-session revocation и privacy reapplication.
8. **Независимая проверка:** authenticated/unauthenticated penetration test с remediation/retest до любого заявления об успешном pentest.

### P1 — следующая engineering-итерация

- Commit-SHA-pinned GitHub Actions, Dependabot/Renovate review, SBOM, artifact provenance и supported ESLint/dependency upgrade plan.
- Live DNS-rebinding/egress test environment и professional SAST/DAST/fuzzing для parsers, uploads, URL canonicalization, RBAC и payment callbacks.
- Aggregate multipart/streaming limits, central error telemetry и rehearsed alert queries.
- Browser-based UI/accessibility review по `docs/ui-ux-pro-max.md` с screenshots, keyboard, responsive, reduced motion и повторным review после fixes.
- Access recertification, secret rotation drills и security training.

### P2 — assurance и resilience

- Повторные external pentest/retest после крупных изменений.
- Private disclosure/bug bounty только после triage owners и fix SLA.
- IR/ransomware/DR exercises с измеренными RTO/RPO.
- Для будущего AI: inventory models/vendors, no unnecessary PII/secrets in prompts, typed allowlisted tools, untrusted output validation и prompt-injection/exfiltration evaluations.

## 7. Аудит итерации 42 — 2026-11-02

Полный отчёт: [`audit-2026-11-02.md`](audit-2026-11-02.md). Ниже — суть и что изменилось в репозитории.

**Проверено живьём на собранной production-сборке:** заголовки и CSP с nonce, обходы `/admin`/`/orders`/`/profile`/`/account` (включая регистровые и percent-encoded варианты), недоступность БД/`.env`/`.git`/`.next`, traversal, отсутствие CORS, 403 на POST без `Origin`, лимиты `/api/security/csp-report` (30/мин на адрес), санитайзер постов, cookie сессий, аналитика только по согласию.

**Исправлено в этой итерации:**

| находка | правка |
| --- | --- |
| Строки сборок и `repoUrl` могли содержать `javascript:`/`data:` | `lib/safe-url.ts`, подключён в `lib/studio-downloads.ts` и `lib/studio-products.ts` |
| Result URL отвечал `OK` на отклонённые уведомления Робокассы | `lib/payments/robokassa-result.ts`: `OK` только на успех/повтор, `400 error` на отказ |
| Same-origin проходил с поддельным `X-Forwarded-Host` | `lib/request-origin.ts` больше не читает forwarded-заголовки |
| Ключ лимита запросов выбирал клиент | `lib/rate-limit.ts`: последняя запись цепочки + проверка IP; nginx-пример переписывает `X-Forwarded-For` |
| `robots.txt`/`sitemap.xml` указывали на `localhost:3000` | `lib/seo.ts` читает адрес на запросе, `app/robots.ts` стал динамическим |
| Служебные таблицы хранились бессрочно | `lib/retention.ts` + `npm run db:retention` (dry-run по умолчанию) |
| Политика конфиденциальности из трёх разделов, лишние категории cookie | `/privacy` переписана; баннер просит согласие только на аналитику, отзыв — «Настройки cookie» в подвале |
| В кабинете не было выгрузки и удаления аккаунта | раздел «Мои данные»: `exportMyData`, `deleteMyAccount` (пароль + слово подтверждения) |

### Как устроен гейт против утечек

`scripts/secrets-scan.cjs` — единственная точка правды: `--tracked` для CI,
`--staged` для `pre-commit`, `--history` для уже сделанных коммитов, `--dir`
для тестов. Порядок работы:

1. **Путь проверяется до содержимого.** `.env`, `*.db`, дампы, `*.pem`,
   `id_rsa`, `service-account*.json` и подобное запрещены целиком: имя файла
   уже говорит, что внутри. `.env.example` — исключение, он и есть инструкция.
2. **Строки проверяются по формату, а не по слову «secret».** Приватный ключ,
   `AKIA…`, `ghp_…`, `xoxb-…`, `sk_live_…`, `AIza…`, JWT и строка подключения
   с паролем распознаются по собственному формату.
3. **Персональные данные — по контрольным суммам.** Карта проходит проверку
   Луна, IBAN — mod 97, ИНН и СНИЛС — свои контрольные разряды. Поэтому
   случайный номер заказа не становится «находкой», а настоящий документ — 
   становится.
4. **Заглушки не считаются секретом.** Пустые значения, `your-…`,
   `change-me`, `ci-only-…`, `process.env.…` и русские описания вроде
   «результат_генератора» отсекаются: иначе документация не смогла бы
   показывать, какие переменные заполнять.
5. **Исключения только явные.** `.github/secrets-scan-allowlist.json` требует
   путь, правило и причину; всё, что не описано там, — ошибка. Тест
   `tests/secrets-scan.test.cjs` держит и обнаружение, и отсутствие ложных
   срабатываний на репозитории.

Значения находок **никогда не печатаются** — ни в терминал, ни в CI-лог:
секрет в логе такая же утечка, как в коммите. В выводе только `путь:строка` и
правило.

**Остаточные зависимости от инфраструктуры:** reverse proxy обязан перезаписывать `Host`, `X-Real-IP`, `X-Forwarded-For`; `NEXT_PUBLIC_SITE_URL` должен указывать на публичный домен; расписание `db:retention` настраивается на сервере.

**Зависимости (2026-11-02, продолжение итерации):** `npm audit` — **0 уязвимостей**. `next` 16.4.3 → 16.5.0 закрывает семь advisories, включая раскрытие HttpOnly-cookie на Edge-маршрутах и утечки кеша в self-hosted сборке; vendored facade `minimatch` поднят до 11.0.10, `cross-spawn` и `ws` пришли патченными через `npm audit fix`. CI-шаг «Dependency vulnerability audit» больше не блокируется.

## 8. Acceptance status

| Запрошенный результат | Статус |
| --- | --- |
| Нет critical/high npm findings | **Выполнено на point-in-time audit 2026-10-26: 0 vulnerabilities; CI gate сохранён.** |
| A+ Security Headers | **Не проверено.** Source controls есть, нужен external production scan. |
| A+ SSL Labs | **Не проверено.** Зависит от реального TLS endpoint. |
| TOTP/WebAuthn/backup codes | **Реализовано в репозитории; operational enrollment и live authenticator verification остаются.** |
| 15-minute access + seven-day rotation/device binding/three sessions | **Реализовано в репозитории; staging/distributed verification остаётся.** |
| SSRF DNS pinning/redirect/cap | **Реализовано и unit-tested; live rebinding/egress verification остаётся.** |
| Same-origin POST payment/refresh | **Реализовано и regression-tested; live payment не выполнялась.** |
| CSP telemetry и sanitized health logging | **Реализовано и regression-tested; central monitoring/alerts остаются.** |
| Audit retention | **Dry-run/apply CLI реализован; approved schedule/legal policy/production execution отсутствуют.** |
| Ретенция служебных таблиц | **Реализована (`db:retention`, dry-run по умолчанию) и покрыта тестами; расписание на проде отсутствует.** |
| Права субъекта данных (копия, удаление) | **Реализованы в кабинете и покрыты тестами; юридическая проверка текста политики остаётся.** |
| Successful independent penetration test | **Не выполнялся.** |
| Successful backup restore | **Не выполнялся.** |
| IR/GDPR/DR документы | **Русские templates обновлены; ownership, legal approval и exercises остаются.** |

Operational documents: [Incident Response](incident-response.md), [GDPR/privacy](gdpr.md), [Disaster Recovery](disaster-recovery.md) и корневой `SECURITY.md`.

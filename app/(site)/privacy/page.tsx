import type { Metadata } from "next";

import { Separator } from "@/components/ui/separator";
import { getRequestLocale } from "@/lib/request-locale";
import { createPageMetadata } from "@/lib/seo";

/** Дата последней редакции: меняется вместе с текстом, не автоматически. */
const REVISED = { ru: "2 ноября 2026 года", en: "2 November 2026" };

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return createPageMetadata({
    title:
      locale === "ru"
        ? "Политика конфиденциальности — Plus In Plus"
        : "Privacy Policy — Plus In Plus",
    description:
      locale === "ru"
        ? "Какие данные обрабатывает студия Plus In Plus, зачем, кому передаёт, сколько хранит и как получить копию или удалить аккаунт."
        : "What data Plus In Plus processes, why, who receives it, how long it is kept, and how to export or delete your account.",
    path: "/privacy",
    locale,
  });
}

interface Section {
  id: string;
  title: string;
  body: React.ReactNode;
}

/**
 * Политика конфиденциальности.
 *
 * Документ описывает то, что сайт действительно делает: состав данных,
 * основания, получателей и сроки. Сроки совпадают с `scripts/prune-retention.ts`
 * — если меняется один, меняется и другой, иначе политика превращается в
 * обещание, которого никто не проверяет.
 */
export default async function PrivacyPage() {
  const locale = await getRequestLocale();
  const isRu = locale === "ru";

  const contact = (
    <a href="mailto:hello@plusinplus.studio" className="text-foreground underline underline-offset-4">
      hello@plusinplus.studio
    </a>
  );

  const sections: Section[] = isRu
    ? [
        {
          id: "operator",
          title: "1. Кто обрабатывает данные",
          body: (
            <>
              <p>
                Оператор персональных данных — дизайн-студия Plus In Plus. По
                любым вопросам об обработке данных, включая запросы на доступ,
                исправление и удаление, пишите на {contact}: отвечаем в течение
                30 дней, а обычно — в течение трёх рабочих дней.
              </p>
              <p>
                Реквизиты оператора (наименование, регистрационный номер,
                юридический адрес) предоставляем по запросу на ту же почту.
              </p>
            </>
          ),
        },
        {
          id: "data",
          title: "2. Какие данные мы обрабатываем",
          body: (
            <>
              <p>
                Только то, что нужно для работы студии. Мы не собираем данные
                «на всякий случай» и не покупаем их у третьих лиц.
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <span className="text-foreground">Аккаунт:</span> имя, фамилия,
                  адрес электронной почты, хеш пароля, дата создания, признак
                  второго фактора. Пароль хранится только в виде хеша — мы его
                  не видим и не можем восстановить.
                </li>
                <li>
                  <span className="text-foreground">Заказы и заявки:</span> услуги,
                  описание задачи, комментарии, суммы, счета и статусы оплаты.
                </li>
                <li>
                  <span className="text-foreground">Технические журналы:</span> время
                  входа, тип устройства, адрес запроса. Нужны, чтобы разбирать
                  инциденты и защищаться от подбора паролей.
                </li>
                <li>
                  <span className="text-foreground">Аналитика посещений</span> — только
                  с вашего согласия и в обезличенном виде: путь страницы,
                  источник перехода, длительность просмотра.
                </li>
              </ul>
              <p>
                Данные банковских карт мы не получаем и не храним: платёж
                проходит на стороне банка и платёжного сервиса.
              </p>
            </>
          ),
        },
        {
          id: "purposes",
          title: "3. Зачем и на каком основании",
          body: (
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <span className="text-foreground">Исполнение договора:</span> учётная
                запись, корзина, заказы, счета, переписка по проекту.
              </li>
              <li>
                <span className="text-foreground">Законный интерес:</span> защита
                сайта, журналы безопасности, предотвращение мошенничества.
              </li>
              <li>
                <span className="text-foreground">Согласие:</span> аналитика
                посещений. Согласие добровольно, его можно отозвать в любой
                момент — см. раздел про cookie.
              </li>
              <li>
                <span className="text-foreground">Требования закона:</span> хранение
                документов об оплате в течение установленного срока.
              </li>
            </ul>
          ),
        },
        {
          id: "cookies",
          title: "4. Cookie и аналитика",
          body: (
            <>
              <p>
                Cookie — небольшие файлы, которые браузер сохраняет, чтобы сайт
                помнил ваш выбор и вход. Мы используем их в двух целях.
              </p>
              <div className="mt-4 space-y-3">
                <div>
                  <p className="text-foreground">Технические (всегда включены)</p>
                  <p>
                    Сессия входа в аккаунт и защита от подделки запросов. Без них
                    нельзя ни войти, ни оформить заказ. Живут от 15 минут до 7
                    дней и удаляются при выходе.
                  </p>
                </div>
                <div>
                  <p className="text-foreground">Аналитика (только с согласия)</p>
                  <p>
                    Обезличенный идентификатор посетителя в браузере и запись о
                    просмотре страницы: путь, источник перехода, длительность.
                    Идентификатор не связан с аккаунтом и не содержит имени или
                    почты. Хранится 90 дней.
                  </p>
                </div>
              </div>
              <p className="mt-4">
                Выбор сохраняется в браузере. Изменить или отозвать согласие
                можно кнопкой «Настройки cookie» в подвале сайта: аналитика
                выключается сразу, а сохранённый идентификатор стирается.
                Отзыв согласия не влияет на уже выполненную обработку.
              </p>
            </>
          ),
        },
        {
          id: "recipients",
          title: "5. Кому передаём данные",
          body: (
            <>
              <p>
                Мы не продаём и не сдаём данные в аренду. Передача ограничена
                теми, без кого нельзя выполнить заказ или обеспечить работу
                сайта:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>платёжный сервис — для проведения оплаты и подтверждения суммы;</li>
                <li>хостинг-провайдер — для размещения сайта и базы данных;</li>
                <li>
                  производственные подрядчики — только по вашему заказу и только
                  в объёме, нужном для печати или монтажа;
                </li>
                <li>государственные органы — если этого требует закон.</li>
              </ul>
              <p>
                Публичные материалы (например, ссылки на релизы в открытом
                репозитории) видны всем и персональными данными не являются.
              </p>
            </>
          ),
        },
        {
          id: "retention",
          title: "6. Сколько храним",
          body: (
            <ul className="list-disc space-y-2 pl-5">
              <li>аналитика посещений — 90 дней;</li>
              <li>журналы действий и безопасности — 12 месяцев;</li>
              <li>сессии входа — 30 дней после истечения или выхода;</li>
              <li>
                заказы, счета и документы об оплате — срок, установленный
                бухгалтерским законодательством;
              </li>
              <li>
                аккаунт — пока вы им пользуетесь. Удаление обезличивает запись
                сразу: имя, почта, пароль и второй фактор стираются.
              </li>
            </ul>
          ),
        },
        {
          id: "rights",
          title: "7. Ваши права",
          body: (
            <>
              <p>
                Вы вправе получить копию своих данных, исправить их, отозвать
                согласие и потребовать удаления. Первые два действия доступны
                прямо в кабинете, без обращения в поддержку:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <span className="text-foreground">Копия данных</span> — раздел
                  «Мои данные» в кабинете: профиль, заказы, счета и история
                  действий в одном файле.
                </li>
                <li>
                  <span className="text-foreground">Исправление</span> — раздел
                  «Профиль»: имя, фамилия и аватар меняются вами.
                </li>
                <li>
                  <span className="text-foreground">Удаление</span> — раздел «Мои
                  данные»: аккаунт обезличивается безвозвратно, заказы остаются у
                  студии ради бухгалтерии, но уже без ваших данных.
                </li>
                <li>
                  <span className="text-foreground">Отзыв согласия</span> —
                  «Настройки cookie» в подвале сайта.
                </li>
              </ul>
              <p>
                Если считаете, что мы обрабатываем данные неправомерно, напишите
                на {contact}: разберёмся и ответим. Также вы вправе обратиться в
                надзорный орган по защите прав субъектов персональных данных.
              </p>
            </>
          ),
        },
        {
          id: "security",
          title: "8. Как защищаем",
          body: (
            <>
              <p>
                Сайт работает только по HTTPS. Сессия хранится в защищённом
                cookie, недоступном скриптам страницы, доступ к админке требует
                второго фактора. Пароли хранятся в виде хеша, вход ограничен по
                количеству попыток, а все изменения в заказах и настройках
                попадают в журнал.
              </p>
              <p>
                Мы не пишем в журналы пароли, токены и содержимое заявок. Доступ
                сотрудников к данным ограничен их ролью.
              </p>
            </>
          ),
        },
        {
          id: "changes",
          title: "9. Изменения политики",
          body: (
            <p>
              Если обработка меняется, обновляем и этот документ. Дата редакции
              указана ниже; о существенных изменениях предупреждаем на сайте.
            </p>
          ),
        },
      ]
    : [
        {
          id: "operator",
          title: "1. Who processes the data",
          body: (
            <>
              <p>
                The data controller is the Plus In Plus design studio. For any
                question about processing, including access, correction and
                deletion requests, write to {contact}: we reply within 30 days,
                usually within three business days.
              </p>
              <p>
                The controller&apos;s registration details (legal name, registration
                number, address) are available on request at the same address.
              </p>
            </>
          ),
        },
        {
          id: "data",
          title: "2. What we process",
          body: (
            <>
              <p>
                Only what the studio needs. We do not collect data “just in case”
                and never buy it from third parties.
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <span className="text-foreground">Account:</span> first name, last
                  name, email, password hash, creation date, second-factor flag.
                  Passwords are stored as a hash only — we cannot read them.
                </li>
                <li>
                  <span className="text-foreground">Orders:</span> services, project
                  description, comments, amounts, invoices and payment status.
                </li>
                <li>
                  <span className="text-foreground">Technical logs:</span> sign-in
                  time, device type, request address — to investigate incidents
                  and stop password guessing.
                </li>
                <li>
                  <span className="text-foreground">Visit analytics</span> — only with
                  your consent and anonymised: page path, referrer, view duration.
                </li>
              </ul>
              <p>
                Card details never reach us: payment happens on the bank&apos;s and
                the payment provider&apos;s side.
              </p>
            </>
          ),
        },
        {
          id: "purposes",
          title: "3. Why and on what basis",
          body: (
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <span className="text-foreground">Contract performance:</span> account,
                cart, orders, invoices, project communication.
              </li>
              <li>
                <span className="text-foreground">Legitimate interest:</span> site
                protection, security logs, fraud prevention.
              </li>
              <li>
                <span className="text-foreground">Consent:</span> visit analytics.
                Consent is voluntary and can be withdrawn at any time — see the
                cookie section.
              </li>
              <li>
                <span className="text-foreground">Legal obligation:</span> keeping
                payment documents for the statutory period.
              </li>
            </ul>
          ),
        },
        {
          id: "cookies",
          title: "4. Cookies and analytics",
          body: (
            <>
              <p>
                Cookies are small files the browser stores so the site remembers
                your choice and your sign-in. We use two kinds.
              </p>
              <div className="mt-4 space-y-3">
                <div>
                  <p className="text-foreground">Technical (always on)</p>
                  <p>
                    Sign-in session and request forgery protection. Without them
                    you can neither sign in nor place an order. They live from 15
                    minutes to 7 days and are removed on sign-out.
                  </p>
                </div>
                <div>
                  <p className="text-foreground">Analytics (consent only)</p>
                  <p>
                    A random visitor identifier in the browser and a page-view
                    record: path, referrer, duration. The identifier is not linked
                    to your account and holds no name or email. Kept for 90 days.
                  </p>
                </div>
              </div>
              <p className="mt-4">
                Your choice is stored in the browser. You can change or withdraw
                it with the “Cookie settings” button in the footer: analytics
                stops immediately and the stored identifier is erased. Withdrawal
                does not affect processing already completed.
              </p>
            </>
          ),
        },
        {
          id: "recipients",
          title: "5. Who receives data",
          body: (
            <>
              <p>
                We do not sell or rent data. Sharing is limited to those without
                whom the order or the site cannot work:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>the payment provider — to take payment and confirm amounts;</li>
                <li>the hosting provider — to run the site and the database;</li>
                <li>
                  production partners — only for your order and only to the
                  extent the print or installation needs;
                </li>
                <li>public authorities — where the law requires it.</li>
              </ul>
              <p>
                Public material (for example, links to releases in an open
                repository) is visible to everyone and contains no personal data.
              </p>
            </>
          ),
        },
        {
          id: "retention",
          title: "6. How long we keep it",
          body: (
            <ul className="list-disc space-y-2 pl-5">
              <li>visit analytics — 90 days;</li>
              <li>activity and security logs — 12 months;</li>
              <li>sign-in sessions — 30 days after expiry or sign-out;</li>
              <li>
                orders, invoices and payment documents — the period required by
                accounting law;
              </li>
              <li>
                account — while you use it. Deletion anonymises the record at
                once: name, email, password and second factor are erased.
              </li>
            </ul>
          ),
        },
        {
          id: "rights",
          title: "7. Your rights",
          body: (
            <>
              <p>
                You may obtain a copy of your data, correct it, withdraw consent
                and demand erasure. The first two work right in your account, no
                support ticket needed:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <span className="text-foreground">Data copy</span> — the “My data”
                  section: profile, orders, invoices and activity in one file.
                </li>
                <li>
                  <span className="text-foreground">Correction</span> — the “Profile”
                  section: name and avatar are yours to change.
                </li>
                <li>
                  <span className="text-foreground">Erasure</span> — the “My data”
                  section: the account is anonymised for good; orders stay with
                  the studio for accounting, without your data.
                </li>
                <li>
                  <span className="text-foreground">Withdraw consent</span> — “Cookie
                  settings” in the footer.
                </li>
              </ul>
              <p>
                If you believe our processing is unlawful, write to {contact}: we
                will look into it and reply. You may also complain to your
                supervisory authority for data protection.
              </p>
            </>
          ),
        },
        {
          id: "security",
          title: "8. How we protect it",
          body: (
            <>
              <p>
                The site runs over HTTPS only. The session lives in a secure
                cookie unavailable to page scripts, and admin access requires a
                second factor. Passwords are hashed, sign-in attempts are rate
                limited, and every change to orders and settings is logged.
              </p>
              <p>
                Logs never contain passwords, tokens or the text of a request.
                Staff access to data is limited by role.
              </p>
            </>
          ),
        },
        {
          id: "changes",
          title: "9. Policy changes",
          body: (
            <p>
              When processing changes, this document changes with it. The revision
              date is shown below; significant changes are announced on the site.
            </p>
          ),
        },
      ];

  return (
    <section className="section-y">
      <div className="container max-w-3xl">
        <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          {isRu ? "Правовая информация" : "Legal"}
        </p>
        {/*
          На телефоне 36 px не вмещают «конфиденциальности»: слово шире
          колонки и рвалось посреди строки. 30 px помещаются целиком.
        */}
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">
          {isRu ? "Политика конфиденциальности" : "Privacy Policy"}
        </h1>
        <p className="mt-5 max-w-[62ch] text-lg leading-[1.75] text-muted-foreground">
          {isRu
            ? "Конфиденциальность — один из базовых принципов студии Plus In Plus. Здесь описано, какие данные мы обрабатываем, зачем, кому передаём, сколько храним и как вы можете распорядиться ими сами."
            : "Confidentiality is one of the core principles of Plus In Plus. This page explains what data we process, why, who receives it, how long we keep it, and how you stay in control."}
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          {isRu ? "Редакция от " : "Revised "}
          {isRu ? REVISED.ru : REVISED.en}
        </p>

        <Separator className="my-12" />

        <div className="space-y-10 text-base leading-[1.8] text-muted-foreground">
          {sections.map((section) => (
            <div key={section.id} id={section.id} className="scroll-mt-28 space-y-3.5">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                {section.title}
              </h2>
              {section.body}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

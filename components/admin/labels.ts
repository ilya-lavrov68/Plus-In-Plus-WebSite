import type { RequestLocale } from "@/lib/request-locale";

/**
 * Подписи админки. Русский и английский варианты объявлены рядом, поэтому
 * расхождение видно в диффе, а не на проде.
 */
export function adminLabels(locale: RequestLocale) {
  const ru = locale === "ru";
  return {
    ru,
    brand: "Plus In Plus",
    /**
     * Общие подписи ожидания: экшены отвечают не мгновенно, и кнопка в это
     * время говорит, что именно происходит, а не просто гаснет.
     */
    common: {
      saving: ru ? "Сохраняем…" : "Saving…",
      creating: ru ? "Создаём…" : "Creating…",
      sending: ru ? "Отправляем…" : "Sending…",
      syncing: ru ? "Обновляем…" : "Syncing…",
      deleting: ru ? "Удаляем…" : "Deleting…",
      updating: ru ? "Меняем…" : "Updating…",
      rebooting: ru ? "Перезагружаем…" : "Restarting…",
      uploading: ru ? "Загружаем…" : "Uploading…",
    },
    shell: {
      title: ru ? "Админ-панель" : "Admin panel",
      // Подпись скелетона: «Загрузка раздела» — что именно происходит.
      loading: ru ? "Загрузка раздела" : "Loading section",
      nav: ru ? "Разделы админки" : "Admin sections",
      viewSite: ru ? "Открыть сайт" : "Open site",
      role: ru ? "Роль" : "Role",
      skip: ru ? "К основному содержимому" : "Skip to content",
      collapseList: ru ? "Свернуть список" : "Collapse list",
      expandList: ru ? "Развернуть список" : "Expand list",
      menu: ru ? "Меню" : "Menu",
      groups: {
        main: ru ? "Основное" : "Overview",
        catalog: ru ? "Каталог" : "Catalog",
        content: ru ? "Контент" : "Content",
        system: ru ? "Система" : "System",
      },
      quickCreate: ru ? "Быстрое создание" : "Quick create",
      // Командная палитра: поиск, переход и создание с клавиатуры.
      search: ru ? "Поиск или переход" : "Search or jump to",
      searchLabel: ru ? "Команды кабинета" : "Admin commands",
      searchPlaceholder: ru
        ? "Раздел, запись или адрес…"
        : "Section, record or path…",
      searchEmpty: ru ? "Ничего не найдено" : "Nothing found",
      searchJump: ru ? "Перейти" : "Go to",
      searchCreate: ru ? "Создать" : "Create",
      dock: ru ? "Главные разделы" : "Main sections",
      quickCreateHint: ru ? "Создать запись в разделе" : "Create an entry",
      newService: ru ? "Новая услуга" : "New service",
      newProduct: ru ? "Новый товар" : "New product",
      newPost: ru ? "Новый материал" : "New post",
      account: ru ? "Аккаунт" : "Account",
      toggle: ru ? "Свернуть или раскрыть панель" : "Toggle sidebar",
      collapse: ru ? "Свернуть панель" : "Collapse sidebar",
    },
    dashboard: {
      range: ru ? "Диапазон" : "Range",
      range7: ru ? "7 дней" : "7 days",
      range14: ru ? "14 дней" : "14 days",
      range30: ru ? "30 дней" : "30 days",
      table: {
        title: ru ? "Заказы" : "Orders",
        description: ru
          ? "Сортировка, фильтр по статусу, выбор строк и перестановка перетаскиванием"
          : "Sorting, status filter, row selection and drag reordering",
        tabsAll: ru ? "Все" : "All",
        tabsQueued: ru ? "В очереди" : "In queue",
        tabsDone: ru ? "Закрытые" : "Closed",
        search: ru
          ? "Поиск по номеру или клиенту"
          : "Search by number or customer",
        columns: ru ? "Столбцы" : "Columns",
        selected: ru ? "выбрано" : "selected",
        empty: ru ? "Ничего не найдено" : "Nothing found",
        drag: ru ? "Перетащить строку" : "Drag row",
        prev: ru ? "Назад" : "Previous",
        next: ru ? "Вперёд" : "Next",
        page: ru ? "Страница" : "Page",
        of: ru ? "из" : "of",
        rows: ru ? "строк" : "rows",
        reset: ru ? "Сбросить порядок" : "Reset order",
        open: ru ? "Открыть" : "Open",
        statusFilter: ru ? "Фильтр по статусу" : "Status filter",
        moneyHint: ru ? "Сумма заказа в рублях" : "Order total in RUB",
        columnLabels: {
          order: ru ? "Заказ" : "Order",
          customer: ru ? "Клиент" : "Customer",
          status: ru ? "Статус" : "Status",
          total: ru ? "Сумма" : "Total",
          date: ru ? "Дата" : "Date",
        },
      },
      chart: {
        title: ru ? "Трафик" : "Traffic",
        description: ru
          ? "Просмотры и уникальные посетители по дням; диапазон переключается без перезагрузки."
          : "Views and unique visitors per day; the range switches without a reload.",
        range: ru ? "Диапазон" : "Range",
        range7: ru ? "7 дней" : "7 days",
        range14: ru ? "14 дней" : "14 days",
        range30: ru ? "30 дней" : "30 days",
        views: ru ? "Просмотры" : "Page views",
        visitors: ru ? "Посетители" : "Visitors",
        period: ru ? "Период" : "Period",
        empty: ru ? "Пока нет данных" : "No data yet",
        /*
         * Пустая шторка объясняет, что произойдёт дальше, вместо трёх подряд
         * «Пока нет данных» под заголовками «Заказы по статусам», «Источники»
         * и «Устройства».
         */
        statusEmptyHint: ru
          ? "Заказов пока нет. Как только клиент отправит заявку, она появится здесь: разбивка по статусам, источники переходов и устройства."
          : "No orders yet. As soon as a customer sends a request it appears here: status breakdown, traffic sources and devices.",
      },
      trend: {
        up: ru ? "рост" : "up",
        down: ru ? "снижение" : "down",
        flat: ru ? "без изменений" : "no change",
        vsPrev: ru ? "к прошлому периоду" : "vs previous period",
        total: ru ? "за 30 дней" : "over 30 days",
        fresh: ru ? "новое" : "new",
        period: ru ? "30 дней" : "30 days",
        week: ru ? "7 дней" : "7 days",
      },
    },
    finance: {
      range: ru ? "Диапазон" : "Range",
      ranges: [
        { value: "1m", label: ru ? "1 мес" : "1M" },
        { value: "3m", label: ru ? "3 мес" : "3M" },
        { value: "6m", label: ru ? "6 мес" : "6M" },
        { value: "1y", label: ru ? "1 год" : "1Y" },
      ],
      loading: ru ? "Загружаем данные за период…" : "Loading period data…",
      error: ru
        ? "Не удалось загрузить период. Попробуйте ещё раз."
        : "The period could not be loaded. Try again.",
      summaryTitle: ru ? "Финансовая сводка" : "Finance summary",
      summaryHint: ru
        ? "Портфель в работе, выручка и средний чек — по данным заказов, без ручных правок."
        : "Work in progress, revenue and average order value — straight from the orders table.",
      summary: {
        backlog: ru ? "Портфель в работе" : "Work in progress",
        backlogHint: ru
          ? "Заказы, которые ещё не закрыты"
          : "Orders that are not closed yet",
        revenue: ru ? "Выручка за 30 дней" : "Revenue, 30 days",
        revenueHint: ru
          ? "Оплаченные и завершённые заказы"
          : "Paid and completed orders",
        average: ru ? "Средний чек" : "Average order",
        averageHint: ru
          ? "Выручка, делённая на заказы"
          : "Revenue divided by orders",
        today: ru ? "Сегодня" : "Today",
        todayHint: ru
          ? "Выручка за текущий день"
          : "Revenue for the current day",
        paidShare: ru ? "Доля оплаченных" : "Paid share",
      },
      candles: {
        title: ru ? "Свечи: суммы заказов" : "Candles: order values",
        description: ru
          ? "Свеча — отрезок периода: открытие и закрытие по дневной выручке, тени — минимум и максимум дня, объём внизу — выручка отрезка. Длина отрезка растёт вместе с диапазоном."
          : "Each candle is a slice of the period: open and close follow daily revenue, wicks mark the day low and high, the volume pane is the slice total. Slices widen with the range.",
        empty: ru
          ? "За период нет оплаченных заказов — свечи появятся вместе с первой продажей."
          : "No paid orders in this period yet — candles appear with the first sale.",
        open: ru ? "Открытие" : "Open",
        high: ru ? "Максимум" : "High",
        low: ru ? "Минимум" : "Low",
        close: ru ? "Закрытие" : "Close",
        volume: ru ? "Выручка дня" : "Day revenue",
        activeDays: ru ? "Дней с выручкой" : "Days with revenue",
        up: ru ? "Рост — полая свеча" : "Up — hollow candle",
        down: ru ? "Падение — залитая" : "Down — filled candle",
        table: ru ? "Таблица значений" : "Values table",
        date: ru ? "Дата" : "Date",
        keyboard: ru
          ? "Наведите курсор на свечу или выделите график и двигайтесь стрелками ← →."
          : "Hover a candle, or focus the chart and move with ← →.",
      },
      portfolio: {
        title: ru
          ? "Портфель: стоимость против базы"
          : "Portfolio: value vs basis",
        description: ru
          ? "Стоимость — выручка за скользящую неделю, база — средний темп с начала периода. Штриховка под линией — просадка от лучшей точки."
          : "Value is revenue over a rolling week, basis is the average pace since the period start. Hatching under the line is drawdown from the peak.",
        empty: ru
          ? "Пока нет выручки за выбранный период."
          : "No revenue for the selected period yet.",
        value: ru ? "Стоимость" : "Value",
        basis: ru ? "База" : "Basis",
        drawdown: ru ? "Просадка" : "Drawdown",
        maxDrawdown: ru ? "Макс. просадка" : "Max drawdown",
        delta: ru ? "К базе" : "Vs basis",
        total: ru ? "Выручка периода" : "Period revenue",
        table: ru ? "Таблица значений" : "Values table",
        date: ru ? "Дата" : "Date",
        valueColumn: ru ? "Стоимость" : "Value",
        basisColumn: ru ? "База" : "Basis",
        drawdownColumn: ru ? "Просадка" : "Drawdown",
        windowHint: ru
          ? "Окно 7 дней: одиночный день без продаж не выглядит обвалом на 100%."
          : "7-day window: a single quiet day does not look like a 100% crash.",
      },
      checks: {
        title: ru ? "Распределение чеков" : "Order value distribution",
        description: ru
          ? "Суммы оплаченных заказов по корзинам: видно, где основная масса и насколько тяжёлый хвост крупных сделок."
          : "Paid order totals binned: see where the bulk sits and how heavy the large-deal tail is.",
        empty: ru
          ? "Нет заказов для распределения."
          : "No orders to distribute.",
        samples: ru ? "Заказов" : "Orders",
        mean: ru ? "Средний" : "Mean",
        p50: ru ? "Медиана" : "Median",
        p95: ru ? "95-й процентиль" : "95th percentile",
        max: ru ? "Максимум" : "Max",
        share: ru ? "Доля" : "Share",
        range: ru ? "Диапазон" : "Range",
        count: ru ? "Количество" : "Count",
        table: ru ? "Таблица корзин" : "Bins table",
      },
      categories: {
        title: ru ? "Структура выручки" : "Revenue structure",
        description: ru
          ? "Категории услуг и товаров по дням: топ-4 по сумме, остальное — в «Другое»."
          : "Service and product categories by day: top 4 by total, the rest folded into Other.",
        empty: ru
          ? "В позициях заказов пока нет данных."
          : "Order items have no data yet.",
        other: ru ? "Другое" : "Other",
        total: ru ? "Итого" : "Total",
        share: ru ? "доля" : "share",
        table: ru ? "Таблица категорий" : "Categories table",
        date: ru ? "Дата" : "Date",
        category: ru ? "Категория" : "Category",
        amount: ru ? "Сумма" : "Amount",
      },
    },
    nav: {
      overview: ru ? "Обзор" : "Overview",
      orders: ru ? "Заказы" : "Orders",
      inquiries: ru ? "Обращения" : "Messages",
      services: ru ? "Услуги" : "Services",
      products: ru ? "Товары" : "Products",
      studioProducts: ru ? "Продукты студии" : "Studio products",
      posts: ru ? "Материалы" : "Posts",
      accounts: ru ? "Аккаунты" : "Accounts",
      activity: ru ? "Активность" : "Activity",
      settings: ru ? "Настройки" : "Settings",
      story: ru ? "История" : "Story",
      media: ru ? "Медиатека" : "Media",
      tasks: ru ? "Задачи" : "Tasks",
    },
    /**
     * Очередь обращений: свободные письма клиентов — отдельно от заказов,
     * чтобы воронка и выручка не смешивались с вопросами.
     */
    inquiries: {
      title: ru ? "Обращения" : "Messages",
      description: ru
        ? "Свободные обращения из формы на /contact: без услуг, заказа и оплаты."
        : "Free-form messages from the /contact form: no services, order or payment.",
      empty: ru
        ? "Обращений пока нет. Форма на странице «Контакты» пишет сюда."
        : "No messages yet. The form on the Contact page writes here.",
      newBadge: ru ? "новое" : "new",
      contact: ru ? "Связаться" : "Reply",
      markInProgress: ru ? "В работу" : "In progress",
      markAnswered: ru ? "Отвечено" : "Answered",
      markClosed: ru ? "Закрыть" : "Close",
      statuses: {
        new: ru ? "Новое" : "New",
        in_progress: ru ? "В работе" : "In progress",
        answered: ru ? "Отвечено" : "Answered",
        closed: ru ? "Закрыто" : "Closed",
      },
      name: ru ? "Имя" : "Name",
      email: ru ? "Почта" : "Email",
      phone: ru ? "Телефон" : "Phone",
      message: ru ? "Обращение" : "Message",
      received: ru ? "Получено" : "Received",
    },
    roles: {
      FOUNDER: ru ? "Основатель" : "Founder",
      ADMIN: ru ? "Администратор" : "Admin",
      MANAGER: ru ? "Менеджер" : "Manager",
      USER: ru ? "Пользователь" : "User",
    } as Record<string, string>,
    statuses: {
      pending: ru ? "Новая заявка" : "New request",
      quote_requested: ru ? "Запрошен расчёт" : "Quote requested",
      negotiating: ru ? "Согласование" : "Negotiating",
      priced: ru ? "Цена согласована" : "Priced",
      awaiting_payment: ru ? "Ожидает оплаты" : "Awaiting payment",
      paid: ru ? "Оплачен" : "Paid",
      in_progress: ru ? "В работе" : "In progress",
      completed: ru ? "Завершён" : "Completed",
      cancelled: ru ? "Отменён" : "Cancelled",
      refunded: ru ? "Возврат" : "Refunded",
      new: ru ? "Новая заявка" : "New request",
      quoted: ru ? "Расчёт отправлен" : "Quoted",
      won: ru ? "Согласован" : "Won",
      lost: ru ? "Отказ" : "Lost",
      cart: ru ? "Корзина" : "Cart",
    } as Record<string, string>,
    overview: {
      title: ru ? "Рабочий обзор" : "Operations overview",
      subtitle: ru
        ? "Заказы, выручка и трафик за последние 30 дней."
        : "Orders, revenue and traffic over the last 30 days.",
      queue: ru ? "В очереди" : "In queue",
      queueHint: ru
        ? "Заявки и заказы без финального статуса"
        : "Requests and orders not yet finished",
      paidHint: ru
        ? "Оплаченные заказы за 30 дней"
        : "Paid orders in the last 30 days",
      revenue: ru ? "Выручка" : "Revenue",
      revenueHint: ru ? "Оплачено и в работе" : "Paid and in progress",
      paidOrders: ru ? "Оплаченных заказов" : "Paid orders",
      average: ru ? "Средний чек" : "Average order",
      views: ru ? "Просмотры" : "Page views",
      visitors: ru ? "Посетители" : "Visitors",
      avgTime: ru ? "Среднее время" : "Avg. time",
      trafficTitle: ru ? "Трафик" : "Traffic",
      trafficHint: ru
        ? "Просмотры и уникальные посетители по дням"
        : "Views and unique visitors per day",
      revenueTitle: ru ? "Выручка по дням" : "Revenue per day",
      revenueEmpty: ru ? "Оплаченных заказов пока нет" : "No paid orders yet",
      sourcesTitle: ru ? "Источники" : "Sources",
      devicesTitle: ru ? "Устройства" : "Devices",
      topPagesTitle: ru ? "Популярные страницы" : "Top pages",
      recentOrdersTitle: ru ? "Последние заказы" : "Recent orders",
      statusTitle: ru ? "Заказы по статусам" : "Orders by status",
      inboxTitle: ru ? "Входящие" : "Inbox",
      refresh: ru ? "Обновить" : "Refresh",
      emptyCustomer: ru ? "Без имени" : "Unnamed",
      statusHint: ru
        ? "Сколько заявок и заказов находится в каждом статусе"
        : "How many requests and orders sit in each status",
      activityTitle: ru ? "Активность" : "Activity",
      allOrders: ru ? "Все заказы" : "All orders",
      contentTitle: ru ? "Контент" : "Content",
      empty: ru ? "Пока нет данных" : "No data yet",
      /*
       * Пустая шторка объясняет, что произойдёт дальше, вместо трёх подряд
       * «Пока нет данных» под заголовками «Заказы по статусам», «Источники»
       * и «Устройства».
       */
      statusEmptyHint: ru
        ? "Заказов пока нет. Как только клиент отправит заявку, она появится здесь: разбивка по статусам, источники переходов и устройства."
        : "No orders yet. As soon as a customer sends a request it appears here: status breakdown, traffic sources and devices.",
    },
    table: {
      order: ru ? "Заказ" : "Order",
      customer: ru ? "Клиент" : "Customer",
      status: ru ? "Статус" : "Status",
      total: ru ? "Сумма" : "Total",
      date: ru ? "Дата" : "Date",
      save: ru ? "Сохранить" : "Save",
      open: ru ? "Открыть" : "Open",
      title: ru ? "Название" : "Title",
      category: ru ? "Категория" : "Category",
      price: ru ? "Цена" : "Price",
      stock: ru ? "Остаток" : "Stock",
      published: ru ? "Опубликовано" : "Published",
      active: ru ? "Активно" : "Active",
      visible: ru ? "Видно" : "Visible",
      hidden: ru ? "Скрыто" : "Hidden",
      source: ru ? "Источник" : "Source",
      email: ru ? "E-mail" : "E-mail",
      name: ru ? "Имя" : "Name",
      role: ru ? "Роль" : "Role",
      blocked: ru ? "Заблокирован" : "Blocked",
      created: ru ? "Создан" : "Created",
      action: ru ? "Действие" : "Action",
      entity: ru ? "Объект" : "Entity",
      empty: ru ? "Записей нет" : "No records",
      emptyHint: ru
        ? "Измените запрос или фильтр — либо создайте первую запись."
        : "Change the query or filter — or create the first record.",
      notFound: ru
        ? "Ничего не найдено — измените запрос или фильтр."
        : "Nothing found — change the query or the filter.",
      draft: ru ? "Черновики" : "Drafts",
      all: ru ? "Все" : "All",
      filter: ru ? "Фильтр" : "Filter",
      search: ru ? "Поиск" : "Search",
      searchPlaceholder: ru ? "Поиск по названию" : "Search by title",
      searchClear: ru ? "Сбросить" : "Clear",
      prevPage: ru ? "Назад" : "Previous",
      nextPage: ru ? "Вперёд" : "Next",
      shown: ru ? "{from}–{to} из {total}" : "{from}–{to} of {total}",
      yes: ru ? "Да" : "Yes",
      no: ru ? "Нет" : "No",
      quote: ru ? "по запросу" : "on request",
      editLink: ru ? "Изменить" : "Edit",
      create: ru ? "Создать" : "Create",
    },
    tasks: {
      title: ru ? "Задачи команды" : "Team tasks",
      subtitle: ru
        ? "Сроки, исполнители и статусы: календарь на месяц или доска по статусам."
        : "Due dates, assignees and statuses: a month calendar or a board by status.",
      today: ru ? "Сегодня" : "Today",
      prevMonth: ru ? "Предыдущий месяц" : "Previous month",
      nextMonth: ru ? "Следующий месяц" : "Next month",
      empty: ru ? "Задач нет" : "No tasks",
      undated: ru ? "Без срока" : "No due date",
      newTask: ru ? "Новая задача" : "New task",
      sheetCreate: ru ? "Новая задача" : "New task",
      sheetEdit: ru ? "Задача" : "Task",
      hintCreate: ru
        ? "Поставьте срок и исполнителя"
        : "Set a due date and an assignee",
      hintEdit: ru ? "Измените поля и сохраните" : "Change the fields and save",
      form: {
        title: ru ? "Название" : "Title",
        note: ru ? "Описание" : "Description",
        assignee: ru ? "Исполнитель" : "Assignee",
        priority: ru ? "Приоритет" : "Priority",
        status: ru ? "Статус" : "Status",
        date: ru ? "Срок" : "Due date",
      },
      statuses: {
        todo: ru ? "К выполнению" : "To do",
        doing: ru ? "В работе" : "In progress",
        done: ru ? "Готово" : "Done",
      },
      priorities: {
        low: ru ? "Низкий" : "Low",
        normal: ru ? "Обычный" : "Normal",
        high: ru ? "Срочно" : "Urgent",
      },
      unassigned: ru ? "Без исполнителя" : "Unassigned",
      cancel: ru ? "Отмена" : "Cancel",
      save: ru ? "Сохранить" : "Save",
      create: ru ? "Создать" : "Create",
      remove: ru ? "Удалить" : "Delete",
      calendar: ru ? "Календарь" : "Calendar",
      board: ru ? "Доска" : "Board",
      boardEmpty: ru ? "Пусто" : "Nothing here",
      saving: ru ? "Сохраняем…" : "Saving…",
      reopen: ru ? "Вернуть" : "Reopen",
      done: ru ? "Выполненные" : "Completed",
      open: ru ? "Открыть" : "Open",
      allDone: ru ? "Готово" : "Done",
      weekdays: ru
        ? ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"]
        : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      count: ru ? "Задач" : "Tasks",
    },
    orders: {
      title: ru ? "Заказы" : "Orders",
      subtitle: ru
        ? "Все заявки и заказы, кроме корзин."
        : "All requests and orders, excluding carts.",
      all: ru ? "Все статусы" : "All statuses",
      filter: ru ? "Фильтр по статусу" : "Filter by status",
      updated: ru ? "Статус обновлён" : "Status updated",
      updateFailed: ru
        ? "Не удалось обновить статус"
        : "Could not update the status",
      statusOf: ru ? "Статус заказа" : "Order status",
      nextStep: ru ? "Что дальше" : "Next step",
      finalStatus: ru ? "Заказ закрыт" : "Order closed",
      cancel: ru ? "Отмена" : "Cancel",
      write: ru ? "Письмо" : "Email",
      number: ru ? "Номер" : "Number",
      copied: ru ? "Скопировано" : "Copied",
      quickHint: ru
        ? "Быстрые действия с заявкой"
        : "Quick actions for this order",
      replyTitle: ru ? "Письмо клиенту" : "Email the customer",
      replySubject: ru ? "Тема" : "Subject",
      replySubjectPrefix: ru ? "Заказ" : "Order",
      replyTo: ru ? "Кому" : "To",
      replyBody: ru ? "Текст письма" : "Message",
      replyPlaceholder: ru
        ? "Поздоровайтесь и ответьте по делу: что делаем, когда и сколько стоит."
        : "Say hello and answer the question: what happens next, when and what it costs.",
      replyOpen: ru ? "Открыть в почте" : "Open in mail",
      replySave: ru ? "В историю" : "Save",
      replySaving: ru ? "Сохраняем…" : "Saving…",
      statusSaved: ru ? "Статус заказа сохранён." : "Order status saved.",
      replySaved: ru ? "Сохранено в историю" : "Saved to history",
      replyHistory: ru ? "Прошлые ответы" : "Previous replies",
      replyNoAddress: ru ? "у клиента нет адреса" : "no address on file",
      note: ru ? "Заметка" : "Note",
      orderNumber: ru ? "Заказ" : "Order",
      notePlaceholder: ru
        ? "Что важно помнить по этому заказу"
        : "What matters about this order",
      noteSaved: ru ? "Заметка сохранена" : "Note saved",
      // Таймлайн заказа: история шагов, а не только текущий статус.
      timeline: ru ? "История заказа" : "Order history",
      timelineCreated: ru ? "Заявка создана" : "Request created",
      timelineStatus: ru ? "Статус" : "Status",
      timelineReply: ru ? "Ответ клиенту сохранён" : "Reply saved to history",
      timelineEmpty: ru
        ? "Пока только создание заявки."
        : "So far only the request itself.",
      request: ru ? "Запрос клиента" : "Client request",
      deadline: ru ? "Срок" : "Due date",
      noDeadline: ru ? "срок не указан" : "no due date",
      noDescription: ru
        ? "Клиент не описал задачу."
        : "The client left no description.",
      // Массовые действия в очереди заказов.
      bulkTake: ru ? "В работу" : "Take on",
      bulkCancel: ru ? "Отменить" : "Cancel",
      bulkSelected: ru ? "Выбрано" : "Selected",
      bulkClear: ru ? "Сбросить" : "Clear",
      bulkSelect: ru ? "Отметить заказ" : "Select order",
      bulkHint: ru
        ? "Недопустимые переходы пропускаются: правила статусов главнее."
        : "Invalid transitions are skipped: status rules win.",
    },
    services: {
      title: ru ? "Услуги" : "Services",
      subtitle: ru ? "Каталог услуг и цены." : "Service catalog and pricing.",
    },
    service: {
      title: ru ? "Название" : "Title",
      shortDesc: ru ? "Краткое описание" : "Short description",
      fullDesc: ru ? "Полное описание" : "Full description",
      priceType: ru ? "Тип цены" : "Price type",
      priceFrom: ru ? "от" : "from",
      priceQuote: ru ? "по запросу" : "on request",
      basePrice: ru ? "Базовая цена, ₽" : "Base price, RUB",
      priceRubles: ru ? "Цена, ₽" : "Price, RUB",
      sortOrder: ru ? "Порядок вывода" : "Sort order",
      categorySmall: ru ? "Малый дизайн" : "Small design",
      categoryLarge: ru ? "Крупный формат" : "Large format",
      isPublished: ru ? "Опубликовано" : "Published",
      isActive: ru ? "Показывать в каталоге" : "Visible in the catalog",
      saved: ru ? "Услуга сохранена." : "Service saved.",
      cancel: ru ? "Назад" : "Back",
      readOnly: ru
        ? "Редактировать услуги может только администратор."
        : "Only an admin can edit services.",
      activeOrders: ru
        ? "По услуге идут активные заказы: {count}. Цена и тип цены заблокированы."
        : "Active orders on this service: {count}. Price and price type are locked.",
      pricingLocked: ru
        ? "Снимите блокировку цены может только основатель — либо дождитесь закрытия активных заказов."
        : "Only the founder can override the price lock, or wait until the active orders are closed.",
      edit: ru ? "Изменить" : "Edit",
      create: ru ? "Новая услуга" : "New service",
      createHint: ru
        ? "Название и цена: описание можно дополнить позже."
        : "Title and price: the description can follow.",
      notFound: ru
        ? "Услуга не найдена — возможно, её удалили."
        : "Service not found — it may have been deleted.",
    },
    post: {
      title: ru ? "Заголовок" : "Title",
      slug: ru ? "Адрес (slug)" : "Slug",
      excerpt: ru ? "Краткое описание" : "Excerpt",
      content: ru ? "Текст (Markdown или HTML)" : "Content (Markdown or HTML)",
      readTime: ru ? "Время чтения, мин" : "Read time, min",
      sourceUrl: ru ? "Ссылка на источник" : "Source URL",
      isPublished: ru ? "Опубликовано" : "Published",
      isFeatured: ru ? "В избранном" : "Featured",
      hint: ru
        ? "Избранный материал на главной может быть только один; в избранное попадает лишь опубликованный текст."
        : "Only one featured post is allowed on the home page, and only a published post can be featured.",
      saved: ru ? "Материал сохранён." : "Post saved.",
      readOnly: ru
        ? "Редактировать материалы может только администратор."
        : "Only an admin can edit posts.",
      create: ru ? "Новый материал" : "New post",
      createHint: ru
        ? "Заголовок и текст: slug и дата подставятся."
        : "Title and text: slug and date fill in by themselves.",
      notFound: ru
        ? "Материал не найден — возможно, его удалили."
        : "Post not found — it may have been deleted.",
    },
    media: {
      title: ru ? "Медиатека" : "Media library",
      subtitle: ru
        ? "Загруженные изображения. Удалить можно только файл, на который не ссылается ни одна услуга, товар или материал."
        : "Uploaded images. Only files that no service, product or post references can be deleted.",
      empty: ru ? "Файлов пока нет." : "No files yet.",
      emptyHint: ru
        ? "Изображения появляются здесь после загрузки в карточке услуги, товара или материала."
        : "Images land here once they are uploaded in a service, product or post.",
      files: ru ? "Файлов: {count}" : "Files: {count}",
      kind: ru ? "Раздел" : "Section",
      size: ru ? "Размер" : "Size",
      dimensions: ru ? "Размер в пикселях" : "Dimensions",
      created: ru ? "Загружен" : "Uploaded",
      inUse: ru ? "Используется: {count}" : "Used by: {count}",
      remove: ru ? "Удалить файл" : "Delete file",
      deleting: ru ? "Удаляем…" : "Deleting…",
      deleted: ru ? "Файл удалён." : "File deleted.",
      open: ru ? "Открыть файл" : "Open file",
      searchPlaceholder: ru ? "Поиск по описанию" : "Search by alt text",
      notFound: ru
        ? "Ничего не найдено — измените запрос."
        : "Nothing found — change the query.",
      lockedHint: ru
        ? "Занятый файл удалить нельзя: сначала уберите ссылку в карточке."
        : "A file in use cannot be deleted: remove the reference first.",
    },
    gallery: {
      title: ru ? "Галерея" : "Gallery",
      hint: ru
        ? "Дополнительные изображения материала. Порядок — сверху вниз; файл пережимается в WebP, до 12 картинок."
        : "Extra images for the post. Order is top to bottom; files are converted to WebP, up to 12 images.",
      add: ru ? "Добавить изображения" : "Add images",
      remove: ru ? "Удалить" : "Remove",
      empty: ru ? "Галерея пуста." : "The gallery is empty.",
    },
    image: {
      title: ru ? "Обложка" : "Cover image",
      upload: ru ? "Загрузить изображение" : "Upload an image",
      remove: ru ? "Удалить текущую обложку" : "Remove the current cover",
      hint: ru
        ? "PNG, JPEG, WebP, GIF или AVIF до 8 МБ. Файл пережимается в WebP; соотношение 4:3, рекомендуем 1600 × 1200 px."
        : "PNG, JPEG, WebP, GIF or AVIF up to 8 MB. The file is converted to WebP; 4:3, 1600 × 1200 px recommended.",
    },
    story: {
      title: ru ? "История студии" : "Studio story",
      subtitle: ru
        ? "Заголовок, вступление и вехи на главной странице. Пустой блок не показывается."
        : "Heading, intro and milestones on the home page. An empty block is hidden.",
      heading: ru ? "Заголовок блока" : "Block heading",
      description: ru ? "Вступление" : "Intro",
      events: ru ? "Вехи" : "Milestones",
      eventsHint: ru
        ? "Заполняйте сверху вниз: порядок строк — это порядок на странице. Пустые строки удаляются, лимит — {count}."
        : "Fill top to bottom: row order is page order. Empty rows are dropped, limit {count}.",
      event: ru ? "Веха" : "Milestone",
      period: ru ? "Период" : "Period",
      eventTitle: ru ? "Название" : "Title",
      eventDescription: ru ? "Описание" : "Description",
      newEventHint: ru
        ? "Новая веха: заполните поля — пустая веха не сохраняется."
        : "New milestone: fill the fields — an empty one is not saved.",
      saveHint: ru
        ? "Изменения появятся на главной странице сразу после сохранения."
        : "Changes appear on the home page as soon as you save.",
      saved: ru ? "История сохранена." : "Story saved.",
    },
    settings: {
      title: ru ? "Настройки" : "Settings",
      subtitle: ru
        ? "Публичные данные студии и ключи платёжного провайдера. Доступно только основателю."
        : "Public studio details and payment provider keys. Founder only.",
      saved: ru ? "Настройки сохранены." : "Settings saved.",
      savedCount: ru ? "Сохранено изменений:" : "Changes saved:",
      nothingChanged: ru
        ? "Изменений нет — значения совпадают с сохранёнными."
        : "Nothing changed — the values match what is already stored.",
      errorPrefix: ru ? "Не сохранено:" : "Not saved:",
      secretSet: ru
        ? "уже задан — оставьте пустым, чтобы не менять"
        : "already set — leave empty to keep it",
      secretEmpty: ru ? "не задан" : "not set",
      secretHint: ru
        ? "Значение хранится в базе и никогда не показывается обратно."
        : "The value is stored in the database and never shown again.",
      secretStatusSet: ru ? "задан" : "set",
      secretStatusEmpty: ru ? "не задан" : "not set",
      clearSecret: ru
        ? "Очистить сохранённое значение"
        : "Clear the stored value",
      saveHint: ru
        ? "Изменения применяются сразу: публичные поля — на сайте, ключи — в оплате и уведомлениях."
        : "Changes apply immediately: public fields on the site, keys in payments and notifications.",
      errors: {
        required: ru ? "Заполните поле." : "This field is required.",
        tooLong: ru ? "Значение слишком длинное." : "The value is too long.",
        invalidEmail: ru
          ? "Нужен корректный e-mail, например name@studio.ru."
          : "Enter a valid e-mail, e.g. name@studio.ru.",
        invalidUrl: ru
          ? "Нужен полный адрес http:// или https://."
          : "Enter a full http:// or https:// address.",
        invalidPhone: ru
          ? "Телефон может содержать цифры, пробелы, +, -, точки и скобки."
          : "A phone may contain digits, spaces, +, -, dots and brackets.",
        invalidValue: ru
          ? "Недопустимое значение для этого поля."
          : "This value is not allowed for the field.",
        controlCharacters: ru
          ? "Уберите служебные символы из значения."
          : "Remove control characters from the value.",
      } as Record<string, string>,
      test: {
        button: ru ? "Проверить отправку" : "Send a test",
        ok: ru
          ? "Проверка прошла: тестовое сообщение отправлено в Telegram."
          : "Test passed: the message was delivered to Telegram.",
        not_configured: ru
          ? "Проверка не запущена: заполните токен бота и chat ID."
          : "Nothing to test yet: fill in the bot token and chat ID.",
        invalid_config: ru
          ? "Telegram отклонил токен или chat ID. Проверьте значения."
          : "Telegram rejected the token or chat ID. Check both values.",
        network: ru
          ? "Не удалось связаться с Telegram из этого окружения. Попробуйте позже."
          : "Telegram is unreachable from this environment. Try again later.",
        api: ru
          ? "Telegram вернул ошибку. Подробности — в журнале сервера."
          : "Telegram returned an error. See the server log.",
      },
      groups: {
        public: {
          title: ru ? "Студия и SEO" : "Studio and SEO",
          hint: ru
            ? "Эти значения читает публичный сайт: заголовок вкладки, описание, подвал и контакты."
            : "The public site reads these values: tab title, description, footer and contacts.",
          keys: [
            "studioName",
            "studioDescription",
            "contactEmail",
            "contactPhone",
            "vkUrl",
            "telegramUrl",
            "youtubeUrl",
            "discordUrl",
            "githubUrl",
            "instagramUrl",
            "metaTitle",
            "metaDescription",
            "metaKeywords",
            "heroBackground",
          ],
        },
        payment: {
          title: ru ? "Робокасса" : "Robokassa",
          hint: ru
            ? "Пустые значения означают: взять из .env, затем демо-магазин."
            : "Empty values mean: fall back to .env, then the demo merchant.",
          keys: [
            "robokassaLogin",
            "robokassaPassword1",
            "robokassaPassword2",
            "robokassaTestMode",
            "robokassaHashAlgo",
          ],
        },
        notification: {
          title: ru ? "Уведомления" : "Notifications",
          hint: ru
            ? "Telegram-бот присылает сообщение о каждой новой заявке. Кнопка проверки отправляет тестовое сообщение с текущими значениями формы."
            : "The Telegram bot messages you about every new request. The test button sends a message using the values currently in the form.",
          emailHint: ru
            ? "E-mail сохранён как запасной контакт; отправку писем пока выполняет почтовый сервис хостинга, а не сайт."
            : "The e-mail is stored as a fallback contact; sending is handled by the hosting mail service, not by the site.",
          keys: ["telegramBotToken", "telegramChatId", "notificationEmail"],
        },
      },
      labels: {
        studioName: ru ? "Название студии" : "Studio name",
        studioDescription: ru ? "Описание студии" : "Studio description",
        contactEmail: ru ? "Контактный e-mail" : "Contact e-mail",
        contactPhone: ru ? "Контактный телефон" : "Contact phone",
        vkUrl: "VK",
        telegramUrl: "Telegram",
        youtubeUrl: "YouTube",
        discordUrl: "Discord",
        githubUrl: "GitHub",
        instagramUrl: "Instagram",
        metaTitle: ru ? "SEO-заголовок" : "SEO title",
        metaDescription: ru ? "SEO-описание" : "SEO description",
        metaKeywords: ru ? "SEO-ключевые слова" : "SEO keywords",
        robokassaLogin: ru ? "Логин магазина" : "Merchant login",
        robokassaPassword1: ru ? "Пароль №1" : "Password #1",
        robokassaPassword2: ru ? "Пароль №2" : "Password #2",
        robokassaTestMode: ru ? "Режим оплаты" : "Payment mode",
        robokassaHashAlgo: ru ? "Алгоритм подписи" : "Signature algorithm",
        notificationEmail: ru ? "E-mail уведомлений" : "Notification e-mail",
        telegramBotToken: ru ? "Токен Telegram-бота" : "Telegram bot token",
        telegramChatId: ru ? "Chat ID Telegram" : "Telegram chat ID",
      } as Record<string, string>,
    },
    product: {
      priceRubles: ru ? "Цена, ₽" : "Price, RUB",
      isActive: ru ? "Активен" : "Active",
      saved: ru ? "Товар сохранён." : "Product saved.",
      readOnly: ru
        ? "Редактировать товары может только администратор."
        : "Only an admin can edit products.",
      create: ru ? "Новый товар" : "New product",
      createHint: ru
        ? "Название, цена и остаток: остальное подставится."
        : "Name, price and stock: the rest fills in by itself.",
      editHint: ru
        ? "Правка поверх списка: после сохранения вы останетесь здесь."
        : "Editing over the list: you stay here after saving.",
      notFound: ru
        ? "Товар не найден — возможно, его удалили."
        : "Product not found — it may have been deleted.",
    },
    products: {
      title: ru ? "Товары" : "Products",
      subtitle: ru
        ? "Складской учёт: публичного магазина больше нет."
        : "Stock records: there is no public store anymore.",
    },
    studioProduct: {
      title: ru ? "Название" : "Name",
      slug: "Slug",
      slugHint: ru
        ? "Адрес страницы: /products/<slug>. Меняется редко."
        : "Page address: /products/<slug>. Rarely changed.",
      taglineRu: ru ? "Строка о продукте (RU)" : "Product line (RU)",
      taglineEn: ru ? "Строка о продукте (EN)" : "Product line (EN)",
      summaryRu: ru ? "Описание (RU)" : "Description (RU)",
      summaryEn: ru ? "Описание (EN)" : "Description (EN)",
      version: ru ? "Версия" : "Version",
      statusLabel: ru ? "Статус" : "Status",
      repoUrl: ru ? "Ссылка на репозиторий" : "Repository URL",
      changelogPath: ru ? "Файл истории версий" : "Changelog file",
      downloadUrl: ru ? "Ссылка на загрузку" : "Download URL",
      downloads: ru ? "Загрузка" : "Downloads",
      downloadsHint: ru
        ? "Три вида загрузки: архив с кодом, одиночные файлы и установщики под платформы. Строка — это один файл, поля разделяются |. При синхронизации всё заполняется из последнего релиза, а архив кода GitHub отдаёт всегда."
        : "Three kinds of download: source archive, single files and per-platform installers. One line is one file, fields separated by |. Sync fills installers from the latest release; GitHub always provides the source archive.",
      downloadsSource: ru
        ? "Архив с кодом: формат | ссылка | размер"
        : "Source archive: format | link | size",
      downloadsFiles: ru
        ? "Файлы: формат | ссылка | размер"
        : "Files: format | link | size",
      downloadsInstallers: ru
        ? "Приложение: платформа | формат | ссылка | размер"
        : "Application: platform | format | link | size",
      pagePath: ru ? "Свой адрес страницы" : "Custom page path",
      pagePathHint: ru
        ? "Пусто — продукт живёт по шаблону /products/<slug>. Если у продукта уже есть своя страница (например /line-launcher), укажите её."
        : "Empty — the product uses the /products/<slug> template. If the product already has a page (e.g. /line-launcher), put it here.",
      cover: ru ? "Превью продукта" : "Product preview",
      coverHint: ru
        ? "Кадр для страницы продукта: PNG, JPEG, WebP или AVIF до 8 МБ. Пока файла нет, на первом экране живёт интерфейс продукта."
        : "Image for the product page: PNG, JPEG, WebP or AVIF up to 8 MB. Until a file is uploaded the first screen shows the product interface.",
      coverUrl: ru ? "Ссылка на кадр" : "Image URL",
      pageBackground: ru ? "Фон страницы" : "Page background",
      pageBackgroundUrl: ru ? "Ссылка на фон" : "Background link",
      pageBackgroundHint: ru
        ? "Ссылка из генератора hazeglow (…/generator#c=…) — градиент оживёт на первом экране и подсветит края кадра. Можно вставить и адрес готовой картинки. У каждого продукта свой фон."
        : "A hazeglow generator link (…/generator#c=…) animates the first screen and lights the edges of the shot. A plain image URL works too. Every product has its own background.",
      removeCover: ru ? "Убрать превью" : "Remove preview",
      gallery: ru ? "Кадры интерфейса" : "Interface shots",
      galleryHint: ru
        ? "Эти кадры показывает блок «Интерфейс» на странице продукта — в том же порядке. Пока кадров нет, там живёт интерфейс продукта."
        : "The interface section of the product page shows these shots in the same order. Without shots it renders the product interface.",
      galleryUrls: ru
        ? "Ссылки на кадры, по одной в строке"
        : "Shot URLs, one per line",
      galleryAdd: ru ? "Добавить кадры файлами" : "Add shots as files",
      removeShot: ru ? "Убрать" : "Remove",
      facts: ru ? "Факты (по одному в строке)" : "Facts (one per line)",
      published: ru ? "Опубликован" : "Published",
      sortOrder: ru ? "Порядок в меню" : "Menu order",
      create: ru ? "Новый продукт" : "New product",
      empty: ru ? "Продуктов студии пока нет." : "No studio products yet.",
      emptyHint: ru
        ? "Продукт студии — это отдельная страница с описанием, версией и журналом изменений."
        : "A studio product is its own page with a description, version and changelog.",
      saved: ru ? "Продукт сохранён." : "Product saved.",
      readOnly: ru
        ? "Публиковать продукты может только администратор."
        : "Only an admin can publish products.",
      delete: ru ? "Удалить продукт" : "Delete product",
      sync: ru ? "Синхронизировать историю версий" : "Sync version history",
      syncHint: ru
        ? "Тянем CHANGELOG.md, теги и релизы из репозитория продукта на GitHub."
        : "Pulls CHANGELOG.md, tags and releases from the product repository on GitHub.",
      syncedAt: ru ? "Синхронизировано" : "Synced",
      notSynced: ru
        ? "История версий ещё не синхронизирована."
        : "Version history is not synced yet.",
      synced: ru ? "История версий обновлена." : "Version history updated.",
      entries: ru ? "версий" : "versions",
      deleteConfirm: ru
        ? "Удалить продукт вместе с историей версий?"
        : "Delete the product and its version history?",
    },
    studioProducts: {
      title: ru ? "Продукты студии" : "Studio products",
      subtitle: ru
        ? "Витрина продуктов: страница-шаблон, репозиторий и история версий."
        : "Product showcase: template page, repository and version history.",
    },
    posts: {
      title: ru ? "Материалы" : "Posts",
      subtitle: ru ? "Блог и публикации." : "Blog and publications.",
      drafts: ru ? "Черновики" : "Drafts",
      createHint: ru
        ? "Заголовок и текст: slug и дата подставятся."
        : "Title and text: slug and date fill in by themselves.",
      notFound: ru
        ? "Материал не найден — возможно, его удалили."
        : "Post not found — it may have been deleted.",
    },
    accounts: {
      title: ru ? "Аккаунты" : "Accounts",
      subtitle: ru ? "Пользователи и роли." : "Users and roles.",
      empty: ru ? "Аккаунтов пока нет." : "No accounts yet.",
      emptyHint: ru
        ? "Новые аккаунты появляются после регистрации на сайте."
        : "Accounts appear here after sign-up on the site.",
    },
    activity: {
      title: ru ? "Активность" : "Activity",
      subtitle: ru ? "Журнал действий." : "Action log.",
      empty: ru ? "Журнал пуст." : "The log is empty.",
      emptyHint: ru
        ? "Сюда попадают изменения каталога, заказов и настроек — пока их не было."
        : "Catalog, order and settings changes land here — there have been none yet.",
    },
  };
}

export type AdminLabels = ReturnType<typeof adminLabels>;

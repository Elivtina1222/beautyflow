/* =========================================================================
   BeautyFlow — данные, справочники и бизнес-правила
   Демо-версия трекера задач салона красоты по ТЗ (Этапы 1–2 + предпросмотр §7)
   ========================================================================= */
(function () {
  "use strict";

  const CFG = {
    salonTz: "Europe/Moscow",
    storageKey: "beautyflow.tracker.v1",
    sessionKey: "beautyflow.session.v1",
    adminPwdKey: "beautyflow.adminpwd.v1",
    adminLogin: "admin",
    // В продакшене пароль администратора хранится в переменной окружения,
    // а не в браузерном коде. Здесь значение только для демонстрации.
    adminPassword: "admin123",
    salonName: "Моя принцесса",
    salonTagline: "Трекер задач салона красоты"
  };

  /** Статусы. Порядок колонок фиксирован и задан конфигом (§3.2). */
  const STATUSES = [
    { id: "new", label: "Новое", short: "Новое" },
    { id: "progress", label: "В работе", short: "В работе" },
    { id: "waiting", label: "Ждёт клиента", short: "Ждёт клиента" },
    { id: "done", label: "Готово", short: "Готово" },
    { id: "cancelled", label: "Отменено / Перенесено", short: "Отменено" }
  ];
  const STATUS = Object.fromEntries(STATUSES.map((s) => [s.id, s]));

  /** Финальные для мастера статусы (§3.3). */
  const FINAL_STATUSES = ["done", "cancelled"];

  /** Разрешённые переходы мастера: только вперёд + отмена/перенос. */
  const MASTER_NEXT = {
    new: "progress",
    progress: "waiting",
    waiting: "done",
    done: null,
    cancelled: null
  };

  const MASTER_NEXT_LABEL = {
    new: "Взять в работу",
    progress: "Ждёт клиента",
    waiting: "Готово"
  };

  /** Справочник мастеров (§5). Написание и порядок фиксированы. */
  const MASTERS = [
    { id: "m1", name: "Григор", username: "Grigor", tgId: "" },
    { id: "m2", name: "Светлана", username: "Svet", tgId: "" },
    { id: "m3", name: "Татьяна", username: "Tat", tgId: "" },
    { id: "m4", name: "Петр", username: "Pyotr", tgId: "" },
    { id: "m5", name: "Анастасия", username: "Nast", tgId: "" }
  ];

  const SEED_TAGS = ["окрашивание", "стрижка", "ногти", "запись", "закупка"];

  /* ------------------------------ Дата/время ------------------------------ */

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  /** Текущие дата и время в часовом поясе салона (Europe/Moscow). */
  function salonNow() {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: CFG.salonTz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t).value;
    return {
      date: `${get("year")}-${get("month")}-${get("day")}`,
      time: `${get("hour")}:${get("minute")}`,
      dateTime: `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`
    };
  }

  /** YYYY-MM-DD со сдвигом в днях от сегодняшней даты салона. */
  function dateKeyOffset(offset) {
    const now = salonNow();
    const [y, m, d] = now.date.split("-").map(Number);
    const base = new Date(Date.UTC(y, m - 1, d));
    base.setUTCDate(base.getUTCDate() + offset);
    return `${base.getUTCFullYear()}-${pad(base.getUTCMonth() + 1)}-${pad(base.getUTCDate())}`;
  }

  /** Собирает локальную для салона строку вида 2026-12-09T14:00. */
  function seedDateTime(offset, time) {
    return `${dateKeyOffset(offset)}T${time}`;
  }

  function parseDateTime(value) {
    if (!value || typeof value !== "string") return null;
    const m = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    if (!m) return null;
    return {
      y: Number(m[1]), m: Number(m[2]), d: Number(m[3]),
      hh: m[4], mm: m[5], date: `${m[1]}-${m[2]}-${m[3]}`, time: `${m[4]}:${m[5]}`
    };
  }

  /** Полный формат карточки: 09.12.2026, 14:00 */
  function formatFull(value) {
    const p = parseDateTime(value);
    if (!p) return "—";
    return `${pad(p.d)}.${pad(p.m)}.${p.y}, ${p.hh}:${p.mm}`;
  }

  /** Компактный формат для доски: Сегодня, 14:00 / Завтра, 14:00 / 09.12, 14:00 */
  function formatBoard(value) {
    const p = parseDateTime(value);
    if (!p) return "—";
    const today = salonNow().date;
    if (p.date === today) return `Сегодня, ${p.hh}:${p.mm}`;
    if (p.date === dateKeyOffset(1)) return `Завтра, ${p.hh}:${p.mm}`;
    if (p.date === dateKeyOffset(-1)) return `Вчера, ${p.hh}:${p.mm}`;
    return `${pad(p.d)}.${pad(p.m)}, ${p.hh}:${p.mm}`;
  }

  function formatDayLong(dateKey) {
    const p = parseDateTime(`${dateKey}T12:00`);
    if (!p) return "";
    const dt = new Date(Date.UTC(p.y, p.m - 1, p.d, 12));
    const dayMonth = new Intl.DateTimeFormat("ru-RU", {
      timeZone: CFG.salonTz,
      day: "numeric",
      month: "long"
    }).format(dt);
    const weekday = new Intl.DateTimeFormat("ru-RU", {
      timeZone: CFG.salonTz,
      weekday: "long"
    }).format(dt);
    return `${dayMonth}, ${weekday}`;
  }

  function formatMoney(value) {
    if (value === null || value === undefined || value === "") return "";
    return new Intl.NumberFormat("ru-RU").format(Number(value)) + " ₽";
  }

  function initials(name) {
    const clean = String(name || "").trim();
    if (!clean) return "?";
    return clean.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  }

  /** Стабильный цвет аватара по мастеру. */
  function avatarTone(id) {
    const tones = ["plum", "rose", "sage", "sand", "sky"];
    const idx = MASTERS.findIndex((m) => m.id === id);
    return tones[(idx < 0 ? 0 : idx) % tones.length];
  }

  /* ------------------------------- Правила -------------------------------- */

  function isFinal(status) {
    return FINAL_STATUSES.includes(status);
  }

  /** Может ли мастер перевести задачу из from в to (серверная логика §3.3). */
  function masterCanMove(from, to) {
    if (!STATUS[to]) return false;
    if (isFinal(from)) return false;
    if (to === "cancelled") return true;
    return MASTER_NEXT[from] === to;
  }

  function adminCanMove(from, to) {
    return Boolean(STATUS[to]);
  }

  /** Следующий статус мастера или null. */
  function masterNext(status) {
    return MASTER_NEXT[status] || null;
  }

  /* -------------------------------- Сид ----------------------------------- */

  function makeSeed() {
    const stamp = Date.now();
    const tasks = [
      {
        id: "t1", number: "T-001", client: "Анна Кузнецова", service: "Стрижка женская",
        masterId: "m1", datetime: seedDateTime(1, "10:00"), price: 3500, duration: 60,
        tags: ["стрижка"], comment: "", status: "new", cancelReason: null,
        createdAt: new Date(stamp - 1000 * 60 * 60 * 26).toISOString(), createdBy: "admin"
      },
      {
        id: "t2", number: "T-002", client: "Мария Лебедева", service: "Окрашивание в блонд",
        masterId: "m2", datetime: seedDateTime(0, "17:30"), price: 7800, duration: 150,
        tags: ["окрашивание"], comment: "Клиент аллергичен к аммиаку — использовать безаммиачный краситель.",
        status: "new", cancelReason: null,
        createdAt: new Date(stamp - 1000 * 60 * 60 * 25).toISOString(), createdBy: "admin"
      },
      {
        id: "t3", number: "T-003", client: "Ольга Смирнова", service: "Маникюр с покрытием",
        masterId: "m3", datetime: seedDateTime(0, "12:00"), price: 2800, duration: 90,
        tags: ["ногти"], comment: "", status: "progress", cancelReason: null,
        createdAt: new Date(stamp - 1000 * 60 * 60 * 24).toISOString(), createdBy: "admin"
      },
      {
        id: "t4", number: "T-004", client: "Игорь Волков", service: "Мужская стрижка",
        masterId: "m4", datetime: seedDateTime(1, "14:00"), price: 2000, duration: 40,
        tags: ["стрижка", "запись"], comment: "Постоянный клиент, просит машинку №2 по бокам.",
        status: "progress", cancelReason: null,
        createdAt: new Date(stamp - 1000 * 60 * 60 * 23).toISOString(), createdBy: "admin"
      },
      {
        id: "t5", number: "T-005", client: "Екатерина Морозова", service: "Вечерняя укладка",
        masterId: "m5", datetime: seedDateTime(0, "19:00"), price: 3200, duration: 60,
        tags: ["запись"], comment: "Клиентка просила объём у корней.", status: "waiting", cancelReason: null,
        createdAt: new Date(stamp - 1000 * 60 * 60 * 22).toISOString(), createdBy: "admin"
      },
      {
        id: "t6", number: "T-006", client: "Дмитрий Соколов", service: "Стрижка и оформление бороды",
        masterId: "m1", datetime: seedDateTime(-1, "15:00"), price: 4000, duration: 75,
        tags: ["стрижка"], comment: "", status: "done", cancelReason: null,
        createdAt: new Date(stamp - 1000 * 60 * 60 * 40).toISOString(), createdBy: "admin"
      },
      {
        id: "t7", number: "T-007", client: "ООО «ПрофКосметика»", service: "Закупка шампуней и красителей",
        masterId: "m2", datetime: seedDateTime(2, "11:00"), price: null, duration: null,
        tags: ["закупка"], comment: "Перенесли на следующую неделю по просьбе поставщика.",
        status: "cancelled", cancelReason: "moved",
        createdAt: new Date(stamp - 1000 * 60 * 60 * 20).toISOString(), createdBy: "admin"
      }
    ];
    return { version: 1, seq: tasks.length, masters: MASTERS.map((m) => ({ ...m })), tasks };
  }

  /* ------------------------------ Хранилище -------------------------------
     localStorage — основной способ. Встроенный предпросмотр OpenCode и часть
     браузеров очищают storage при перезагрузке file://, поэтому данные и
     сессия дублируются в window.name — он живёт до закрытия вкладки и
     переживает F5. Это резерв, а не замена серверной БД.
  ------------------------------------------------------------------------- */

  const NAME_PREFIX = "BeautyFlow::v1::";

  function normalizeData(parsed) {
    if (!parsed || !Array.isArray(parsed.tasks) || !Array.isArray(parsed.masters)) return null;
    // Гарантируем фиксированный порядок и состав справочника.
    parsed.masters = MASTERS.map((base) => {
      const found = parsed.masters.find((m) => m.id === base.id);
      return { ...base, tgId: found && typeof found.tgId === "string" ? found.tgId : "" };
    });
    parsed.seq = Number.isFinite(parsed.seq) ? parsed.seq : parsed.tasks.length;
    return parsed;
  }

  function readNamed() {
    try {
      const raw = window.name;
      if (!raw || !raw.startsWith(NAME_PREFIX)) return null;
      return JSON.parse(raw.slice(NAME_PREFIX.length));
    } catch (err) {
      return null;
    }
  }

  function writeNamed(env) {
    try {
      window.name = NAME_PREFIX + JSON.stringify(env);
    } catch (err) {
      /* noop */
    }
  }

  function loadData() {
    let local = null;
    let named = null;
    try {
      const raw = localStorage.getItem(CFG.storageKey);
      if (raw) local = normalizeData(JSON.parse(raw));
    } catch (err) {
      console.warn("localStorage недоступен, используется резервное хранилище.", err);
    }
    const env = readNamed();
    if (env && env.data) named = normalizeData(env.data);

    if (local && named) {
      return (named.savedAt || 0) > (local.savedAt || 0) ? named : local;
    }
    return named || local || makeSeed();
  }

  function saveData(data) {
    data.savedAt = Date.now();
    try {
      localStorage.setItem(CFG.storageKey, JSON.stringify(data));
    } catch (err) {
      console.warn("Не удалось сохранить данные в localStorage.", err);
    }
    const env = readNamed() || {};
    env.data = data;
    env.dataAt = data.savedAt;
    writeNamed(env);
  }

  function loadSession() {
    try {
      const raw = localStorage.getItem(CFG.sessionKey);
      if (raw) return JSON.parse(raw);
    } catch (err) {
      /* noop */
    }
    const env = readNamed();
    return env && env.session ? env.session : null;
  }

  function saveSession(session) {
    try {
      if (!session) localStorage.removeItem(CFG.sessionKey);
      else localStorage.setItem(CFG.sessionKey, JSON.stringify(session));
    } catch (err) {
      /* noop */
    }
    const env = readNamed() || {};
    env.session = session;
    env.sessionAt = Date.now();
    writeNamed(env);
  }

  function loadAdminPassword() {
    let fromNamed = "";
    try {
      const env = readNamed();
      if (env && env.adminPwd && String(env.adminPwd).trim()) fromNamed = String(env.adminPwd);
    } catch (err) {
      /* noop */
    }
    try {
      const raw = localStorage.getItem(CFG.adminPwdKey);
      if (raw && raw.trim()) {
        if (fromNamed && fromNamed !== raw) {
          try {
            const env2 = readNamed() || {};
            env2.adminPwd = raw;
            env2.adminPwdAt = Date.now();
            writeNamed(env2);
          } catch (e) {
            /* noop */
          }
        }
        return raw;
      }
    } catch (err) {
      /* noop */
    }
    if (fromNamed) {
      try {
        localStorage.setItem(CFG.adminPwdKey, fromNamed);
      } catch (err) {
        /* noop */
      }
      return fromNamed;
    }
    return CFG.adminPassword;
  }

  function saveAdminPassword(pwd) {
    const val = String(pwd);
    try {
      localStorage.setItem(CFG.adminPwdKey, val);
    } catch (err) {
      /* noop */
    }
    try {
      const env = readNamed() || {};
      env.adminPwd = val;
      env.adminPwdAt = Date.now();
      writeNamed(env);
    } catch (err) {
      /* noop */
    }
  }

  function resetData() {
    const fresh = makeSeed();
    saveData(fresh);
    return fresh;
  }

  function resetAdminPassword() {
    try {
      localStorage.removeItem(CFG.adminPwdKey);
    } catch (err) {
      /* noop */
    }
    const env = readNamed();
    if (env && Object.prototype.hasOwnProperty.call(env, "adminPwd")) {
      delete env.adminPwd;
      writeNamed(env);
    }
  }

  /* ---------------------------- Производные ------------------------------- */

  function masterById(data, id) {
    return data.masters.find((m) => m.id === id) || null;
  }

  function allTags(data) {
    const set = new Set(SEED_TAGS);
    data.tasks.forEach((t) => (t.tags || []).forEach((tag) => set.add(tag)));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "ru"));
  }

  function allServices(data) {
    const set = new Set();
    data.tasks.forEach((t) => t.service && set.add(t.service));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "ru"));
  }

  /** Напоминания §7: за день в 18:00 и утром в день срока в 09:00. */
  function reminderPreview(data) {
    const today = salonNow().date;
    const tomorrow = dateKeyOffset(1);
    const active = (t) => !isFinal(t.status);
    const byDate = (key) => data.tasks
      .filter((t) => active(t) && parseDateTime(t.datetime) && parseDateTime(t.datetime).date === key)
      .sort((a, b) => a.datetime.localeCompare(b.datetime));

    const tomorrowTasks = byDate(tomorrow);
    const todayTasks = byDate(today);

    return {
      evening: {
        label: "Сегодня, 18:00",
        hint: "Напоминание о задачах на завтра",
        tasks: tomorrowTasks,
        when: "Завтра"
      },
      morning: {
        label: "Завтра, 09:00",
        hint: "Утреннее напоминание о задачах на завтра",
        tasks: tomorrowTasks,
        when: "Сегодня"
      },
      todayPast: {
        label: "Сегодня, 09:00",
        hint: "Утреннее напоминание о задачах на сегодня",
        tasks: todayTasks,
        when: "Сегодня"
      }
    };
  }

  function reminderLine(task, when, data) {
    const p = parseDateTime(task.datetime);
    const master = masterById(data, task.masterId);
    const time = p ? `${p.hh}:${p.mm}` : "";
    const masterName = master ? master.name : "мастер удалён";
    return `${when} в ${time} — ${task.client}, ${String(task.service).toLowerCase()}, мастер ${masterName}`;
  }

  window.BF = {
    CFG, STATUSES, STATUS, FINAL_STATUSES, MASTERS, SEED_TAGS, MASTER_NEXT_LABEL,
    salonNow, dateKeyOffset, parseDateTime, formatFull, formatBoard, formatDayLong,
    formatMoney, initials, avatarTone,
    isFinal, masterCanMove, adminCanMove, masterNext,
    makeSeed, loadData, saveData, loadSession, saveSession, resetData,
    loadAdminPassword, saveAdminPassword, resetAdminPassword,
    masterById, allTags, allServices, reminderPreview, reminderLine
  };
})();

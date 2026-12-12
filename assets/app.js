/* =========================================================================
   BeautyFlow — интерфейс и сценарии
   ========================================================================= */
(function () {
  "use strict";

  const BF = window.BF;
  const CFG = BF.CFG;
  const STATUSES = BF.STATUSES;
  const STATUS = BF.STATUS;

  /* -------------------------------- Иконки -------------------------------- */

  const PATHS = {
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3.5V6M16 3.5V6M3.5 9.5h17"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/>',
    user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.7 3.5-5.6 7-5.6s6.2 1.9 7 5.6"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3 2.9-4.6 5.5-4.6S13.9 16 14.5 19"/><path d="M16 5.2a3 3 0 0 1 0 5.6M17.4 14.8c2 .5 3.3 2 3.6 4.2"/>',
    wallet: '<rect x="3" y="6.5" width="18" height="13" rx="2.5"/><path d="M3 10.5h18"/><circle cx="16.8" cy="15.2" r="1"/>',
    tag: '<path d="M4 4h7.2l8.8 8.8-7.2 7.2L4 11.2V4Z"/><circle cx="8.4" cy="8.4" r="1.2"/>',
    chat: '<path d="M20 15a3 3 0 0 1-3 3H8l-4 3V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v8Z"/>',
    edit: '<path d="M14.5 5.5l4 4M4 20l1-4.5L15.7 4.8a1.8 1.8 0 0 1 2.5 2.5L7.5 19 4 20Z"/>',
    trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l.8 12.5h9.4L17.5 7"/><path d="M10 11v5M14 11v5"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    arrow: '<path d="M5 12h13M13 6.5 18.5 12 13 17.5"/>',
    lock: '<rect x="4.5" y="10" width="15" height="10" rx="2.2"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/><path d="M12 14.2v2.2"/>',
    bell: '<path d="M6 9.5a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4s2-1.5 2-6.5Z"/><path d="M10 19a2.2 2.2 0 0 0 4 0"/>',
    warning: '<path d="M12 4 2.8 20h18.4L12 4Z"/><path d="M12 10v4.5M12 17.4v.2"/>',
    sparkle: '<path d="M12 3.5l1.6 4.4 4.4 1.6-4.4 1.6L12 15.5l-1.6-4.4L6 9.5l4.4-1.6L12 3.5Z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l2.4-2.4a4.5 4.5 0 0 0-6.4-6.4L11 6.6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0L5.2 12.4a4.5 4.5 0 0 0 6.4 6.4L13 17.4"/>',
    refresh: '<path d="M20 11.5A8 8 0 1 0 18 17"/><path d="M20 4.5v6h-6"/>'
  };

  function icon(name, size) {
    const s = size || 16;
    return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name] || ""}</svg>`;
  }

  const TG_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 3.3 2.9 10.5c-1.2.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.5c.2.6.4.8 1 .8.5 0 .8-.2 1.1-.5l2.6-2.5 4.9 3.6c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.2-.4-1.8-1.9-1.7ZM8.9 14.1l10-6.3c.5-.3 1-.1.6.2l-8.1 7.3-.3 3.4-2.2-4.6Z"/></svg>';

  /* -------------------------------- Утилиты -------------------------------- */

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function esc(value) {
    return String(value === null || value === undefined ? "" : value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[ch]));
  }

  function plural(n, forms) {
    const a = Math.abs(n) % 100;
    const b = a % 10;
    if (a > 10 && a < 20) return forms[2];
    if (b > 1 && b < 5) return forms[1];
    if (b === 1) return forms[0];
    return forms[2];
  }

  function setDisplay(el, visible) {
    if (el) el.hidden = !visible;
  }

  function todayLabel() {
    const long = BF.formatDayLong(BF.salonNow().date);
    return long.replace(/,.*/, "");
  }

  function reasonLabel(reason) {
    return reason === "moved" ? "Перенесено" : "Отменено";
  }

  /* --------------------------------- Состояние ----------------------------- */

  let data = BF.loadData();
  BF.saveData(data);

  let session = null;

  function restoreSession() {
    const saved = BF.loadSession();
    if (!saved) return null;
    if (saved.role === "admin") return { role: "admin" };
    if (saved.role === "master" && BF.masterById(data, saved.masterId)) {
      return { role: "master", masterId: saved.masterId };
    }
    return null;
  }

  session = restoreSession();

  let authView = "login";
  let currentPage = "board";
  let searchQuery = "";
  let activeModal = null;
  let suppressClickUntil = 0;
  let drag = null;

  /* ------------------------------- Модальные окна -------------------------- */

  function openModal(options) {
    closeModal();
    const root = $("#modal-root");
    const className = options.className ? ` ${options.className}` : "";
    root.innerHTML = `
      <div class="modal-backdrop" role="presentation">
        <div class="modal${className}" role="dialog" aria-modal="true" aria-label="${esc(options.label || "Диалог")}">
          ${options.html}
        </div>
      </div>`;
    const backdrop = root.firstElementChild;
    const previousFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    activeModal = {
      root: backdrop,
      onClose: options.onClose || null,
      previousFocus: previousFocus
    };

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
    $$("[data-close]", backdrop).forEach((btn) => btn.addEventListener("click", () => closeModal()));

    if (options.onMount) options.onMount(root);

    requestAnimationFrame(() => {
      const target = options.focus ? $(options.focus, root) : null;
      if (target) target.focus();
      else {
        const dialog = $(".modal", root);
        if (dialog) {
          dialog.setAttribute("tabindex", "-1");
          dialog.focus({ preventScroll: true });
        }
      }
    });
  }

  function closeModal() {
    const root = $("#modal-root");
    if (!activeModal) {
      root.innerHTML = "";
      document.body.style.overflow = "";
      return;
    }
    const { onClose, previousFocus } = activeModal;
    activeModal = null;
    root.innerHTML = "";
    document.body.style.overflow = "";
    if (previousFocus && typeof previousFocus.focus === "function") {
      try { previousFocus.focus({ preventScroll: true }); } catch (err) { /* noop */ }
    }
    if (onClose) onClose();
  }

  function confirmModal(opts) {
    return new Promise((resolve) => {
      let settled = false;
      const finish = (value) => {
        if (settled) return;
        settled = true;
        closeModal();
        resolve(value);
      };
      openModal({
        className: "modal--sm",
        label: opts.title,
        html: `
          <div class="confirm">
            <span class="confirm__icon">${icon(opts.icon || "trash", 27)}</span>
            <h2>${esc(opts.title)}</h2>
            <p>${esc(opts.text)}</p>
            <div class="confirm__foot">
              <button type="button" class="btn btn--ghost" id="confirm-no">Отмена</button>
              <button type="button" class="btn ${opts.danger === false ? "btn--primary" : "btn--danger-solid"}" id="confirm-yes">${esc(opts.confirmLabel || "Удалить")}</button>
            </div>
          </div>`,
        onMount(root) {
          $("#confirm-no", root).addEventListener("click", () => finish(false));
          $("#confirm-yes", root).addEventListener("click", () => finish(true));
        },
        onClose() {
          if (!settled) {
            settled = true;
            resolve(false);
          }
        }
      });
    });
  }

  function toast(message, kind) {
    const host = $("#toasts");
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `${icon(kind === "error" ? "warning" : "check", 17)}<span>${esc(message)}</span>`;
    host.appendChild(el);
    window.setTimeout(() => {
      el.classList.add("is-out");
      window.setTimeout(() => el.remove(), 240);
    }, 3200);
  }

  /* -------------------------------- Рендер --------------------------------- */

  const loginView = $("#view-login");
  const deniedView = $("#view-denied");
  const appView = $("#view-app");

  function render() {
    if (session) {
      loginView.hidden = true;
      deniedView.hidden = true;
      appView.hidden = false;
      renderHeader();
      showPage(session.role === "master" ? "today" : currentPage, true);
      return;
    }
    appView.hidden = true;
    loginView.hidden = authView === "denied";
    deniedView.hidden = authView !== "denied";
  }

  function renderHeader() {
    const isAdmin = session.role === "admin";
    const master = isAdmin ? null : BF.masterById(data, session.masterId);

    $("#brand-sub").textContent = isAdmin ? "трекер задач" : "мои задачи";
    setDisplay($("#main-nav"), isAdmin);

    const avatar = $("#profile-avatar");
    avatar.textContent = isAdmin ? "А" : BF.initials(master.name);
    avatar.dataset.tone = isAdmin ? "plum" : BF.avatarTone(master.id);

    $("#profile-name").textContent = isAdmin ? "Администратор" : master.name;
    $("#profile-role").textContent = isAdmin ? "Полный доступ" : `Мастер · @${master.username}`;

    $$(".main-nav__item").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.page === currentPage);
    });
  }

  function showPage(page, force) {
    if (!session) return;
    if (session.role === "master") page = "today";
    if (page === "masters" && session.role !== "admin") page = "today";
    if (!force && currentPage === page && session.role === "admin") {
      // всё равно перерисовываем ниже — данные могли измениться
    }
    currentPage = page;

    setDisplay($("#page-board"), page === "board");
    setDisplay($("#page-masters"), page === "masters");
    setDisplay($("#page-today"), page === "today");

    const isAdmin = session.role === "admin";
    setDisplay($("#new-task-btn"), isAdmin && page === "board");
    setDisplay($(".search"), isAdmin && page === "board");

    $$(".main-nav__item").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.page === page);
    });

    if (page === "board") renderBoard();
    else if (page === "masters") renderMasters();
    else renderToday();
  }

  /* --------------------------------- Доска --------------------------------- */

  function filteredTasks() {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return data.tasks.slice();
    return data.tasks.filter((t) => {
      const master = BF.masterById(data, t.masterId);
      const haystack = [
        t.number, t.client, t.service, master ? master.name : "", master ? master.username : "",
        (t.tags || []).join(" "), t.comment || ""
      ].join(" ").toLowerCase();
      return haystack.includes(q);
    });
  }

  function taskCardHTML(t) {
    const master = BF.masterById(data, t.masterId);
    const tags = (t.tags || []).slice(0, 3).map((tag) => `<span class="tag">${esc(tag)}</span>`).join("");
    const price = Number(t.price) > 0 ? `<span class="task-card__price">${esc(BF.formatMoney(t.price))}</span>` : "";
    const reason = t.status === "cancelled" && t.cancelReason
      ? `<span class="task-card__reason">${esc(reasonLabel(t.cancelReason))}</span>` : "";
    const commentHtml = t.comment && String(t.comment).trim()
      ? `<div class="task-card__comment" title="${esc(t.comment)}">${esc(String(t.comment).slice(0, 80))}${String(t.comment).length > 80 ? "…" : ""}</div>`
      : "";
    return `
      <article class="task-card is-status-${esc(t.status)}" data-id="${esc(t.id)}" data-status="${esc(t.status)}" tabindex="0" role="button"
        aria-label="Задача ${esc(t.number)}, ${esc(t.client)}. Открыть карточку">
        <div class="task-card__top">
          <span class="task-card__num">${esc(t.number)}</span>
          <span class="task-card__date">${icon("calendar", 12)}${esc(BF.formatBoard(t.datetime))}</span>
        </div>
        <div class="task-card__client">${esc(t.client)}</div>
        <div class="task-card__service">${esc(t.service)}</div>
        ${commentHtml}
        ${tags ? `<div class="task-card__tags">${tags}${reason}</div>` : (reason ? `<div class="task-card__tags">${reason}</div>` : "")}
        <div class="task-card__foot">
          <span class="task-card__master">
            <span class="avatar avatar--sm" data-tone="${master ? BF.avatarTone(master.id) : "plum"}">${esc(master ? BF.initials(master.name) : "?")}</span>
            <span>${esc(master ? master.name : "мастер удалён")}</span>
          </span>
          ${price}
        </div>
      </article>`;
  }

  function renderBoard() {
    $("#board-date").textContent = `Сегодня, ${todayLabel()}`;
    const n = data.tasks.length;
    $("#board-subtitle").textContent = `${n} ${plural(n, ["задача", "задачи", "задач"])} · 5 колонок`;

    const tasks = filteredTasks();
    const html = STATUSES.map((status) => {
      const list = tasks
        .filter((t) => t.status === status.id)
        .sort((a, b) => String(a.datetime).localeCompare(String(b.datetime)));
      const cards = list.map(taskCardHTML).join("");
      const empty = `<div class="column__empty">${searchQuery ? "Ничего не найдено" : "Перетащите задачу сюда"}</div>`;
      return `
        <section class="column" data-status="${status.id}" aria-label="${esc(status.label)}">
          <div class="column__head">
            <span class="dot dot--${status.id}"></span>
            <span class="column__name">${esc(status.label)}</span>
            <span class="column__count">${list.length}</span>
          </div>
          <div class="column__body">${cards || empty}</div>
        </section>`;
    }).join("");

    $("#board").innerHTML = html;
  }

  /* ------------------------------ Сегодня ---------------------------------- */

  function masterTasksToday() {
    if (!session || session.role !== "master") return [];
    const today = BF.salonNow().date;
    return data.tasks
      .filter((t) => t.masterId === session.masterId && BF.parseDateTime(t.datetime) && BF.parseDateTime(t.datetime).date === today)
      .sort((a, b) => String(a.datetime).localeCompare(String(b.datetime)));
  }

  function renderToday() {
    const tasks = masterTasksToday();
    const totalMinutes = tasks.reduce((sum, t) => sum + (Number(t.duration) || 0), 0);
    const doneCount = tasks.filter((t) => t.status === "done").length;

    $("#today-date").textContent = BF.formatDayLong(BF.salonNow().date);
    $("#today-summary").textContent = tasks.length
      ? `${tasks.length} ${plural(tasks.length, ["задача", "задачи", "задач"])} · ${totalMinutes} мин · выполнено ${doneCount}`
      : "Расписание свободно";

    const list = $("#today-list");
    list.innerHTML = tasks.map((t) => {
      const p = BF.parseDateTime(t.datetime);
      const next = BF.masterNext(t.status);
      const canCancel = !BF.isFinal(t.status);
      const masterData = BF.masterById(data, t.masterId);
      const actions = [];
      if (next) {
        actions.push(`<button type="button" class="btn btn--primary btn--sm" data-action="next" data-id="${esc(t.id)}">${esc(BF.MASTER_NEXT_LABEL[t.status])}</button>`);
      }
      if (canCancel) {
        actions.push(`<button type="button" class="btn btn--ghost btn--sm" data-action="cancel" data-id="${esc(t.id)}">Отменить / перенести</button>`);
      }
      const commentPreview = t.comment && String(t.comment).trim()
        ? `<div class="today-card__comment" title="${esc(t.comment)}"><span class="today-card__comment-label">${icon("chat", 12)}Комментарий</span>${esc(String(t.comment).slice(0, 120))}${String(t.comment).length > 120 ? "…" : ""}</div>`
        : "";
      return `
        <article class="today-card" data-id="${esc(t.id)}">
          <div class="today-card__time">
            <strong>${p ? `${p.hh}:${p.mm}` : "—"}</strong>
            <span>${t.duration ? `${t.duration} мин` : "—"}</span>
          </div>
          <div class="today-card__body" data-open="${esc(t.id)}" role="button" tabindex="0" aria-label="Открыть задачу ${esc(t.number)}">
            <div class="today-card__client">${esc(t.client)}</div>
            <div class="today-card__service">${esc(t.service)} · ${esc(t.number)}</div>
            ${commentPreview}
            <div class="today-card__meta">
              ${(t.tags || []).slice(0, 3).map((tag) => `<span class="tag">${esc(tag)}</span>`).join("")}
            </div>
          </div>
          <div class="today-card__actions">
            <span class="status-pill" data-status="${esc(t.status)}" aria-hidden="true">${esc(STATUS[t.status].label)}</span>
            ${actions.length
              ? `<div class="today-actions">${actions.join("")}</div>`
              : `<span class="badge badge--soft">${t.status === "cancelled" ? esc(reasonLabel(t.cancelReason)) : "Завершено"}</span>`}
          </div>
        </article>`;
    }).join("");

    setDisplay($("#today-empty"), tasks.length === 0);
  }

  function renderMasters() {
    const list = $("#masters-list");
    list.innerHTML = data.masters.map((m, idx) => {
      const linked = Boolean(m.tgId && m.tgId.trim());
      return `
        <div class="master-row" data-master="${esc(m.id)}">
          <div class="master-row__main">
            <span class="avatar" data-tone="${BF.avatarTone(m.id)}" aria-hidden="true">${esc(BF.initials(m.name))}</span>
            <div>
              <div class="master-row__name">${esc(m.name)}</div>
              <div class="master-row__username">Telegram: <b>@${esc(m.username)}</b> · №${idx + 1}</div>
            </div>
          </div>
          <div class="master-row__edit">
            <span class="master-row__state ${linked ? "is-linked" : ""}">${linked ? "вход по ID" : "вход по username"}</span>
            <input type="text" inputmode="numeric" pattern="[0-9]*" value="${esc(m.tgId)}" placeholder="Telegram ID" aria-label="Числовой Telegram ID мастера ${esc(m.name)}" data-tg-input="${esc(m.id)}">
            <button type="button" class="btn btn--soft btn--sm" data-save-master="${esc(m.id)}">Сохранить</button>
          </div>
        </div>`;
    }).join("");

    const preview = BF.reminderPreview(data);
    const groups = [preview.evening, preview.morning, preview.todayPast];
    $("#reminders-panel").innerHTML = groups.map((group) => {
      const lines = group.tasks.map((t) => `<li>${esc(BF.reminderLine(t, group.when, data))}</li>`).join("");
      const recipients = Array.from(new Set(group.tasks.map((t) => t.masterId)))
        .map((id) => BF.masterById(data, id))
        .filter(Boolean)
        .map((m) => (m.tgId && m.tgId.trim() ? m.name : `${m.name} (@${m.username})`));
      return `
        <div class="reminder-group">
          <div class="reminder-group__head">
            <strong>${esc(group.label)}</strong>
            <span>${esc(group.hint)}</span>
          </div>
          ${lines ? `<ul>${lines}</ul>` : `<div class="reminder-group__empty">Нет активных задач — сообщение не отправляется.</div>`}
          <div class="reminder-group__recipients">Кому: администратор${recipients.length ? " + " + esc(recipients.join(", ")) : ""}</div>
        </div>`;
    }).join("");
  }

  /* ------------------------------ Карточка задачи --------------------------- */

  function findTask(id) {
    return data.tasks.find((t) => t.id === id) || null;
  }

  function canView(task) {
    if (!task || !session) return false;
    if (session.role === "admin") return true;
    return task.masterId === session.masterId;
  }

  function openTask(id) {
    const t = findTask(id);
    if (!t) {
      toast("Задача не найдена", "error");
      return;
    }
    if (!canView(t)) {
      toast("Эта задача назначена другому мастеру", "error");
      return;
    }
    if (session.role === "admin") renderAdminTask(t, "view");
    else renderMasterTask(t);
  }

  function detailRowsHTML(t, includeComment) {
    const showComment = includeComment !== false;
    const master = BF.masterById(data, t.masterId);
    const tags = (t.tags || []).length
      ? `<div class="tag-list">${t.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join("")}</div>`
      : `<span class="detail__value--muted">Не указаны</span>`;
    const price = t.price === null || t.price === undefined || t.price === ""
      ? `<span class="detail__value--muted">Не указана</span>`
      : esc(BF.formatMoney(t.price));
    const duration = t.duration === null || t.duration === undefined || t.duration === ""
      ? `<span class="detail__value--muted">Не указана</span>`
      : `${esc(t.duration)} мин`;
    return `
      <div class="detail-grid">
        <div class="detail">
          <span class="detail__label">${icon("user", 12)}Мастер</span>
          <span class="detail__value detail__master">
            <span class="avatar avatar--sm" data-tone="${master ? BF.avatarTone(master.id) : "plum"}">${esc(master ? BF.initials(master.name) : "?")}</span>
            <span>${esc(master ? master.name : "мастер удалён")}${master ? ` <small>@${esc(master.username)}</small>` : ""}</span>
          </span>
        </div>
        <div class="detail">
          <span class="detail__label">${icon("calendar", 12)}Дата и время</span>
          <span class="detail__value">${esc(BF.formatFull(t.datetime))}</span>
        </div>
        <div class="detail">
          <span class="detail__label">${icon("wallet", 12)}Стоимость</span>
          <span class="detail__value">${price}</span>
        </div>
        <div class="detail">
          <span class="detail__label">${icon("clock", 12)}Длительность</span>
          <span class="detail__value">${duration}</span>
        </div>
        <div class="detail detail--full">
          <span class="detail__label">${icon("tag", 12)}Теги</span>
          <span class="detail__value">${tags}</span>
        </div>
        ${t.status === "cancelled" ? `
        <div class="detail detail--full">
          <span class="detail__label">${icon("warning", 12)}Причина</span>
          <span class="detail__value">${esc(reasonLabel(t.cancelReason))}</span>
        </div>` : ""}
        ${showComment ? `
        <div class="detail detail--full">
          <span class="detail__label">${icon("chat", 12)}Комментарий</span>
          ${t.comment
            ? `<span class="detail__value detail__value--comment">${esc(t.comment)}</span>`
            : `<span class="detail__value detail__value--muted">Пока нет комментария</span>`}
        </div>` : ""}
      </div>`;
  }

  function renderAdminTask(t, mode) {
    if (mode === "edit") return renderTaskEdit(t);

    const statusOptions = STATUSES.map((s) => `<option value="${s.id}" ${s.id === t.status ? "selected" : ""}>${esc(s.label)}</option>`).join("");
    const statusBlock = `
      <div class="status-select-row">
        <label class="field">
          <span class="field__label">Статус задачи</span>
          <span class="field__control">
            <select id="card-status">${statusOptions}</select>
          </span>
          <span class="field__hint">Администратор может перевести задачу в любой статус, включая ручное исправление.</span>
        </label>
      </div>
      ${t.status === "cancelled" ? `
        <div class="reason-chips" role="group" aria-label="Причина отмены">
          <button type="button" class="reason-chip ${t.cancelReason !== "moved" ? "is-active" : ""}" data-reason="cancel">Отменено</button>
          <button type="button" class="reason-chip ${t.cancelReason === "moved" ? "is-active" : ""}" data-reason="moved">Перенесено</button>
        </div>` : ""}`;

    openModal({
      label: `Задача ${t.number}`,
      html: `
        <div class="modal__head">
          <div class="task-head">
            <div class="task-head__meta">
              <span class="task-head__num">${esc(t.number)}</span>
              <span class="status-pill" data-status="${esc(t.status)}">${esc(STATUS[t.status].label)}</span>
            </div>
            <h2>${esc(t.client)}</h2>
            <p>${esc(t.service)}</p>
          </div>
          <button type="button" class="modal__close" data-close aria-label="Закрыть">${icon("close", 17)}</button>
        </div>
        <div class="modal__body">
          ${statusBlock}
          ${detailRowsHTML(t)}
        </div>
        <div class="modal__foot">
          <button type="button" class="btn btn--danger" id="task-delete">${icon("trash", 17)}Удалить</button>
          <span class="spacer"></span>
          <button type="button" class="btn btn--ghost" data-close>Закрыть</button>
          <button type="button" class="btn btn--primary" id="task-edit">${icon("edit", 17)}Редактировать</button>
        </div>`,
      onMount(root) {
        $("#card-status", root).addEventListener("change", (e) => {
          const to = e.target.value;
          applyAdminStatus(t.id, to);
          renderBoard();
          toast(`Статус: ${STATUS[to].label}`);
          openTask(t.id);
        });
        $$("[data-reason]", root).forEach((btn) => {
          btn.addEventListener("click", () => {
            t.cancelReason = btn.dataset.reason === "moved" ? "moved" : "cancel";
            persist();
            renderBoard();
            openTask(t.id);
          });
        });
        $("#task-edit", root).addEventListener("click", () => renderAdminTask(t, "edit"));
        $("#task-delete", root).addEventListener("click", async () => {
          const ok = await confirmModal({
            title: `Удалить ${t.number}?`,
            text: `Задача «${t.client} — ${t.service}» будет удалена без возможности восстановления.`,
            confirmLabel: "Удалить",
            icon: "trash"
          });
          if (!ok) return;
          data.tasks = data.tasks.filter((x) => x.id !== t.id);
          persist();
          closeModal();
          renderBoard();
          toast(`Задача ${t.number} удалена`);
        });
      }
    });
  }

  function renderTaskEdit(t) {
    openModal({
      label: `Редактирование ${t.number}`,
      html: `
        <div class="modal__head">
          <div class="task-head">
            <div class="task-head__meta">
              <span class="task-head__num">${esc(t.number)}</span>
              <span class="status-pill" data-status="${esc(t.status)}">${esc(STATUS[t.status].label)}</span>
            </div>
            <h2>Редактирование</h2>
            <p>Поля карточки меняет только администратор.</p>
          </div>
          <button type="button" class="modal__close" data-close aria-label="Закрыть">${icon("close", 17)}</button>
        </div>
        <form id="task-edit-form" novalidate>
          <div class="modal__body">${formFieldsHTML(t)}</div>
          <div class="modal__foot">
            <button type="button" class="btn btn--ghost" data-close>Отмена</button>
            <span class="spacer"></span>
            <button type="submit" class="btn btn--primary">${icon("check", 17)}Сохранить изменения</button>
          </div>
        </form>`,
      onMount(root) {
        const form = $("#task-edit-form", root);
        const tagEditor = mountTagEditor(root, t.tags || []);
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const values = readTaskForm(form, tagEditor);
          if (!values) return;
          Object.assign(t, values);
          if (t.status !== "cancelled") t.cancelReason = null;
          persist();
          renderBoard();
          closeModal();
          toast(`Задача ${t.number} сохранена`);
        });
      }
    });
  }

  function renderMasterTask(t) {
    const next = BF.masterNext(t.status);
    const canCancel = !BF.isFinal(t.status);
    const actions = [];
    if (next) {
      actions.push(`<button type="button" class="btn btn--primary" id="master-next">${esc(BF.MASTER_NEXT_LABEL[t.status])}</button>`);
    }
    if (canCancel) {
      actions.push(`<button type="button" class="btn btn--ghost" id="master-cancel">Отменить / перенести</button>`);
    }

    openModal({
      label: `Задача ${t.number}`,
      html: `
        <div class="modal__head">
          <div class="task-head">
            <div class="task-head__meta">
              <span class="task-head__num">${esc(t.number)}</span>
              <span class="status-pill" data-status="${esc(t.status)}">${esc(STATUS[t.status].label)}</span>
            </div>
            <h2>${esc(t.client)}</h2>
            <p>${esc(t.service)}</p>
          </div>
          <button type="button" class="modal__close" data-close aria-label="Закрыть">${icon("close", 17)}</button>
        </div>
        <div class="modal__body">
          ${detailRowsHTML(t, false)}
          <div class="comment-editor">
            <label class="field">
              <span class="field__label">${icon("chat", 12)} Комментарий к задаче</span>
              <textarea id="comment-text" maxlength="1000" placeholder="Напишите заметку по задаче…">${esc(t.comment)}</textarea>
              <span class="field__hint">Одно поле: новый текст заменит предыдущий. История не ведётся.</span>
            </label>
            <div class="comment-editor__foot">
              <button type="button" class="btn btn--soft btn--sm" id="comment-save">Сохранить комментарий</button>
            </div>
          </div>
        </div>
        <div class="modal__foot">
          ${actions.join("")}
          <span class="spacer"></span>
          <button type="button" class="btn btn--soft" data-close>Закрыть</button>
        </div>`,
      onMount(root) {
        $("#comment-save", root).addEventListener("click", () => {
          const value = $("#comment-text", root).value.trim();
          t.comment = value;
          persist();
          renderToday();
          closeModal();
          toast("Комментарий сохранён");
        });
        const nextBtn = $("#master-next", root);
        if (nextBtn) {
          nextBtn.addEventListener("click", () => {
            advanceAsMaster(t.id, true);
          });
        }
        const cancelBtn = $("#master-cancel", root);
        if (cancelBtn) {
          cancelBtn.addEventListener("click", () => openReasonDialog(t.id, true));
        }
      }
    });
  }

  /* -------------------------------- Формы ---------------------------------- */

  function formFieldsHTML(task) {
    const services = BF.allServices(data).map((s) => `<option value="${esc(s)}"></option>`).join("");
    const masterOptions = data.masters.map((m) => {
      const selected = task && task.masterId === m.id ? " selected" : "";
      return `<option value="${esc(m.id)}"${selected}>${esc(m.name)}</option>`;
    }).join("");
    return `
      <div class="form-grid">
        <label class="field" data-field="client">
          <span class="field__label">Клиент <span aria-hidden="true" style="color:var(--plum-2)">*</span></span>
          <input name="client" type="text" value="${esc(task ? task.client : "")}" placeholder="ФИО или телефон" autocomplete="off" maxlength="120">
          <span class="field__error"></span>
        </label>
        <label class="field" data-field="service">
          <span class="field__label">Услуга <span aria-hidden="true" style="color:var(--plum-2)">*</span></span>
          <input name="service" type="text" list="service-options" value="${esc(task ? task.service : "")}" placeholder="Стрижка, окрашивание, ногти…" autocomplete="off" maxlength="140">
          <span class="field__error"></span>
        </label>
        <label class="field" data-field="masterId">
          <span class="field__label">Мастер <span aria-hidden="true" style="color:var(--plum-2)">*</span></span>
          <select name="masterId">
            <option value="">Выберите мастера</option>
            ${masterOptions}
          </select>
          <span class="field__error"></span>
        </label>
        <label class="field" data-field="datetime">
          <span class="field__label">Дата и время <span aria-hidden="true" style="color:var(--plum-2)">*</span></span>
          <input name="datetime" type="datetime-local" value="${esc(task ? task.datetime : "")}">
          <span class="field__hint">По Москве (Europe/Moscow)</span>
          <span class="field__error"></span>
        </label>
        <label class="field" data-field="price">
          <span class="field__label">Стоимость, ₽</span>
          <input name="price" type="number" min="0" step="1" inputmode="numeric" value="${task && task.price !== null && task.price !== undefined ? esc(task.price) : ""}" placeholder="Не указана">
          <span class="field__error"></span>
        </label>
        <label class="field" data-field="duration">
          <span class="field__label">Длительность, мин</span>
          <input name="duration" type="number" min="0" step="1" inputmode="numeric" value="${task && task.duration !== null && task.duration !== undefined ? esc(task.duration) : ""}" placeholder="Не указана">
          <span class="field__error"></span>
        </label>
        <div class="field field--full" data-field="tags">
          <span class="field__label">Теги</span>
          <div id="tags-editor" class="tags-input"></div>
          <div id="tags-suggest" class="tags-suggest"></div>
          <span class="field__hint">Свободный ввод: Enter или запятая добавляют тег. Пустой тег не добавляется.</span>
        </div>
        <label class="field field--full" data-field="comment">
          <span class="field__label">Комментарий</span>
          <textarea name="comment" maxlength="1000" placeholder="Пожелания клиента, детали работы…">${esc(task ? task.comment : "")}</textarea>
        </label>
      </div>
      <datalist id="service-options">${services}</datalist>`;
  }

  function mountTagEditor(root, initial) {
    const host = $("#tags-editor", root);
    const suggest = $("#tags-suggest", root);
    let tags = initial.slice();
    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Добавить тег…";
    input.setAttribute("aria-label", "Новый тег");
    host.appendChild(input);

    function renderChips() {
      $$(".tags-input__chip", host).forEach((el) => el.remove());
      tags.forEach((tag) => {
        const chip = document.createElement("span");
        chip.className = "tags-input__chip";
        chip.innerHTML = `${esc(tag)}<button type="button" aria-label="Удалить тег ${esc(tag)}">×</button>`;
        chip.querySelector("button").addEventListener("click", () => {
          tags = tags.filter((x) => x !== tag);
          renderChips();
          renderSuggest();
        });
        host.insertBefore(chip, input);
      });
    }

    function renderSuggest() {
      const q = input.value.trim().toLowerCase();
      const pool = BF.allTags(data)
        .filter((tag) => !tags.some((x) => x.toLowerCase() === tag.toLowerCase()))
        .filter((tag) => !q || tag.toLowerCase().includes(q))
        .slice(0, 8);
      suggest.innerHTML = pool.map((tag) => `<button type="button" data-tag="${esc(tag)}">+ ${esc(tag)}</button>`).join("");
      $$("[data-tag]", suggest).forEach((btn) => {
        btn.addEventListener("click", () => {
          addTag(btn.dataset.tag);
          input.focus();
        });
      });
    }

    function addTag(raw) {
      const value = String(raw || "").trim().replace(/^#+/, "");
      if (!value) return;
      if (tags.some((t) => t.toLowerCase() === value.toLowerCase())) {
        input.value = "";
        renderSuggest();
        return;
      }
      tags.push(value);
      input.value = "";
      renderChips();
      renderSuggest();
    }

    input.addEventListener("input", renderSuggest);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === ",") {
        e.preventDefault();
        addTag(input.value);
      } else if (e.key === "Backspace" && !input.value && tags.length) {
        tags.pop();
        renderChips();
        renderSuggest();
      }
    });

    renderChips();
    renderSuggest();

    return {
      getTags: () => tags.slice(),
      focus: () => input.focus()
    };
  }

  function clearFormErrors(form) {
    $$(".field.has-error", form).forEach((f) => f.classList.remove("has-error"));
    $$(".field__error", form).forEach((e) => (e.textContent = ""));
  }

  function showFieldError(form, name, message) {
    const field = $(`[data-field="${name}"]`, form);
    if (!field) return;
    field.classList.add("has-error");
    const err = $(".field__error", field);
    if (err) err.textContent = message;
  }

  function readTaskForm(form, tagEditor) {
    clearFormErrors(form);
    const el = form.elements;
    const client = el.client.value.trim();
    const service = el.service.value.trim();
    const masterId = el.masterId.value;
    const datetime = el.datetime.value;
    const priceRaw = el.price.value.trim();
    const durationRaw = el.duration.value.trim();
    const errors = [];

    if (!client) errors.push(["client", "Укажите клиента"]);
    if (!service) errors.push(["service", "Укажите услугу"]);
    if (!masterId || !BF.masterById(data, masterId)) errors.push(["masterId", "Выберите мастера из списка"]);
    if (!datetime || !BF.parseDateTime(datetime)) errors.push(["datetime", "Укажите дату и время"]);
    if (priceRaw !== "" && (!Number.isFinite(Number(priceRaw)) || Number(priceRaw) < 0)) errors.push(["price", "Стоимость должна быть числом ≥ 0"]);
    if (durationRaw !== "" && (!Number.isFinite(Number(durationRaw)) || Number(durationRaw) < 0 || !Number.isInteger(Number(durationRaw)))) {
      errors.push(["duration", "Длительность — целое число минут"]);
    }

    if (errors.length) {
      errors.forEach(([field, message]) => showFieldError(form, field, message));
      const first = form.querySelector(`[data-field="${errors[0][0]}"] input, [data-field="${errors[0][0]}"] select`);
      if (first) first.focus();
      return null;
    }

    const tags = tagEditor ? tagEditor.getTags() : [];
    return {
      client,
      service,
      masterId,
      datetime,
      price: priceRaw === "" ? null : Number(priceRaw),
      duration: durationRaw === "" ? null : Number(durationRaw),
      tags,
      comment: el.comment.value.trim()
    };
  }

  function openCreateTask() {
    openModal({
      label: "Новая задача",
      focus: "#task-create-form input[name=client]",
      html: `
        <div class="modal__head">
          <div class="task-head">
            <h2>Новая задача</h2>
            <p>Все поля заполняет администратор. Номер присвоится автоматически.</p>
          </div>
          <button type="button" class="modal__close" data-close aria-label="Закрыть">${icon("close", 17)}</button>
        </div>
        <form id="task-create-form" novalidate>
          <div class="modal__body">${formFieldsHTML(null)}</div>
          <div class="modal__foot">
            <button type="button" class="btn btn--ghost" data-close>Отмена</button>
            <span class="spacer"></span>
            <button type="submit" class="btn btn--primary">${icon("plus", 17)}Создать задачу</button>
          </div>
        </form>`,
      onMount(root) {
        const form = $("#task-create-form", root);
        const tagEditor = mountTagEditor(root, []);
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const values = readTaskForm(form, tagEditor);
          if (!values) return;
          data.seq += 1;
          const number = `T-${String(data.seq).padStart(3, "0")}`;
          data.tasks.push({
            id: `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
            number,
            ...values,
            status: "new",
            cancelReason: null,
            createdAt: new Date().toISOString(),
            createdBy: "admin"
          });
          persist();
          closeModal();
          showPage("board");
          toast(`Задача ${number} создана`);
        });
      }
    });
  }

  /* ------------------------------- Действия -------------------------------- */

  function persist() {
    BF.saveData(data);
  }

  function applyAdminStatus(id, to) {
    const t = findTask(id);
    if (!t || !BF.adminCanMove(t.status, to)) return;
    t.status = to;
    if (to === "cancelled") {
      if (!t.cancelReason) t.cancelReason = "cancel";
    } else {
      t.cancelReason = null;
    }
    persist();
  }

  function advanceAsMaster(id, reopenDetail) {
    const t = findTask(id);
    if (!t) return;
    const to = BF.masterNext(t.status);
    if (!to || !BF.masterCanMove(t.status, to)) {
      toast("Этот переход недоступен", "error");
      return;
    }
    t.status = to;
    t.cancelReason = null;
    persist();
    renderToday();
    if (reopenDetail) openTask(id);
    toast(`Статус: ${STATUS[to].label}`);
  }

  function openReasonDialog(id, reopenDetail) {
    const t = findTask(id);
    if (!t) return;
    if (BF.isFinal(t.status)) {
      toast("Задача уже завершена", "error");
      return;
    }
    openModal({
      className: "modal--sm",
      label: "Отмена или перенос",
      html: `
        <div class="modal__head">
          <div class="task-head">
            <h2>Отмена или перенос</h2>
            <p>Причина сохранится в карточке ${esc(t.number)}.</p>
          </div>
          <button type="button" class="modal__close" data-close aria-label="Закрыть">${icon("close", 17)}</button>
        </div>
        <div class="modal__body">
          <div class="reason-choices">
            <button type="button" class="reason-choice" data-reason="cancel">
              <span class="reason-choice__icon">${icon("close", 20)}</span>
              <strong>Отменено</strong>
              <span>Клиент отказался или запись не состоится</span>
            </button>
            <button type="button" class="reason-choice" data-reason="moved">
              <span class="reason-choice__icon">${icon("calendar", 20)}</span>
              <strong>Перенесено</strong>
              <span>Запись перенесена на другое время</span>
            </button>
          </div>
        </div>
        <div class="modal__foot">
          <span class="spacer"></span>
          <button type="button" class="btn btn--ghost" data-close>Отмена</button>
        </div>`,
      onMount(root) {
        $$("[data-reason]", root).forEach((btn) => {
          btn.addEventListener("click", () => {
            const reason = btn.dataset.reason === "moved" ? "moved" : "cancel";
            t.status = "cancelled";
            t.cancelReason = reason;
            persist();
            renderToday();
            closeModal();
            if (reopenDetail) openTask(id);
            toast(reason === "moved" ? "Задача перенесена" : "Задача отменена");
          });
        });
      }
    });
  }

  /* ------------------------------- Drag & drop ------------------------------ */

  function onBoardPointerDown(e) {
    if (!session || session.role !== "admin") return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const card = e.target.closest("#board .task-card");
    if (!card) return;
    if (e.target.closest("button, a, input, select, textarea")) return;

    drag = {
      card,
      id: card.dataset.id,
      startX: e.clientX,
      startY: e.clientY,
      active: false,
      ghost: null,
      target: null,
      offsetX: 0,
      offsetY: 0
    };
    document.addEventListener("pointermove", onBoardPointerMove, { passive: false });
    document.addEventListener("pointerup", onBoardPointerUp);
    document.addEventListener("pointercancel", onBoardPointerUp);
  }

  function activateDrag() {
    const rect = drag.card.getBoundingClientRect();
    const ghost = drag.card.cloneNode(true);
    ghost.classList.add("drag-ghost");
    ghost.classList.remove("is-dragging");
    ghost.style.width = `${rect.width}px`;
    ghost.style.left = `${rect.left}px`;
    ghost.style.top = `${rect.top}px`;
    document.body.appendChild(ghost);
    drag.ghost = ghost;
    drag.offsetX = drag.startX - rect.left;
    drag.offsetY = drag.startY - rect.top;
    drag.card.classList.add("is-dragging");
    document.body.style.cursor = "grabbing";
  }

  function onBoardPointerMove(e) {
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.active) {
      if (Math.hypot(dx, dy) < 6) return;
      drag.active = true;
      activateDrag();
    }
    e.preventDefault();
    drag.ghost.style.left = `${e.clientX - drag.offsetX}px`;
    drag.ghost.style.top = `${e.clientY - drag.offsetY}px`;

    const under = document.elementFromPoint(e.clientX, e.clientY);
    const column = under ? under.closest(".column") : null;
    if (column !== drag.target) {
      if (drag.target) drag.target.classList.remove("is-drop-target");
      drag.target = column;
      if (drag.target) drag.target.classList.add("is-drop-target");
    }
  }

  function onBoardPointerUp() {
    if (!drag) return;
    document.removeEventListener("pointermove", onBoardPointerMove);
    document.removeEventListener("pointerup", onBoardPointerUp);
    document.removeEventListener("pointercancel", onBoardPointerUp);

    if (!drag.active) {
      drag = null;
      return;
    }

    const status = drag.target ? drag.target.dataset.status : null;
    const id = drag.id;
    if (drag.ghost) drag.ghost.remove();
    drag.card.classList.remove("is-dragging");
    $$(".column.is-drop-target").forEach((el) => el.classList.remove("is-drop-target"));
    document.body.style.cursor = "";
    suppressClickUntil = Date.now() + 350;
    drag = null;

    if (status && STATUS[status]) {
      const task = findTask(id);
      if (task && task.status !== status) {
        applyAdminStatus(id, status);
        renderBoard();
        toast(`Статус: ${STATUS[status].label}`);
      }
    }
  }

  /* --------------------------------- Вход ---------------------------------- */

  const adminForm = $("#admin-form");

  adminForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const login = $("#adm-login").value.trim();
    const password = $("#adm-password").value;
    const error = $("#adm-error");
    if (login.toLowerCase() === CFG.adminLogin && password === BF.loadAdminPassword()) {
      error.hidden = true;
      session = { role: "admin" };
      BF.saveSession(session);
      currentPage = "board";
      authView = "login";
      render();
      toast("Добро пожаловать, администратор");
    } else {
      error.textContent = "Неверный логин или пароль. Проверьте данные и попробуйте снова.";
      error.hidden = false;
      $("#adm-password").focus();
    }
  });

  $("#demo-login").addEventListener("click", () => {
    $("#adm-login").value = CFG.adminLogin;
    $("#adm-password").value = BF.loadAdminPassword();
    adminForm.requestSubmit();
  });

  $("#change-pass-btn").addEventListener("click", openChangePasswordDialog);

  const admPassInput = $("#adm-password");
  const admPassToggle = $("#adm-pass-toggle");
  if (admPassToggle && admPassInput) {
    admPassToggle.addEventListener("click", () => {
      const show = admPassInput.type === "password";
      admPassInput.type = show ? "text" : "password";
      admPassToggle.setAttribute("aria-label", show ? "Скрыть пароль" : "Показать пароль");
      admPassToggle.innerHTML = show
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.7 10.7a2.8 2.8 0 0 0 3.9 3.9"/><path d="M9.9 5.1A10.6 10.6 0 0 1 12 5.5c6.4 0 10 6.5 10 6.5a18.5 18.5 0 0 1-3.1 4.2"/><path d="M6.6 6.6C3.8 8.8 2 12 2 12s3.6 6.5 10 6.5c1.2 0 2.4-.2 3.4-.6"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/></svg>';
    });
  }

  $$(".auth-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      $$(".auth-tab").forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      setDisplay($("#panel-admin"), tab.dataset.panel === "admin");
      setDisplay($("#panel-master"), tab.dataset.panel === "master");
    });
  });

  function selectAuthTab(name) {
    $$(".auth-tab").forEach((t) => {
      const active = t.dataset.panel === name;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
    });
    setDisplay($("#panel-admin"), name === "admin");
    setDisplay($("#panel-master"), name === "master");
  }

  $("#tg-login-btn").addEventListener("click", openTelegramDialog);

  function openChangePasswordDialog() {
    openModal({
      className: "modal--sm",
      label: "Смена пароля администратора",
      html: `
        <div class="tg-modal">
          <span class="tg-modal__logo">${icon("lock", 28)}</span>
          <h2>Новый пароль</h2>
          <p>Если пароль был утерян, здесь можно задать новый. Он хранится только в этом браузере (демо).</p>
          <form class="tg-modal__form" id="change-pass-form" novalidate>
            <label class="field" data-field="newpass">
              <span class="field__label">Новый пароль</span>
              <span class="field__control">
                <input id="new-pass" name="newpass" type="password" placeholder="Новый пароль (мин. 4 символа)" autocomplete="new-password">
                <button type="button" class="field__toggle" id="new-pass-toggle" aria-label="Показать пароль">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/></svg>
                </button>
              </span>
              <span class="field__error"></span>
            </label>
            <label class="field" data-field="confpass">
              <span class="field__label">Подтверждение</span>
              <span class="field__control">
                <input id="conf-pass" name="confpass" type="password" placeholder="Повторите новый пароль" autocomplete="new-password">
                <button type="button" class="field__toggle" id="conf-pass-toggle" aria-label="Показать пароль">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/></svg>
                </button>
              </span>
              <span class="field__error"></span>
            </label>
            <p class="form-error" id="chg-err" role="alert" hidden></p>
            <div class="tg-modal__foot">
              <button type="button" class="btn btn--ghost" data-close>Отмена</button>
              <button type="submit" class="btn btn--primary">Сохранить</button>
            </div>
          </form>
        </div>`,
      focus: "#new-pass",
      onMount(root) {
        const form = $("#change-pass-form", root);
        function bindToggle(btnId, inpId) {
          const btn = $(btnId, root);
          const inp = $(inpId, root);
          if (!btn || !inp) return;
          btn.addEventListener("click", () => {
            const show = inp.type === "password";
            inp.type = show ? "text" : "password";
            btn.setAttribute("aria-label", show ? "Скрыть пароль" : "Показать пароль");
            btn.innerHTML = show
              ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.7 10.7a2.8 2.8 0 0 0 3.9 3.9"/><path d="M9.9 5.1A10.6 10.6 0 0 1 12 5.5c6.4 0 10 6.5 10 6.5a18.5 18.5 0 0 1-3.1 4.2"/><path d="M6.6 6.6C3.8 8.8 2 12 2 12s3.6 6.5 10 6.5c1.2 0 2.4-.2 3.4-.6"/></svg>'
              : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/></svg>';
          });
        }
        bindToggle("#new-pass-toggle", "#new-pass");
        bindToggle("#conf-pass-toggle", "#conf-pass");
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const newPass = $("#new-pass", root).value;
          const conf = $("#conf-pass", root).value;
          const errEl = $("#chg-err", root);
          errEl.hidden = true;
          errEl.textContent = "";
          $$(".field.has-error", form).forEach((f) => f.classList.remove("has-error"));
          $$(".field__error", form).forEach((f) => (f.textContent = ""));
          if (!newPass || newPass.length < 4) {
            $('[data-field="newpass"]', form).classList.add("has-error");
            $('[data-field="newpass"] .field__error', form).textContent = "Минимум 4 символа";
            return;
          }
          if (newPass !== conf) {
            $('[data-field="confpass"]', form).classList.add("has-error");
            $('[data-field="confpass"] .field__error', form).textContent = "Пароли не совпадают";
            return;
          }
          BF.saveAdminPassword(newPass);
          closeModal();
          toast("Пароль администратора изменён. Войдите с новым паролем.");
        });
      }
    });
  }

  function openTelegramDialog() {
    const options = data.masters.map((m) => `<option value="${esc(m.username)}"></option>`).join("");
    openModal({
      className: "modal--sm",
      label: "Вход через Telegram",
      html: `
        <div class="tg-modal">
          <span class="tg-modal__logo">${TG_ICON}</span>
          <h2>Вход через Telegram</h2>
          <p>Демо-проверка: введите username мастера, как он записан в справочнике. В рабочей версии сервер получает ID от Telegram и не показывает пароль.</p>
          <form class="tg-modal__form" id="tg-form" novalidate>
            <label class="field" data-field="username" style="margin:0">
              <span class="field__label">Telegram username</span>
              <span class="field__control">
                <svg class="field__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Z"/><path d="M8.5 9.5h7M8.5 14.5h7"/></svg>
                <input id="tg-username" name="username" list="tg-users" placeholder="@Svet" autocomplete="off">
              </span>
              <span class="field__error"></span>
            </label>
            <datalist id="tg-users">${options}</datalist>
            <div class="tg-modal__foot">
              <button type="button" class="btn btn--ghost" data-close>Отмена</button>
              <button type="submit" class="btn btn--telegram">Разрешить вход</button>
            </div>
          </form>
        </div>`,
      focus: "#tg-username",
      onMount(root) {
        const form = $("#tg-form", root);
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const field = $('[data-field="username"]', form);
          const raw = $("#tg-username", root).value.trim();
          const username = raw.replace(/^@/, "");
          if (!username) {
            field.classList.add("has-error");
            $(".field__error", field).textContent = "Укажите Telegram username";
            return;
          }
          const master = data.masters.find((m) => m.username.toLowerCase() === username.toLowerCase());
          closeModal();
          if (!master) {
            showDenied(`Скажите администратору проверить ваше имя в Telegram — у нас записаны @${data.masters.map((m) => m.username).join(", @")}.`);
            return;
          }
          if (master.tgId && master.tgId.trim()) {
            showDenied(`Для мастера ${master.name} уже включён вход по числовому Telegram ID. Вход по username отключён — используйте вход по ID в рабочей версии.`);
            return;
          }
          session = { role: "master", masterId: master.id };
          BF.saveSession(session);
          authView = "login";
          currentPage = "today";
          render();
          toast(`Здравствуйте, ${master.name}`);
        });
      }
    });
  }

  function showDenied(message) {
    $("#denied-text").textContent = message;
    authView = "denied";
    render();
  }

  $("#denied-back").addEventListener("click", () => {
    authView = "login";
    render();
    selectAuthTab("master");
    const input = $("#tg-username");
    if (input) input.value = "";
  });

  /* ------------------------------- Хедер/навигация -------------------------- */

  $$(".main-nav__item").forEach((btn) => {
    btn.addEventListener("click", () => showPage(btn.dataset.page));
  });

  $("#new-task-btn").addEventListener("click", openCreateTask);

  $("#brand-home").addEventListener("click", () => {
    if (!session) return;
    showPage(session.role === "admin" ? "board" : "today");
  });

  $("#logout-btn").addEventListener("click", () => {
    closeModal();
    session = null;
    BF.saveSession(null);
    currentPage = "board";
    authView = "login";
    searchQuery = "";
    const search = $("#search-input");
    if (search) search.value = "";
    render();
    selectAuthTab("admin");
    toast("Вы вышли из трекера");
  });

  $("#search-input").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    if (currentPage === "board") renderBoard();
  });

  /* --------------------------------- Доска --------------------------------- */

  const board = $("#board");

  board.addEventListener("pointerdown", onBoardPointerDown);

  board.addEventListener("click", (e) => {
    if (Date.now() < suppressClickUntil) return;
    const card = e.target.closest(".task-card");
    if (card) openTask(card.dataset.id);
  });

  board.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const card = e.target.closest(".task-card");
    if (!card) return;
    e.preventDefault();
    openTask(card.dataset.id);
  });

  /* ------------------------------- Сегодня --------------------------------- */

  const todayList = $("#today-list");

  todayList.addEventListener("click", (e) => {
    const actionBtn = e.target.closest("[data-action]");
    if (actionBtn) {
      const id = actionBtn.dataset.id;
      if (actionBtn.dataset.action === "next") advanceAsMaster(id, false);
      if (actionBtn.dataset.action === "cancel") openReasonDialog(id, false);
      return;
    }
    const openEl = e.target.closest("[data-open]");
    if (openEl) openTask(openEl.dataset.open);
  });

  todayList.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const openEl = e.target.closest("[data-open]");
    if (!openEl) return;
    e.preventDefault();
    openTask(openEl.dataset.open);
  });

  /* -------------------------------- Мастера --------------------------------- */

  const mastersList = $("#masters-list");

  mastersList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-save-master]");
    if (btn) saveMasterTgId(btn.dataset.saveMaster);
  });

  mastersList.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const input = e.target.closest("[data-tg-input]");
    if (!input) return;
    e.preventDefault();
    saveMasterTgId(input.dataset.tgInput);
  });

  function saveMasterTgId(id) {
    const master = BF.masterById(data, id);
    if (!master) return;
    const input = $(`[data-tg-input="${id}"]`);
    if (!input) return;
    const raw = input.value.trim();
    if (raw && !/^\d+$/.test(raw)) {
      toast("Telegram ID — только цифры", "error");
      input.focus();
      return;
    }
    master.tgId = raw;
    persist();
    renderMasters();
    toast(raw ? `ID мастера ${master.name} сохранён` : `ID мастера ${master.name} очищен`);
  }

  /* ---------------------------- Сброс демо-данных --------------------------- */

  function bindReset() {
    const btn = $("#reset-demo");
    if (!btn) return;
    btn.addEventListener("click", async () => {
      const ok = await confirmModal({
        title: "Сбросить демо-данные?",
        text: "Все созданные задачи и изменения вернутся к семи стартовым задачам. Действие необратимо.",
        confirmLabel: "Сбросить",
        icon: "refresh",
        danger: false
      });
      if (!ok) return;
      data = BF.resetData();
      persist();
      render();
      if (currentPage === "masters") renderMasters();
      toast("Демо-данные восстановлены");
    });
  }

  /* -------------------------------- Глобально ------------------------------- */

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activeModal) closeModal();
  });

  /* ------------------------------- Старт ----------------------------------- */

  bindReset();
  selectAuthTab("admin");

  // Демо-маршрут мастера: m.html → index.html#/m открывает вкладку «Мастер».
  const initialRoute = location.hash.replace(/^#\/?/, "").toLowerCase();
  if (initialRoute === "m" || initialRoute === "master" || initialRoute === "today") {
    selectAuthTab("master");
  }

  render();
})();

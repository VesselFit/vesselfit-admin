(function () {
  "use strict";

  var API_URL = "https://functions.yandexcloud.net/d4etiipheuend1karoir";
  var TOKEN_KEY = "vf_admin_token";
  var EXP_KEY = "vf_admin_exp";

  var NEWS_CAT_LABELS = {
    release: "Релиз",
    tech: "ИИ и облако",
    update: "Обновление",
    community: "Сообщество"
  };

  var AUDIT_ACTION_LABELS = {
    admin_login: "Вход в панель",
    user_updated: "Пользователь изменён",
    user_deleted: "Пользователь удалён",
    grant_created: "Выдана награда",
    grant_broadcast: "Массовый подарок",
    notification_sent: "Отправлено уведомление",
    notification_deleted: "Удалено уведомление",
    news_created: "Новость создана",
    news_updated: "Новость обновлена",
    news_deleted: "Новость удалена",
    config_updated: "Настройки сохранены"
  };

  var SKIN_LABELS = {
    fox_skin1: "Флинт-Каратист",
    fox_skin2: "Флинт-Космонавт",
    fox_skin3: "Флинт-Отпускник",
    fox_skin4: "Флинт — Дед Мороз",
    fox_skin5: "Флинт-Лыжник",
    fox_skin6: "Супер-Флинт",
    fox_hardcore_skin: "Ультра-Флинт"
  };

  var DEFAULT_SKIN_PRICES = {
    fox_skin1: 1000,
    fox_skin2: 1000,
    fox_skin3: 1000,
    fox_skin4: 1000,
    fox_skin5: 1000,
    fox_skin6: 1500
  };

  var KNOWN_REMOTE_STRINGS = [
    { key: "main.ready", label: "Подзаголовок на Главной", placeholder: "Готов к новым победам?" },
    { key: "store.section_popular", label: "Магазин: заголовок «Популярное»", placeholder: "Популярное" },
    { key: "store.section_skins", label: "Магазин: заголовок «Скины Флинта»", placeholder: "Скины Флинта" },
    { key: "store.freeze_title", label: "Магазин: название заморозки", placeholder: "Заморозка" },
    { key: "store.ad_title", label: "Магазин: название видеорекламы", placeholder: "Видеореклама" },
    { key: "store.ad_subtitle", label: "Магазин: подпись видеорекламы", placeholder: "Смотреть видео" }
  ];

  var KNOWN_FEATURE_FLAGS = [
    { key: "dynamic_blocks_enabled", title: "Динамические UI-блоки (SDUI)", desc: "Показывать карточки, созданные в конструкторе SDK." },
    { key: "streak_freeze_enabled", title: "Покупка заморозки в магазине", desc: "Отображать карточку заморозки стрика в StoreScreen." },
    { key: "food_scanner_enabled", title: "ИИ-сканер еды", desc: "Доступность сканера блюд по фото." },
    { key: "barcode_scanner_enabled", title: "Сканер штрихкодов", desc: "Режим сканирования штрихкода упаковки в камере." },
    { key: "water_scanner_enabled", title: "Сканер напитков и воды", desc: "Определение объёма воды и напитков по фото." },
    { key: "food_dataset_optin_enabled", title: "Сбор фото на обучение (Opt-In)", desc: "Опциональная галочка согласия на помощь ИИ в профиле." },
    { key: "camera_workouts_enabled", title: "Тренировки с камерой", desc: "Подсчёт упражнений через MediaPipe Pose." },
    { key: "store_enabled", title: "Магазин Флинта", desc: "Доступность раздела магазина." },
    { key: "chat_enabled", title: "ИИ-тренер (чат)", desc: "Доступность чата с локальной моделью." },
    { key: "gifts_enabled", title: "Экран распаковки подарков", desc: "Анимация коробки при получении наград." }
  ];

  var DEFAULT_SCANNER_CONFIG = {
    max_pass2_budget: 2,
    enable_soup_pass2: true,
    enable_mince_pass2: true,
    enable_cutlet_pass2: true,
    enable_porridge_pass2: true,
    enable_cooking_modifiers: true,
    enable_packaged_ocr: true,
    enable_online_off_fallback: true,
    prompts: {},
    piece_unit_weight_overrides: {},
    dish_nutrition_overrides: {}
  };

  var BLOCK_ACTION_LABELS = {
    none: "Без действия",
    open_store: "Магазин",
    open_workout: "Тренировки",
    open_food: "Еда и план",
    open_chat: "Чат с ИИ",
    open_notifications: "Уведомления",
    open_url: "Внешняя ссылка"
  };

  var VIEW_META = {
    overview: {
      title: "Обзор и статистика",
      subtitle: "DAU, тренировки, стрики, баланс монет и состояние сервисов Yandex Cloud."
    },
    users: {
      title: "Пользователи и телеметрия",
      subtitle: "Стрики, тренировки, монеты, профили и управление доступом."
    },
    grants: {
      title: "Выдача наград и подарков",
      subtitle: "Монеты, заморозки, стрик, опыт XP и скины Флинта с доставкой через VesselFit LiveOps SDK."
    },
    sdk: {
      title: "LiveOps SDK и Конструктор UI",
      subtitle: "Меняйте строки, цены, множитель монет, флаги функций и добавляйте новые UI-блоки без пересборки APK."
    },
    news: {
      title: "Новости сайта",
      subtitle: "Публикации синхронизируются с официальной страницей news.html без пересборки."
    },
    notifications: {
      title: "Уведомления от VesselFit",
      subtitle: "Отправка push-уведомлений пользователям в Android-приложение через VesselFit LiveOps SDK."
    },
    config: {
      title: "Управление приложением",
      subtitle: "Динамическая конфигурация Android-приложения: техработы, версии, реклама и зеркала ИИ."
    },
    audit: {
      title: "Журнал действий",
      subtitle: "История последних 80 административных операций в базе данных YDB."
    }
  };

  var state = {
    token: "",
    exp: 0,
    activeView: "overview",
    stats: null,
    service: null,
    config: null,
    users: [],
    userStatusFilter: "all",
    userSortBy: "last_seen",
    userQuery: "",
    grants: [],
    studioGrantMode: "user",
    sdkSubTab: "blocks",
    sdkDirty: false,
    sdkDraft: {
      remote_strings: {},
      feature_flags: {},
      economy_rules: {
        freeze_price: 200,
        coins_multiplier: 1.0,
        workout_bonus_coins: 0,
        skin_prices: Object.assign({}, DEFAULT_SKIN_PRICES)
      },
      dynamic_blocks: [],
      scanner_config: JSON.parse(JSON.stringify(DEFAULT_SCANNER_CONFIG))
    },
    notifications: [],
    notifTargetMode: "all",
    chartMode: "dau",
    mapMode: "today",
    mapScope: "ru",
    installsGroupMode: "regions",
    worldAtlas: null,
    worldAtlasPromise: null,
    ruAtlas: null,
    ruAtlasPromise: null,
    news: [],
    newsFilter: "all",
    audit: [],
    confirmCallback: null,
    loading: false
  };

  var root = document.documentElement;
  var authScreen = document.getElementById("auth-screen");
  var adminShell = document.getElementById("admin-shell");
  var loginForm = document.getElementById("login-form");
  var passwordInput = document.getElementById("admin-password");
  var togglePasswordBtn = document.getElementById("toggle-password-btn");
  var loginError = document.getElementById("login-error");
  var loginSubmitBtn = document.getElementById("login-submit-btn");

  var sidebar = document.getElementById("sidebar");
  var sidebarBackdrop = document.getElementById("sidebar-backdrop");
  var mobileMenuBtn = document.getElementById("mobile-menu-btn");
  var sidebarCloseBtn = document.getElementById("sidebar-close-btn");

  var pageTitle = document.getElementById("page-title");
  var pageSubtitle = document.getElementById("page-subtitle");
  var lastSyncTime = document.getElementById("last-sync-time");
  var refreshBtn = document.getElementById("refresh-btn");
  var toastRegion = document.getElementById("toast-region");

  // =====================================================
  // Тема (Светлая #F8FAFC <-> Тёмная OLED #000000)
  // =====================================================
  var themeColorMeta = document.querySelector('meta[name="theme-color"]');
  var themeToggleLabel = document.getElementById("theme-toggle-label");

  function getEffectiveTheme() {
    var explicit = root.getAttribute("data-theme");
    if (explicit === "dark" || explicit === "light") return explicit;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function syncThemeUI() {
    var dark = getEffectiveTheme() === "dark";
    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", dark ? "#000000" : "#F8FAFC");
    }
    if (themeToggleLabel) {
      themeToggleLabel.textContent = dark ? "Светлая тема" : "Тёмная OLED-тема";
    }
  }

  function toggleTheme() {
    var next = getEffectiveTheme() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("vf-admin-theme", next);
    } catch (e) {}
    syncThemeUI();
  }

  syncThemeUI();
  var authThemeBtn = document.getElementById("auth-theme-toggle");
  var sideThemeBtn = document.getElementById("theme-toggle");
  if (authThemeBtn) authThemeBtn.addEventListener("click", toggleTheme);
  if (sideThemeBtn) sideThemeBtn.addEventListener("click", toggleTheme);

  // =====================================================
  // Toast-уведомления и форматирование дат
  // =====================================================
  function showToast(message, tone) {
    if (!toastRegion) return;
    var el = document.createElement("div");
    el.className = "toast-item" + (tone ? " is-" + tone : "");
    el.textContent = message;
    toastRegion.appendChild(el);
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3400);
  }

  function normalizeMs(ts) {
    if (!ts) return 0;
    return ts > 10000000000 ? ts : ts * 1000;
  }

  function formatDateTime(ts) {
    var ms = normalizeMs(ts);
    if (!ms) return "Не указано";
    try {
      return new Intl.DateTimeFormat("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }).format(new Date(ms));
    } catch (e) {
      return new Date(ms).toLocaleString("ru-RU");
    }
  }

  function formatDateShort(isoDate) {
    var parts = String(isoDate || "").split("-");
    if (parts.length !== 3) return isoDate;
    return parts[2] + "." + parts[1];
  }

  function formatNewsDate(ts) {
    var ms = normalizeMs(ts);
    if (!ms) return "";
    try {
      return new Intl.DateTimeFormat("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric"
      }).format(new Date(ms));
    } catch (e) {
      return new Date(ms).toLocaleDateString("ru-RU");
    }
  }

  // =====================================================
  // API-клиент (X-Admin-Token + admin_token в теле)
  // =====================================================
  function saveSession(token, exp) {
    state.token = token;
    state.exp = exp || 0;
    try {
      sessionStorage.setItem(TOKEN_KEY, token);
      sessionStorage.setItem(EXP_KEY, String(state.exp));
    } catch (e) {}
  }

  function clearSession() {
    state.token = "";
    state.exp = 0;
    try {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(EXP_KEY);
    } catch (e) {}
  }

  function restoreSession() {
    try {
      var tok = sessionStorage.getItem(TOKEN_KEY) || "";
      var exp = parseInt(sessionStorage.getItem(EXP_KEY) || "0", 10) || 0;
      var nowSec = Math.floor(Date.now() / 1000);
      if (tok && (!exp || exp > nowSec + 30)) {
        state.token = tok;
        state.exp = exp;
        return true;
      }
    } catch (e) {}
    return false;
  }

  function showAuthScreen(errorMessage) {
    clearSession();
    closeAllModals();
    if (adminShell) adminShell.setAttribute("hidden", "");
    if (authScreen) authScreen.removeAttribute("hidden");
    if (loginError) {
      if (errorMessage) {
        loginError.textContent = errorMessage;
        loginError.removeAttribute("hidden");
      } else {
        loginError.setAttribute("hidden", "");
      }
    }
    if (passwordInput) {
      passwordInput.value = "";
      passwordInput.focus();
    }
  }

  function showAdminShell() {
    if (authScreen) authScreen.setAttribute("hidden", "");
    if (adminShell) adminShell.removeAttribute("hidden");
  }

  function apiCall(action, payload, requireAuth) {
    var body = Object.assign({}, payload || {}, { action: action });
    var headers = { "Content-Type": "application/json", Accept: "application/json" };
    if (requireAuth !== false && state.token) {
      headers["X-Admin-Token"] = state.token;
      body.admin_token = state.token;
    }

    return fetch(API_URL, {
      method: "POST",
      headers: headers,
      body: JSON.stringify(body)
    })
      .then(function (res) {
        return res
          .json()
          .catch(function () {
            return { success: false, error: "Некорректный ответ сервера (HTTP " + res.status + ")" };
          })
          .then(function (data) {
            if (res.status === 401 && requireAuth !== false) {
              showAuthScreen("Сессия истекла. Войдите снова.");
              throw new Error("Сессия истекла");
            }
            if (!res.ok || !data.success) {
              throw new Error(data.error || "Ошибка запроса (HTTP " + res.status + ")");
            }
            return data;
          });
      });
  }

  // =====================================================
  // Авторизация
  // =====================================================
  if (togglePasswordBtn && passwordInput) {
    togglePasswordBtn.addEventListener("click", function () {
      var isPwd = passwordInput.type === "password";
      passwordInput.type = isPwd ? "text" : "password";
      togglePasswordBtn.textContent = isPwd ? "Скрыть" : "Показать";
    });
  }

  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var pw = passwordInput ? passwordInput.value : "";
      if (!pw) {
        if (loginError) {
          loginError.textContent = "Введите пароль администратора.";
          loginError.removeAttribute("hidden");
        }
        return;
      }

      if (loginError) loginError.setAttribute("hidden", "");
      if (loginSubmitBtn) {
        loginSubmitBtn.disabled = true;
        loginSubmitBtn.textContent = "Проверка...";
      }

      apiCall("admin_login", { password: pw }, false)
        .then(function (data) {
          saveSession(data.token, data.expires_at);
          if (passwordInput) passwordInput.value = "";
          showAdminShell();
          return loadAllData();
        })
        .catch(function (err) {
          if (loginError) {
            loginError.textContent = err.message || "Не удалось выполнить вход";
            loginError.removeAttribute("hidden");
          }
        })
        .finally(function () {
          if (loginSubmitBtn) {
            loginSubmitBtn.disabled = false;
            loginSubmitBtn.textContent = "Войти в панель";
          }
        });
    });
  }

  var logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
      closeSidebar();
      showAuthScreen("");
      showToast("Вы вышли из админ-панели");
    });
  }

  // =====================================================
  // Навигация и мобильный сайдбар
  // =====================================================
  function openSidebar() {
    if (!sidebar) return;
    sidebar.classList.add("is-open");
    if (sidebarBackdrop) sidebarBackdrop.removeAttribute("hidden");
    if (mobileMenuBtn) mobileMenuBtn.setAttribute("aria-expanded", "true");
  }

  function closeSidebar() {
    if (!sidebar) return;
    sidebar.classList.remove("is-open");
    if (sidebarBackdrop) sidebarBackdrop.setAttribute("hidden", "");
    if (mobileMenuBtn) mobileMenuBtn.setAttribute("aria-expanded", "false");
  }

  if (mobileMenuBtn) mobileMenuBtn.addEventListener("click", openSidebar);
  if (sidebarCloseBtn) sidebarCloseBtn.addEventListener("click", closeSidebar);
  if (sidebarBackdrop) sidebarBackdrop.addEventListener("click", closeSidebar);

  function switchView(viewName) {
    if (!VIEW_META[viewName]) return;
    state.activeView = viewName;

    document.querySelectorAll(".sidebar-nav .nav-item").forEach(function (btn) {
      var active = btn.getAttribute("data-view") === viewName;
      btn.classList.toggle("is-active", active);
      if (active) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });

    document.querySelectorAll(".view-section").forEach(function (sec) {
      if (sec.id === "view-" + viewName) {
        sec.removeAttribute("hidden");
      } else {
        sec.setAttribute("hidden", "");
      }
    });

    if (pageTitle) pageTitle.textContent = VIEW_META[viewName].title;
    if (pageSubtitle) pageSubtitle.textContent = VIEW_META[viewName].subtitle;
    closeSidebar();

    if (viewName === "audit") {
      loadAudit();
    } else if (viewName === "users" || viewName === "grants") {
      loadUsers();
    } else if (viewName === "sdk") {
      loadConfig();
    } else if (viewName === "news") {
      loadNews();
    } else if (viewName === "notifications") {
      loadNotifications();
    } else if (viewName === "config") {
      loadConfig();
    } else if (viewName === "overview") {
      loadOverview();
    }
  }

  document.querySelectorAll(".sidebar-nav .nav-item").forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchView(btn.getAttribute("data-view"));
    });
  });

  document.querySelectorAll("[data-jump]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var targetView = btn.getAttribute("data-jump");
      var sdkTab = btn.getAttribute("data-sdk-tab");
      switchView(targetView);
      if (targetView === "sdk" && sdkTab) {
        switchSdkSubTab(sdkTab);
      }
    });
  });

  // =====================================================
  // Модальные окна
  // =====================================================
  function openModal(id) {
    var el = document.getElementById(id);
    if (el) el.removeAttribute("hidden");
  }

  function closeModal(id) {
    var el = document.getElementById(id);
    if (el) el.setAttribute("hidden", "");
  }

  function closeAllModals() {
    document.querySelectorAll(".modal-overlay").forEach(function (m) {
      m.setAttribute("hidden", "");
    });
    state.confirmCallback = null;
  }

  document.querySelectorAll("[data-close-modal]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      closeModal(btn.getAttribute("data-close-modal"));
    });
  });

  document.querySelectorAll(".modal-overlay").forEach(function (overlay) {
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) {
        overlay.setAttribute("hidden", "");
      }
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeAllModals();
      closeSidebar();
    }
  });

  function openConfirm(title, message, onConfirm) {
    var tEl = document.getElementById("modal-confirm-title");
    var mEl = document.getElementById("modal-confirm-text");
    if (tEl) tEl.textContent = title;
    if (mEl) mEl.textContent = message;
    state.confirmCallback = onConfirm;
    openModal("modal-confirm");
  }

  var confirmOkBtn = document.getElementById("modal-confirm-ok");
  if (confirmOkBtn) {
    confirmOkBtn.addEventListener("click", function () {
      var cb = state.confirmCallback;
      closeModal("modal-confirm");
      state.confirmCallback = null;
      if (typeof cb === "function") cb();
    });
  }

  // =====================================================
  // Загрузка данных
  // =====================================================
  function updateSyncTimestamp() {
    if (!lastSyncTime) return;
    try {
      var str = new Intl.DateTimeFormat("ru-RU", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      }).format(new Date());
      lastSyncTime.textContent = "Обновлено в " + str;
    } catch (e) {
      lastSyncTime.textContent = "Синхронизировано";
    }
  }

  function loadOverview() {
    return apiCall("admin_stats").then(function (data) {
      state.stats = data.stats;
      state.service = data.service;
      state.config = data.app_config;
      renderOverview(data.stats, data.service, data.app_config, data.recent_audit || []);
      fillConfigForm(data.app_config);
      updateSyncTimestamp();
    });
  }

  function loadUsers() {
    return Promise.all([
      apiCall("admin_list_users", {
        query: state.userQuery,
        status: state.userStatusFilter,
        sort_by: state.userSortBy
      }),
      apiCall("admin_list_grants")
    ]).then(function (results) {
      state.users = (results[0] && results[0].users) || [];
      state.grants = (results[1] && results[1].grants) || [];
      renderUsersTable();
      renderGrantsTable();
      syncGrantUsersDatalist();
      syncNotifUsersDatalist();
      updateSyncTimestamp();
    });
  }

  function loadNews() {
    return apiCall("admin_list_news").then(function (data) {
      state.news = data.items || [];
      var badge = document.getElementById("nav-news-count");
      if (badge) badge.textContent = String(state.news.length);
      renderNewsList();
      updateSyncTimestamp();
    });
  }

  function loadNotifications() {
    return apiCall("admin_list_notifications").then(function (data) {
      state.notifications = data.notifications || [];
      var badge = document.getElementById("nav-notifications-count");
      if (badge) badge.textContent = String(state.notifications.length);
      syncNotifUsersDatalist();
      renderNotificationsTable();
      updateSyncTimestamp();
    });
  }

  function loadConfig() {
    return apiCall("admin_get_config").then(function (data) {
      state.config = data.config;
      fillConfigForm(data.config);
      updateSyncTimestamp();
    });
  }

  function loadAudit() {
    return apiCall("admin_list_audit").then(function (data) {
      state.audit = data.events || [];
      renderAuditTable(state.audit, "audit-table-body", "audit-empty");
      updateSyncTimestamp();
    });
  }

  function loadAllData() {
    if (refreshBtn) {
      refreshBtn.disabled = true;
      refreshBtn.textContent = "Загрузка...";
    }
    return Promise.all([loadOverview(), loadUsers(), loadNews(), loadNotifications()])
      .catch(function (err) {
        if (err && err.message !== "Сессия истекла") {
          showToast(err.message || "Не удалось загрузить данные", "error");
        }
      })
      .finally(function () {
        if (refreshBtn) {
          refreshBtn.disabled = false;
          refreshBtn.textContent = "Обновить";
        }
      });
  }

  if (refreshBtn) {
    refreshBtn.addEventListener("click", function () {
      var task = loadAllData();
      if (state.activeView === "audit") {
        task.then(loadAudit);
      }
    });
  }

  // =====================================================
  // Рендер 1: Обзор и статистика + SVG график 14 дней
  // =====================================================
  function setStatusCell(id, text, toneClass) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.classList.remove("tone-ok", "tone-warn", "tone-danger", "tone-muted");
    if (toneClass) el.classList.add(toneClass);
  }

  function renderOverview(stats, svc, cfg, recentAudit) {
    if (!stats) return;

    var total = stats.total_users || 0;
    var dau = stats.dau_today || 0;
    var wau = stats.wau_7d || 0;
    var mau = stats.mau_30d || 0;

    var instToday = stats.installs_today || 0;
    var inst7d = stats.installs_7d || 0;
    var instTotal = stats.installs_total || 0;
    var todayByCountry = stats.installs_today_by_country || [];
    var allByCountry = stats.installs_all_by_country || [];
    var todayByRegion = stats.installs_today_by_region || [];
    var allByRegion = stats.installs_all_by_region || [];
    var todayCodes = todayByCountry.filter(function (c) { return !!c.code; });
    var allCodes = allByCountry.filter(function (c) { return !!c.code; });
    var todayRegsCount = stats.installs_today_regions_count || todayByRegion.filter(function (r) { return r.region_name && r.region_name !== "Не определено"; }).length;
    var allRegsCount = stats.installs_all_regions_count || allByRegion.filter(function (r) { return r.region_name && r.region_name !== "Не определено"; }).length;

    var elInstToday = document.getElementById("kpi-installs-today");
    var elInstSub = document.getElementById("kpi-installs-sub");
    var elCntToday = document.getElementById("kpi-countries-today");
    var elCntSub = document.getElementById("kpi-countries-sub");
    if (elInstToday) elInstToday.textContent = String(instToday);
    if (elInstSub) elInstSub.textContent = "За 7 д: " + inst7d + " · Всего: " + instTotal;
    if (elCntToday) elCntToday.textContent = String(todayRegsCount);
    if (elCntSub) {
      elCntSub.textContent = todayByRegion.length > 0
        ? "Стран: " + todayCodes.length + " · " + todayByRegion.slice(0, 2).map(function (r) { return r.region_name; }).join(", ")
        : "Стран: " + allCodes.length + " · Всего регионов: " + allRegsCount;
    }

    document.getElementById("kpi-dau-today").textContent = String(dau);
    document.getElementById("kpi-wau-mau").textContent = "WAU: " + wau + " · MAU: " + mau;

    document.getElementById("kpi-workouts-today").textContent = String(stats.workouts_today || 0);
    document.getElementById("kpi-workouts-total").textContent =
      "За 7 д: " + (stats.workouts_7d || 0) + " · Всего: " + (stats.workouts_total || 0);

    document.getElementById("kpi-active-streaks").textContent = String(stats.active_streaks_count || 0);
    document.getElementById("kpi-streak-detail").textContent =
      "Средний: " + (stats.avg_streak || 0) + " дн · Рекорд: " + (stats.max_streak || 0) + " дн";

    document.getElementById("kpi-total-users").textContent = String(total);
    document.getElementById("kpi-new-users").textContent =
      "+" + (stats.new_users_24h || 0) + " за 24 ч, +" + (stats.new_users_7d || 0) + " за 7 д";

    document.getElementById("kpi-coins-total").textContent = String(stats.total_coins_circulation || 0);
    document.getElementById("kpi-grants-pending").textContent =
      "Ожидают выдачи: " + (stats.pending_grants_count || 0);

    document.getElementById("kpi-food-scans").textContent = String(stats.food_scans_total || 0);
    document.getElementById("kpi-news-summary").textContent =
      "Сегодня: " + (stats.food_scans_today || 0) + " · Новостей: " + (stats.news_published || 0);

    var navUsers = document.getElementById("nav-users-count");
    var navNews = document.getElementById("nav-news-count");
    if (navUsers) navUsers.textContent = String(total);
    if (navNews) navNews.textContent = String(stats.news_total || 0);

    renderSelectedOverviewChart(stats);
    renderInstallsMapSection(stats);

    if (svc) {
      setStatusCell("svc-ydb", svc.ydb_connected ? "Подключена (Serverless)" : "Нет соединения", svc.ydb_connected ? "tone-ok" : "tone-danger");
      setStatusCell("svc-smtp", svc.smtp_configured ? "Активен (" + (svc.smtp_host || "SMTP") + ")" : "Не настроен", svc.smtp_configured ? "tone-ok" : "tone-warn");
    }
    if (cfg) {
      setStatusCell("svc-reg", cfg.registration_enabled ? "Открыта" : "Приостановлена", cfg.registration_enabled ? "tone-ok" : "tone-warn");
      setStatusCell("svc-maint", cfg.maintenance_mode ? "Включены техработы" : "Штатный режим", cfg.maintenance_mode ? "tone-danger" : "tone-ok");
      setStatusCell("svc-version", "v" + (cfg.latest_version_name || "2.7.12") + " (код " + (cfg.latest_version_code || 33) + ", мин " + (cfg.min_version_code || 28) + ")", "");
      setStatusCell(
        "svc-ads",
        cfg.ads_enabled ? "Включена, +" + (cfg.rewarded_ad_coins || 0) + " монет" : "Отключена",
        cfg.ads_enabled ? "tone-ok" : "tone-muted"
      );
    }

    renderAuditTable((recentAudit || []).slice(0, 6), "overview-audit-body", "overview-audit-empty");
  }

  function renderSelectedOverviewChart(stats) {
    if (!stats) return;
    var titleEl = document.getElementById("overview-chart-title");
    var summaryEl = document.getElementById("chart-30d-summary");
    var activity = stats.activity_by_day || [];
    var series = [];

    if (state.chartMode === "installs") {
      if (titleEl) titleEl.textContent = "Установки за 14 дней";
      if (summaryEl) summaryEl.textContent = "Всего установок: " + (stats.installs_total || 0);
      series = stats.installs_by_day || [];
    } else if (state.chartMode === "workouts") {
      if (titleEl) titleEl.textContent = "Тренировки за 14 дней";
      if (summaryEl) summaryEl.textContent = "Всего: " + (stats.workouts_total || 0);
      series = activity.map(function (pt) {
        return { date: pt.date, count: pt.workouts || 0 };
      });
    } else if (state.chartMode === "registrations") {
      if (titleEl) titleEl.textContent = "Регистрации за 14 дней";
      if (summaryEl) summaryEl.textContent = "За 30 дней: " + (stats.new_users_30d || 0);
      series = stats.registrations_by_day || [];
    } else {
      if (titleEl) titleEl.textContent = "DAU за 14 дней";
      if (summaryEl) summaryEl.textContent = "MAU 30 дн: " + (stats.mau_30d || 0);
      series = activity.map(function (pt) {
        return { date: pt.date, count: pt.dau || 0 };
      });
    }

    renderRegistrationsChart(series);
  }

  document.querySelectorAll("#overview-chart-tabs .seg-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      state.chartMode = tab.getAttribute("data-chart-mode") || "dau";
      document.querySelectorAll("#overview-chart-tabs .seg-tab").forEach(function (t) {
        var active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderSelectedOverviewChart(state.stats);
    });
  });

  function renderRegistrationsChart(series) {
    var wrap = document.getElementById("registrations-chart");
    if (!wrap) return;
    wrap.textContent = "";

    var width = 640;
    var height = 224;
    var padLeft = 28;
    var padRight = 12;
    var padTop = 26;
    var padBottom = 34;
    var innerW = width - padLeft - padRight;
    var innerH = height - padTop - padBottom;

    var rawMax = 0;
    series.forEach(function (pt) {
      if ((pt.count || 0) > rawMax) rawMax = pt.count;
    });
    var maxVal = rawMax <= 2 ? 2 : (rawMax % 2 === 0 ? rawMax : rawMax + 1);

    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "chart-svg");
    svg.setAttribute("viewBox", "0 0 " + width + " " + height);

    // 3 горизонтальные направляющие линии
    [0, 0.5, 1].forEach(function (ratio) {
      var y = padTop + innerH * (1 - ratio);
      var line = document.createElementNS(svgNS, "line");
      line.setAttribute("class", "chart-grid-line");
      line.setAttribute("x1", String(padLeft));
      line.setAttribute("x2", String(width - padRight));
      line.setAttribute("y1", String(Math.round(y)));
      line.setAttribute("y2", String(Math.round(y)));
      svg.appendChild(line);

      var tickVal = Math.round(maxVal * ratio);
      var label = document.createElementNS(svgNS, "text");
      label.setAttribute("class", "chart-axis-text");
      label.setAttribute("x", "0");
      label.setAttribute("y", String(Math.round(y + 4)));
      label.textContent = String(tickVal);
      svg.appendChild(label);
    });

    var n = Math.max(1, series.length);
    var slotW = innerW / n;
    var barW = Math.max(12, Math.min(28, slotW - 10));

    series.forEach(function (pt, idx) {
      var count = pt.count || 0;
      var barH = count > 0 ? Math.max(6, Math.round((count / maxVal) * innerH)) : 4;
      var x = padLeft + idx * slotW + (slotW - barW) / 2;
      var y = padTop + innerH - barH;

      var rect = document.createElementNS(svgNS, "rect");
      rect.setAttribute("class", "chart-bar" + (count === 0 ? " is-zero" : ""));
      rect.setAttribute("x", String(Math.round(x)));
      rect.setAttribute("y", String(Math.round(y)));
      rect.setAttribute("width", String(Math.round(barW)));
      rect.setAttribute("height", String(barH));
      rect.setAttribute("rx", "5");

      var titleNode = document.createElementNS(svgNS, "title");
      titleNode.textContent = formatDateShort(pt.date) + ": " + count;
      rect.appendChild(titleNode);
      svg.appendChild(rect);

      if (count > 0) {
        var valText = document.createElementNS(svgNS, "text");
        valText.setAttribute("class", "chart-val-text");
        valText.setAttribute("x", String(Math.round(x + barW / 2)));
        valText.setAttribute("y", String(Math.round(y - 6)));
        valText.setAttribute("text-anchor", "middle");
        valText.textContent = String(count);
        svg.appendChild(valText);
      }

      if ((n - 1 - idx) % 2 === 0) {
        var axisText = document.createElementNS(svgNS, "text");
        axisText.setAttribute("class", "chart-axis-text");
        axisText.setAttribute("x", String(Math.round(x + barW / 2)));
        axisText.setAttribute("y", String(height - 8));
        axisText.setAttribute("text-anchor", "middle");
        axisText.textContent = formatDateShort(pt.date);
        svg.appendChild(axisText);
      }
    });

    wrap.appendChild(svg);
  }

  // =====================================================
  // Рендер 1.5: Интерактивная карта мира установок (100% оффлайн TopoJSON)
  // =====================================================
  var ISO_NUM_TO_ALPHA2 = {
    "004": "AF", "008": "AL", "012": "DZ", "024": "AO", "031": "AZ", "032": "AR", "036": "AU", "040": "AT",
    "044": "BS", "050": "BD", "051": "AM", "056": "BE", "064": "BT", "068": "BO", "070": "BA", "072": "BW",
    "076": "BR", "084": "BZ", "090": "SB", "096": "BN", "100": "BG", "104": "MM", "108": "BI", "112": "BY",
    "116": "KH", "120": "CM", "124": "CA", "140": "CF", "144": "LK", "148": "TD", "152": "CL", "156": "CN",
    "158": "TW", "170": "CO", "178": "CG", "180": "CD", "188": "CR", "191": "HR", "192": "CU", "196": "CY",
    "203": "CZ", "204": "BJ", "208": "DK", "214": "DO", "218": "EC", "222": "SV", "226": "GQ", "231": "ET",
    "232": "ER", "233": "EE", "238": "FK", "242": "FJ", "246": "FI", "250": "FR", "260": "TF", "262": "DJ",
    "266": "GA", "268": "GE", "270": "GM", "275": "PS", "276": "DE", "288": "GH", "300": "GR", "304": "GL",
    "320": "GT", "324": "GN", "328": "GY", "332": "HT", "340": "HN", "348": "HU", "352": "IS", "356": "IN",
    "360": "ID", "364": "IR", "368": "IQ", "372": "IE", "376": "IL", "380": "IT", "384": "CI", "388": "JM",
    "392": "JP", "398": "KZ", "400": "JO", "404": "KE", "408": "KP", "410": "KR", "414": "KW", "417": "KG",
    "418": "LA", "422": "LB", "426": "LS", "428": "LV", "430": "LR", "434": "LY", "440": "LT", "442": "LU",
    "450": "MG", "454": "MW", "458": "MY", "466": "ML", "478": "MR", "484": "MX", "496": "MN", "498": "MD",
    "499": "ME", "504": "MA", "508": "MZ", "512": "OM", "516": "NA", "524": "NP", "528": "NL", "540": "NC",
    "548": "VU", "554": "NZ", "558": "NI", "562": "NE", "566": "NG", "578": "NO", "586": "PK", "591": "PA",
    "598": "PG", "600": "PY", "604": "PE", "608": "PH", "616": "PL", "620": "PT", "624": "GW", "626": "TL",
    "630": "PR", "634": "QA", "642": "RO", "643": "RU", "646": "RW", "682": "SA", "686": "SN", "688": "RS",
    "694": "SL", "703": "SK", "704": "VN", "705": "SI", "706": "SO", "710": "ZA", "716": "ZW", "724": "ES",
    "728": "SS", "729": "SD", "732": "EH", "740": "SR", "748": "SZ", "752": "SE", "756": "CH", "760": "SY",
    "762": "TJ", "764": "TH", "768": "TG", "780": "TT", "784": "AE", "788": "TN", "792": "TR", "795": "TM",
    "800": "UG", "804": "UA", "807": "MK", "818": "EG", "826": "GB", "834": "TZ", "840": "US", "854": "BF",
    "858": "UY", "860": "UZ", "862": "VE", "887": "YE", "894": "ZM"
  };

  var COUNTRY_RU_BY_ALPHA2 = {
    RU: "Россия", KZ: "Казахстан", BY: "Беларусь", UA: "Украина", UZ: "Узбекистан", KG: "Кыргызстан",
    TJ: "Таджикистан", TM: "Туркменистан", AM: "Армения", AZ: "Азербайджан", GE: "Грузия", MD: "Молдова",
    EE: "Эстония", LV: "Латвия", LT: "Литва", DE: "Германия", FR: "Франция", GB: "Великобритания",
    IT: "Италия", ES: "Испания", PT: "Португалия", PL: "Польша", NL: "Нидерланды", BE: "Бельгия",
    CH: "Швейцария", AT: "Австрия", CZ: "Чехия", SK: "Словакия", HU: "Венгрия", RO: "Румыния",
    BG: "Болгария", RS: "Сербия", HR: "Хорватия", SI: "Словения", BA: "Босния и Герцеговина", ME: "Черногория",
    MK: "Северная Македония", AL: "Албания", GR: "Греция", SE: "Швеция", NO: "Норвегия", FI: "Финляндия",
    DK: "Дания", IS: "Исландия", IE: "Ирландия", LU: "Люксембург", TR: "Турция", CY: "Кипр",
    IL: "Израиль", AE: "ОАЭ", SA: "Саудовская Аравия", QA: "Катар", KW: "Кувейт", OM: "Оман",
    JO: "Иордания", LB: "Ливан", IQ: "Ирак", IR: "Иран", SY: "Сирия", YE: "Йемен",
    US: "США", CA: "Канада", MX: "Мексика", BR: "Бразилия", AR: "Аргентина", CL: "Чили",
    CO: "Колумбия", PE: "Перу", VE: "Венесуэла", EC: "Эквадор", BO: "Боливия", PY: "Парагвай",
    UY: "Уругвай", CU: "Куба", DO: "Доминикана", CN: "Китай", JP: "Япония", KR: "Южная Корея",
    KP: "КНДР", MN: "Монголия", TW: "Тайвань", IN: "Индия", PK: "Пакистан", AF: "Афганистан",
    BD: "Бангладеш", NP: "Непал", LK: "Шри-Ланка", MM: "Мьянма", TH: "Таиланд", VN: "Вьетнам",
    LA: "Лаос", KH: "Камбоджа", MY: "Малайзия", ID: "Индонезия", PH: "Филиппины", AU: "Австралия",
    NZ: "Новая Зеландия", EG: "Египет", MA: "Марокко", DZ: "Алжир", TN: "Тунис", LY: "Ливия",
    ZA: "ЮАР", NG: "Нигерия", KE: "Кения", ET: "Эфиопия", GH: "Гана", GL: "Гренландия"
  };

  // Визуальные точки-якоря для пульсирующих маркеров (чтобы у стран с Аляской/Чукоткой/островами точка стояла ровно в центре материка)
  var COUNTRY_ANCHOR_LL = {
    RU: [90, 61],
    US: [-98, 39],
    CA: [-106, 56],
    KZ: [67, 48],
    BY: [28, 53.7],
    UA: [31.2, 48.8],
    UZ: [64.5, 41.4],
    DE: [10.4, 51.2],
    FR: [2.4, 46.6],
    GB: [-2.5, 54.0],
    ES: [-3.7, 40.4],
    IT: [12.5, 42.8],
    PL: [19.4, 52.0],
    TR: [35.0, 39.0],
    CN: [104.2, 35.8],
    JP: [138.2, 36.5],
    KR: [127.8, 36.3],
    IN: [79.0, 22.5],
    BR: [-51.9, -14.2],
    AU: [134.0, -25.2],
    ID: [113.9, -2.5],
    NO: [10.5, 61.5],
    SE: [16.5, 62.5],
    FI: [26.0, 64.0],
    NZ: [172.5, -41.5],
    AE: [54.3, 24.1],
    GE: [43.5, 42.2],
    AM: [45.0, 40.2],
    AZ: [47.6, 40.3]
  };

  function countryCodeBadgeText(alpha2) {
    var code = String(alpha2 || "").trim().toUpperCase();
    return /^[A-Z]{2}$/.test(code) ? code : "??";
  }

  function pluralRu(n, one, few, many) {
    var v = Math.abs(parseInt(n, 10) || 0) % 100;
    var v1 = v % 10;
    if (v >= 11 && v <= 19) return many;
    if (v1 === 1) return one;
    if (v1 >= 2 && v1 <= 4) return few;
    return many;
  }

  // Проекция Natural Earth I (официальные коэффициенты Тома Паттерсона)
  var MAP_W = 960;
  var MAP_H = 470;
  var MAP_MIN_LAT = -58;
  var MAP_MAX_LAT = 83.6;
  function projectNaturalEarthRaw(lon, lat) {
    var clampedLat = Math.max(MAP_MIN_LAT, Math.min(MAP_MAX_LAT, lat));
    var phi = (clampedLat * Math.PI) / 180;
    var lam = (lon * Math.PI) / 180;
    var phi2 = phi * phi;
    var phi4 = phi2 * phi2;
    var x = lam * (0.870700 - 0.131979 * phi2 + phi4 * (-0.013791 + phi4 * (0.003971 * phi2 - 0.001529 * phi4)));
    var y = phi * (1.007226 + phi2 * (0.015085 + phi4 * (-0.044475 + 0.028874 * phi2 - 0.005916 * phi4)));
    return [x, y];
  }

  var NE_TOP_Y = projectNaturalEarthRaw(0, MAP_MAX_LAT)[1];
  var NE_BOT_Y = projectNaturalEarthRaw(0, MAP_MIN_LAT)[1];
  var NE_MAX_X = projectNaturalEarthRaw(180, 0)[0];
  var MAP_PAD_X = 12;
  var MAP_PAD_Y = 10;
  var MAP_SCALE = Math.min((MAP_W - MAP_PAD_X * 2) / (NE_MAX_X * 2), (MAP_H - MAP_PAD_Y * 2) / (NE_TOP_Y - NE_BOT_Y));
  var MAP_OFFSET_X = MAP_W / 2;
  var MAP_OFFSET_Y = MAP_PAD_Y + (MAP_H - MAP_PAD_Y * 2 - (NE_TOP_Y - NE_BOT_Y) * MAP_SCALE) / 2 + NE_TOP_Y * MAP_SCALE;

  function projectNaturalEarth(lon, lat) {
    var p = projectNaturalEarthRaw(lon, lat);
    return [
      MAP_OFFSET_X + p[0] * MAP_SCALE,
      MAP_OFFSET_Y - p[1] * MAP_SCALE
    ];
  }

  function decodeTopoArcs(topo) {
    var transform = topo.transform || { scale: [1, 1], translate: [0, 0] };
    var sx = transform.scale[0];
    var sy = transform.scale[1];
    var tx = transform.translate[0];
    var ty = transform.translate[1];
    return (topo.arcs || []).map(function (arc) {
      var x = 0;
      var y = 0;
      var pts = [];
      for (var i = 0; i < arc.length; i++) {
        x += arc[i][0];
        y += arc[i][1];
        pts.push([x * sx + tx, y * sy + ty]);
      }
      return pts;
    });
  }

  function stitchTopoRing(arcIndexes, decodedArcs) {
    var ring = [];
    for (var i = 0; i < arcIndexes.length; i++) {
      var idx = arcIndexes[i];
      var reversed = idx < 0;
      var arc = decodedArcs[reversed ? ~idx : idx];
      if (!arc) continue;
      var start = i === 0 ? 0 : 1;
      if (reversed) {
        for (var j = arc.length - 1 - start; j >= 0; j--) {
          ring.push(arc[j]);
        }
      } else {
        for (var k = start; k < arc.length; k++) {
          ring.push(arc[k]);
        }
      }
    }
    return ring;
  }

  function buildWorldAtlasFeatures(topo) {
    var decodedArcs = decodeTopoArcs(topo);
    var geometries = (topo.objects && topo.objects.countries && topo.objects.countries.geometries) || [];
    var features = [];

    for (var i = 0; i < geometries.length; i++) {
      var g = geometries[i];
      var rawId = g.id === null || g.id === undefined ? "" : String(g.id).padStart(3, "0");
      if (rawId === "010") continue; // Скрываем Антарктиду для более крупного и чистого мира

      var alpha2 = ISO_NUM_TO_ALPHA2[rawId] || "";
      var engName = (g.properties && g.properties.name) || alpha2 || "Неизвестно";
      var ruName = COUNTRY_RU_BY_ALPHA2[alpha2] || engName;

      var polygons = [];
      if (g.type === "Polygon") {
        polygons = [g.arcs.map(function (r) { return stitchTopoRing(r, decodedArcs); })];
      } else if (g.type === "MultiPolygon") {
        polygons = g.arcs.map(function (poly) {
          return poly.map(function (r) { return stitchTopoRing(r, decodedArcs); });
        });
      }

      var pathParts = [];
      var bestArea = -1;
      var bestCenter = null;

      for (var pIdx = 0; pIdx < polygons.length; pIdx++) {
        var rings = polygons[pIdx];
        for (var rIdx = 0; rIdx < rings.length; rIdx++) {
          var ring = rings[rIdx];
          if (!ring || ring.length < 2) continue;

          var prevLon = ring[0][0];
          var firstPt = projectNaturalEarth(ring[0][0], ring[0][1]);
          pathParts.push("M" + firstPt[0].toFixed(1) + "," + firstPt[1].toFixed(1));

          var minX = firstPt[0], maxX = firstPt[0], minY = firstPt[1], maxY = firstPt[1];
          var splitCount = 0;
          for (var ptIdx = 1; ptIdx < ring.length; ptIdx++) {
            var lon = ring[ptIdx][0];
            var lat = ring[ptIdx][1];
            var proj = projectNaturalEarth(lon, lat);
            var jump = Math.abs(lon - prevLon) > 180;
            if (jump) {
              splitCount++;
              pathParts.push("M" + proj[0].toFixed(1) + "," + proj[1].toFixed(1));
            } else {
              pathParts.push("L" + proj[0].toFixed(1) + "," + proj[1].toFixed(1));
            }
            if (proj[0] < minX) minX = proj[0];
            if (proj[0] > maxX) maxX = proj[0];
            if (proj[1] < minY) minY = proj[1];
            if (proj[1] > maxY) maxY = proj[1];
            prevLon = lon;
          }
          if (splitCount === 0) pathParts.push("Z");

          if (rIdx === 0 && splitCount === 0) {
            var area = (maxX - minX) * (maxY - minY);
            if (area > bestArea) {
              bestArea = area;
              bestCenter = [(minX + maxX) / 2, (minY + maxY) / 2];
            }
          }
        }
      }

      var anchorXY = null;
      if (alpha2 && COUNTRY_ANCHOR_LL[alpha2]) {
        anchorXY = projectNaturalEarth(COUNTRY_ANCHOR_LL[alpha2][0], COUNTRY_ANCHOR_LL[alpha2][1]);
      } else {
        anchorXY = bestCenter;
      }

      if (pathParts.length > 0) {
        features.push({
          id: rawId,
          code: alpha2,
          name: ruName,
          d: pathParts.join(""),
          anchor: anchorXY
        });
      }
    }
    return features;
  }

  function ensureWorldAtlasLoaded() {
    if (state.worldAtlas) return Promise.resolve(state.worldAtlas);
    if (state.worldAtlasPromise) return state.worldAtlasPromise;
    state.worldAtlasPromise = fetch("./assets/countries-110m.json?v=136", { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (topo) {
        state.worldAtlas = buildWorldAtlasFeatures(topo);
        return state.worldAtlas;
      })
      .catch(function (err) {
        state.worldAtlasPromise = null;
        throw err;
      });
    return state.worldAtlasPromise;
  }

  function buildMapSphereAndGraticule(svg, svgNS) {
    var sphereParts = [];
    var lon;
    var lat;
    var pt;
    for (lon = -180; lon <= 180; lon += 10) {
      pt = projectNaturalEarth(lon, MAP_MAX_LAT);
      sphereParts.push((lon === -180 ? "M" : "L") + pt[0].toFixed(1) + "," + pt[1].toFixed(1));
    }
    for (lat = MAP_MAX_LAT; lat >= MAP_MIN_LAT; lat -= 6) {
      pt = projectNaturalEarth(180, lat);
      sphereParts.push("L" + pt[0].toFixed(1) + "," + pt[1].toFixed(1));
    }
    for (lon = 180; lon >= -180; lon -= 10) {
      pt = projectNaturalEarth(lon, MAP_MIN_LAT);
      sphereParts.push("L" + pt[0].toFixed(1) + "," + pt[1].toFixed(1));
    }
    sphereParts.push("Z");
    var sphere = document.createElementNS(svgNS, "path");
    sphere.setAttribute("class", "map-sphere");
    sphere.setAttribute("d", sphereParts.join(""));
    svg.appendChild(sphere);

    var gratParts = [];
    [-30, 0, 30, 60].forEach(function (gLat) {
      for (lon = -180; lon <= 180; lon += 10) {
        pt = projectNaturalEarth(lon, gLat);
        gratParts.push((lon === -180 ? "M" : "L") + pt[0].toFixed(1) + "," + pt[1].toFixed(1));
      }
    });
    [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150].forEach(function (gLon) {
      for (lat = MAP_MIN_LAT; lat <= MAP_MAX_LAT; lat += 6) {
        pt = projectNaturalEarth(gLon, lat);
        gratParts.push((lat === MAP_MIN_LAT ? "M" : "L") + pt[0].toFixed(1) + "," + pt[1].toFixed(1));
      }
    });
    var grat = document.createElementNS(svgNS, "path");
    grat.setAttribute("class", "map-graticule");
    grat.setAttribute("d", gratParts.join(""));
    svg.appendChild(grat);
  }

  // Полный справочник 83 субъектов РФ для assets/ru-regions.topo.json (hc-key -> ISO 3166-2:RU + русское название)
  var RU_HC_INFO = {
    "ru-2510": { iso: "RU-MOW", name: "Москва", keys: ["москва", "moscow", "moskva"] },
    "ru-ms": { iso: "RU-MOS", name: "Московская область", keys: ["московская", "moscow oblast", "moskovskaya", "moskovsskaya"] },
    "ru-sp": { iso: "RU-SPE", name: "Санкт-Петербург", keys: ["санкт-петербург", "saint petersburg", "st. petersburg", "спб"] },
    "ru-ln": { iso: "RU-LEN", name: "Ленинградская область", keys: ["ленинградская", "leningrad"] },
    "ru-kd": { iso: "RU-KDA", name: "Краснодарский край", keys: ["краснодарский", "краснодар", "krasnodar"] },
    "ru-tt": { iso: "RU-TA", name: "Республика Татарстан", keys: ["татарстан", "tatarstan"] },
    "ru-sv": { iso: "RU-SVE", name: "Свердловская область", keys: ["свердловская", "sverdlovsk"] },
    "ru-ns": { iso: "RU-NVS", name: "Новосибирская область", keys: ["новосибирская", "novosibirsk"] },
    "ru-nz": { iso: "RU-NIZ", name: "Нижегородская область", keys: ["нижегородская", "nizhny", "nizhegorod"] },
    "ru-ro": { iso: "RU-ROS", name: "Ростовская область", keys: ["ростовская", "rostov"] },
    "ru-cl": { iso: "RU-CHE", name: "Челябинская область", keys: ["челябинская", "chelyabinsk"] },
    "ru-sa": { iso: "RU-SAM", name: "Самарская область", keys: ["самарская", "samara"] },
    "ru-bk": { iso: "RU-BA", name: "Республика Башкортостан", keys: ["башкортостан", "bashkortostan"] },
    "ru-ky": { iso: "RU-KYA", name: "Красноярский край", keys: ["красноярский", "krasnoyarsk"] },
    "ru-vr": { iso: "RU-VOR", name: "Воронежская область", keys: ["воронежская", "voronezh"] },
    "ru-pe": { iso: "RU-PER", name: "Пермский край", keys: ["пермский", "perm"] },
    "ru-vg": { iso: "RU-VGG", name: "Волгоградская область", keys: ["волгоградская", "volgograd"] },
    "ru-om": { iso: "RU-OMS", name: "Омская область", keys: ["омская", "omsk"] },
    "ru-sr": { iso: "RU-SAR", name: "Саратовская область", keys: ["саратовская", "saratov"] },
    "ru-ty": { iso: "RU-TYU", name: "Тюменская область", keys: ["тюменская", "tyumen"] },
    "ru-km": { iso: "RU-KHM", name: "Ханты-Мансийский АО", keys: ["ханты-мансийский", "хмао", "khanty-mansi", "khanty-mansiy"] },
    "ru-yn": { iso: "RU-YAN", name: "Ямало-Ненецкий АО", keys: ["ямало-ненецкий", "янао", "yamal"] },
    "ru-ud": { iso: "RU-UD", name: "Удмуртская Республика", keys: ["удмурт", "udmurt"] },
    "ru-al": { iso: "RU-ALT", name: "Алтайский край", keys: ["алтайский", "altay krai", "altai krai"] },
    "ru-ga": { iso: "RU-AL", name: "Республика Алтай", keys: ["республика алтай", "gorno-altay"] },
    "ru-ul": { iso: "RU-ULY", name: "Ульяновская область", keys: ["ульяновская", "ulyanovsk", "ul'yanovsk"] },
    "ru-ir": { iso: "RU-IRK", name: "Иркутская область", keys: ["иркутская", "irkutsk"] },
    "ru-kh": { iso: "RU-KHA", name: "Хабаровский край", keys: ["хабаровский", "khabarovsk"] },
    "ru-pr": { iso: "RU-PRI", name: "Приморский край", keys: ["приморский", "primor"] },
    "ru-ys": { iso: "RU-YAR", name: "Ярославская область", keys: ["ярославская", "yaroslavl"] },
    "ru-da": { iso: "RU-DA", name: "Республика Дагестан", keys: ["дагестан", "dagestan"] },
    "ru-to": { iso: "RU-TOM", name: "Томская область", keys: ["томская", "tomsk"] },
    "ru-ob": { iso: "RU-ORE", name: "Оренбургская область", keys: ["оренбургская", "orenburg"] },
    "ru-ke": { iso: "RU-KEM", name: "Кемеровская область", keys: ["кемеровская", "кузбасс", "kemerovo"] },
    "ru-rz": { iso: "RU-RYA", name: "Рязанская область", keys: ["рязанская", "ryazan"] },
    "ru-as": { iso: "RU-AST", name: "Астраханская область", keys: ["астраханская", "astrakhan"] },
    "ru-pz": { iso: "RU-PNZ", name: "Пензенская область", keys: ["пензенская", "penza"] },
    "ru-kv": { iso: "RU-KIR", name: "Кировская область", keys: ["кировская", "kirov"] },
    "ru-lp": { iso: "RU-LIP", name: "Липецкая область", keys: ["липецкая", "lipetsk"] },
    "ru-cv": { iso: "RU-CU", name: "Чувашская Республика", keys: ["чуваш", "chuvash"] },
    "ru-kn": { iso: "RU-KGD", name: "Калининградская область", keys: ["калининградская", "kaliningrad"] },
    "ru-tl": { iso: "RU-TUL", name: "Тульская область", keys: ["тульская", "tula"] },
    "ru-ks": { iso: "RU-KRS", name: "Курская область", keys: ["курская", "kursk"] },
    "ru-st": { iso: "RU-STA", name: "Ставропольский край", keys: ["ставропольский", "stavropol"] },
    "ru-bu": { iso: "RU-BU", name: "Республика Бурятия", keys: ["бурятия", "buryat"] },
    "ru-tv": { iso: "RU-TVE", name: "Тверская область", keys: ["тверская", "tver"] },
    "ru-iv": { iso: "RU-IVA", name: "Ивановская область", keys: ["ивановская", "ivanovo"] },
    "ru-br": { iso: "RU-BRY", name: "Брянская область", keys: ["брянская", "bryansk"] },
    "ru-bl": { iso: "RU-BEL", name: "Белгородская область", keys: ["белгородская", "belgorod"] },
    "ru-vl": { iso: "RU-VLA", name: "Владимирская область", keys: ["владимирская", "vladimir"] },
    "ru-ar": { iso: "RU-ARK", name: "Архангельская область", keys: ["архангельская", "arkhangel"] },
    "ru-nn": { iso: "RU-NEN", name: "Ненецкий АО", keys: ["ненецкий", "nenets"] },
    "ru-mm": { iso: "RU-MUR", name: "Мурманская область", keys: ["мурманская", "murmansk"] },
    "ru-sm": { iso: "RU-SMO", name: "Смоленская область", keys: ["смоленская", "smolensk"] },
    "ru-kg": { iso: "RU-KLU", name: "Калужская область", keys: ["калужская", "kaluga"] },
    "ru-ol": { iso: "RU-ORL", name: "Орловская область", keys: ["орловская", "orel", "oryol"] },
    "ru-vo": { iso: "RU-VLG", name: "Вологодская область", keys: ["вологодская", "vologda"] },
    "ru-ct": { iso: "RU-ZAB", name: "Забайкальский край", keys: ["забайкальский", "zabaykal", "chita"] },
    "ru-cn": { iso: "RU-CE", name: "Чеченская Республика", keys: ["чечен", "chechnya", "chechen"] },
    "ru-in": { iso: "RU-IN", name: "Республика Ингушетия", keys: ["ингуш", "ingush"] },
    "ru-kb": { iso: "RU-KB", name: "Кабардино-Балкария", keys: ["кабардино-балкар", "kabard"] },
    "ru-kc": { iso: "RU-KC", name: "Карачаево-Черкесия", keys: ["карачаево-черкес", "karachay"] },
    "ru-no": { iso: "RU-SE", name: "Северная Осетия", keys: ["северная осетия", "ossetia"] },
    "ru-ad": { iso: "RU-AD", name: "Республика Адыгея", keys: ["адыгея", "adyg"] },
    "ru-kl": { iso: "RU-KL", name: "Республика Калмыкия", keys: ["калмыкия", "kalmyk"] },
    "ru-sk": { iso: "RU-SA", name: "Республика Саха (Якутия)", keys: ["саха", "якутия", "sakha", "yakut"] },
    "ru-ki": { iso: "RU-KR", name: "Республика Карелия", keys: ["карелия", "karelia"] },
    "ru-ko": { iso: "RU-KO", name: "Республика Коми", keys: ["коми", "komi"] },
    "ru-tb": { iso: "RU-TAM", name: "Тамбовская область", keys: ["тамбовская", "tambov"] },
    "ru-kt": { iso: "RU-KOS", name: "Костромская область", keys: ["костромская", "kostroma"] },
    "ru-ps": { iso: "RU-PSK", name: "Псковская область", keys: ["псковская", "pskov"] },
    "ru-ng": { iso: "RU-NGR", name: "Новгородская область", keys: ["новгородская", "novgorod"] },
    "ru-ku": { iso: "RU-KGN", name: "Курганская область", keys: ["курганская", "kurgan"] },
    "ru-am": { iso: "RU-AMU", name: "Амурская область", keys: ["амурская", "amur"] },
    "ru-yv": { iso: "RU-YEV", name: "Еврейская АО", keys: ["еврейская", "jewish", "yevrey"] },
    "ru-mr": { iso: "RU-MO", name: "Республика Мордовия", keys: ["мордовия", "mordovia"] },
    "ru-me": { iso: "RU-ME", name: "Республика Марий Эл", keys: ["марий эл", "mariy", "mari el"] },
    "ru-kk": { iso: "RU-KK", name: "Республика Хакасия", keys: ["хакасия", "khakass"] },
    "ru-tu": { iso: "RU-TY", name: "Республика Тыва", keys: ["тыва", "тува", "tuva", "tyva"] },
    "ru-sl": { iso: "RU-SAK", name: "Сахалинская область", keys: ["сахалинская", "sakhalin"] },
    "ru-ka": { iso: "RU-KAM", name: "Камчатский край", keys: ["камчатский", "kamchatka"] },
    "ru-mg": { iso: "RU-MAG", name: "Магаданская область", keys: ["магаданская", "magadan", "maga buryatdan"] },
    "ru-ck": { iso: "RU-CHU", name: "Чукотский АО", keys: ["чукотский", "чукотка", "chukchi", "chukot"] },
    "ru-cr": { iso: "RU-CR", name: "Республика Крым", keys: ["крым", "crimea", "krym"] },
    "ru-sev": { iso: "RU-SEV", name: "Севастополь", keys: ["севастополь", "sevastopol"] },
    "ru-dn": { iso: "RU-DN", name: "Донецкая Народная Республика", keys: ["донецк", "днр", "donetsk", "donets'k"] },
    "ru-lnr": { iso: "RU-LN", name: "Луганская Народная Республика", keys: ["луганск", "лнр", "luhansk", "luhans'k", "lugansk"] },
    "ru-zp": { iso: "RU-ZP", name: "Запорожская область", keys: ["запорож", "zaporizhzh", "zaporozh"] },
    "ru-ksr": { iso: "RU-KH", name: "Херсонская область", keys: ["херсон", "kherson"] }
  };

  var RU_ISO_TO_HC = {};
  Object.keys(RU_HC_INFO).forEach(function (hc) {
    RU_ISO_TO_HC[RU_HC_INFO[hc].iso] = hc;
  });
  // Алиасы кодов от внешних гео-сервисов (например, ip-api) для Крыма, Севастополя, ДНР, ЛНР, Запорожской и Херсонской областей
  var RU_EXTRA_CODE_TO_HC = {
    "UA-43": "ru-cr",
    "UA-40": "ru-sev",
    "UA-14": "ru-dn",
    "UA-09": "ru-lnr",
    "UA-23": "ru-zp",
    "UA-65": "ru-ksr",
    "RU-DPR": "ru-dn",
    "RU-LPR": "ru-lnr",
    "RU-ZPR": "ru-zp",
    "RU-KHR": "ru-ksr",
    "RU-KRM": "ru-cr"
  };

  function resolveRuHcKey(regionItem) {
    if (!regionItem) return "";
    var rc = String(regionItem.region_code || "").trim().toUpperCase();
    if (rc && RU_ISO_TO_HC[rc]) return RU_ISO_TO_HC[rc];
    if (rc && RU_EXTRA_CODE_TO_HC[rc]) return RU_EXTRA_CODE_TO_HC[rc];
    if (rc && rc.indexOf("RU-") !== 0 && RU_ISO_TO_HC["RU-" + rc]) return RU_ISO_TO_HC["RU-" + rc];
    var rn = String(regionItem.region_name || "").trim().toLowerCase();
    if (!rn) return "";
    var hcKeys = Object.keys(RU_HC_INFO);
    // Сначала точное совпадение, затем по подстроке (чтобы «Москва» не перепуталась с «Московская область»)
    for (var i = 0; i < hcKeys.length; i++) {
      var info = RU_HC_INFO[hcKeys[i]];
      if (info.name.toLowerCase() === rn) return hcKeys[i];
    }
    if (rn.indexOf("московск") !== -1) return "ru-ms";
    if (rn.indexOf("ленинградск") !== -1) return "ru-ln";
    if (rn.indexOf("республика алтай") !== -1 || rn.indexOf("горно-алт") !== -1) return "ru-ga";
    if (rn.indexOf("алтайск") !== -1) return "ru-al";
    for (var j = 0; j < hcKeys.length; j++) {
      var inf = RU_HC_INFO[hcKeys[j]];
      for (var k = 0; k < inf.keys.length; k++) {
        if (rn.indexOf(inf.keys[k]) !== -1) return hcKeys[j];
      }
    }
    return "";
  }

  // Коническая равноплощадная проекция Альберса для карты регионов России (с развёрткой Чукотки lon < 0 -> lon + 360)
  function createRussiaAlbersProjector() {
    var rad = Math.PI / 180;
    var lon0 = 100 * rad;
    var phi1 = 52 * rad;
    var phi2 = 64 * rad;
    var phi0 = 58 * rad;
    var n = 0.5 * (Math.sin(phi1) + Math.sin(phi2));
    var c = Math.cos(phi1) * Math.cos(phi1) + 2 * n * Math.sin(phi1);
    var rho0 = Math.sqrt(Math.max(0.0001, c - 2 * n * Math.sin(phi0))) / n;
    return function (lon, lat) {
      var adjLon = lon < 0 ? lon + 360 : lon;
      var lam = adjLon * rad;
      var phi = Math.max(40, Math.min(82, lat)) * rad;
      var theta = n * (lam - lon0);
      var rho = Math.sqrt(Math.max(0.0001, c - 2 * n * Math.sin(phi))) / n;
      return [rho * Math.sin(theta), rho0 - rho * Math.cos(theta)];
    };
  }

  function buildRussiaAtlasFeatures(topo) {
    var decodedArcs = decodeTopoArcs(topo);
    var rawProject = createRussiaAlbersProjector();
    var geometries = (topo.objects && topo.objects.default && topo.objects.default.geometries) || [];
    var parsed = [];
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;

    for (var i = 0; i < geometries.length; i++) {
      var g = geometries[i];
      var props = g.properties || {};
      var hcKey = props["hc-key"] || "";
      var info = RU_HC_INFO[hcKey] || null;
      var polygons = [];
      if (g.type === "Polygon") {
        polygons = [g.arcs.map(function (r) { return stitchTopoRing(r, decodedArcs); })];
      } else if (g.type === "MultiPolygon") {
        polygons = g.arcs.map(function (poly) {
          return poly.map(function (r) { return stitchTopoRing(r, decodedArcs); });
        });
      }

      var projPolys = [];
      for (var pIdx = 0; pIdx < polygons.length; pIdx++) {
        var projRings = [];
        for (var rIdx = 0; rIdx < polygons[pIdx].length; rIdx++) {
          var ring = polygons[pIdx][rIdx];
          if (!ring || ring.length < 2) continue;
          var pts = [];
          for (var ptIdx = 0; ptIdx < ring.length; ptIdx++) {
            var lon = ring[ptIdx][0];
            var lat = ring[ptIdx][1];
            var adjLon = lon < 0 ? lon + 360 : lon;
            var xy = rawProject(lon, lat);
            pts.push([xy[0], xy[1], adjLon]);
            if (xy[0] < minX) minX = xy[0];
            if (xy[0] > maxX) maxX = xy[0];
            if (xy[1] < minY) minY = xy[1];
            if (xy[1] > maxY) maxY = xy[1];
          }
          projRings.push(pts);
        }
        projPolys.push(projRings);
      }

      var midLon = typeof props["hc-middle-lon"] === "number" ? props["hc-middle-lon"] : null;
      var midLat = typeof props["hc-middle-lat"] === "number" ? props["hc-middle-lat"] : null;
      var rawAnchor = (midLon !== null && midLat !== null) ? rawProject(midLon, midLat) : null;

      parsed.push({
        id: hcKey,
        code: info ? info.iso : hcKey.toUpperCase(),
        countryCode: "RU",
        name: info ? info.name : (props.name || "Регион РФ"),
        isHelper: !info,
        projPolys: projPolys,
        rawAnchor: rawAnchor
      });
    }

    var pad = 18;
    var spanX = Math.max(0.001, maxX - minX);
    var spanY = Math.max(0.001, maxY - minY);
    var scale = Math.min((MAP_W - pad * 2) / spanX, (MAP_H - pad * 2) / spanY);
    var offX = (MAP_W - spanX * scale) / 2 - minX * scale;
    var offY = (MAP_H - spanY * scale) / 2 + maxY * scale;

    return parsed.map(function (item) {
      var parts = [];
      for (var p = 0; p < item.projPolys.length; p++) {
        for (var r = 0; r < item.projPolys[p].length; r++) {
          var ring = item.projPolys[p][r];
          var prevLon = ring[0][2];
          var x0 = ring[0][0] * scale + offX;
          var y0 = offY - ring[0][1] * scale;
          parts.push("M" + x0.toFixed(1) + "," + y0.toFixed(1));
          var splits = 0;
          for (var k = 1; k < ring.length; k++) {
            var x = ring[k][0] * scale + offX;
            var y = offY - ring[k][1] * scale;
            var curLon = ring[k][2];
            if (Math.abs(curLon - prevLon) > 120) {
              splits++;
              parts.push("M" + x.toFixed(1) + "," + y.toFixed(1));
            } else {
              parts.push("L" + x.toFixed(1) + "," + y.toFixed(1));
            }
            prevLon = curLon;
          }
          if (splits === 0) parts.push("Z");
        }
      }
      var anchor = item.rawAnchor
        ? [item.rawAnchor[0] * scale + offX, offY - item.rawAnchor[1] * scale]
        : null;
      return {
        id: item.id,
        code: item.code,
        countryCode: item.countryCode,
        name: item.name,
        isHelper: item.isHelper,
        d: parts.join(""),
        anchor: anchor
      };
    });
  }

  function ensureRussiaAtlasLoaded() {
    if (state.ruAtlas) return Promise.resolve(state.ruAtlas);
    if (state.ruAtlasPromise) return state.ruAtlasPromise;
    state.ruAtlasPromise = fetch("./assets/ru-regions.topo.json?v=136", { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (topo) {
        state.ruAtlas = buildRussiaAtlasFeatures(topo);
        return state.ruAtlas;
      })
      .catch(function (err) {
        state.ruAtlasPromise = null;
        throw err;
      });
    return state.ruAtlasPromise;
  }

  function showMapTooltip(evt, feature, todayInfo, allInfo) {
    var tip = document.getElementById("map-tooltip");
    var stage = document.getElementById("world-map-stage");
    if (!tip || !stage) return;

    tip.textContent = "";
    var titleEl = document.createElement("strong");
    titleEl.textContent = (feature.countryCode ? "[" + feature.countryCode + "] " : (feature.code ? "[" + feature.code + "] " : "")) + feature.name;
    tip.appendChild(titleEl);

    var tCnt = todayInfo ? todayInfo.count : 0;
    var aCnt = allInfo ? allInfo.count : 0;

    var line1 = document.createElement("div");
    if (tCnt > 0) {
      var accent = document.createElement("span");
      accent.className = "map-tooltip-accent";
      accent.textContent = "Сегодня: " + tCnt + " " + pluralRu(tCnt, "установка", "установки", "установок");
      line1.appendChild(accent);
    } else {
      line1.textContent = "Сегодня: 0 установок";
    }
    tip.appendChild(line1);

    var line2 = document.createElement("div");
    line2.textContent = "За всё время: " + aCnt;
    tip.appendChild(line2);

    var citiesSource = (state.mapMode === "today" && todayInfo && todayInfo.cities && todayInfo.cities.length)
      ? todayInfo.cities
      : (allInfo && allInfo.cities ? allInfo.cities : []);
    if (citiesSource.length > 0) {
      var citiesEl = document.createElement("span");
      citiesEl.className = "map-tooltip-cities";
      citiesEl.textContent = citiesSource.map(function (ct) { return ct.name + ": " + ct.count; }).join(" · ");
      tip.appendChild(citiesEl);
    }

    tip.removeAttribute("hidden");
    var rect = stage.getBoundingClientRect();
    var relX = evt.clientX - rect.left;
    var relY = evt.clientY - rect.top;
    var tipW = tip.offsetWidth || 180;
    var tipH = tip.offsetHeight || 74;
    var left = relX + 14;
    var top = relY - tipH - 12;
    if (left + tipW > rect.width - 8) left = Math.max(8, relX - tipW - 14);
    if (top < 8) top = Math.min(rect.height - tipH - 8, relY + 14);
    tip.style.left = Math.round(left) + "px";
    tip.style.top = Math.round(top) + "px";
  }

  function hideMapTooltip() {
    var tip = document.getElementById("map-tooltip");
    if (tip) tip.setAttribute("hidden", "");
  }

  function renderInstallsMapSection(stats) {
    if (!stats) return;
    var isTodayMode = state.mapMode === "today";
    var isRuScope = state.mapScope === "ru";
    var isGroupRegions = state.installsGroupMode === "regions";

    var todayCountriesList = stats.installs_today_by_country || [];
    var allCountriesList = stats.installs_all_by_country || [];
    var todayRegionsList = stats.installs_today_by_region || [];
    var allRegionsList = stats.installs_all_by_region || [];

    var todayCountryMap = {};
    todayCountriesList.forEach(function (c) { if (c.code) todayCountryMap[c.code] = c; });
    var allCountryMap = {};
    var maxAllCountry = 1;
    allCountriesList.forEach(function (c) {
      if (c.code) {
        allCountryMap[c.code] = c;
        if (c.count > maxAllCountry) maxAllCountry = c.count;
      }
    });

    // Индекс регионов РФ по hc-key (включая регионы, для которых гео-сервисы возвращают альтернативный код страны)
    var todayRuMap = {};
    var ruTodayTotal = 0;
    todayRegionsList.forEach(function (r) {
      var hc = resolveRuHcKey(r);
      if (hc) {
        todayRuMap[hc] = todayRuMap[hc]
          ? { count: todayRuMap[hc].count + r.count, cities: (todayRuMap[hc].cities || []).concat(r.cities || []) }
          : { count: r.count, cities: (r.cities || []).slice() };
        ruTodayTotal += r.count;
      }
    });
    var allRuMap = {};
    var ruAllTotal = 0;
    var maxAllRu = 1;
    allRegionsList.forEach(function (r) {
      var hc = resolveRuHcKey(r);
      if (hc) {
        var prev = allRuMap[hc];
        var nextCount = (prev ? prev.count : 0) + r.count;
        allRuMap[hc] = { count: nextCount, cities: (prev ? prev.cities : []).concat(r.cities || []) };
        if (nextCount > maxAllRu) maxAllRu = nextCount;
        ruAllTotal += r.count;
      }
    });

    var headingEl = document.getElementById("installs-map-heading");
    var summaryEl = document.getElementById("installs-map-summary");
    var instToday = stats.installs_today || 0;
    var instTotal = stats.installs_total || 0;
    var todayCountriesCnt = Object.keys(todayCountryMap).length;
    var allCountriesCnt = Object.keys(allCountryMap).length;
    var todayRuRegCnt = Object.keys(todayRuMap).length;
    var allRuRegCnt = Object.keys(allRuMap).length;

    if (headingEl) {
      headingEl.textContent = isRuScope ? "Установки по регионам России" : "Установки за день и карта мира";
    }
    if (summaryEl) {
      if (isRuScope) {
        summaryEl.textContent = isTodayMode
          ? "РФ сегодня: " + ruTodayTotal + " " + pluralRu(ruTodayTotal, "установка", "установки", "установок") + " из " + todayRuRegCnt + " " + pluralRu(todayRuRegCnt, "региона", "регионов", "регионов") + " (всего в мире: " + instToday + ")"
          : "РФ за всё время: " + ruAllTotal + " " + pluralRu(ruAllTotal, "установка", "установки", "установок") + " из " + allRuRegCnt + " " + pluralRu(allRuRegCnt, "региона", "регионов", "регионов") + " (всего в мире: " + instTotal + ")";
      } else {
        summaryEl.textContent = isTodayMode
          ? "Сегодня: " + instToday + " " + pluralRu(instToday, "установка", "установки", "установок") + " из " + todayCountriesCnt + " " + pluralRu(todayCountriesCnt, "страны", "стран", "стран")
          : "За всё время: " + instTotal + " " + pluralRu(instTotal, "установка", "установки", "установок") + " из " + allCountriesCnt + " " + pluralRu(allCountriesCnt, "страны", "стран", "стран");
      }
    }

    var hintEl = document.getElementById("map-active-hint");
    if (hintEl) {
      if (isTodayMode && (isRuScope ? ruTodayTotal === 0 : instToday === 0)) {
        hintEl.textContent = isRuScope
          ? "Сегодня установок из РФ пока нет — регионы окрасятся оранжевым при первом запуске"
          : "Сегодня новых установок пока нет — страны окрасятся оранжевым при первом запуске";
        hintEl.removeAttribute("hidden");
      } else {
        hintEl.setAttribute("hidden", "");
      }
    }

    // Динамическая легенда
    var sw1 = document.getElementById("map-swatch-1");
    var sw2 = document.getElementById("map-swatch-2");
    var sw3 = document.getElementById("map-swatch-3");
    var lg1 = document.getElementById("map-legend-1");
    var lg2 = document.getElementById("map-legend-2");
    var lg3 = document.getElementById("map-legend-3");
    if (lg1 && lg2 && lg3 && sw1 && sw2 && sw3) {
      if (isTodayMode) {
        sw1.className = "map-swatch is-today";
        sw2.className = "map-swatch is-past";
        sw3.className = "map-swatch is-none";
        lg1.textContent = "Сегодня установили";
        lg2.textContent = "Были установки ранее";
        lg3.textContent = "Нет установок";
      } else {
        sw1.className = "map-swatch is-today";
        sw2.className = "map-swatch is-all-mid";
        sw3.className = "map-swatch is-past";
        lg1.textContent = "Лидеры (от 60%)";
        lg2.textContent = "Средняя доля (25–59%)";
        lg3.textContent = "Мало установок (<25%)";
      }
    }

    // 1. Список «Откуда установки» (по регионам или по странам)
    var countriesTitle = document.getElementById("installs-countries-title");
    var countriesListEl = document.getElementById("installs-countries-list");
    var countriesEmptyEl = document.getElementById("installs-countries-empty");
    if (countriesTitle) {
      countriesTitle.textContent = isTodayMode ? "Откуда установки сегодня" : "Откуда установки за всё время";
    }
    var activeList = isGroupRegions
      ? (isTodayMode ? todayRegionsList : allRegionsList)
      : (isTodayMode ? todayCountriesList : allCountriesList);

    if (countriesListEl) {
      countriesListEl.textContent = "";
      if (!activeList.length) {
        if (countriesEmptyEl) {
          countriesEmptyEl.textContent = isTodayMode
            ? (isGroupRegions ? "Сегодня установок по регионам пока нет." : "Сегодня установок по странам пока нет.")
            : "Установок ещё не зафиксировано.";
          countriesEmptyEl.removeAttribute("hidden");
        }
      } else {
        if (countriesEmptyEl) countriesEmptyEl.setAttribute("hidden", "");
        var totalForPct = activeList.reduce(function (acc, it) { return acc + (it.count || 0); }, 0) || 1;
        activeList.slice(0, 10).forEach(function (item) {
          var pct = Math.max(2, Math.round(((item.count || 0) / totalForPct) * 100));
          var code = isGroupRegions ? item.country_code : item.code;
          var label = isGroupRegions ? (item.region_name || item.country_name || "Не определено") : (item.name || item.code || "Не определено");
          var isTodayHighlight = isGroupRegions
            ? todayRegionsList.some(function (tr) { return tr.country_code === item.country_code && tr.region_name === item.region_name; })
            : (!!item.code && !!todayCountryMap[item.code]);

          var row = document.createElement("div");
          row.className = "country-row" + (isTodayHighlight ? " is-today" : "");

          var top = document.createElement("div");
          top.className = "country-row-top";

          var nameWrap = document.createElement("span");
          nameWrap.className = "country-row-name";
          var flagEl = document.createElement("span");
          flagEl.className = "country-row-flag";
          flagEl.textContent = code ? countryCodeBadgeText(code) : "—";
          var nameText = document.createElement("span");
          nameText.textContent = label;
          nameWrap.appendChild(flagEl);
          nameWrap.appendChild(nameText);

          var countEl = document.createElement("span");
          countEl.className = "country-row-count tabular";
          countEl.textContent = (item.count || 0) + " (" + Math.round(((item.count || 0) / totalForPct) * 100) + "%)";

          top.appendChild(nameWrap);
          top.appendChild(countEl);
          row.appendChild(top);

          var bar = document.createElement("div");
          bar.className = "country-row-bar";
          var fill = document.createElement("span");
          fill.style.width = pct + "%";
          bar.appendChild(fill);
          row.appendChild(bar);

          var subParts = [];
          if (isGroupRegions && item.country_name && item.country_name !== label) {
            subParts.push(item.country_name);
          }
          if (!isGroupRegions && item.regions && item.regions.length > 0) {
            subParts.push(item.regions.map(function (rg) { return rg.name + ": " + rg.count; }).join(" · "));
          } else if (item.cities && item.cities.length > 0) {
            subParts.push(item.cities.map(function (c) { return c.name + ": " + c.count; }).join(" · "));
          }
          if (subParts.length > 0) {
            var citiesEl = document.createElement("div");
            citiesEl.className = "country-row-cities";
            citiesEl.textContent = subParts.join(" · ");
            row.appendChild(citiesEl);
          }

          countriesListEl.appendChild(row);
        });
      }
    }

    // 2. Таблица последних установок
    var recentBody = document.getElementById("installs-recent-body");
    var recentEmpty = document.getElementById("installs-recent-empty");
    var recentList = stats.installs_recent || [];
    if (recentBody) {
      recentBody.textContent = "";
      if (!recentList.length) {
        if (recentEmpty) recentEmpty.removeAttribute("hidden");
      } else {
        if (recentEmpty) recentEmpty.setAttribute("hidden", "");
        recentList.slice(0, 8).forEach(function (rec) {
          var tr = document.createElement("tr");

          var tdTime = document.createElement("td");
          tdTime.className = "tabular";
          tdTime.textContent = formatDateTime(rec.first_seen_at);

          var tdWhere = document.createElement("td");
          var badge = document.createElement("span");
          badge.className = "country-row-flag";
          badge.style.marginRight = "6px";
          badge.textContent = rec.country_code ? countryCodeBadgeText(rec.country_code) : "—";
          tdWhere.appendChild(badge);
          var mainPlace = rec.region_name || rec.country_name || "Не определено";
          if (rec.city && rec.city.toLowerCase() !== mainPlace.toLowerCase()) {
            mainPlace += " · " + rec.city;
          }
          tdWhere.appendChild(document.createTextNode(mainPlace));

          var tdVer = document.createElement("td");
          tdVer.className = "tabular";
          tdVer.textContent = rec.app_version ? "v" + rec.app_version : "—";

          var tdDev = document.createElement("td");
          tdDev.textContent = rec.device_model || "—";

          tr.appendChild(tdTime);
          tr.appendChild(tdWhere);
          tr.appendChild(tdVer);
          tr.appendChild(tdDev);
          recentBody.appendChild(tr);
        });
      }
    }

    // 3. SVG-карта (Регионы России в Альберсе или Весь мир в Natural Earth)
    var svg = document.getElementById("installs-world-map");
    var loadNote = document.getElementById("map-loading-note");
    if (!svg) return;

    var loader = isRuScope ? ensureRussiaAtlasLoaded() : ensureWorldAtlasLoaded();
    var activeTodayMap = isRuScope ? todayRuMap : todayCountryMap;
    var activeAllMap = isRuScope ? allRuMap : allCountryMap;
    var activeMaxAll = isRuScope ? maxAllRu : maxAllCountry;

    loader
      .then(function (features) {
        if (loadNote) loadNote.setAttribute("hidden", "");
        var svgNS = "http://www.w3.org/2000/svg";
        svg.textContent = "";
        if (!isRuScope) {
          buildMapSphereAndGraticule(svg, svgNS);
        }

        var polysGroup = document.createElementNS(svgNS, "g");
        var pulsesGroup = document.createElementNS(svgNS, "g");

        features.forEach(function (f) {
          var key = isRuScope ? f.id : f.code;
          var tInfo = (!f.isHelper && key) ? activeTodayMap[key] : null;
          var aInfo = (!f.isHelper && key) ? activeAllMap[key] : null;
          var cls = "country-path";

          if (isTodayMode) {
            if (tInfo && tInfo.count > 0) cls += " country-today";
            else if (aInfo && aInfo.count > 0) cls += " country-past";
          } else if (aInfo && aInfo.count > 0) {
            var ratio = aInfo.count / activeMaxAll;
            if (ratio >= 0.6) cls += " country-all-high";
            else if (ratio >= 0.25) cls += " country-all-mid";
            else cls += " country-all-low";
          }

          var pathEl = document.createElementNS(svgNS, "path");
          pathEl.setAttribute("class", cls);
          pathEl.setAttribute("d", f.d);
          if (f.code) pathEl.setAttribute("data-region-code", f.code);
          if (!f.isHelper) {
            pathEl.addEventListener("mousemove", function (evt) {
              showMapTooltip(evt, f, tInfo, aInfo);
            });
            pathEl.addEventListener("mouseleave", hideMapTooltip);
          }
          polysGroup.appendChild(pathEl);

          var showPulse = !f.isHelper && (isTodayMode ? (tInfo && tInfo.count > 0) : (aInfo && aInfo.count > 0));
          if (showPulse && f.anchor) {
            var ax = f.anchor[0].toFixed(1);
            var ay = f.anchor[1].toFixed(1);
            var ring = document.createElementNS(svgNS, "circle");
            ring.setAttribute("class", "map-pulse-ring");
            ring.setAttribute("cx", ax);
            ring.setAttribute("cy", ay);
            ring.setAttribute("r", isTodayMode ? "5.5" : "4");
            pulsesGroup.appendChild(ring);

            var dot = document.createElementNS(svgNS, "circle");
            dot.setAttribute("class", "map-pulse-dot");
            dot.setAttribute("cx", ax);
            dot.setAttribute("cy", ay);
            dot.setAttribute("r", isTodayMode ? "3.8" : "2.8");
            pulsesGroup.appendChild(dot);
          }
        });

        svg.appendChild(polysGroup);
        svg.appendChild(pulsesGroup);
      })
      .catch(function (err) {
        if (loadNote) {
          loadNote.textContent = "Не удалось загрузить карту (" + (err && err.message ? err.message : "ошибка") + ")";
          loadNote.removeAttribute("hidden");
        }
      });
  }

  document.querySelectorAll("#map-scope-tabs .seg-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      state.mapScope = tab.getAttribute("data-map-scope") || "ru";
      document.querySelectorAll("#map-scope-tabs .seg-tab").forEach(function (t) {
        var active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderInstallsMapSection(state.stats);
    });
  });

  document.querySelectorAll("#installs-group-tabs .seg-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      state.installsGroupMode = tab.getAttribute("data-group-mode") || "regions";
      document.querySelectorAll("#installs-group-tabs .seg-tab").forEach(function (t) {
        var active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderInstallsMapSection(state.stats);
    });
  });

  document.querySelectorAll("#map-mode-tabs .seg-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      state.mapMode = tab.getAttribute("data-map-mode") || "today";
      document.querySelectorAll("#map-mode-tabs .seg-tab").forEach(function (t) {
        var active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderInstallsMapSection(state.stats);
    });
  });

  // =====================================================
  // Рендер 2: Пользователи (стрики, тренировки, монеты, LiveOps)
  // =====================================================
  function renderUsersTable() {
    var tbody = document.getElementById("users-table-body");
    var emptyEl = document.getElementById("users-empty");
    if (!tbody) return;
    tbody.textContent = "";

    if (!state.users.length) {
      if (emptyEl) emptyEl.removeAttribute("hidden");
      return;
    }
    if (emptyEl) emptyEl.setAttribute("hidden", "");

    state.users.forEach(function (u) {
      var tr = document.createElement("tr");

      // Пользователь (email + имя + версия/устройство)
      var tdUser = document.createElement("td");
      var cell = document.createElement("div");
      cell.className = "user-cell";
      var em = document.createElement("span");
      em.className = "user-email";
      em.textContent = u.email;
      cell.appendChild(em);
      if (u.display_name) {
        var nm = document.createElement("span");
        nm.className = "user-name";
        nm.textContent = u.display_name;
        cell.appendChild(nm);
      }
      var metaParts = [];
      if (u.app_version) metaParts.push("v" + u.app_version);
      if (u.device_model) metaParts.push(u.device_model);
      if (u.note) metaParts.push("Заметка: " + u.note);
      if (metaParts.length) {
        var ml = document.createElement("span");
        ml.className = "user-meta-line";
        ml.textContent = metaParts.join(" · ");
        cell.appendChild(ml);
      }
      tdUser.appendChild(cell);
      tr.appendChild(tdUser);

      // Стрик
      var tdStreak = document.createElement("td");
      tdStreak.className = "tabular";
      var sCell = document.createElement("div");
      sCell.className = "metric-cell";
      var sMain = document.createElement("span");
      sMain.className = "metric-main" + ((u.streak_count || 0) > 0 ? " is-streak" : "");
      sMain.textContent = (u.streak_count || 0) + " дн";
      var sSub = document.createElement("span");
      sSub.className = "metric-sub";
      sSub.textContent = "Рекорд: " + (u.max_streak || 0) + " дн";
      sCell.appendChild(sMain);
      sCell.appendChild(sSub);
      tdStreak.appendChild(sCell);
      tr.appendChild(tdStreak);

      // Тренировки и сканы еды
      var tdWork = document.createElement("td");
      tdWork.className = "tabular";
      var wCell = document.createElement("div");
      wCell.className = "metric-cell";
      var wMain = document.createElement("span");
      wMain.className = "metric-main";
      wMain.textContent = String(u.workouts_total || 0);
      var wSub = document.createElement("span");
      wSub.className = "metric-sub";
      wSub.textContent = "Сегодня: " + (u.workouts_today || 0) + " · Еда: " + (u.food_scans_total || 0);
      wCell.appendChild(wMain);
      wCell.appendChild(wSub);
      tdWork.appendChild(wCell);
      tr.appendChild(tdWork);

      // Монеты (+ ожидающие в очереди)
      var tdCoins = document.createElement("td");
      tdCoins.className = "tabular";
      var cCell = document.createElement("div");
      cCell.className = "metric-cell";
      var cMain = document.createElement("span");
      cMain.className = "metric-main is-coins";
      cMain.textContent = String(u.fit_coins || 0);
      var cSub = document.createElement("span");
      cSub.className = "metric-sub";
      if (u.pending_coins) {
        cSub.textContent = (u.pending_coins > 0 ? "+" : "") + u.pending_coins + " в очереди";
      } else {
        cSub.textContent = "XP: " + (u.user_xp || 0);
      }
      cCell.appendChild(cMain);
      cCell.appendChild(cSub);
      tdCoins.appendChild(cCell);
      tr.appendChild(tdCoins);

      // Активность (последний визит + регистрация)
      var tdSeen = document.createElement("td");
      tdSeen.className = "tabular";
      var aCell = document.createElement("div");
      aCell.className = "metric-cell";
      var aMain = document.createElement("span");
      aMain.className = "metric-main";
      aMain.textContent = u.last_seen_at ? formatDateTime(u.last_seen_at) : "Нет синка SDK";
      var aSub = document.createElement("span");
      aSub.className = "metric-sub";
      aSub.textContent = "Рег: " + formatDateTime(u.created_at);
      aCell.appendChild(aMain);
      aCell.appendChild(aSub);
      tdSeen.appendChild(aCell);
      tr.appendChild(tdSeen);

      // Статус
      var tdStatus = document.createElement("td");
      var st = document.createElement("span");
      st.className = "status-cell " + (u.is_blocked ? "status-blocked" : "status-active");
      st.textContent = u.is_blocked ? "Заблокирован" : "Активен";
      tdStatus.appendChild(st);
      tr.appendChild(tdStatus);

      // Действия
      var tdAct = document.createElement("td");
      tdAct.className = "col-actions";
      var actionsWrap = document.createElement("div");
      actionsWrap.className = "row-actions";

      var grantBtn = document.createElement("button");
      grantBtn.type = "button";
      grantBtn.className = "row-action-btn is-accent";
      grantBtn.textContent = "Выдать";
      grantBtn.addEventListener("click", function () {
        openGrantModal(u.email, u.display_name || u.email);
      });
      actionsWrap.appendChild(grantBtn);

      var editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "row-action-btn";
      editBtn.textContent = "Изменить";
      editBtn.addEventListener("click", function () {
        openUserModal(u);
      });
      actionsWrap.appendChild(editBtn);

      var blockBtn = document.createElement("button");
      blockBtn.type = "button";
      blockBtn.className = "row-action-btn " + (u.is_blocked ? "is-ok" : "is-warn");
      blockBtn.textContent = u.is_blocked ? "Разблокировать" : "Ограничить";
      blockBtn.addEventListener("click", function () {
        toggleUserBlock(u);
      });
      actionsWrap.appendChild(blockBtn);

      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "row-action-btn is-danger";
      delBtn.textContent = "Удалить";
      delBtn.addEventListener("click", function () {
        openConfirm(
          "Удалить пользователя?",
          "Учётная запись " + u.email + ", телеметрия и все её коды подтверждения будут удалены из YDB без возможности восстановления.",
          function () {
            deleteUser(u.email);
          }
        );
      });
      actionsWrap.appendChild(delBtn);

      tdAct.appendChild(actionsWrap);
      tr.appendChild(tdAct);
      tbody.appendChild(tr);
    });
  }

  function formatGrantSummary(g) {
    var parts = [];
    if (g.coins_delta) parts.push((g.coins_delta > 0 ? "+" : "") + g.coins_delta + " монет");
    if (g.streak_delta) parts.push((g.streak_delta > 0 ? "+" : "") + g.streak_delta + " дн стрика");
    if (g.freezes_delta) parts.push("+" + g.freezes_delta + " заморозка");
    if (g.xp_delta) parts.push("+" + g.xp_delta + " XP");
    if (g.unlock_skin_id) parts.push("Скин: " + (SKIN_LABELS[g.unlock_skin_id] || g.unlock_skin_id));
    return parts.join(" · ") || "0";
  }

  function renderGrantsRowsInto(tbodyId, emptyId, metaId, limitCount) {
    var tbody = document.getElementById(tbodyId);
    var emptyEl = document.getElementById(emptyId);
    var metaEl = document.getElementById(metaId);
    if (!tbody) return;
    tbody.textContent = "";
    if (metaEl) metaEl.textContent = "Всего: " + state.grants.length;

    if (!state.grants.length) {
      if (emptyEl) emptyEl.removeAttribute("hidden");
      return;
    }
    if (emptyEl) emptyEl.setAttribute("hidden", "");

    state.grants.slice(0, limitCount).forEach(function (g) {
      var tr = document.createElement("tr");

      var tdDate = document.createElement("td");
      tdDate.className = "tabular";
      tdDate.textContent = formatDateTime(g.created_at);
      tr.appendChild(tdDate);

      var tdUser = document.createElement("td");
      tdUser.textContent = g.email || "";
      tr.appendChild(tdUser);

      var tdReward = document.createElement("td");
      tdReward.className = "tabular";
      tdReward.textContent = formatGrantSummary(g);
      tr.appendChild(tdReward);

      var tdReason = document.createElement("td");
      tdReason.textContent = g.reason || "";
      tr.appendChild(tdReason);

      var tdSt = document.createElement("td");
      var st = document.createElement("span");
      st.className = "status-cell " + (g.claimed ? "status-active" : "status-pinned");
      st.textContent = g.claimed ? "Получено (" + formatDateTime(g.claimed_at) + ")" : "Ожидает входа";
      tdSt.appendChild(st);
      tr.appendChild(tdSt);

      tbody.appendChild(tr);
    });
  }

  function renderGrantsTable() {
    var navBadge = document.getElementById("nav-grants-count");
    if (navBadge) navBadge.textContent = String(state.grants.length);
    renderGrantsRowsInto("grants-table-body", "grants-empty", "grants-total-meta", 40);
    renderGrantsRowsInto("studio-grants-table-body", "studio-grants-empty", "studio-grants-total-meta", 100);
  }

  function openGrantModal(email, label) {
    document.getElementById("grant-target-email").value = email;
    document.getElementById("grant-target-label").textContent =
      email === "__ALL__" ? "Получатель: Все пользователи VesselFit (" + state.users.length + ")" : "Получатель: " + label + (label !== email ? " (" + email + ")" : "");
    document.getElementById("grant-coins").value = "100";
    document.getElementById("grant-streak").value = "0";
    document.getElementById("grant-freezes").value = "0";
    var xpInp = document.getElementById("grant-xp");
    if (xpInp) xpInp.value = "0";
    var skinSel = document.getElementById("grant-skin");
    if (skinSel) skinSel.value = "";
    document.getElementById("grant-reason").value = "Подарок от команды VesselFit!";
    openModal("modal-grant");
  }

  document.querySelectorAll("#grant-coin-presets .preset-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var val = btn.getAttribute("data-coins") || "100";
      var inp = document.getElementById("grant-coins");
      if (inp) inp.value = val;
    });
  });

  var grantAllBtn = document.getElementById("grant-all-btn");
  if (grantAllBtn) {
    grantAllBtn.addEventListener("click", function () {
      openGrantModal("__ALL__", "Все пользователи");
    });
  }

  var grantForm = document.getElementById("grant-form");
  if (grantForm) {
    grantForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var submitBtn = document.getElementById("grant-submit-btn");
      var targetEmail = document.getElementById("grant-target-email").value;
      var coinsDelta = parseInt(document.getElementById("grant-coins").value, 10) || 0;
      var streakDelta = parseInt(document.getElementById("grant-streak").value, 10) || 0;
      var freezesDelta = parseInt(document.getElementById("grant-freezes").value, 10) || 0;
      var xpDelta = parseInt((document.getElementById("grant-xp") || {}).value || "0", 10) || 0;
      var unlockSkinId = ((document.getElementById("grant-skin") || {}).value || "").trim();
      var reason = document.getElementById("grant-reason").value.trim() || "Подарок от команды VesselFit!";

      if (coinsDelta === 0 && streakDelta === 0 && freezesDelta === 0 && xpDelta === 0 && !unlockSkinId) {
        showToast("Укажите монеты, стрик, заморозки, XP или скин", "error");
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      apiCall("admin_grant_reward", {
        email: targetEmail,
        coins_delta: coinsDelta,
        streak_delta: streakDelta,
        freezes_delta: freezesDelta,
        xp_delta: xpDelta,
        unlock_skin_id: unlockSkinId,
        reason: reason
      })
        .then(function (data) {
          closeModal("modal-grant");
          showToast(data.message || "Награда поставлена в очередь", "success");
          return Promise.all([loadUsers(), loadOverview()]);
        })
        .catch(function (err) {
          showToast(err.message || "Не удалось выдать награду", "error");
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
    });
  }

  // =====================================================
  // Раздел 2.5: Студия выдачи наград (Grants Studio)
  // =====================================================
  function syncGrantUsersDatalist() {
    var dl = document.getElementById("studio-grant-users-datalist");
    if (!dl) return;
    dl.textContent = "";
    state.users.forEach(function (u) {
      var opt = document.createElement("option");
      opt.value = u.email;
      opt.label = (u.display_name ? u.display_name + " · " : "") + (u.fit_coins || 0) + " монет · стрик " + (u.streak_count || 0);
      dl.appendChild(opt);
    });
    syncStudioGrantPreview();
  }

  function syncStudioGrantPreview() {
    var coins = parseInt((document.getElementById("studio-grant-coins") || {}).value || "0", 10) || 0;
    var streak = parseInt((document.getElementById("studio-grant-streak") || {}).value || "0", 10) || 0;
    var freezes = parseInt((document.getElementById("studio-grant-freezes") || {}).value || "0", 10) || 0;
    var xp = parseInt((document.getElementById("studio-grant-xp") || {}).value || "0", 10) || 0;
    var skin = ((document.getElementById("studio-grant-skin") || {}).value || "").trim();
    var reason = ((document.getElementById("studio-grant-reason") || {}).value || "").trim();
    var emailVal = ((document.getElementById("studio-grant-email") || {}).value || "").trim().toLowerCase();

    var pillsWrap = document.getElementById("studio-grant-preview-pills");
    if (pillsWrap) {
      pillsWrap.textContent = "";
      var pills = [];
      if (coins !== 0) pills.push({ text: (coins > 0 ? "+" : "") + coins + " монет", cls: "is-gold" });
      if (streak !== 0) pills.push({ text: (streak > 0 ? "+" : "") + streak + " дн. стрика", cls: "is-orange" });
      if (freezes > 0) pills.push({ text: "+" + freezes + " заморозка", cls: "is-blue" });
      if (xp > 0) pills.push({ text: "+" + xp + " XP", cls: "is-green" });
      if (skin) pills.push({ text: SKIN_LABELS[skin] || skin, cls: "is-orange" });
      if (!pills.length) pills.push({ text: "Выберите награду", cls: "is-gold" });
      pills.forEach(function (p) {
        var sp = document.createElement("span");
        sp.className = "gift-pill " + p.cls;
        sp.textContent = p.text;
        pillsWrap.appendChild(sp);
      });
    }

    var msgEl = document.getElementById("studio-grant-preview-msg");
    if (msgEl) msgEl.textContent = reason || "Подарок от команды VesselFit!";

    var targetEl = document.getElementById("studio-grant-preview-target");
    var hintEl = document.getElementById("studio-grant-user-hint");
    if (state.studioGrantMode === "all") {
      if (targetEl) targetEl.textContent = "Получатели: все пользователи VesselFit (" + state.users.length + ")";
    } else {
      var found = state.users.find(function (u) { return (u.email || "").toLowerCase() === emailVal; });
      if (found) {
        if (hintEl) {
          hintEl.textContent = "Баланс: " + (found.fit_coins || 0) + " монет · Стрик: " + (found.streak_count || 0) + " дн · XP: " + (found.user_xp || 0);
        }
        if (targetEl) targetEl.textContent = "Получатель: " + (found.display_name || found.email) + " (" + found.email + ")";
      } else {
        if (hintEl) hintEl.textContent = emailVal ? "Будет создан/найден аккаунт: " + emailVal : "Выберите аккаунт из списка — покажем его текущий баланс и стрик.";
        if (targetEl) targetEl.textContent = emailVal ? "Получатель: " + emailVal : "Получатель: не выбран";
      }
    }
  }

  document.querySelectorAll("#studio-grant-target-tabs .seg-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      state.studioGrantMode = tab.getAttribute("data-grant-mode") || "user";
      document.querySelectorAll("#studio-grant-target-tabs .seg-tab").forEach(function (t) {
        var active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      var wrap = document.getElementById("studio-grant-email-wrap");
      if (wrap) {
        if (state.studioGrantMode === "all") wrap.setAttribute("hidden", "");
        else wrap.removeAttribute("hidden");
      }
      syncStudioGrantPreview();
    });
  });

  var STUDIO_BUNDLES = {
    starter: { coins: 200, streak: 0, freezes: 0, xp: 0, skin: "", reason: "Стартовый бонус от команды VesselFit!" },
    rescue: { coins: 100, streak: 0, freezes: 1, xp: 0, skin: "", reason: "Спасаем твой стрик! Держи заморозку и бонус монет." },
    compensation: { coins: 500, streak: 0, freezes: 1, xp: 150, skin: "", reason: "Спасибо за терпение! Компенсация и бонус от команды VesselFit." },
    vip: { coins: 1000, streak: 0, freezes: 1, xp: 500, skin: "fox_skin6", reason: "VIP-подарок от Флинта: Супер-Флинт, монеты и XP!" }
  };

  document.querySelectorAll("#studio-grant-bundles .bundle-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var b = STUDIO_BUNDLES[btn.getAttribute("data-bundle")];
      if (!b) return;
      document.getElementById("studio-grant-coins").value = String(b.coins);
      document.getElementById("studio-grant-streak").value = String(b.streak);
      document.getElementById("studio-grant-freezes").value = String(b.freezes);
      document.getElementById("studio-grant-xp").value = String(b.xp);
      document.getElementById("studio-grant-skin").value = b.skin;
      document.getElementById("studio-grant-reason").value = b.reason;
      syncStudioGrantPreview();
    });
  });

  ["studio-grant-email", "studio-grant-coins", "studio-grant-streak", "studio-grant-freezes", "studio-grant-xp", "studio-grant-skin", "studio-grant-reason"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", syncStudioGrantPreview);
      el.addEventListener("change", syncStudioGrantPreview);
    }
  });

  var studioGrantResetBtn = document.getElementById("studio-grant-reset-btn");
  if (studioGrantResetBtn) {
    studioGrantResetBtn.addEventListener("click", function () {
      document.getElementById("studio-grant-coins").value = "200";
      document.getElementById("studio-grant-streak").value = "0";
      document.getElementById("studio-grant-freezes").value = "0";
      document.getElementById("studio-grant-xp").value = "0";
      document.getElementById("studio-grant-skin").value = "";
      document.getElementById("studio-grant-reason").value = "Подарок от команды VesselFit!";
      syncStudioGrantPreview();
    });
  }

  var studioGrantForm = document.getElementById("studio-grant-form");
  if (studioGrantForm) {
    studioGrantForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var submitBtn = document.getElementById("studio-grant-submit-btn");
      var targetEmail = state.studioGrantMode === "all"
        ? "__ALL__"
        : ((document.getElementById("studio-grant-email") || {}).value || "").trim().toLowerCase();
      var coinsDelta = parseInt(document.getElementById("studio-grant-coins").value, 10) || 0;
      var streakDelta = parseInt(document.getElementById("studio-grant-streak").value, 10) || 0;
      var freezesDelta = parseInt(document.getElementById("studio-grant-freezes").value, 10) || 0;
      var xpDelta = parseInt(document.getElementById("studio-grant-xp").value, 10) || 0;
      var unlockSkinId = (document.getElementById("studio-grant-skin").value || "").trim();
      var reason = document.getElementById("studio-grant-reason").value.trim() || "Подарок от команды VesselFit!";

      if (targetEmail !== "__ALL__" && (!targetEmail || targetEmail.indexOf("@") === -1)) {
        showToast("Укажите корректный email получателя или выберите «Всем пользователям»", "error");
        return;
      }
      if (coinsDelta === 0 && streakDelta === 0 && freezesDelta === 0 && xpDelta === 0 && !unlockSkinId) {
        showToast("Укажите хотя бы одну награду для выдачи", "error");
        return;
      }

      function doSend() {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Отправка...";
        }
        apiCall("admin_grant_reward", {
          email: targetEmail,
          coins_delta: coinsDelta,
          streak_delta: streakDelta,
          freezes_delta: freezesDelta,
          xp_delta: xpDelta,
          unlock_skin_id: unlockSkinId,
          reason: reason
        })
          .then(function (data) {
            showToast(data.message || "Подарок отправлен!", "success");
            return Promise.all([loadUsers(), loadOverview()]);
          })
          .catch(function (err) {
            showToast(err.message || "Не удалось выдать награду", "error");
          })
          .finally(function () {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = "Отправить подарок";
            }
          });
      }

      if (targetEmail === "__ALL__") {
        openConfirm(
          "Выдать подарок всем пользователям?",
          "Награда будет поставлена в очередь для всех " + state.users.length + " пользователей VesselFit.",
          doSend
        );
      } else {
        doSend();
      }
    });
  }

  // =====================================================
  // Раздел 2.8: LiveOps SDK и Конструктор UI (SDUI + Strings + Economy + Flags + JSON)
  // =====================================================
  function setSdkDirty(isDirty) {
    state.sdkDirty = Boolean(isDirty);
    var badge = document.getElementById("sdk-dirty-badge");
    if (badge) {
      if (state.sdkDirty) badge.removeAttribute("hidden");
      else badge.setAttribute("hidden", "");
    }
  }

  function hydrateSdkDraftFromConfig(cfg) {
    if (!cfg) return;
    var econ = cfg.economy_rules || {};
    var prices = Object.assign({}, DEFAULT_SKIN_PRICES, econ.skin_prices || {});
    var sc = cfg.scanner_config || {};
    state.sdkDraft = {
      remote_strings: Object.assign({}, cfg.remote_strings || {}),
      feature_flags: Object.assign({}, cfg.feature_flags || {}),
      economy_rules: {
        freeze_price: econ.freeze_price != null ? Number(econ.freeze_price) : 200,
        coins_multiplier: econ.coins_multiplier != null ? Number(econ.coins_multiplier) : 1.0,
        workout_bonus_coins: econ.workout_bonus_coins != null ? Number(econ.workout_bonus_coins) : 0,
        skin_prices: prices
      },
      dynamic_blocks: Array.isArray(cfg.dynamic_blocks)
        ? cfg.dynamic_blocks.map(function (b) { return Object.assign({}, b); })
        : [],
      scanner_config: {
        max_pass2_budget: sc.max_pass2_budget != null ? Number(sc.max_pass2_budget) : 2,
        enable_soup_pass2: sc.enable_soup_pass2 !== false,
        enable_mince_pass2: sc.enable_mince_pass2 !== false,
        enable_cutlet_pass2: sc.enable_cutlet_pass2 !== false,
        enable_porridge_pass2: sc.enable_porridge_pass2 !== false,
        enable_cooking_modifiers: sc.enable_cooking_modifiers !== false,
        enable_packaged_ocr: sc.enable_packaged_ocr !== false,
        enable_online_off_fallback: sc.enable_online_off_fallback !== false,
        prompts: Object.assign({}, sc.prompts || {}),
        piece_unit_weight_overrides: Object.assign({}, sc.piece_unit_weight_overrides || {}),
        dish_nutrition_overrides: Object.assign({}, sc.dish_nutrition_overrides || {})
      }
    };
    setSdkDirty(false);
    renderSdkAllPanels();
  }

  function switchSdkSubTab(panelName) {
    state.sdkSubTab = panelName;
    document.querySelectorAll("#sdk-subtabs .seg-tab").forEach(function (t) {
      var active = t.getAttribute("data-sdk-panel") === panelName;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".sdk-panel").forEach(function (p) {
      if (p.id === "sdk-panel-" + panelName) p.removeAttribute("hidden");
      else p.setAttribute("hidden", "");
    });
    if (panelName === "json") {
      syncSdkJsonEditor();
    }
  }

  document.querySelectorAll("#sdk-subtabs .seg-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      switchSdkSubTab(tab.getAttribute("data-sdk-panel") || "blocks");
    });
  });

  function renderSdkAllPanels() {
    var activeCount = (state.sdkDraft.dynamic_blocks || []).filter(function (b) { return b.enabled !== false; }).length;
    var navBadge = document.getElementById("nav-sdk-blocks-count");
    if (navBadge) navBadge.textContent = String(activeCount);
    renderSdkBlocksList();
    syncSdkBlockPreview();
    renderSdkStringsPanel();
    renderSdkEconomyAndFlagsPanel();
    renderSdkScannerPanel();
    syncSdkJsonEditor();
  }

  var SCANNER_PROMPT_INPUT_MAP = [
    { id: "sdk-prompt-food", key: "food_prompt" },
    { id: "sdk-prompt-cutlet", key: "contrastive_cutlet_prompt" },
    { id: "sdk-prompt-porridge", key: "contrastive_porridge_prompt" },
    { id: "sdk-prompt-soup", key: "contrastive_soup_prompt" },
    { id: "sdk-prompt-pasta", key: "contrastive_pasta_prompt" },
    { id: "sdk-prompt-desc", key: "detailed_free_desc_prompt" }
  ];

  function renderSdkScannerPanel() {
    var sc = state.sdkDraft.scanner_config || DEFAULT_SCANNER_CONFIG;
    var setVal = function (id, val) {
      var el = document.getElementById(id);
      if (el) el.value = val;
    };
    var setChk = function (id, val) {
      var el = document.getElementById(id);
      if (el) el.checked = Boolean(val);
    };
    setVal("sdk-sc-pass2-budget", String(sc.max_pass2_budget != null ? sc.max_pass2_budget : 2));
    setChk("sdk-sc-soup", sc.enable_soup_pass2 !== false);
    setChk("sdk-sc-mince", sc.enable_mince_pass2 !== false);
    setChk("sdk-sc-cutlet", sc.enable_cutlet_pass2 !== false);
    setChk("sdk-sc-porridge", sc.enable_porridge_pass2 !== false);
    setChk("sdk-sc-modifiers", sc.enable_cooking_modifiers !== false);
    setChk("sdk-sc-ocr", sc.enable_packaged_ocr !== false);
    setChk("sdk-sc-off", sc.enable_online_off_fallback !== false);

    var pw = sc.piece_unit_weight_overrides || {};
    var dn = sc.dish_nutrition_overrides || {};
    setVal("sdk-sc-piece-weights", Object.keys(pw).length ? JSON.stringify(pw, null, 2) : "{}");
    setVal("sdk-sc-dish-nutrition", Object.keys(dn).length ? JSON.stringify(dn, null, 2) : "{}");

    var prompts = sc.prompts || {};
    SCANNER_PROMPT_INPUT_MAP.forEach(function (item) {
      setVal(item.id, prompts[item.key] || "");
    });
    var errEl = document.getElementById("sdk-sc-json-error");
    if (errEl) errEl.setAttribute("hidden", "");
  }

  function readScannerPanelIntoDraft(showErrors) {
    var sc = state.sdkDraft.scanner_config || JSON.parse(JSON.stringify(DEFAULT_SCANNER_CONFIG));
    var budgetEl = document.getElementById("sdk-sc-pass2-budget");
    if (budgetEl) {
      sc.max_pass2_budget = Math.max(0, Math.min(4, parseInt(budgetEl.value, 10) || 0));
    }
    var readChk = function (id, fallback) {
      var el = document.getElementById(id);
      return el ? Boolean(el.checked) : fallback;
    };
    sc.enable_soup_pass2 = readChk("sdk-sc-soup", true);
    sc.enable_mince_pass2 = readChk("sdk-sc-mince", true);
    sc.enable_cutlet_pass2 = readChk("sdk-sc-cutlet", true);
    sc.enable_porridge_pass2 = readChk("sdk-sc-porridge", true);
    sc.enable_cooking_modifiers = readChk("sdk-sc-modifiers", true);
    sc.enable_packaged_ocr = readChk("sdk-sc-ocr", true);
    sc.enable_online_off_fallback = readChk("sdk-sc-off", true);

    var prompts = {};
    SCANNER_PROMPT_INPUT_MAP.forEach(function (item) {
      var el = document.getElementById(item.id);
      var txt = el ? el.value.trim() : "";
      if (txt) prompts[item.key] = txt;
    });
    sc.prompts = prompts;

    var errEl = document.getElementById("sdk-sc-json-error");
    try {
      var pwEl = document.getElementById("sdk-sc-piece-weights");
      var dnEl = document.getElementById("sdk-sc-dish-nutrition");
      var pwRaw = pwEl && pwEl.value.trim() ? JSON.parse(pwEl.value) : {};
      var dnRaw = dnEl && dnEl.value.trim() ? JSON.parse(dnEl.value) : {};
      if (!pwRaw || typeof pwRaw !== "object" || Array.isArray(pwRaw)) {
        throw new Error("piece_unit_weight_overrides должен быть JSON-объектом");
      }
      if (!dnRaw || typeof dnRaw !== "object" || Array.isArray(dnRaw)) {
        throw new Error("dish_nutrition_overrides должен быть JSON-объектом");
      }
      sc.piece_unit_weight_overrides = pwRaw;
      sc.dish_nutrition_overrides = dnRaw;
      if (errEl) errEl.setAttribute("hidden", "");
      state.sdkDraft.scanner_config = sc;
      return true;
    } catch (e) {
      if (showErrors && errEl) {
        errEl.textContent = "Ошибка JSON сканера: " + e.message;
        errEl.removeAttribute("hidden");
      }
      return false;
    }
  }

  [
    "sdk-sc-pass2-budget", "sdk-sc-soup", "sdk-sc-mince", "sdk-sc-cutlet",
    "sdk-sc-porridge", "sdk-sc-modifiers", "sdk-sc-ocr", "sdk-sc-off",
    "sdk-prompt-food", "sdk-prompt-cutlet", "sdk-prompt-porridge",
    "sdk-prompt-soup", "sdk-prompt-pasta", "sdk-prompt-desc"
  ].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) {
      el.addEventListener("change", function () {
        readScannerPanelIntoDraft(false);
        setSdkDirty(true);
        syncSdkJsonEditor();
      });
    }
  });

  var sdkScApplyBtn = document.getElementById("sdk-sc-apply-json-btn");
  if (sdkScApplyBtn) {
    sdkScApplyBtn.addEventListener("click", function () {
      if (readScannerPanelIntoDraft(true)) {
        setSdkDirty(true);
        syncSdkJsonEditor();
        showToast("JSON сканера проверен. Нажмите «Опубликовать в приложение».", "success");
      }
    });
  }

  function syncSdkBlockPreview() {
    var placement = (document.getElementById("sdk-blk-placement") || {}).value || "main";
    var accent = (document.getElementById("sdk-blk-accent") || {}).value || "orange";
    var pose = (document.getElementById("sdk-blk-pose") || {}).value || "happy";
    var badge = ((document.getElementById("sdk-blk-badge") || {}).value || "").trim();
    var title = ((document.getElementById("sdk-blk-title") || {}).value || "").trim();
    var body = ((document.getElementById("sdk-blk-body") || {}).value || "").trim();
    var cta = ((document.getElementById("sdk-blk-cta") || {}).value || "").trim();
    var action = (document.getElementById("sdk-blk-action") || {}).value || "open_store";

    var urlWrap = document.getElementById("sdk-blk-url-wrap");
    if (urlWrap) {
      if (action === "open_url") urlWrap.removeAttribute("hidden");
      else urlWrap.setAttribute("hidden", "");
    }

    var placeLabel = document.getElementById("sdk-preview-placement");
    if (placeLabel) placeLabel.textContent = placement === "store" ? "Магазин (StoreScreen)" : "Главная (MainScreen)";

    var card = document.getElementById("sdk-live-card");
    if (card) {
      card.className = "sdui-preview-card is-" + accent;
    }

    var badgeEl = document.getElementById("sdk-prev-badge");
    if (badgeEl) {
      if (badge) {
        badgeEl.textContent = badge;
        badgeEl.removeAttribute("hidden");
      } else {
        badgeEl.setAttribute("hidden", "");
      }
    }

    var titleEl = document.getElementById("sdk-prev-title");
    if (titleEl) titleEl.textContent = title || "Выходные двойных монет!";
    var bodyEl = document.getElementById("sdk-prev-body");
    if (bodyEl) bodyEl.textContent = body || "Все тренировки приносят в 2 раза больше монет Флинта.";

    var foxEl = document.getElementById("sdk-prev-fox");
    if (foxEl) {
      if (pose === "none") {
        foxEl.setAttribute("hidden", "");
      } else {
        foxEl.removeAttribute("hidden");
        foxEl.src = pose === "notes" ? "./assets/fox_notes.webp" : "./assets/fox_splash_hd.webp";
      }
    }

    var ctaEl = document.getElementById("sdk-prev-cta");
    if (ctaEl) {
      if (action !== "none" && cta) {
        ctaEl.textContent = cta;
        ctaEl.removeAttribute("hidden");
      } else {
        ctaEl.setAttribute("hidden", "");
      }
    }
  }

  ["sdk-blk-placement", "sdk-blk-accent", "sdk-blk-pose", "sdk-blk-badge", "sdk-blk-order", "sdk-blk-title", "sdk-blk-body", "sdk-blk-cta", "sdk-blk-action"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", syncSdkBlockPreview);
      el.addEventListener("change", syncSdkBlockPreview);
    }
  });

  function resetSdkBlockForm() {
    document.getElementById("sdk-blk-edit-idx").value = "-1";
    document.getElementById("sdk-block-form-title").textContent = "Новый UI-блок";
    document.getElementById("sdk-blk-save-btn").textContent = "Добавить блок в список";
    document.getElementById("sdk-blk-placement").value = "main";
    document.getElementById("sdk-blk-accent").value = "orange";
    document.getElementById("sdk-blk-pose").value = "happy";
    document.getElementById("sdk-blk-badge").value = "";
    document.getElementById("sdk-blk-order").value = String((state.sdkDraft.dynamic_blocks || []).length + 1);
    document.getElementById("sdk-blk-title").value = "";
    document.getElementById("sdk-blk-body").value = "";
    document.getElementById("sdk-blk-cta").value = "";
    document.getElementById("sdk-blk-action").value = "open_store";
    document.getElementById("sdk-blk-url").value = "";
    document.getElementById("sdk-blk-enabled").checked = true;
    syncSdkBlockPreview();
  }

  var sdkBlockNewBtn = document.getElementById("sdk-block-new-btn");
  if (sdkBlockNewBtn) sdkBlockNewBtn.addEventListener("click", resetSdkBlockForm);

  function loadSdkBlockIntoForm(idx) {
    var b = state.sdkDraft.dynamic_blocks[idx];
    if (!b) return;
    document.getElementById("sdk-blk-edit-idx").value = String(idx);
    document.getElementById("sdk-block-form-title").textContent = "Редактировать блок: " + (b.title || b.id);
    document.getElementById("sdk-blk-save-btn").textContent = "Сохранить правки блока";
    document.getElementById("sdk-blk-placement").value = b.placement || "main";
    document.getElementById("sdk-blk-accent").value = b.accent || "orange";
    document.getElementById("sdk-blk-pose").value = b.fox_pose || "happy";
    document.getElementById("sdk-blk-badge").value = b.badge || "";
    document.getElementById("sdk-blk-order").value = String(b.order != null ? b.order : idx);
    document.getElementById("sdk-blk-title").value = b.title || "";
    document.getElementById("sdk-blk-body").value = b.body || "";
    document.getElementById("sdk-blk-cta").value = b.cta_text || "";
    document.getElementById("sdk-blk-action").value = b.action_type || "none";
    document.getElementById("sdk-blk-url").value = b.action_target || "";
    document.getElementById("sdk-blk-enabled").checked = b.enabled !== false;
    syncSdkBlockPreview();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  var sdkBlockForm = document.getElementById("sdk-block-form");
  if (sdkBlockForm) {
    sdkBlockForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var title = document.getElementById("sdk-blk-title").value.trim();
      var body = document.getElementById("sdk-blk-body").value.trim();
      if (!title && !body) {
        showToast("Заполните заголовок или описание блока", "error");
        return;
      }
      var editIdx = parseInt(document.getElementById("sdk-blk-edit-idx").value, 10);
      var existing = editIdx >= 0 ? state.sdkDraft.dynamic_blocks[editIdx] : null;
      var blockObj = {
        id: existing ? existing.id : ("blk_" + Date.now().toString(36)),
        placement: document.getElementById("sdk-blk-placement").value || "main",
        badge: document.getElementById("sdk-blk-badge").value.trim(),
        title: title,
        body: body,
        cta_text: document.getElementById("sdk-blk-cta").value.trim(),
        action_type: document.getElementById("sdk-blk-action").value || "none",
        action_target: document.getElementById("sdk-blk-url").value.trim(),
        accent: document.getElementById("sdk-blk-accent").value || "orange",
        fox_pose: document.getElementById("sdk-blk-pose").value || "happy",
        enabled: document.getElementById("sdk-blk-enabled").checked,
        order: parseInt(document.getElementById("sdk-blk-order").value, 10) || 0
      };
      if (editIdx >= 0 && state.sdkDraft.dynamic_blocks[editIdx]) {
        state.sdkDraft.dynamic_blocks[editIdx] = blockObj;
        showToast("Блок обновлён. Нажмите «Опубликовать в приложение».", "success");
      } else {
        state.sdkDraft.dynamic_blocks.push(blockObj);
        showToast("Блок добавлен. Нажмите «Опубликовать в приложение».", "success");
      }
      state.sdkDraft.dynamic_blocks.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
      setSdkDirty(true);
      resetSdkBlockForm();
      renderSdkAllPanels();
    });
  }

  function renderSdkBlocksList() {
    var listEl = document.getElementById("sdk-blocks-list");
    var emptyEl = document.getElementById("sdk-blocks-empty");
    var metaEl = document.getElementById("sdk-blocks-list-meta");
    if (!listEl) return;
    listEl.textContent = "";
    var blocks = state.sdkDraft.dynamic_blocks || [];
    if (metaEl) metaEl.textContent = "Всего: " + blocks.length;

    if (!blocks.length) {
      if (emptyEl) emptyEl.removeAttribute("hidden");
      return;
    }
    if (emptyEl) emptyEl.setAttribute("hidden", "");

    blocks.forEach(function (b, idx) {
      var row = document.createElement("div");
      row.className = "sdk-block-row";

      var info = document.createElement("div");
      info.className = "sdk-block-info";

      var meta = document.createElement("div");
      meta.className = "sdk-block-meta";

      var st = document.createElement("span");
      st.className = "status-cell " + (b.enabled !== false ? "status-active" : "status-draft");
      st.textContent = b.enabled !== false ? "Активен" : "Выключен";
      meta.appendChild(st);

      var place = document.createElement("span");
      place.textContent = b.placement === "store" ? "Экран: Магазин" : "Экран: Главная";
      meta.appendChild(place);

      var act = document.createElement("span");
      act.textContent = "Действие: " + (BLOCK_ACTION_LABELS[b.action_type] || b.action_type);
      meta.appendChild(act);

      var ord = document.createElement("span");
      ord.className = "tabular";
      ord.textContent = "Порядок: " + (b.order != null ? b.order : idx);
      meta.appendChild(ord);
      info.appendChild(meta);

      var t = document.createElement("span");
      t.className = "sdk-block-title";
      t.textContent = (b.badge ? "[" + b.badge + "] " : "") + (b.title || "(без заголовка)");
      info.appendChild(t);

      if (b.body) {
        var bd = document.createElement("span");
        bd.className = "sdk-block-body";
        bd.textContent = b.body;
        info.appendChild(bd);
      }

      var acts = document.createElement("div");
      acts.className = "row-actions";

      var toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "row-action-btn " + (b.enabled !== false ? "is-warn" : "is-ok");
      toggleBtn.textContent = b.enabled !== false ? "Выключить" : "Включить";
      toggleBtn.addEventListener("click", function () {
        b.enabled = b.enabled === false;
        setSdkDirty(true);
        renderSdkAllPanels();
      });
      acts.appendChild(toggleBtn);

      var editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "row-action-btn";
      editBtn.textContent = "Изменить";
      editBtn.addEventListener("click", function () {
        loadSdkBlockIntoForm(idx);
      });
      acts.appendChild(editBtn);

      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "row-action-btn is-danger";
      delBtn.textContent = "Удалить";
      delBtn.addEventListener("click", function () {
        state.sdkDraft.dynamic_blocks.splice(idx, 1);
        setSdkDirty(true);
        renderSdkAllPanels();
      });
      acts.appendChild(delBtn);

      row.appendChild(info);
      row.appendChild(acts);
      listEl.appendChild(row);
    });
  }

  function renderSdkStringsPanel() {
    var knownWrap = document.getElementById("sdk-known-strings");
    var customWrap = document.getElementById("sdk-custom-strings-list");
    var emptyEl = document.getElementById("sdk-custom-strings-empty");
    var map = state.sdkDraft.remote_strings || {};
    var knownKeys = {};

    if (knownWrap) {
      knownWrap.textContent = "";
      KNOWN_REMOTE_STRINGS.forEach(function (item) {
        knownKeys[item.key] = true;
        var card = document.createElement("div");
        card.className = "sdk-string-card";

        var lbl = document.createElement("label");
        lbl.textContent = item.label;
        card.appendChild(lbl);

        var code = document.createElement("code");
        code.textContent = item.key;
        card.appendChild(code);

        var inp = document.createElement("input");
        inp.type = "text";
        inp.maxLength = 600;
        inp.placeholder = item.placeholder;
        inp.value = map[item.key] || "";
        inp.addEventListener("input", function () {
          var v = inp.value.trim();
          if (v) state.sdkDraft.remote_strings[item.key] = v;
          else delete state.sdkDraft.remote_strings[item.key];
          setSdkDirty(true);
        });
        card.appendChild(inp);
        knownWrap.appendChild(card);
      });
    }

    if (customWrap) {
      customWrap.textContent = "";
      var customKeys = Object.keys(map).filter(function (k) { return !knownKeys[k]; }).sort();
      if (!customKeys.length) {
        if (emptyEl) emptyEl.removeAttribute("hidden");
      } else {
        if (emptyEl) emptyEl.setAttribute("hidden", "");
        customKeys.forEach(function (k) {
          var row = document.createElement("div");
          row.className = "sdk-kv-item";
          var code = document.createElement("code");
          code.textContent = k;
          var inp = document.createElement("input");
          inp.type = "text";
          inp.value = map[k] || "";
          inp.addEventListener("input", function () {
            state.sdkDraft.remote_strings[k] = inp.value;
            setSdkDirty(true);
          });
          var del = document.createElement("button");
          del.type = "button";
          del.className = "row-action-btn is-danger";
          del.textContent = "Удалить";
          del.addEventListener("click", function () {
            delete state.sdkDraft.remote_strings[k];
            setSdkDirty(true);
            renderSdkStringsPanel();
          });
          row.appendChild(code);
          row.appendChild(inp);
          row.appendChild(del);
          customWrap.appendChild(row);
        });
      }
    }
  }

  var sdkAddStrBtn = document.getElementById("sdk-add-str-btn");
  if (sdkAddStrBtn) {
    sdkAddStrBtn.addEventListener("click", function () {
      var kInp = document.getElementById("sdk-custom-str-key");
      var vInp = document.getElementById("sdk-custom-str-val");
      var k = (kInp ? kInp.value : "").trim();
      var v = (vInp ? vInp.value : "").trim();
      if (!k) {
        showToast("Введите ключ строки", "error");
        return;
      }
      state.sdkDraft.remote_strings[k] = v;
      if (kInp) kInp.value = "";
      if (vInp) vInp.value = "";
      setSdkDirty(true);
      renderSdkStringsPanel();
    });
  }

  function renderSdkEconomyAndFlagsPanel() {
    var econ = state.sdkDraft.economy_rules || {};
    var freezeInp = document.getElementById("sdk-econ-freeze");
    var multInp = document.getElementById("sdk-econ-mult");
    var bonusInp = document.getElementById("sdk-econ-bonus");
    if (freezeInp) freezeInp.value = String(econ.freeze_price != null ? econ.freeze_price : 200);
    if (multInp) multInp.value = String(econ.coins_multiplier != null ? econ.coins_multiplier : 1.0);
    if (bonusInp) bonusInp.value = String(econ.workout_bonus_coins != null ? econ.workout_bonus_coins : 0);

    var skinsGrid = document.getElementById("sdk-skins-prices-grid");
    if (skinsGrid) {
      skinsGrid.textContent = "";
      var prices = econ.skin_prices || {};
      Object.keys(DEFAULT_SKIN_PRICES).forEach(function (skinId) {
        var card = document.createElement("div");
        card.className = "sdk-skin-price-card";
        var lbl = document.createElement("span");
        lbl.textContent = SKIN_LABELS[skinId] || skinId;
        var inp = document.createElement("input");
        inp.type = "number";
        inp.min = "0";
        inp.max = "100000";
        inp.className = "tabular";
        inp.value = String(prices[skinId] != null ? prices[skinId] : DEFAULT_SKIN_PRICES[skinId]);
        inp.addEventListener("input", function () {
          state.sdkDraft.economy_rules.skin_prices[skinId] = Math.max(0, parseInt(inp.value, 10) || 0);
          setSdkDirty(true);
        });
        card.appendChild(lbl);
        card.appendChild(inp);
        skinsGrid.appendChild(card);
      });
    }

    var flagsWrap = document.getElementById("sdk-flags-list");
    if (flagsWrap) {
      flagsWrap.textContent = "";
      var flags = state.sdkDraft.feature_flags || {};
      var knownFlagKeys = {};

      KNOWN_FEATURE_FLAGS.forEach(function (f) {
        knownFlagKeys[f.key] = true;
        var row = document.createElement("label");
        row.className = "switch-row";
        var copy = document.createElement("span");
        copy.className = "switch-copy";
        var st = document.createElement("strong");
        st.textContent = f.title;
        var sp = document.createElement("span");
        sp.textContent = f.desc + " (" + f.key + ")";
        copy.appendChild(st);
        copy.appendChild(sp);

        var chk = document.createElement("input");
        chk.type = "checkbox";
        chk.className = "switch-input";
        chk.checked = flags[f.key] !== false;
        chk.addEventListener("change", function () {
          state.sdkDraft.feature_flags[f.key] = chk.checked;
          setSdkDirty(true);
        });

        row.appendChild(copy);
        row.appendChild(chk);
        flagsWrap.appendChild(row);
      });

      Object.keys(flags).filter(function (k) { return !knownFlagKeys[k]; }).sort().forEach(function (k) {
        var row = document.createElement("label");
        row.className = "switch-row";
        var copy = document.createElement("span");
        copy.className = "switch-copy";
        var st = document.createElement("strong");
        st.textContent = k;
        var sp = document.createElement("span");
        sp.textContent = "Пользовательский флаг SDK";
        copy.appendChild(st);
        copy.appendChild(sp);

        var chk = document.createElement("input");
        chk.type = "checkbox";
        chk.className = "switch-input";
        chk.checked = Boolean(flags[k]);
        chk.addEventListener("change", function () {
          state.sdkDraft.feature_flags[k] = chk.checked;
          setSdkDirty(true);
        });
        row.appendChild(copy);
        row.appendChild(chk);
        flagsWrap.appendChild(row);
      });
    }
  }

  ["sdk-econ-freeze", "sdk-econ-mult", "sdk-econ-bonus"].forEach(function (id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("input", function () {
      if (id === "sdk-econ-freeze") {
        state.sdkDraft.economy_rules.freeze_price = Math.max(0, parseInt(el.value, 10) || 0);
      } else if (id === "sdk-econ-mult") {
        state.sdkDraft.economy_rules.coins_multiplier = Math.max(0.1, Math.min(10, parseFloat(el.value) || 1));
      } else if (id === "sdk-econ-bonus") {
        state.sdkDraft.economy_rules.workout_bonus_coins = Math.max(0, parseInt(el.value, 10) || 0);
      }
      setSdkDirty(true);
    });
  });

  document.querySelectorAll("#sdk-mult-presets .preset-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var val = parseFloat(btn.getAttribute("data-mult") || "1") || 1;
      state.sdkDraft.economy_rules.coins_multiplier = val;
      var inp = document.getElementById("sdk-econ-mult");
      if (inp) inp.value = String(val);
      setSdkDirty(true);
    });
  });

  var sdkSaleBtn = document.getElementById("sdk-skins-sale-btn");
  if (sdkSaleBtn) {
    sdkSaleBtn.addEventListener("click", function () {
      Object.keys(DEFAULT_SKIN_PRICES).forEach(function (k) {
        state.sdkDraft.economy_rules.skin_prices[k] = Math.round((DEFAULT_SKIN_PRICES[k] * 0.7) / 50) * 50;
      });
      setSdkDirty(true);
      renderSdkEconomyAndFlagsPanel();
      showToast("Применена скидка -30% на скины. Нажмите «Опубликовать».", "success");
    });
  }

  var sdkResetSkinsBtn = document.getElementById("sdk-skins-reset-btn");
  if (sdkResetSkinsBtn) {
    sdkResetSkinsBtn.addEventListener("click", function () {
      state.sdkDraft.economy_rules.skin_prices = Object.assign({}, DEFAULT_SKIN_PRICES);
      setSdkDirty(true);
      renderSdkEconomyAndFlagsPanel();
    });
  }

  var sdkAddFlagBtn = document.getElementById("sdk-add-flag-btn");
  if (sdkAddFlagBtn) {
    sdkAddFlagBtn.addEventListener("click", function () {
      var inp = document.getElementById("sdk-new-flag-key");
      var k = (inp ? inp.value : "").trim();
      if (!k) {
        showToast("Введите имя флага", "error");
        return;
      }
      state.sdkDraft.feature_flags[k] = true;
      if (inp) inp.value = "";
      setSdkDirty(true);
      renderSdkEconomyAndFlagsPanel();
    });
  }

  function syncSdkJsonEditor() {
    var ed = document.getElementById("sdk-json-editor");
    var err = document.getElementById("sdk-json-error");
    if (!ed) return;
    ed.value = JSON.stringify(state.sdkDraft, null, 2);
    if (err) err.setAttribute("hidden", "");
  }

  function parseSdkJsonEditor() {
    var ed = document.getElementById("sdk-json-editor");
    var err = document.getElementById("sdk-json-error");
    if (!ed) return null;
    try {
      var parsed = JSON.parse(ed.value);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("Корневой элемент должен быть JSON-объектом");
      }
      if (err) err.setAttribute("hidden", "");
      return parsed;
    } catch (e) {
      if (err) {
        err.textContent = "Ошибка JSON: " + e.message;
        err.removeAttribute("hidden");
      }
      return null;
    }
  }

  var sdkJsonFormatBtn = document.getElementById("sdk-json-format-btn");
  if (sdkJsonFormatBtn) {
    sdkJsonFormatBtn.addEventListener("click", function () {
      var parsed = parseSdkJsonEditor();
      if (!parsed) return;
      document.getElementById("sdk-json-editor").value = JSON.stringify(parsed, null, 2);
      showToast("JSON отформатирован", "success");
    });
  }

  var sdkJsonCopyBtn = document.getElementById("sdk-json-copy-btn");
  if (sdkJsonCopyBtn) {
    sdkJsonCopyBtn.addEventListener("click", function () {
      var ed = document.getElementById("sdk-json-editor");
      if (!ed) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ed.value).then(function () {
          showToast("JSON скопирован в буфер", "success");
        });
      }
    });
  }

  var sdkJsonApplyBtn = document.getElementById("sdk-json-apply-btn");
  if (sdkJsonApplyBtn) {
    sdkJsonApplyBtn.addEventListener("click", function () {
      var parsed = parseSdkJsonEditor();
      if (!parsed) return;
      hydrateSdkDraftFromConfig(parsed);
      setSdkDirty(true);
      showToast("JSON применён в конструктор. Нажмите «Опубликовать в приложение».", "success");
    });
  }

  var sdkPublishBtn = document.getElementById("sdk-publish-btn");
  if (sdkPublishBtn) {
    sdkPublishBtn.addEventListener("click", function () {
      if (state.sdkSubTab === "scanner") {
        if (!readScannerPanelIntoDraft(true)) {
          showToast("Исправьте синтаксическую ошибку в JSON сканера перед публикацией", "error");
          return;
        }
      } else if (state.sdkSubTab === "json") {
        var parsed = parseSdkJsonEditor();
        if (!parsed) {
          showToast("Исправьте синтаксическую ошибку в JSON перед публикацией", "error");
          return;
        }
        hydrateSdkDraftFromConfig(parsed);
      }

      sdkPublishBtn.disabled = true;
      sdkPublishBtn.textContent = "Публикация...";
      apiCall("admin_save_config", {
        config: {
          remote_strings: state.sdkDraft.remote_strings,
          feature_flags: state.sdkDraft.feature_flags,
          economy_rules: state.sdkDraft.economy_rules,
          dynamic_blocks: state.sdkDraft.dynamic_blocks,
          scanner_config: state.sdkDraft.scanner_config
        }
      })
        .then(function (data) {
          state.config = data.config;
          fillConfigForm(data.config);
          showToast("Конфигурация LiveOps SDK опубликована на все устройства!", "success");
          return loadOverview();
        })
        .catch(function (err) {
          showToast(err.message || "Не удалось опубликовать SDK", "error");
        })
        .finally(function () {
          sdkPublishBtn.disabled = false;
          sdkPublishBtn.textContent = "Опубликовать в приложение";
        });
    });
  }

  var usersSortSelect = document.getElementById("users-sort");
  if (usersSortSelect) {
    usersSortSelect.addEventListener("change", function () {
      state.userSortBy = usersSortSelect.value || "last_seen";
      loadUsers();
    });
  }

  function openUserModal(u) {
    document.getElementById("edit-user-email").value = u.email;
    document.getElementById("edit-user-email-label").textContent = u.email;
    document.getElementById("edit-user-name").value = u.display_name || "";
    document.getElementById("edit-user-note").value = u.note || "";
    document.getElementById("edit-user-blocked").checked = Boolean(u.is_blocked);
    openModal("modal-user");
  }

  function toggleUserBlock(u) {
    apiCall("admin_update_user", {
      email: u.email,
      is_blocked: !u.is_blocked
    })
      .then(function () {
        showToast(u.is_blocked ? "Аккаунт разблокирован" : "Аккаунт ограничен", "success");
        return Promise.all([loadUsers(), loadOverview()]);
      })
      .catch(function (err) {
        showToast(err.message || "Не удалось обновить статус", "error");
      });
  }

  function deleteUser(email) {
    apiCall("admin_delete_user", { email: email })
      .then(function () {
        showToast("Пользователь " + email + " удалён", "success");
        return Promise.all([loadUsers(), loadOverview()]);
      })
      .catch(function (err) {
        showToast(err.message || "Не удалось удалить пользователя", "error");
      });
  }

  var userEditForm = document.getElementById("user-edit-form");
  if (userEditForm) {
    userEditForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var saveBtn = document.getElementById("save-user-btn");
      if (saveBtn) saveBtn.disabled = true;

      apiCall("admin_update_user", {
        email: document.getElementById("edit-user-email").value,
        display_name: document.getElementById("edit-user-name").value.trim(),
        note: document.getElementById("edit-user-note").value.trim(),
        is_blocked: document.getElementById("edit-user-blocked").checked
      })
        .then(function () {
          closeModal("modal-user");
          showToast("Данные пользователя сохранены", "success");
          return Promise.all([loadUsers(), loadOverview()]);
        })
        .catch(function (err) {
          showToast(err.message || "Ошибка сохранения", "error");
        })
        .finally(function () {
          if (saveBtn) saveBtn.disabled = false;
        });
    });
  }

  var searchTimer = 0;
  var usersSearchInput = document.getElementById("users-search");
  if (usersSearchInput) {
    usersSearchInput.addEventListener("input", function () {
      state.userQuery = usersSearchInput.value.trim();
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(function () {
        loadUsers();
      }, 220);
    });
  }

  document.querySelectorAll("#users-status-tabs .seg-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      state.userStatusFilter = tab.getAttribute("data-user-status") || "all";
      document.querySelectorAll("#users-status-tabs .seg-tab").forEach(function (t) {
        var active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      loadUsers();
    });
  });

  var exportCsvBtn = document.getElementById("export-csv-btn");
  if (exportCsvBtn) {
    exportCsvBtn.addEventListener("click", function () {
      if (!state.users.length) {
        showToast("Нет пользователей для экспорта");
        return;
      }
      var rows = [["email", "display_name", "streak", "max_streak", "workouts_total", "workouts_today", "fit_coins", "food_scans", "app_version", "last_seen", "status", "note"]];
      state.users.forEach(function (u) {
        rows.push([
          u.email || "",
          u.display_name || "",
          u.streak_count || 0,
          u.max_streak || 0,
          u.workouts_total || 0,
          u.workouts_today || 0,
          u.fit_coins || 0,
          u.food_scans_total || 0,
          u.app_version || "",
          formatDateTime(u.last_seen_at),
          u.is_blocked ? "blocked" : "active",
          u.note || ""
        ]);
      });
      var csv = "\uFEFF" + rows
        .map(function (r) {
          return r
            .map(function (cell) {
              return '"' + String(cell).replace(/"/g, '""') + '"';
            })
            .join(";");
        })
        .join("\r\n");

      var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "vesselfit-users-" + new Date().toISOString().slice(0, 10) + ".csv";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast("Файл CSV сохранён", "success");
    });
  }

  // =====================================================
  // Рендер 3: Новости сайта (CRUD + живая публикация)
  // =====================================================
  function renderNewsList() {
    var listEl = document.getElementById("news-admin-list");
    var emptyEl = document.getElementById("news-admin-empty");
    if (!listEl) return;
    listEl.textContent = "";

    var filtered = state.news.filter(function (item) {
      if (state.newsFilter === "published") return Boolean(item.published);
      if (state.newsFilter === "draft") return !item.published;
      return true;
    });

    if (!filtered.length) {
      if (emptyEl) emptyEl.removeAttribute("hidden");
      return;
    }
    if (emptyEl) emptyEl.setAttribute("hidden", "");

    filtered.forEach(function (item) {
      var row = document.createElement("article");
      row.className = "news-admin-item";

      var mainCol = document.createElement("div");

      var meta = document.createElement("div");
      meta.className = "news-admin-meta";

      var dt = document.createElement("time");
      dt.className = "news-admin-date tabular";
      dt.textContent = formatNewsDate(item.created_at);
      meta.appendChild(dt);

      var cat = document.createElement("span");
      cat.textContent = NEWS_CAT_LABELS[item.category] || "Новости";
      meta.appendChild(cat);

      var st = document.createElement("span");
      st.className = "status-cell " + (item.published ? "status-active" : "status-draft");
      st.textContent = item.published ? "Опубликовано" : "Черновик";
      meta.appendChild(st);

      if (item.pinned) {
        var pin = document.createElement("span");
        pin.className = "status-cell status-pinned";
        pin.textContent = "Закреплено";
        meta.appendChild(pin);
      }

      mainCol.appendChild(meta);

      var h3 = document.createElement("h3");
      h3.className = "news-admin-title";
      h3.textContent = item.title || "";
      mainCol.appendChild(h3);

      var p = document.createElement("p");
      p.className = "news-admin-body";
      p.textContent = item.body || "";
      mainCol.appendChild(p);

      var actionsCol = document.createElement("div");
      actionsCol.className = "news-admin-actions";

      var togglePubBtn = document.createElement("button");
      togglePubBtn.type = "button";
      togglePubBtn.className = "row-action-btn " + (item.published ? "is-warn" : "is-ok");
      togglePubBtn.textContent = item.published ? "Скрыть в черновик" : "Опубликовать";
      togglePubBtn.addEventListener("click", function () {
        apiCall("admin_save_news", {
          id: item.id,
          title: item.title,
          body: item.body,
          category: item.category,
          published: !item.published,
          pinned: item.pinned
        })
          .then(function () {
            showToast(item.published ? "Новость скрыта с сайта" : "Новость опубликована на сайте", "success");
            return Promise.all([loadNews(), loadOverview()]);
          })
          .catch(function (err) {
            showToast(err.message || "Не удалось изменить статус", "error");
          });
      });
      actionsCol.appendChild(togglePubBtn);

      var editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "row-action-btn";
      editBtn.textContent = "Изменить";
      editBtn.addEventListener("click", function () {
        openNewsModal(item);
      });
      actionsCol.appendChild(editBtn);

      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "row-action-btn is-danger";
      delBtn.textContent = "Удалить";
      delBtn.addEventListener("click", function () {
        openConfirm(
          "Удалить новость?",
          "Публикация «" + item.title + "» будет удалена из базы и исчезнет со страницы news.html.",
          function () {
            apiCall("admin_delete_news", { id: item.id })
              .then(function () {
                showToast("Новость удалена", "success");
                return Promise.all([loadNews(), loadOverview()]);
              })
              .catch(function (err) {
                showToast(err.message || "Не удалось удалить новость", "error");
              });
          }
        );
      });
      actionsCol.appendChild(delBtn);

      row.appendChild(mainCol);
      row.appendChild(actionsCol);
      listEl.appendChild(row);
    });
  }

  var newsBodyTextarea = document.getElementById("edit-news-body");
  var newsBodyCounter = document.getElementById("news-body-counter");

  function syncNewsBodyCounter() {
    if (!newsBodyTextarea || !newsBodyCounter) return;
    newsBodyCounter.textContent = String(newsBodyTextarea.value.length) + " / 4000";
  }
  if (newsBodyTextarea) {
    newsBodyTextarea.addEventListener("input", syncNewsBodyCounter);
  }

  function openNewsModal(item) {
    var isEdit = Boolean(item && item.id);
    document.getElementById("modal-news-title").textContent = isEdit ? "Редактировать новость" : "Новая публикация";
    document.getElementById("edit-news-id").value = isEdit ? item.id : "";
    document.getElementById("edit-news-title").value = isEdit ? item.title : "";
    document.getElementById("edit-news-category").value = isEdit ? (item.category || "release") : "release";
    document.getElementById("edit-news-body").value = isEdit ? item.body : "";
    document.getElementById("edit-news-published").checked = isEdit ? Boolean(item.published) : true;
    document.getElementById("edit-news-pinned").checked = isEdit ? Boolean(item.pinned) : false;
    syncNewsBodyCounter();
    openModal("modal-news");
    document.getElementById("edit-news-title").focus();
  }

  var addNewsBtn = document.getElementById("add-news-btn");
  if (addNewsBtn) {
    addNewsBtn.addEventListener("click", function () {
      openNewsModal(null);
    });
  }

  document.querySelectorAll("#news-status-tabs .seg-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      state.newsFilter = tab.getAttribute("data-news-filter") || "all";
      document.querySelectorAll("#news-status-tabs .seg-tab").forEach(function (t) {
        var active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderNewsList();
    });
  });

  var newsEditForm = document.getElementById("news-edit-form");
  if (newsEditForm) {
    newsEditForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var saveBtn = document.getElementById("save-news-btn");
      var title = document.getElementById("edit-news-title").value.trim();
      var body = document.getElementById("edit-news-body").value.trim();
      if (title.length < 3) {
        showToast("Заголовок должен быть не короче 3 символов", "error");
        return;
      }
      if (body.length < 5) {
        showToast("Текст новости должен быть не короче 5 символов", "error");
        return;
      }

      if (saveBtn) saveBtn.disabled = true;
      apiCall("admin_save_news", {
        id: document.getElementById("edit-news-id").value,
        title: title,
        body: body,
        category: document.getElementById("edit-news-category").value,
        published: document.getElementById("edit-news-published").checked,
        pinned: document.getElementById("edit-news-pinned").checked
      })
        .then(function () {
          closeModal("modal-news");
          showToast("Новость сохранена", "success");
          return Promise.all([loadNews(), loadOverview()]);
        })
        .catch(function (err) {
          showToast(err.message || "Не удалось сохранить новость", "error");
        })
        .finally(function () {
          if (saveBtn) saveBtn.disabled = false;
        });
    });
  }

  // =====================================================
  // Рендер 3.5: Уведомления от VesselFit (LiveOps Push)
  // =====================================================
  var POSE_LABELS = {
    happy: "Радостный",
    thumbsup: "Палец вверх",
    point: "Подсказка",
    watch: "С часами",
    notes: "С блокнотом"
  };

  function syncNotifUsersDatalist() {
    var dl = document.getElementById("notif-users-datalist");
    if (!dl) return;
    dl.textContent = "";
    state.users.forEach(function (u) {
      var opt = document.createElement("option");
      opt.value = u.email;
      if (u.display_name) opt.label = u.display_name + " (" + u.email + ")";
      dl.appendChild(opt);
    });
  }

  function syncNotifPreview() {
    var titleEl = document.getElementById("notif-title");
    var bodyEl = document.getElementById("notif-body");
    var prevTitle = document.getElementById("notif-preview-title");
    var prevBody = document.getElementById("notif-preview-body");
    var counter = document.getElementById("notif-body-counter");
    var tVal = titleEl ? titleEl.value.trim() : "";
    var bVal = bodyEl ? bodyEl.value.trim() : "";
    if (prevTitle) prevTitle.textContent = tVal || "Новые скины Флинта уже в магазине!";
    if (prevBody) prevBody.textContent = bVal || "Загляни в VesselFit: Флинт приготовил обновление и ждёт тебя на тренировке.";
    if (counter && bodyEl) counter.textContent = String(bodyEl.value.length) + " / 600";
  }

  var notifTitleInp = document.getElementById("notif-title");
  var notifBodyInp = document.getElementById("notif-body");
  if (notifTitleInp) notifTitleInp.addEventListener("input", syncNotifPreview);
  if (notifBodyInp) notifBodyInp.addEventListener("input", syncNotifPreview);

  document.querySelectorAll("#notif-target-tabs .seg-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      state.notifTargetMode = tab.getAttribute("data-target-mode") || "all";
      document.querySelectorAll("#notif-target-tabs .seg-tab").forEach(function (t) {
        var active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      var emailWrap = document.getElementById("notif-email-wrap");
      if (emailWrap) {
        if (state.notifTargetMode === "user") {
          emailWrap.removeAttribute("hidden");
          syncNotifUsersDatalist();
        } else {
          emailWrap.setAttribute("hidden", "");
        }
      }
    });
  });

  function renderNotificationsTable() {
    var tbody = document.getElementById("notif-table-body");
    var emptyEl = document.getElementById("notif-empty");
    var metaEl = document.getElementById("notif-total-meta");
    if (!tbody) return;
    tbody.textContent = "";
    if (metaEl) metaEl.textContent = "Всего: " + state.notifications.length;

    if (!state.notifications.length) {
      if (emptyEl) emptyEl.removeAttribute("hidden");
      return;
    }
    if (emptyEl) emptyEl.setAttribute("hidden", "");

    var nowMs = Date.now();
    state.notifications.forEach(function (it) {
      var tr = document.createElement("tr");

      var tdDate = document.createElement("td");
      tdDate.className = "tabular";
      tdDate.textContent = formatDateTime(it.created_at);
      tr.appendChild(tdDate);

      var tdTarget = document.createElement("td");
      tdTarget.textContent = it.target_email === "__ALL__" ? "Все пользователи" : it.target_email;
      tr.appendChild(tdTarget);

      var tdMsg = document.createElement("td");
      var tSpan = document.createElement("span");
      tSpan.className = "notif-msg-title";
      tSpan.textContent = it.title || "";
      var bSpan = document.createElement("span");
      bSpan.className = "notif-msg-body";
      bSpan.textContent = it.body || "";
      var pSpan = document.createElement("span");
      pSpan.className = "user-meta-line";
      pSpan.textContent = "Флинт: " + (POSE_LABELS[it.fox_pose] || it.fox_pose || "Радостный");
      tdMsg.appendChild(tSpan);
      tdMsg.appendChild(bSpan);
      tdMsg.appendChild(pSpan);
      tr.appendChild(tdMsg);

      var tdStatus = document.createElement("td");
      var isLive = Boolean(it.active) && normalizeMs(it.expires_at) > nowMs;
      var st = document.createElement("span");
      st.className = "status-cell " + (isLive ? "status-active" : "status-draft");
      st.textContent = isLive ? "Активно" : "Истекло";
      tdStatus.appendChild(st);
      tr.appendChild(tdStatus);

      var tdAct = document.createElement("td");
      tdAct.className = "col-actions";
      var wrap = document.createElement("div");
      wrap.className = "row-actions";

      var reuseBtn = document.createElement("button");
      reuseBtn.type = "button";
      reuseBtn.className = "row-action-btn";
      reuseBtn.textContent = "Повторить";
      reuseBtn.addEventListener("click", function () {
        if (notifTitleInp) notifTitleInp.value = it.title || "";
        if (notifBodyInp) notifBodyInp.value = it.body || "";
        var poseSel = document.getElementById("notif-pose");
        if (poseSel) poseSel.value = it.fox_pose || "happy";
        syncNotifPreview();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      wrap.appendChild(reuseBtn);

      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "row-action-btn is-danger";
      delBtn.textContent = "Удалить";
      delBtn.addEventListener("click", function () {
        openConfirm(
          "Удалить уведомление?",
          "Уведомление «" + it.title + "» перестанет доставляться новым устройствам и исчезнет из списка.",
          function () {
            apiCall("admin_delete_notification", { id: it.id })
              .then(function () {
                showToast("Уведомление удалено", "success");
                return loadNotifications();
              })
              .catch(function (err) {
                showToast(err.message || "Не удалось удалить уведомление", "error");
              });
          }
        );
      });
      wrap.appendChild(delBtn);

      tdAct.appendChild(wrap);
      tr.appendChild(tdAct);
      tbody.appendChild(tr);
    });
  }

  var notifSendForm = document.getElementById("notif-send-form");
  if (notifSendForm) {
    notifSendForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = document.getElementById("notif-submit-btn");
      var title = notifTitleInp ? notifTitleInp.value.trim() : "";
      var body = notifBodyInp ? notifBodyInp.value.trim() : "";
      var pose = (document.getElementById("notif-pose") || {}).value || "happy";
      var ttl = parseInt((document.getElementById("notif-ttl") || {}).value || "168", 10) || 168;
      var targetEmail = "__ALL__";
      if (state.notifTargetMode === "user") {
        targetEmail = ((document.getElementById("notif-target-email") || {}).value || "").trim().toLowerCase();
        if (!targetEmail || targetEmail.indexOf("@") === -1) {
          showToast("Введите корректный email получателя", "error");
          return;
        }
      }
      if (title.length < 2 || body.length < 3) {
        showToast("Заполните заголовок и текст уведомления", "error");
        return;
      }

      if (btn) {
        btn.disabled = true;
        btn.textContent = "Отправка...";
      }
      apiCall("admin_send_notification", {
        target_email: targetEmail,
        title: title,
        body: body,
        fox_pose: pose,
        ttl_hours: ttl
      })
        .then(function (data) {
          showToast(data.message || "Уведомление отправлено", "success");
          if (notifTitleInp) notifTitleInp.value = "";
          if (notifBodyInp) notifBodyInp.value = "";
          syncNotifPreview();
          return Promise.all([loadNotifications(), loadOverview()]);
        })
        .catch(function (err) {
          showToast(err.message || "Не удалось отправить уведомление", "error");
        })
        .finally(function () {
          if (btn) {
            btn.disabled = false;
            btn.textContent = "Отправить уведомление";
          }
        });
    });
  }

  // =====================================================
  // Рендер 4: Конфигурация приложения
  // =====================================================
  function updateVersionGateHint() {
    var el = document.getElementById("cfg-update-summary");
    if (!el) return;
    var forceOn = document.getElementById("cfg-force-update-enabled").checked;
    var softOn = document.getElementById("cfg-soft-update-enabled").checked;
    var minCode = parseInt(document.getElementById("cfg-min-version-code").value, 10) || 1;
    var latestCode = parseInt(document.getElementById("cfg-latest-version-code").value, 10) || 1;
    var latestName = (document.getElementById("cfg-latest-version-name").value || "").trim();
    if (forceOn) {
      el.textContent = "Force Update ВКЛ: все версии с versionCode < " + minCode + " будут заблокированы до обновления" + (latestName ? " на v" + latestName : "") + ".";
    } else if (softOn) {
      el.textContent = "Мягкое напоминание ВКЛ: пользователям с versionCode < " + latestCode + " предложит обновиться.";
    } else {
      el.textContent = "Проверка устаревших версий выключена.";
    }
  }

  ["cfg-force-update-enabled", "cfg-soft-update-enabled", "cfg-min-version-code", "cfg-latest-version-code", "cfg-latest-version-name"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", updateVersionGateHint);
      el.addEventListener("change", updateVersionGateHint);
    }
  });

  var markOutdatedBtn = document.getElementById("cfg-mark-outdated-btn");
  if (markOutdatedBtn) {
    markOutdatedBtn.addEventListener("click", function () {
      var latestCode = parseInt(document.getElementById("cfg-latest-version-code").value, 10) || 38;
      document.getElementById("cfg-min-version-code").value = String(latestCode);
      document.getElementById("cfg-force-update-enabled").checked = true;
      updateVersionGateHint();
      showToast("Выставлен Force Update для всех сборок ниже versionCode " + latestCode + ". Нажмите «Сохранить настройки».", "success");
    });
  }

  function fillConfigForm(cfg) {
    if (!cfg) return;
    document.getElementById("cfg-maintenance-mode").checked = Boolean(cfg.maintenance_mode);
    document.getElementById("cfg-maintenance-message").value = cfg.maintenance_message || "";
    document.getElementById("cfg-registration-enabled").checked = Boolean(cfg.registration_enabled);
    document.getElementById("cfg-force-update-enabled").checked = Boolean(cfg.force_update_enabled);
    document.getElementById("cfg-soft-update-enabled").checked = Boolean(cfg.soft_update_enabled);
    document.getElementById("cfg-min-version-code").value = String(cfg.min_version_code || 28);
    document.getElementById("cfg-latest-version-code").value = String(cfg.latest_version_code || 39);
    document.getElementById("cfg-latest-version-name").value = cfg.latest_version_name || "2.7.18";
    document.getElementById("cfg-update-title").value = cfg.update_title || "Версия устарела";
    document.getElementById("cfg-update-message").value = cfg.update_message || "";
    document.getElementById("cfg-update-url").value = cfg.update_url || "";
    document.getElementById("cfg-rustore-url").value = cfg.rustore_url || "";
    document.getElementById("cfg-ads-enabled").checked = Boolean(cfg.ads_enabled);
    document.getElementById("cfg-interstitial-enabled").checked = Boolean(cfg.interstitial_enabled);
    document.getElementById("cfg-rewarded-coins").value = String(cfg.rewarded_ad_coins != null ? cfg.rewarded_ad_coins : 50);
    document.getElementById("cfg-announcement-enabled").checked = Boolean(cfg.announcement_enabled);
    document.getElementById("cfg-announcement-title").value = cfg.announcement_title || "";
    document.getElementById("cfg-announcement-text").value = cfg.announcement_text || "";
    document.getElementById("cfg-manifest-primary").value = cfg.model_manifest_primary_url || "";
    document.getElementById("cfg-manifest-mirror").value = cfg.model_manifest_mirror_url || "";

    var updLabel = document.getElementById("cfg-updated-label");
    if (updLabel) {
      updLabel.textContent = cfg.updated_at ? "Последнее сохранение: " + formatDateTime(cfg.updated_at) : "Используются базовые значения";
    }
    updateVersionGateHint();
    hydrateSdkDraftFromConfig(cfg);
  }

  var configForm = document.getElementById("config-form");
  if (configForm) {
    configForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var saveBtn = document.getElementById("save-config-btn");
      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = "Сохранение...";
      }

      var payloadCfg = {
        maintenance_mode: document.getElementById("cfg-maintenance-mode").checked,
        maintenance_message: document.getElementById("cfg-maintenance-message").value.trim(),
        registration_enabled: document.getElementById("cfg-registration-enabled").checked,
        force_update_enabled: document.getElementById("cfg-force-update-enabled").checked,
        soft_update_enabled: document.getElementById("cfg-soft-update-enabled").checked,
        min_version_code: parseInt(document.getElementById("cfg-min-version-code").value, 10) || 28,
        latest_version_code: parseInt(document.getElementById("cfg-latest-version-code").value, 10) || 39,
        latest_version_name: document.getElementById("cfg-latest-version-name").value.trim() || "2.7.18",
        update_title: document.getElementById("cfg-update-title").value.trim(),
        update_message: document.getElementById("cfg-update-message").value.trim(),
        update_url: document.getElementById("cfg-update-url").value.trim(),
        rustore_url: document.getElementById("cfg-rustore-url").value.trim(),
        ads_enabled: document.getElementById("cfg-ads-enabled").checked,
        interstitial_enabled: document.getElementById("cfg-interstitial-enabled").checked,
        rewarded_ad_coins: Math.max(0, parseInt(document.getElementById("cfg-rewarded-coins").value, 10) || 0),
        announcement_enabled: document.getElementById("cfg-announcement-enabled").checked,
        announcement_title: document.getElementById("cfg-announcement-title").value.trim(),
        announcement_text: document.getElementById("cfg-announcement-text").value.trim(),
        model_manifest_primary_url: document.getElementById("cfg-manifest-primary").value.trim(),
        model_manifest_mirror_url: document.getElementById("cfg-manifest-mirror").value.trim()
      };

      apiCall("admin_save_config", { config: payloadCfg })
        .then(function (data) {
          state.config = data.config;
          fillConfigForm(data.config);
          showToast("Конфигурация приложения сохранена", "success");
          return loadOverview();
        })
        .catch(function (err) {
          showToast(err.message || "Не удалось сохранить конфигурацию", "error");
        })
        .finally(function () {
          if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.textContent = "Сохранить настройки";
          }
        });
    });
  }

  // =====================================================
  // Рендер 5: Журнал действий (Audit Log)
  // =====================================================
  function renderAuditTable(events, tbodyId, emptyId) {
    var tbody = document.getElementById(tbodyId);
    var emptyEl = document.getElementById(emptyId);
    if (!tbody) return;
    tbody.textContent = "";

    if (!events || !events.length) {
      if (emptyEl) emptyEl.removeAttribute("hidden");
      return;
    }
    if (emptyEl) emptyEl.setAttribute("hidden", "");

    events.forEach(function (ev) {
      var tr = document.createElement("tr");

      var tdTime = document.createElement("td");
      tdTime.className = "tabular";
      tdTime.textContent = formatDateTime(ev.created_at);
      tr.appendChild(tdTime);

      var tdAct = document.createElement("td");
      tdAct.textContent = AUDIT_ACTION_LABELS[ev.action] || ev.action || "";
      tr.appendChild(tdAct);

      var tdTarget = document.createElement("td");
      tdTarget.className = "tabular";
      tdTarget.textContent = ev.target || "";
      tr.appendChild(tdTarget);

      var tdDet = document.createElement("td");
      tdDet.textContent = ev.details || "";
      tr.appendChild(tdDet);

      tbody.appendChild(tr);
    });
  }

  // =====================================================
  // Старт приложения
  // =====================================================
  if (restoreSession()) {
    showAdminShell();
    loadAllData();
  } else {
    showAuthScreen("");
  }
})();

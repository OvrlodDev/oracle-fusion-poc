/*!
 * OFX core — shared runtime for every SNB Oracle Fusion web part.
 *
 * Load order does not matter: config, icons, core, data, services and component files can arrive
 * in any order (SharePoint may inject Content Editor scripts asynchronously). Component files
 * queue themselves on window.OFX_PENDING and are mounted once everything is present.
 *
 * Sections in this file:
 *   1. Utilities          (escaping, dates, URLs)
 *   2. Storage            (the ONLY code that touches localStorage)
 *   3. User context       (demo role switcher; in SharePoint use _spPageContextInfo)
 *   4. Events             (tiny pub/sub)
 *   5. Icons, toasts, modal dialogs
 *   6. Shared UI partials (cards and badges reused by several web parts)
 *   7. Component engine   (register, mount, render, reload)
 */
(function () {
  "use strict";
  var w = window, d = document;
  if (w.OFX && w.OFX.__core) { w.OFX.flush(); return; }
  var OFX = (w.OFX = w.OFX || {});
  OFX.__core = true;

  /* =====================================================================
   * 1. Utilities
   * =================================================================== */
  var ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  OFX.esc = function (v) { return v === null || v === undefined ? "" : String(v).replace(/[&<>"']/g, function (c) { return ESC[c]; }); };
  OFX.cx = function () { return Array.prototype.filter.call(arguments, Boolean).join(" "); };
  OFX.config = function () { return w.OFX_CONFIG || { pages: {} }; };
  OFX.t = function (s) { return (w.OFX_I18N && w.OFX_I18N[s]) || s; };

  OFX.formatDate = function (iso, opts) {
    return new Date(iso).toLocaleDateString("en-GB", opts || { day: "numeric", month: "short", year: "numeric" });
  };
  OFX.formatLongDate = function (iso) { return OFX.formatDate(iso, { day: "numeric", month: "long", year: "numeric" }); };
  OFX.daysUntil = function (iso) { return Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000)); };
  /** "Today" as YYYY-MM-DD — from config (demo) or the real date. */
  OFX.today = function () { return OFX.config().today || new Date().toISOString().slice(0, 10); };
  OFX.uniq = function (arr) { var seen = {}; return arr.filter(function (x) { return seen[x] ? false : (seen[x] = true); }); };

  /** Read a query-string value from the current page URL (detail pages use ?id=). */
  OFX.query = function (name) { return new URLSearchParams(w.location.search).get(name); };

  /** Build a link to a page key from ofx-config.js, e.g. OFX.url("newsDetail", { id: 3 }). */
  OFX.url = function (pageKey, params) {
    var base = OFX.config().pages[pageKey] || "#";
    var qs = params ? new URLSearchParams(params).toString() : "";
    return OFX.esc(qs ? base + (base.indexOf("?") > -1 ? "&" : "?") + qs : base);
  };

  /** The page key of the current page (matched by file name against config.pages). */
  OFX.currentPage = function () {
    var file = function (p) { return (p || "").split("?")[0].split("#")[0].split("/").pop().toLowerCase(); };
    var here = file(w.location.pathname) || "index-summary.html";
    var pages = OFX.config().pages;
    for (var k in pages) if (file(pages[k]) === here) return k;
    return null;
  };

  /* =====================================================================
   * 2. Storage — the ONLY module that touches localStorage.
   *    In production these calls become SharePoint list writes.
   * =================================================================== */
  var PREFIX = "snb-ofx:";
  OFX.storage = {
    keys: {
      role: "role", trainingDone: "training-completed", faqFeedback: "faq-feedback",
      championApplications: "champion-applications", registrations: "activity-registrations",
      surveySubmissions: "survey-submissions", gameScores: "game-scores", spinLast: "spin-last",
      prediction: "prediction-entry", contestEntries: "contest-entries", session: "demo-session",
    },
    /** Scope a key to a user role so each role keeps its own data: "game-scores:SNB Employee". */
    roleKey: function (key, role) { return key + ":" + role; },
    read: function (key, fallback) {
      try {
        var raw = w.localStorage.getItem(PREFIX + key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) { return fallback; }
    },
    write: function (key, value) {
      try {
        w.localStorage.setItem(PREFIX + key, JSON.stringify(value));
      } catch (e) { return false; }
      OFX.emit("storage", key);
      return true;
    },
    update: function (key, fallback, fn) {
      var next = fn(OFX.storage.read(key, fallback));
      OFX.storage.write(key, next);
      return next;
    },
  };

  /* =====================================================================
   * 3. User context (demo). In SharePoint replace getUser() with
   *    _spPageContextInfo.userDisplayName / a profile REST call.
   * =================================================================== */
  OFX.USER_TYPES = ["SNB Employee", "ITQAN Employee"];
  var MOCK_USERS = {
    "SNB Employee": { name: "Ahmed Al-Harbi", organisation: "SNB", userType: "SNB Employee", initials: "AH", email: "a.alharbi@snb.example" },
    "ITQAN Employee": { name: "Sara Al-Qahtani", organisation: "ITQAN", userType: "ITQAN Employee", initials: "SQ", email: "s.alqahtani@itqan.example" },
  };
  OFX.getUser = function () {
    var t = OFX.storage.read(OFX.storage.keys.role, "SNB Employee");
    if (OFX.USER_TYPES.indexOf(t) < 0) t = "SNB Employee";
    var u = Object.assign({}, MOCK_USERS[t]);
    u.canAccessEngagement = t === "SNB Employee" || t === "ITQAN Employee";
    return u;
  };
  OFX.setUserType = function (t) {
    OFX.storage.write(OFX.storage.keys.role, t);
    OFX.emit("role", t);
  };

  /** Game scores for the current role (shared by games-hub, leaderboard and game-player). */
  OFX.gameScores = {
    key: function () { return OFX.storage.roleKey(OFX.storage.keys.gameScores, OFX.getUser().userType); },
    list: function () { return OFX.storage.read(OFX.gameScores.key(), []); },
    best: function () {
      var best = {};
      OFX.gameScores.list().forEach(function (s) { best[s.gameId] = Math.max(best[s.gameId] || 0, s.score); });
      return best;
    },
    total: function () {
      var b = OFX.gameScores.best(), t = 0;
      for (var k in b) t += b[k];
      return t;
    },
    add: function (gameId, score) {
      OFX.storage.update(OFX.gameScores.key(), [], function (p) { return p.concat([{ gameId: gameId, score: score, at: new Date().toISOString() }]); });
    },
    /** Leaderboard row for the current user. */
    me: function () {
      var u = OFX.getUser();
      return { name: u.name, organisation: u.organisation, score: OFX.gameScores.total(), isCurrentUser: true };
    },
  };

  /* =====================================================================
   * 4. Events
   * =================================================================== */
  var listeners = {};
  OFX.on = function (name, fn) { (listeners[name] = listeners[name] || []).push(fn); };
  OFX.emit = function (name, detail) { (listeners[name] || []).slice().forEach(function (fn) { fn(detail); }); };

  /* =====================================================================
   * 5. Icons, toasts, modal dialogs
   * =================================================================== */
  OFX.icon = function (name, cls) {
    var paths = (w.OFX_ICONS || {})[name] || (w.OFX_ICONS || {}).circle || "";
    return '<svg class="' + OFX.cx("ofx-icon", cls) + '" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + paths + "</svg>";
  };

  OFX.toast = function (message, type) {
    var host = d.querySelector(".ofx-toasts");
    if (!host) {
      host = d.createElement("div");
      host.className = "ofx-toasts ofx-scope";
      host.setAttribute("role", "status");
      host.setAttribute("aria-live", "polite");
      d.body.appendChild(host);
    }
    var t = d.createElement("div");
    t.className = "ofx-toast ofx-toast--" + (type || "success");
    t.innerHTML = OFX.icon(type === "info" ? "info" : "check-circle") + "<span>" + OFX.esc(message) + "</span>";
    host.appendChild(t);
    setTimeout(function () { t.classList.add("is-leaving"); }, 3600);
    setTimeout(function () { t.remove(); }, 4000);
  };

  /** Open a modal. Returns a close() function. opts: { className, label, onClose } */
  OFX.modal = function (html, opts) {
    opts = opts || {};
    var prevFocus = d.activeElement;
    var wrap = d.createElement("div");
    wrap.className = "ofx-modal ofx-scope";
    wrap.innerHTML = '<div class="ofx-modal__backdrop" data-close></div><div class="' + OFX.cx("ofx-modal__dialog", opts.className) + '" role="dialog" aria-modal="true" aria-label="' + OFX.esc(opts.label || "Dialog") + '">' +
      '<button type="button" class="ofx-modal__close" data-close aria-label="Close">' + OFX.icon("x") + "</button>" + html + "</div>";
    d.body.appendChild(wrap);
    d.documentElement.classList.add("ofx-no-scroll");
    var closed = false;
    function close() {
      if (closed) return;
      closed = true;
      d.removeEventListener("keydown", onKey, true);
      wrap.remove();
      d.documentElement.classList.remove("ofx-no-scroll");
      if (prevFocus && prevFocus.focus) prevFocus.focus();
      if (opts.onClose) opts.onClose();
    }
    function onKey(e) {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      if (e.key === "Tab") { // keep focus inside the dialog
        var f = wrap.querySelectorAll("button, [href], input, select, textarea, video, [tabindex]:not([tabindex='-1'])");
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    wrap.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) close(); });
    d.addEventListener("keydown", onKey, true);
    var focusTarget = wrap.querySelector("[data-autofocus]") || wrap.querySelector(".ofx-modal__dialog button:not(.ofx-modal__close)") || wrap.querySelector(".ofx-modal__close");
    focusTarget.focus();
    return close;
  };

  /** Confirmation dialog. Resolves true when confirmed. */
  OFX.confirm = function (o) {
    return new Promise(function (resolve) {
      var answered = false;
      var close = OFX.modal(
        '<div class="ofx-modal__body"><h2 class="ofx-modal__title">' + OFX.esc(o.title) + '</h2><p class="ofx-muted">' + OFX.esc(o.message) + "</p>" +
        '<div class="ofx-modal__footer"><button type="button" class="ofx-btn ofx-btn--outline" data-close>Cancel</button><button type="button" class="ofx-btn ofx-btn--primary" data-confirm data-autofocus>' + OFX.esc(o.confirmLabel || "Confirm") + "</button></div></div>",
        { className: "ofx-modal__dialog--sm", label: o.title, onClose: function () { if (!answered) resolve(false); } }
      );
      d.querySelector(".ofx-modal [data-confirm]").addEventListener("click", function () { answered = true; close(); resolve(true); });
    });
  };

  /* =====================================================================
   * 6. Shared UI partials (return HTML strings; all data is escaped)
   * =================================================================== */
  var e = OFX.esc;
  OFX.ui = {
    sectionHeader: function (title, subtitle, actionHtml) {
      return '<div class="ofx-section-header"><div><h2 class="ofx-section-header__title">' + e(title) + "</h2>" +
        (subtitle ? '<p class="ofx-section-header__subtitle">' + e(subtitle) + "</p>" : "") + "</div>" + (actionHtml || "") + "</div>";
    },
    viewAll: function (pageKey, label) {
      return '<a class="ofx-view-all" href="' + OFX.url(pageKey) + '">' + e(label || "View all") + " " + OFX.icon("arrow-right", "ofx-icon--sm") + "</a>";
    },
    empty: function (message, title) {
      return '<div class="ofx-empty"><div class="ofx-empty__icon">' + OFX.icon("inbox") + '</div><p class="ofx-empty__title">' + e(title || "Nothing here yet") + "</p>" +
        (message ? '<p class="ofx-empty__message">' + e(message) + "</p>" : "") + "</div>";
    },
    loading: function (count, height) {
      var s = "";
      for (var i = 0; i < (count || 3); i++) s += '<div class="ofx-skeleton" style="height:' + (height || 16) + 'rem"></div>';
      return '<div class="ofx-loading" aria-busy="true" aria-label="Loading">' + s + "</div>";
    },
    badge: function (text, variant, cls) { return '<span class="' + OFX.cx("ofx-badge ofx-badge--" + (variant || "default"), cls) + '">' + e(text) + "</span>"; },
    statusBadge: function (status) {
      var map = { Completed: "success", "In Progress": "info", Upcoming: "muted", Delayed: "danger", Open: "success", Closed: "muted", Registered: "teal" };
      return OFX.ui.badge(status, map[status] || "muted");
    },
    dateBadge: function (iso) {
      var dt = new Date(iso);
      return '<div class="ofx-date-badge"><span class="ofx-date-badge__month">' + e(dt.toLocaleDateString("en-GB", { month: "short" })) + '</span><span class="ofx-date-badge__day">' + dt.getDate() + "</span></div>";
    },
    progress: function (value, label) {
      return '<div class="ofx-progress" role="progressbar" aria-valuenow="' + Math.round(value) + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + e(label || "Progress") + '"><div class="ofx-progress__bar" style="width:' + value + '%"></div></div>';
    },
    /** <option> list for a native <select>; first option is "all". */
    options: function (values, selected, allLabel) {
      var html = allLabel ? '<option value="all"' + (selected === "all" ? " selected" : "") + ">" + e(allLabel) + "</option>" : "";
      values.forEach(function (v) { html += '<option value="' + e(v) + '"' + (v === selected ? " selected" : "") + ">" + e(v) + "</option>"; });
      return html;
    },
    searchBox: function (id, value, placeholder, action, cls) {
      return '<div class="' + OFX.cx("ofx-search", cls) + '">' + OFX.icon("search", "ofx-search__icon") +
        '<input id="' + e(id) + '" type="search" class="ofx-input ofx-search__input" value="' + e(value) + '" placeholder="' + e(placeholder) + '" aria-label="' + e(placeholder) + '" data-input="' + e(action) + '" autocomplete="off"></div>';
    },
    newsCard: function (item) {
      return '<article class="ofx-card ofx-media-card"><div class="ofx-media-card__img ofx-media-card__img--16x9"><img src="' + e(item.ImageUrl) + '" alt="" loading="lazy"></div>' +
        '<div class="ofx-media-card__body"><div class="ofx-media-card__meta">' + OFX.ui.badge(item.Category, "teal") + '<time datetime="' + e(item.PublishDate) + '">' + e(OFX.formatDate(item.PublishDate)) + "</time></div>" +
        '<h3 class="ofx-media-card__title"><a class="ofx-stretched-link" href="' + OFX.url("newsDetail", { id: item.Id }) + '">' + e(item.Title) + "</a></h3>" +
        '<p class="ofx-media-card__summary">' + e(item.Summary) + "</p></div></article>";
    },
    storyCard: function (item) {
      return '<article class="ofx-card ofx-media-card"><div class="ofx-media-card__img ofx-media-card__img--4x3"><img src="' + e(item.ImageUrl) + '" alt="" loading="lazy"></div>' +
        '<div class="ofx-media-card__body"><div class="ofx-media-card__meta">' + OFX.ui.badge(item.Kind, item.Kind === "Success Story" ? "success" : "info") + '<time datetime="' + e(item.PublishDate) + '">' + e(OFX.formatDate(item.PublishDate)) + "</time></div>" +
        '<h3 class="ofx-media-card__title"><a class="ofx-stretched-link" href="' + OFX.url("storyDetail", { id: item.Id }) + '">' + e(item.Title) + "</a></h3>" +
        '<p class="ofx-media-card__summary">' + e(item.Summary) + "</p></div></article>";
    },
    /** A clickable video poster. `attrs` are extra attributes, e.g. 'data-action="play" data-index="2"'. */
    videoThumb: function (poster, title, duration, attrs) {
      return '<button type="button" class="ofx-video-thumb" aria-label="Play video: ' + e(title) + '" ' + (attrs || "") + '><img src="' + e(poster) + '" alt="" loading="lazy">' +
        '<span class="ofx-video-thumb__overlay"><span class="ofx-video-thumb__play">' + OFX.icon("play") + "</span></span>" +
        (duration ? '<span class="ofx-video-thumb__duration">' + e(duration) + "</span>" : "") + "</button>";
    },
    playVideo: function (v) {
      OFX.modal('<video class="ofx-video-player" src="' + e(v.VideoUrl) + '" poster="' + e(v.PosterUrl) + '" controls autoplay></video>' +
        '<div class="ofx-modal__body"><h2 class="ofx-modal__title">' + e(v.Title) + '</h2><p class="ofx-muted">' + e(v.Summary || "") + "</p></div>",
        { className: "ofx-modal__dialog--video", label: v.Title });
    },
    accessRestricted: function () {
      return '<div class="ofx-restricted"><div class="ofx-restricted__icon">' + OFX.icon("lock") + '</div><h2 class="ofx-restricted__title">Restricted</h2>' +
        '<p class="ofx-muted">This area is available to SNB and ITQAN employees only.</p><a class="ofx-btn ofx-btn--primary" href="' + OFX.url("home") + '">Back to Home</a></div>';
    },
    error: function (msg) { return '<div class="ofx-empty ofx-empty--error"><p class="ofx-empty__title">This web part didn\'t load</p><p class="ofx-empty__message">' + e(msg) + "</p></div>"; },
  };

  /* =====================================================================
   * 7. Component engine
   *
   * A component file calls OFX.register(name, definition):
   *   defaults   default props (overridden by data-ofx-props JSON on the element)
   *   state      function(props) -> initial UI state (filters, page, tab …)
   *   load       function(inst) -> Promise of data (calls OFX.services only)
   *   render     function(inst) -> HTML string (uses inst.props, inst.data, inst.state)
   *   actions    { name: function(inst, el, event) } — wired to data-action (click),
   *              data-change, data-input and data-submit attributes inside the component
   *   watch      storage keys that trigger a re-render when they change
   *   restricted true if only SNB/ITQAN employees may see it
   *   init       function(inst) called once after the first render (timers, custom events)
   *   afterRender function(inst) called after every render
   *
   * Markup:  <div data-ofx-component="latest-news" data-ofx-props='{"maxItems":3}'></div>
   * =================================================================== */
  var registry = {};
  var instances = [];
  var counter = 0;

  OFX.register = function (name, def) { registry[name] = def; OFX.flush(); };

  function isReady() { return !!(OFX.services && w.OFX_DATA && d.readyState !== "loading"); }

  OFX.flush = function () {
    var q = w.OFX_PENDING || [];
    w.OFX_PENDING = [];
    q.forEach(function (item) { registry[item.name] = item.def; });
    if (isReady()) OFX.mountAll();
  };

  OFX.mountAll = function (scope) {
    var nodes = (scope || d).querySelectorAll("[data-ofx-component]:not([data-ofx-mounted])");
    Array.prototype.forEach.call(nodes, function (el) { if (registry[el.getAttribute("data-ofx-component")]) mount(el); });
  };

  function parseProps(el) {
    var raw = el.getAttribute("data-ofx-props");
    if (!raw) return {};
    try { return JSON.parse(raw); } catch (err) { console.error("[OFX] Invalid data-ofx-props on", el, err); return {}; }
  }

  function mount(el) {
    var name = el.getAttribute("data-ofx-component");
    var def = registry[name];
    el.setAttribute("data-ofx-mounted", "");
    el.classList.add("ofx-scope", "ofx-wp", "ofx-" + name);
    var props = Object.assign({}, def.defaults || {}, parseProps(el));
    var inst = {
      el: el, name: name, def: def, props: props, data: null, error: null,
      uid: "ofx" + ++counter,
      state: def.state ? def.state(props) : {},
      user: OFX.getUser(),
      /** Unique id for this instance so two copies of a web part never clash. */
      id: function (suffix) { return inst.uid + "-" + suffix; },
      render: function () { render(inst); },
      setState: function (patch) { Object.assign(inst.state, patch); render(inst); },
      reload: function () { load(inst); },
    };
    instances.push(inst);
    bindEvents(inst);
    load(inst);
  }

  function load(inst) {
    var def = inst.def;
    inst.user = OFX.getUser();
    if (!def.load) { render(inst); return; }
    inst.data = null;
    inst.el.innerHTML = def.loading ? def.loading(inst) : OFX.ui.loading(inst.props.loadingCount || 1, inst.props.loadingHeight || 12);
    Promise.resolve()
      .then(function () { return def.load(inst); })
      .then(function (data) { inst.data = data; inst.error = null; render(inst); })
      .catch(function (err) {
        console.error("[OFX] " + inst.name + " failed to load", err);
        inst.error = err && err.message ? err.message : "Failed to load";
        inst.el.innerHTML = OFX.ui.error(inst.error);
      });
  }

  function render(inst) {
    var def = inst.def, el = inst.el;
    if (def.load && inst.data === null) return; // still loading
    inst.user = OFX.getUser();
    if ((def.restricted || inst.props.restricted) && !inst.user.canAccessEngagement) {
      el.innerHTML = OFX.ui.accessRestricted();
      return;
    }
    // Remember focus/caret so typing in a search box survives the re-render.
    var active = d.activeElement, focusId = null, caret = null;
    if (active && active.id && el.contains(active)) {
      focusId = active.id;
      try { caret = active.selectionStart; } catch (err) { caret = null; }
    }
    try {
      el.innerHTML = def.render(inst);
    } catch (err) {
      console.error("[OFX] " + inst.name + " failed to render", err);
      el.innerHTML = OFX.ui.error(err.message);
      return;
    }
    if (focusId) {
      var again = d.getElementById(focusId);
      if (again) {
        again.focus();
        if (caret !== null) try { again.setSelectionRange(caret, caret); } catch (err) { /* not a text input */ }
      }
    }
    if (!inst.initialised) { inst.initialised = true; if (def.init) def.init(inst); }
    if (def.afterRender) def.afterRender(inst);
  }

  function bindEvents(inst) {
    var actions = inst.def.actions || {};
    function handler(attr) {
      return function (ev) {
        var target = ev.target.closest ? ev.target.closest("[" + attr + "]") : null;
        if (!target || !inst.el.contains(target)) return;
        var fn = actions[target.getAttribute(attr)];
        if (!fn) return;
        if (attr === "data-submit") ev.preventDefault();
        fn(inst, target, ev);
      };
    }
    inst.el.addEventListener("click", handler("data-action"));
    inst.el.addEventListener("change", handler("data-change"));
    inst.el.addEventListener("input", handler("data-input"));
    inst.el.addEventListener("submit", handler("data-submit"));
  }

  // Re-render watchers when storage changes, and everything when the role changes.
  OFX.on("storage", function (key) {
    var base = String(key).split(":")[0];
    instances.forEach(function (inst) {
      if ((inst.def.watch || []).indexOf(base) > -1) render(inst);
    });
  });
  OFX.on("role", function () { instances.forEach(function (inst) { render(inst); }); });

  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", OFX.flush);
  OFX.flush();
})();

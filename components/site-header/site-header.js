/*!
 * Web part: site-header — role switcher (POC), logo, site search, current user, main navigation.
 * SharePoint lists: Navigation (menu), News + FAQs + Resources (search)
 * Props: primaryCount (links shown before "More"), showRoleSwitcher, showSearch,
 *        pages (optional list of page keys to show in the menu; empty = every Navigation item)
 */
(function () {
  "use strict";
  var def = {
    defaults: { primaryCount: 6, showRoleSwitcher: true, showSearch: true, pages: [] },
    state: function () { return { q: "", results: [], searchOpen: false, moreOpen: false, menuOpen: false }; },
    load: function () { return OFX.services.getNavigation(); },
    loading: function () { return '<div class="ofx-site-header__placeholder"></div>'; },

    render: function (inst) {
      var e = OFX.esc, s = inst.state, u = inst.user;
      var here = OFX.currentPage();
      var only = inst.props.pages || [];
      var items = inst.data.filter(function (i) { return (!i.Restricted || u.canAccessEngagement) && (!only.length || only.indexOf(i.Page) > -1); });
      var isActive = function (i) { return i.Page === here || (i.Also || []).indexOf(here) > -1; };
      var primary = items.slice(0, inst.props.primaryCount), more = items.slice(inst.props.primaryCount);
      var moreActive = more.some(isActive);

      var roleBar = inst.props.showRoleSwitcher
        ? '<div class="ofx-site-header__rolebar"><div class="ofx-site-header__inner ofx-site-header__rolebar-inner">' +
          '<span class="ofx-site-header__poc">' + e(OFX.t("POC Demo – Role Switcher")) + '</span>' +
          '<label for="' + inst.id("role") + '">' + e(OFX.t("View as:")) + '</label>' +
          '<select id="' + inst.id("role") + '" class="ofx-site-header__role" data-change="role">' + OFX.USER_TYPES.map(function (v) { return '<option value="' + e(v) + '"' + (v === u.userType ? " selected" : "") + ">" + e(OFX.t(v)) + "</option>"; }).join("") + "</select></div></div>"
        : "";

      var results = "";
      if (s.searchOpen && s.q.trim().length >= 2) {
        results = '<div class="ofx-site-header__results">' + (s.results.length === 0
          ? '<p class="ofx-site-header__noresults">No results for “' + e(s.q) + "”.</p>"
          : "<ul>" + s.results.map(function (r) {
            return '<li><a href="' + OFX.url(r.page, r.params) + '"><span class="ofx-site-header__result-title">' + OFX.ui.badge(r.kind, "teal") + "<span>" + e(r.title) + "</span></span>" +
              '<span class="ofx-site-header__result-snippet">' + e(r.snippet) + "</span></a></li>";
          }).join("") + "</ul>") + "</div>";
      }

      var link = function (i, cls) {
        return '<a class="' + OFX.cx(cls, isActive(i) && "is-active") + '" href="' + OFX.url(i.Page) + '"' + (isActive(i) ? ' aria-current="page"' : "") + ">" + e(i.Title) + "</a>";
      };
      var iconLink = function (i, cls) {
        return '<a class="' + OFX.cx(cls, isActive(i) && "is-active") + '" href="' + OFX.url(i.Page) + '">' + OFX.icon(i.Icon, "ofx-icon--sm") + e(i.Title) + "</a>";
      };

      return '<header class="ofx-site-header__bar">' + roleBar +
        '<div class="ofx-site-header__inner ofx-site-header__main">' +
        "<a class=\"" + OFX.cx("ofx-site-header__logo", u.organisation === "ITQAN" && "is-itqan") + '\" href="' + OFX.url("home") + '" aria-label="' + e(OFX.t("SNB Oracle Fusion Transformation – Home")) + '"><span class="ofx-site-header__mark">SNB</span><span class="ofx-site-header__name">' + OFX.t("Oracle Fusion<br>Transformation") + '</span></a>' +
        '<div class="ofx-site-header__tools">' +
        (inst.props.showSearch ? '<div class="ofx-site-header__search" role="search">' + OFX.ui.searchBox(inst.id("q"), s.q, "Search news, FAQs, resources…", "search", "ofx-site-header__searchbox") + results + "</div>" : "") +
        (OFX.config().altPages && OFX.config().altPages[here] ? '<a class="ofx-site-header__lang" href="' + e(OFX.config().altPages[here]) + '" lang="' + e(OFX.config().altLang) + '">' + e(OFX.config().altLabel) + "</a>" : "") +
        '<div class="ofx-site-header__user" aria-label="' + e(OFX.t("Current user")) + '"><span class="ofx-site-header__avatar">' + e(OFX.t(u.initials)) + '</span><span class="ofx-site-header__who"><span class="ofx-site-header__uname">' + e(OFX.t(u.name)) + '</span><span class="ofx-site-header__uorg">' + e(OFX.t(u.organisation) + " · " + OFX.t(u.userType)) + "</span></span></div>" +
        '<button type="button" class="ofx-btn ofx-btn--outline ofx-btn--icon ofx-site-header__burger" data-action="menu" aria-label="' + e(OFX.t("Open menu")) + '" aria-expanded="' + s.menuOpen + '">' + OFX.icon("menu") + "</button>" +
        "</div></div>" +
        '<nav class="ofx-site-header__nav" aria-label="' + e(OFX.t("Main")) + '"><ul class="ofx-site-header__inner ofx-site-header__navlist">' +
        primary.map(function (i) { return "<li>" + link(i, "ofx-site-header__navlink") + "</li>"; }).join("") +
        (more.length ? '<li class="ofx-site-header__more"><button type="button" class="' + OFX.cx("ofx-site-header__navlink", moreActive && "is-active") + '" data-action="more" aria-haspopup="true" aria-expanded="' + s.moreOpen + '">More ' + OFX.icon("chevron-down", "ofx-icon--sm") + "</button>" +
          (s.moreOpen ? '<div class="ofx-site-header__dropdown" role="menu">' + more.map(function (i) { return iconLink(i, "ofx-site-header__dropitem"); }).join("") + "</div>" : "") + "</li>" : "") +
        "</ul></nav></header>" +
        // The sheet sits outside .ofx-site-header__bar: its backdrop-filter would trap position:fixed.
        (s.menuOpen ? '<div class="ofx-site-header__sheet-backdrop" data-action="close-menu"></div><div class="ofx-site-header__sheet" role="dialog" aria-modal="true" aria-label="' + e(OFX.t("Menu")) + '">' +
          '<div class="ofx-site-header__sheet-head"><p>' + e(OFX.t("Menu")) + '</p><button type="button" class="ofx-btn ofx-btn--ghost ofx-btn--icon" data-action="close-menu" aria-label="' + e(OFX.t("Close menu")) + '">' + OFX.icon("x") + "</button></div>" +
          '<nav class="ofx-site-header__sheet-nav" aria-label="' + e(OFX.t("Mobile")) + '">' + items.map(function (i) { return iconLink(i, "ofx-site-header__sheetlink"); }).join("") + "</nav></div>" : "");
    },

    init: function (inst) {
      var token = 0;
      inst.search = function (q) {
        var mine = ++token;
        OFX.services.searchSite(q).then(function (r) { if (mine === token) inst.setState({ results: r }); });
      };
      // Close the dropdowns on any click outside them (runs after the web part's own click actions).
      document.addEventListener("click", function (ev) {
        var t = ev.target;
        var patch = {};
        if (inst.state.moreOpen && !(t.closest && t.closest(".ofx-site-header__more"))) patch.moreOpen = false;
        if (inst.state.searchOpen && !(t.closest && t.closest(".ofx-site-header__search"))) patch.searchOpen = false;
        if (Object.keys(patch).length) inst.setState(patch);
      });
      inst.el.addEventListener("focusin", function (ev) {
        if (ev.target.closest(".ofx-site-header__searchbox") && !inst.state.searchOpen) inst.setState({ searchOpen: true });
      });
      inst.el.addEventListener("keydown", function (ev) {
        if (ev.key !== "Escape") return;
        if (inst.state.menuOpen || inst.state.moreOpen || inst.state.searchOpen) inst.setState({ menuOpen: false, moreOpen: false, searchOpen: false });
      });
    },

    actions: {
      role: function (inst, el) { OFX.setUserType(el.value); },
      search: function (inst, el) { inst.state.q = el.value; inst.state.searchOpen = true; inst.search(el.value); if (el.value.trim().length < 2) inst.render(); },
      more: function (inst) { inst.setState({ moreOpen: !inst.state.moreOpen }); },
      menu: function (inst) {
        inst.setState({ menuOpen: true });
        var first = inst.el.querySelector(".ofx-site-header__sheet a");
        if (first) first.focus();
      },
      "close-menu": function (inst) { inst.setState({ menuOpen: false }); },
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "site-header", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

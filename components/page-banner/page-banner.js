/*!
 * Web part: page-banner — gradient page title with breadcrumbs.
 * Props:
 *   title, description          static text
 *   crumbs                      [{ "label": "News", "page": "news" }, { "label": "Article" }]
 *   dynamic                     "news" | "story" | "event" | "survey" | "game" | "contest" — on detail pages,
 *                               reads ?id= (or ?gameId=) from the URL and uses the item's title.
 */
(function () {
  "use strict";
  // How each detail page names itself. crumb() = label of the last breadcrumb.
  var DYNAMIC = {
    news: { get: function () { return OFX.services.getNewsById(OFX.query("id")); }, title: "News", crumb: function (i) { return i ? "Article" : "Not found"; } },
    story: { get: function () { return OFX.services.getStoryById(OFX.query("id")); }, title: "Story", crumb: function (i) { return i ? i.Kind : "Not found"; } },
    event: { get: function () { return OFX.services.getEventById(OFX.query("id")); }, title: "Event", crumb: function (i) { return i ? "Details" : "Not found"; } },
    survey: { get: function () { return OFX.services.getSurveyById(OFX.query("id")); }, title: "Survey", crumb: function (i) { return i ? i.Title : "Survey"; }, describe: true },
    game: { get: function () { return OFX.services.getGameById(OFX.query("gameId")); }, title: "Game", crumb: function (i) { return i ? i.Title : "Game"; }, describe: true },
    contest: { get: function () { return OFX.services.getContestById(OFX.query("id")); }, title: "Contest", crumb: function (i) { return i ? i.Title : "Not found"; }, describe: true },
  };

  var def = {
    defaults: { title: "", description: "", crumbs: [], dynamic: "" },
    load: function (inst) {
      var d = DYNAMIC[inst.props.dynamic];
      return d ? d.get().then(function (item) { return { item: item }; }) : Promise.resolve({ item: null });
    },
    loading: function () { return '<section class="ofx-page-banner__band"><div class="ofx-page-banner__inner" style="min-height:8.5rem"></div></section>'; },
    render: function (inst) {
      var e = OFX.esc, p = inst.props, d = DYNAMIC[p.dynamic], item = inst.data.item;
      var title = d ? (item ? item.Title : d.title) : p.title;
      var desc = d && d.describe && item ? item.Description : p.description;
      var crumbs = (p.crumbs || []).slice();
      if (d) crumbs.push({ label: d.crumb(item) });
      var chev = OFX.icon("chevron-right", "ofx-page-banner__chev");
      return '<section class="ofx-page-banner__band"><div class="ofx-page-banner__inner">' +
        '<nav aria-label="' + e(OFX.t("Breadcrumb")) + '"><ol class="ofx-page-banner__crumbs"><li><a href="' + OFX.url("home") + '">' + OFX.icon("home", "ofx-page-banner__home") + e(OFX.t("Home")) + "</a></li>" +
        crumbs.map(function (c) {
          return "<li>" + chev + (c.page ? '<a href="' + OFX.url(c.page) + '">' + e(c.label) + "</a>" : '<span aria-current="page">' + e(c.label) + "</span>") + "</li>";
        }).join("") + "</ol></nav>" +
        '<h1 class="ofx-page-banner__title">' + e(title) + "</h1>" +
        (desc ? '<p class="ofx-page-banner__desc">' + e(desc) + "</p>" : "") + "</div></section>";
    },
    afterRender: function (inst) {
      if (inst.props.dynamic && inst.data.item) document.title = inst.data.item.Title + " – " + (OFX.config().siteName || "");
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "page-banner", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

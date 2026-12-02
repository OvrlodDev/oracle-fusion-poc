/*!
 * Web part: latest-news — the newest news cards.
 * SharePoint list: News
 * Props: title, maxItems, showViewAll
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "Latest news", maxItems: 3, showViewAll: true },
    load: function () { return OFX.services.getNews(); },
    render: function (inst) {
      var p = inst.props, shown = inst.data.slice(0, p.maxItems);
      return "<section>" + OFX.ui.sectionHeader(p.title, "", p.showViewAll ? OFX.ui.viewAll("news") : "") +
        (shown.length ? '<div class="ofx-grid" data-cols="3">' + shown.map(OFX.ui.newsCard).join("") + "</div>" : OFX.ui.empty("No news yet.")) +
        "</section>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "latest-news", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

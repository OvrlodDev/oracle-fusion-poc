/*!
 * Web part: quick-links — icon tiles linking to the main site pages.
 * SharePoint list: Navigation (or a dedicated QuickLinks list)
 * Props: title, maxItems, showViewAll
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "Quick links", maxItems: 12, showViewAll: false },
    load: function () { return OFX.services.getNavigation(); },
    render: function (inst) {
      var e = OFX.esc, p = inst.props;
      var links = inst.data.filter(function (i) { return i.Page !== "home" && (!i.Restricted || inst.user.canAccessEngagement); }).slice(0, p.maxItems);
      return "<section>" + OFX.ui.sectionHeader(p.title, "", p.showViewAll ? OFX.ui.viewAll("resources", "All resources") : "") +
        '<div class="ofx-quick-links__grid">' + links.map(function (l) {
          return '<a class="ofx-quick-links__tile" href="' + OFX.url(l.Page) + '"><span class="ofx-quick-links__icon">' + OFX.icon(l.Icon) + '</span><span class="ofx-quick-links__label">' + e(l.Title) + "</span></a>";
        }).join("") + "</div></section>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "quick-links", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

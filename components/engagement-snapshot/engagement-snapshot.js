/*!
 * Web part: engagement-snapshot — open/upcoming activities teaser. Hidden for users without
 * engagement access.
 * SharePoint list: Activities
 * Props: title, subtitle, maxItems, showViewAll
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "Employee engagement", subtitle: "Current and upcoming activities for SNB & ITQAN employees", maxItems: 4, showViewAll: true },
    load: function () { return OFX.services.getActivities(); },
    render: function (inst) {
      var e = OFX.esc, p = inst.props;
      if (!inst.user.canAccessEngagement) return "";
      var shown = inst.data.filter(function (a) { return a.Status !== "Closed"; }).slice(0, p.maxItems);
      return '<section class="ofx-engagement-snapshot__band">' +
        OFX.ui.sectionHeader(p.title, p.subtitle, p.showViewAll ? OFX.ui.viewAll("engagement", "Join activities") : "") +
        '<div class="ofx-grid" data-cols="4">' + shown.map(function (a) {
          return '<div class="ofx-engagement-snapshot__card">' + OFX.ui.statusBadge(a.Status) + '<p class="ofx-engagement-snapshot__title">' + e(a.Title) + "</p>" +
            '<p class="ofx-engagement-snapshot__desc">' + e(a.Description) + '</p><p class="ofx-engagement-snapshot__date">' + OFX.icon("calendar-days", "ofx-icon--xs") + e(OFX.formatDate(a.ActivityDate)) + "</p></div>";
        }).join("") + "</div></section>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "engagement-snapshot", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

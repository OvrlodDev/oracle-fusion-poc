/*!
 * Web part: upcoming-events — the next few events from today.
 * SharePoint list: Events
 * Props: title, maxItems, showViewAll, fromDate (YYYY-MM-DD; default = today from ofx-config.js)
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "Upcoming events", maxItems: 3, showViewAll: true, fromDate: "" },
    load: function () { return OFX.services.getEvents(); },
    render: function (inst) {
      var e = OFX.esc, p = inst.props, from = p.fromDate || OFX.today();
      var shown = inst.data.filter(function (ev) { return ev.EventDate >= from; }).slice(0, p.maxItems);
      return "<section>" + OFX.ui.sectionHeader(p.title, "", p.showViewAll ? OFX.ui.viewAll("events") : "") +
        (shown.length ? '<ul class="ofx-upcoming-events__list">' + shown.map(function (ev) {
          return '<li><a class="ofx-upcoming-events__item" href="' + OFX.url("eventDetail", { id: ev.Id }) + '">' + OFX.ui.dateBadge(ev.EventDate) +
            '<div class="ofx-upcoming-events__body">' + OFX.ui.badge(ev.Type, "info") + '<p class="ofx-upcoming-events__title">' + e(ev.Title) + "</p>" +
            '<p class="ofx-upcoming-events__meta"><span>' + OFX.icon("clock", "ofx-icon--xs") + e(ev.Time) + "</span><span>" + OFX.icon("map-pin", "ofx-icon--xs") + e(ev.Location) + "</span></p></div></a></li>";
        }).join("") + "</ul>" : OFX.ui.empty("No upcoming events.")) + "</section>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "upcoming-events", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

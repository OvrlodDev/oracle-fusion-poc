/*!
 * Web part: event-detail — one event, read from the page URL (?id=2).
 * SharePoint list: Events
 * Props: backLabel
 */
(function () {
  "use strict";
  var def = {
    defaults: { backLabel: "Back to events", loadingHeight: 24 },
    load: function () { return OFX.services.getEventById(OFX.query("id")).then(function (item) { return { item: item }; }); },
    render: function (inst) {
      var e = OFX.esc, ev = inst.data.item;
      if (!ev) return OFX.ui.empty("", "Event not found");
      return '<div class="ofx-event-detail__panel"><img class="ofx-event-detail__img" src="' + e(ev.ImageUrl) + '" alt=""><div class="ofx-event-detail__body">' +
        OFX.ui.badge(ev.Type, "teal") + '<div class="ofx-event-detail__facts">' +
        "<p>" + OFX.icon("calendar-days", "ofx-icon--sm") + e(OFX.formatDate(ev.EventDate)) + (ev.EndDate ? " – " + e(OFX.formatDate(ev.EndDate)) : "") + "</p>" +
        "<p>" + OFX.icon("clock", "ofx-icon--sm") + e(ev.Time) + "</p>" +
        "<p>" + OFX.icon(ev.IsOnline ? "monitor" : "map-pin", "ofx-icon--sm") + e(ev.Location) + "</p></div>" +
        '<p class="ofx-event-detail__desc">' + e(ev.Description) + "</p>" +
        '<a class="ofx-btn ofx-btn--outline ofx-event-detail__back" href="' + OFX.url("events") + '">' + e(inst.props.backLabel) + "</a></div></div>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "event-detail", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

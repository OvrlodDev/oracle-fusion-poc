/*!
 * Web part: events-view — events as a list or a month calendar, filterable by type.
 * SharePoint list: Events
 * Props: initialMonth (YYYY-MM-01; default = month of "today"), defaultView ("list" | "calendar")
 */
(function () {
  "use strict";
  var TYPES = ["All", "Event", "Campaign", "Webinar", "Townhall"];
  var TYPE_VARIANT = { Event: "teal", Campaign: "warning", Webinar: "info", Townhall: "success" };
  var WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var iso = function (y, m, d) { return y + "-" + pad(m + 1) + "-" + pad(d); };

  function list(events) {
    var e = OFX.esc;
    if (!events.length) return OFX.ui.empty("No events of this type.");
    return '<ul class="ofx-events-view__list">' + events.map(function (ev) {
      return '<li><a class="ofx-events-view__item" href="' + OFX.url("eventDetail", { id: ev.Id }) + '">' + OFX.ui.dateBadge(ev.EventDate) +
        '<img class="ofx-events-view__thumb" src="' + e(ev.ImageUrl) + '" alt="" loading="lazy"><div class="ofx-events-view__body">' + OFX.ui.badge(ev.Type, TYPE_VARIANT[ev.Type]) +
        '<p class="ofx-events-view__title">' + e(ev.Title) + '</p><p class="ofx-events-view__desc">' + e(ev.Description) + "</p>" +
        '<p class="ofx-events-view__meta"><span>' + OFX.icon("clock", "ofx-icon--xs") + e(ev.Time) + "</span><span>" + OFX.icon(ev.IsOnline ? "monitor" : "map-pin", "ofx-icon--xs") + e(ev.Location) + "</span></p></div></a></li>";
    }).join("") + "</ul>";
  }

  function calendar(events, month) {
    var e = OFX.esc, y = month.getFullYear(), m = month.getMonth();
    var firstDay = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
    var cells = [], d;
    for (d = 0; d < firstDay; d++) cells.push(null);
    for (d = 1; d <= days; d++) cells.push(d);
    while (cells.length % 7) cells.push(null);
    var onDay = function (k) { return events.filter(function (ev) { return ev.EndDate ? k >= ev.EventDate && k <= ev.EndDate : ev.EventDate === k; }); };
    return '<div class="ofx-events-view__cal"><div class="ofx-events-view__cal-head">' +
      '<button type="button" class="ofx-btn ofx-btn--outline ofx-btn--icon" data-action="month" data-step="-1" aria-label="Previous month">' + OFX.icon("chevron-left") + "</button>" +
      '<h2 class="ofx-events-view__cal-title" aria-live="polite">' + e(month.toLocaleDateString("en-GB", { month: "long", year: "numeric" })) + "</h2>" +
      '<button type="button" class="ofx-btn ofx-btn--outline ofx-btn--icon" data-action="month" data-step="1" aria-label="Next month">' + OFX.icon("chevron-right") + "</button></div>" +
      '<div class="ofx-events-view__weekdays">' + WEEKDAYS.map(function (w) { return "<div>" + w + "</div>"; }).join("") + "</div>" +
      '<div class="ofx-events-view__days">' + cells.map(function (day) {
        if (!day) return '<div class="ofx-events-view__day is-blank"></div>';
        return '<div class="ofx-events-view__day"><span class="ofx-events-view__num">' + day + '</span><div class="ofx-events-view__chips">' +
          onDay(iso(y, m, day)).map(function (ev) {
            return '<a class="' + OFX.cx("ofx-events-view__chip", ev.Type === "Campaign" && "is-campaign") + '" href="' + OFX.url("eventDetail", { id: ev.Id }) + '" title="' + e(ev.Title) + '">' + e(ev.Title) + "</a>";
          }).join("") + "</div></div>";
      }).join("") + "</div></div>";
  }

  var def = {
    defaults: { initialMonth: "", defaultView: "list" },
    state: function (props) {
      var start = props.initialMonth || OFX.today().slice(0, 7) + "-01";
      var parts = start.split("-");
      return { view: props.defaultView, type: "All", month: new Date(Number(parts[0]), Number(parts[1]) - 1, 1) };
    },
    load: function () { return OFX.services.getEvents(); },
    render: function (inst) {
      var s = inst.state;
      var filtered = inst.data.filter(function (ev) { return s.type === "All" || ev.Type === s.type; });
      return '<div class="ofx-events-view__wrap"><div class="ofx-events-view__toolbar"><div class="ofx-events-view__types" role="group" aria-label="Filter by type">' +
        TYPES.map(function (t) {
          return '<button type="button" class="' + OFX.cx("ofx-btn ofx-btn--sm", t === s.type ? "ofx-btn--primary" : "ofx-btn--outline") + '" aria-pressed="' + (t === s.type) + '" data-action="type" data-value="' + t + '">' + t + "</button>";
        }).join("") + "</div>" +
        '<div class="ofx-events-view__modes" role="tablist" aria-label="View mode">' +
        '<button type="button" role="tab" aria-selected="' + (s.view === "list") + '" class="' + OFX.cx("ofx-btn ofx-btn--sm", s.view === "list" ? "ofx-btn--primary" : "ofx-btn--ghost") + '" data-action="view" data-value="list">' + OFX.icon("list") + " List</button>" +
        '<button type="button" role="tab" aria-selected="' + (s.view === "calendar") + '" class="' + OFX.cx("ofx-btn ofx-btn--sm", s.view === "calendar" ? "ofx-btn--primary" : "ofx-btn--ghost") + '" data-action="view" data-value="calendar">' + OFX.icon("calendar-days") + " Calendar</button></div></div>" +
        (s.view === "list" ? list(filtered) : calendar(filtered, s.month)) + "</div>";
    },
    actions: {
      type: function (inst, el) { inst.setState({ type: el.getAttribute("data-value") }); },
      view: function (inst, el) { inst.setState({ view: el.getAttribute("data-value") }); },
      month: function (inst, el) {
        var m = inst.state.month;
        inst.setState({ month: new Date(m.getFullYear(), m.getMonth() + Number(el.getAttribute("data-step")), 1) });
      },
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "events-view", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

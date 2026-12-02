/*!
 * Web part: activity-list — engagement activities with seat counts and confirm-to-register.
 * SharePoint lists: Activities (+ ActivityRegistrations)
 * Props: title, subtitle
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "Activities", subtitle: "Register to join current and upcoming activities", restricted: true },
    watch: ["activity-registrations"],
    load: function () { return OFX.services.getActivities(); },
    render: function (inst) {
      var e = OFX.esc, reg = OFX.storage.read(OFX.storage.keys.registrations, []);
      return "<section>" + OFX.ui.sectionHeader(inst.props.title, inst.props.subtitle) +
        (inst.data.length ? '<div class="ofx-grid" data-cols="3">' + inst.data.map(function (a) {
          var registered = reg.indexOf(a.Id) > -1;
          var left = Math.max(0, a.SeatsTotal - (a.SeatsTaken + (registered ? 1 : 0)));
          var canJoin = a.Status === "Open" && left > 0 && !registered;
          var label = registered ? OFX.icon("check") + " Registered" : a.Status === "Open" ? (left ? "Register / Join" : "Fully booked") : a.Status === "Upcoming" ? "Opens soon" : "Closed";
          return '<article class="ofx-activity-list__card"><div class="ofx-activity-list__top">' + OFX.ui.statusBadge(a.Status) + '<span class="ofx-activity-list__seats">' + OFX.icon("users", "ofx-icon--xs") + left + " seats left</span></div>" +
            '<h3 class="ofx-activity-list__title">' + e(a.Title) + '</h3><p class="ofx-activity-list__desc">' + e(a.Description) + "</p>" +
            '<div class="ofx-activity-list__meta"><p>' + OFX.icon("calendar-days", "ofx-icon--xs") + e(OFX.formatDate(a.ActivityDate)) + "</p><p>" + OFX.icon("map-pin", "ofx-icon--xs") + e(a.Location) + "</p></div>" +
            '<button type="button" class="' + OFX.cx("ofx-btn ofx-activity-list__btn", registered ? "ofx-btn--secondary" : "ofx-btn--primary") + '" data-action="register" data-id="' + a.Id + '"' + (canJoin ? "" : " disabled") + ">" + label + "</button></article>";
        }).join("") + "</div>" : OFX.ui.empty("No activities right now.")) + "</section>";
    },
    actions: {
      register: function (inst, el) {
        var id = Number(el.getAttribute("data-id"));
        var a = inst.data.filter(function (x) { return x.Id === id; })[0];
        OFX.confirm({ title: "Confirm registration", message: "Register for “" + a.Title + "” on " + OFX.formatDate(a.ActivityDate) + "?" }).then(function (ok) {
          if (!ok) return;
          OFX.storage.update(OFX.storage.keys.registrations, [], function (p) { return OFX.uniq(p.concat([a.Id])); });
          OFX.toast("You're registered for " + a.Title);
        });
      },
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "activity-list", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

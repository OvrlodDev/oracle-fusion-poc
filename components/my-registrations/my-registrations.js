/*!
 * Web part: my-registrations — the activities the current user has registered for.
 * Updates live when the activity-list web part registers someone.
 * SharePoint lists: Activities + ActivityRegistrations
 * Props: title, emptyText
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "My registrations", emptyText: "You haven't registered for any activities yet.", restricted: true },
    watch: ["activity-registrations"],
    load: function () { return OFX.services.getActivities(); },
    render: function (inst) {
      var e = OFX.esc, reg = OFX.storage.read(OFX.storage.keys.registrations, []);
      var mine = inst.data.filter(function (a) { return reg.indexOf(a.Id) > -1; });
      return '<div class="ofx-panel ofx-my-registrations__panel"><h2 class="ofx-my-registrations__title">' + e(inst.props.title) + "</h2>" +
        (mine.length ? '<ul class="ofx-my-registrations__list">' + mine.map(function (a) {
          return "<li><span>" + e(a.Title) + '</span><span class="ofx-muted">' + e(OFX.formatDate(a.ActivityDate)) + "</span></li>";
        }).join("") + "</ul>" : '<p class="ofx-my-registrations__empty">' + e(inst.props.emptyText) + "</p>") + "</div>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "my-registrations", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

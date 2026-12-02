/*!
 * Web part: announcement-ticker — scrolling urgent announcements.
 * SharePoint list: News (IsUrgent = true)
 * Props: label
 */
(function () {
  "use strict";
  var def = {
    defaults: { label: "Urgent" },
    load: function () { return OFX.services.getUrgentAnnouncements(); },
    loading: function () { return ""; },
    render: function (inst) {
      var e = OFX.esc;
      if (!inst.data.length) return "";
      return '<div class="ofx-announcement-ticker__bar" role="region" aria-label="Urgent announcements">' +
        '<span class="ofx-announcement-ticker__label">' + OFX.icon("megaphone", "ofx-icon--sm") + e(inst.props.label) + "</span>" +
        '<div class="ofx-announcement-ticker__track"><div class="ofx-announcement-ticker__items">' +
        inst.data.map(function (n) { return '<a href="' + OFX.url("newsDetail", { id: n.Id }) + '">' + e(n.Title) + " — " + e(n.Summary) + "</a>"; }).join("") +
        "</div></div></div>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "announcement-ticker", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

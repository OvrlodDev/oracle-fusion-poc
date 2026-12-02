/*!
 * Web part: campaign-banner — highlights campaigns running today. Renders nothing when none are active.
 * SharePoint list: Events (Type = Campaign)
 * Props: today (YYYY-MM-DD; default = today from ofx-config.js)
 */
(function () {
  "use strict";
  var def = {
    defaults: { today: "" },
    load: function () { return OFX.services.getEvents(); },
    loading: function () { return ""; },
    render: function (inst) {
      var e = OFX.esc, today = inst.props.today || OFX.today();
      var active = inst.data.filter(function (c) { return c.Type === "Campaign" && c.EventDate <= today && (c.EndDate || c.EventDate) >= today; });
      if (!active.length) return "";
      return '<div class="ofx-campaign-banner__list">' + active.map(function (c) {
        return '<a class="ofx-campaign-banner__item" href="' + OFX.url("eventDetail", { id: c.Id }) + '"><span class="ofx-campaign-banner__tag">Active campaign</span>' +
          '<div class="ofx-campaign-banner__text"><p class="ofx-campaign-banner__title">' + e(c.Title) + '</p><p class="ofx-campaign-banner__desc">' + e(c.Description) + "</p></div>" + OFX.icon("chevron-right", "ofx-campaign-banner__chev") + "</a>";
      }).join("") + "</div>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "campaign-banner", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

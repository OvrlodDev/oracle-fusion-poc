/*!
 * Web part: support-channels — contact cards; the first card is highlighted.
 * SharePoint list: SupportChannels
 * Props: title, subtitle
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "Support channels", subtitle: "We're here to help — choose the right channel for your question" },
    load: function () { return OFX.services.getSupportChannels(); },
    render: function (inst) {
      var e = OFX.esc;
      return "<section>" + OFX.ui.sectionHeader(inst.props.title, inst.props.subtitle) + '<div class="ofx-grid" data-cols="3">' +
        inst.data.map(function (c, i) {
          return '<article class="' + OFX.cx("ofx-support-channels__card", i === 0 && "is-featured") + '">' + OFX.icon(c.Icon || "headset", "ofx-icon--lg") +
            '<h3 class="ofx-support-channels__title">' + e(c.Title) + '</h3><p class="ofx-support-channels__desc">' + e(c.Description) + "</p>" +
            '<ul class="ofx-support-channels__contacts"><li>' + OFX.icon("mail", "ofx-icon--sm") + '<a href="mailto:' + e(c.Email) + '">' + e(c.Email) + "</a></li>" +
            "<li>" + OFX.icon("phone", "ofx-icon--sm") + e(c.Phone) + "</li><li>" + OFX.icon("clock", "ofx-icon--sm") + e(c.WorkingHours) + "</li></ul>" +
            '<a class="' + OFX.cx("ofx-btn ofx-btn--block ofx-support-channels__ticket", i === 0 ? "ofx-btn--hero" : "ofx-btn--outline") + '" href="' + e(c.TicketUrl) + '" target="_blank" rel="noreferrer">Raise a ticket</a></article>';
        }).join("") + "</div></section>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "support-channels", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

/*!
 * Web part: cta-card — a gradient call-to-action tile linking to another page.
 * Static content — edit the props, no list needed.
 * Props: title, text, linkLabel, page (page key from ofx-config.js), icon
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "Have your say", text: "Take our open surveys and help shape the program.", linkLabel: "Go to surveys", page: "surveys", icon: "clipboard-list" },
    render: function (inst) {
      var e = OFX.esc, p = inst.props;
      return '<a class="ofx-cta-card__tile" href="' + OFX.url(p.page) + '">' + OFX.icon(p.icon, "ofx-icon--xl") +
        '<div class="ofx-cta-card__text"><p class="ofx-cta-card__title">' + e(p.title) + '</p><p class="ofx-cta-card__desc">' + e(p.text) + "</p></div>" +
        '<span class="ofx-cta-card__link">' + e(p.linkLabel) + " " + OFX.icon("arrow-right", "ofx-cta-card__arrow") + "</span></a>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "cta-card", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

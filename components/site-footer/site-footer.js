/*!
 * Web part: site-footer — tagline, quick links, support contacts.
 * SharePoint list: Navigation
 * Props: tagline, supportEmail, supportPhone, copyright,
 *        pages (optional list of page keys to show in Quick links; empty = every Navigation item)
 */
(function () {
  "use strict";
  var def = {
    defaults: {
      tagline: "Let's Shape Tomorrow",
      supportEmail: "fusion.support@snb.example",
      supportPhone: "Ext. 4455 · Sun–Thu, 7:30–17:00",
      copyright: "Internal use only – accessible within the SNB internal network. © 2026 Saudi National Bank.",
      pages: [],
    },
    load: function () { return OFX.services.getNavigation(); },
    render: function (inst) {
      var e = OFX.esc, p = inst.props;
      var only = p.pages || [];
      var links = inst.data.filter(function (i) { return i.Page !== "home" && (!i.Restricted || inst.user.canAccessEngagement) && (!only.length || only.indexOf(i.Page) > -1); });
      return '<footer class="ofx-site-footer__bar"><div class="ofx-site-footer__inner ofx-site-footer__cols">' +
        '<div><p class="ofx-site-footer__brand">' + e(OFX.t("SNB | Oracle Fusion Transformation")) + '</p><p class="ofx-site-footer__tagline">' + e(OFX.t(p.tagline)) + "</p></div>" +
        '<nav aria-label="' + e(OFX.t("Footer quick links")) + '"><p class="ofx-site-footer__heading">' + e(OFX.t("Quick links")) + '</p><ul class="ofx-site-footer__links">' +
        links.map(function (l) { return '<li><a href="' + OFX.url(l.Page) + '">' + e(l.Title) + "</a></li>"; }).join("") + "</ul></nav>" +
        '<div><p class="ofx-site-footer__heading">' + e(OFX.t("Support")) + '</p><p class="ofx-site-footer__contact">' + OFX.icon("mail", "ofx-icon--sm") + e(p.supportEmail) + "</p>" +
        '<p class="ofx-site-footer__contact">' + OFX.icon("phone", "ofx-icon--sm") + e(OFX.t(p.supportPhone)) + "</p></div></div>" +
        '<div class="ofx-site-footer__legal"><p class="ofx-site-footer__inner">' + OFX.icon("lock", "ofx-icon--sm") + e(OFX.t(p.copyright)) + "</p></div></footer>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "site-footer", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

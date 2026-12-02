/*!
 * Web part: partners-strip — program partner names and roles.
 * SharePoint list: AboutContent (Partners)
 * Props: title
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "Our partners" },
    load: function () { return OFX.services.getAbout(); },
    render: function (inst) {
      var e = OFX.esc;
      return "<section>" + OFX.ui.sectionHeader(inst.props.title) + '<div class="ofx-partners-strip__grid">' +
        inst.data.Partners.map(function (p) {
          return '<div class="ofx-partners-strip__card"><p class="ofx-partners-strip__name">' + e(p.Name) + '</p><p class="ofx-partners-strip__role">' + e(p.Role) + "</p></div>";
        }).join("") + "</div></section>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "partners-strip", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

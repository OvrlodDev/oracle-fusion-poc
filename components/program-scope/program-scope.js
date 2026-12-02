/*!
 * Web part: program-scope — one card per Oracle Fusion module with its processes.
 * SharePoint list: AboutContent (Scope)
 * Props: title, subtitle
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "Program scope", subtitle: "Five Oracle Fusion Cloud modules" },
    load: function () { return OFX.services.getAbout(); },
    render: function (inst) {
      var e = OFX.esc;
      return "<section>" + OFX.ui.sectionHeader(inst.props.title, inst.props.subtitle) + '<div class="ofx-program-scope__grid">' +
        inst.data.Scope.map(function (m) {
          return '<div class="ofx-program-scope__card"><h3 class="ofx-program-scope__module">' + e(m.Module) + '</h3><p class="ofx-program-scope__desc">' + e(m.Description) + "</p>" +
            '<ul class="ofx-program-scope__processes">' + m.Processes.map(function (p) { return "<li>" + e(p) + "</li>"; }).join("") + "</ul></div>";
        }).join("") + "</div></section>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "program-scope", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

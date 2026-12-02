/*!
 * Web part: escalation-matrix — support escalation levels table.
 * SharePoint list: EscalationMatrix
 * Props: title
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "Escalation matrix" },
    load: function () { return OFX.services.getEscalationMatrix(); },
    render: function (inst) {
      var e = OFX.esc;
      return "<section>" + OFX.ui.sectionHeader(inst.props.title) + '<div class="ofx-escalation-matrix__wrap"><table class="ofx-escalation-matrix__table">' +
        '<thead><tr><th scope="col">Level</th><th scope="col">Contact</th><th scope="col">Response time</th><th scope="col">When to escalate</th></tr></thead><tbody>' +
        inst.data.map(function (l) {
          return '<tr><td class="ofx-escalation-matrix__level">' + e(l.Level) + "</td><td>" + e(l.Contact) + "</td><td>" + e(l.ResponseTime) + '</td><td class="ofx-muted">' + e(l.When) + "</td></tr>";
        }).join("") + "</tbody></table></div></section>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "escalation-matrix", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

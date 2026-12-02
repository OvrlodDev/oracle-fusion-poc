/*!
 * Web part: governance-structure — governance bodies stacked by level (1 = top).
 * SharePoint list: AboutContent (Governance)
 * Props: title
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "Governance structure" },
    load: function () { return OFX.services.getAbout(); },
    render: function (inst) {
      var e = OFX.esc, bodies = inst.data.Governance;
      var levels = OFX.uniq(bodies.map(function (b) { return b.Level; })).sort();
      return "<section>" + OFX.ui.sectionHeader(inst.props.title) + '<div class="ofx-governance-structure__levels">' +
        levels.map(function (lvl) {
          return '<div class="ofx-governance-structure__row">' + bodies.filter(function (b) { return b.Level === lvl; }).map(function (b) {
            return '<div class="' + OFX.cx("ofx-governance-structure__body", lvl === 1 && "is-top") + '"><p class="ofx-governance-structure__title">' + e(b.Title) + "</p>" +
              '<p class="ofx-governance-structure__members">' + e(b.Members.join(" · ")) + "</p></div>";
          }).join("") + "</div>";
        }).join("") + "</div></section>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "governance-structure", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

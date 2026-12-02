/*!
 * Web part: transformation-objectives — icon cards for the program objectives.
 * SharePoint list: AboutContent (Objectives)
 * Props: title
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "Transformation objectives" },
    load: function () { return OFX.services.getAbout(); },
    render: function (inst) {
      var e = OFX.esc;
      return "<section>" + OFX.ui.sectionHeader(inst.props.title) + '<div class="ofx-grid" data-cols="3">' +
        inst.data.Objectives.map(function (o) {
          return '<div class="ofx-transformation-objectives__card"><span class="ofx-transformation-objectives__icon">' + OFX.icon(o.Icon) + "</span>" +
            '<h3 class="ofx-transformation-objectives__title">' + e(o.Title) + '</h3><p class="ofx-transformation-objectives__desc">' + e(o.Description) + "</p></div>";
        }).join("") + "</div></section>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "transformation-objectives", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

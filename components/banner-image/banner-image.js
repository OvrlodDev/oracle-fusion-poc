/*!
 * Web part: banner-image — full-width banner picture (no overlay text; the artwork carries the title).
 * Props: src, alt
 */
(function () {
  "use strict";
  var def = {
    defaults: { src: "", alt: "" },
    render: function (inst) { return '<img class="ofx-banner-image__img" src="' + OFX.esc(inst.props.src) + '" alt="' + OFX.esc(inst.props.alt) + '">'; },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "banner-image", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

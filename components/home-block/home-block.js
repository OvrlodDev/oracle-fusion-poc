/*!
 * Web part: home-block — landing-page building blocks built only from props (no list).
 * Props: type = "intro" | "tiles" | "linkcards" | "phases" | "band"
 *   intro:     eyebrow, title, text, cta{label,page}
 *   tiles:     title, subtitle, items[{title,icon}]
 *   linkcards: title, items[{title,text,icon,page}]
 *   phases:    title, subtitle, text, items[string]
 *   band:      title, text, cta{label,page}, dark(bool)
 */
(function () {
  "use strict";
  var e = function (v) { return OFX.esc(v); };
  var arrow = function () { return OFX.icon("arrow-right", "ofx-icon--sm"); };
  var head = function (p) { return (p.title ? '<h2 class="ofx-home-block__title">' + e(p.title) + "</h2>" : "") + (p.subtitle ? '<p class="ofx-home-block__subtitle">' + e(p.subtitle) + "</p>" : ""); };
  var views = {
    intro: function (p) {
      return '<section class="ofx-home-block__intro">' + (p.eyebrow ? '<p class="ofx-home-block__eyebrow">' + e(p.eyebrow) + "</p>" : "") + head(p) +
        '<p class="ofx-home-block__text">' + e(p.text) + "</p>" +
        (p.cta ? '<a class="ofx-btn ofx-btn--primary ofx-btn--lg" href="' + OFX.url(p.cta.page) + '">' + e(p.cta.label) + " " + arrow() + "</a>" : "") + "</section>";
    },
    tiles: function (p) {
      return "<section>" + head(p) + '<ul class="ofx-home-block__tiles">' + p.items.map(function (i, k) {
        return '<li class="ofx-home-block__tile"><span class="ofx-home-block__tile-icon">' + OFX.icon(i.icon) + '</span><span class="ofx-home-block__tile-num">0' + (k + 1) + "</span><span class=\"ofx-home-block__tile-title\">" + e(i.title) + "</span></li>";
      }).join("") + "</ul></section>";
    },
    linkcards: function (p) {
      return "<section>" + head(p) + '<div class="ofx-home-block__cards">' + p.items.map(function (i) {
        return '<a class="ofx-home-block__card" href="' + OFX.url(i.page) + '"><span class="ofx-home-block__card-icon">' + OFX.icon(i.icon) + "</span><h3>" + e(i.title) + "</h3><p>" + e(i.text) + '</p><span class="ofx-home-block__card-link">' + e(OFX.t("Open")) + " " + arrow() + "</span></a>";
      }).join("") + "</div></section>";
    },
    phases: function (p) {
      return '<section class="ofx-home-block__phases">' + head(p) + '<p class="ofx-home-block__text">' + e(p.text) + '</p><ol class="ofx-home-block__steps">' + p.items.map(function (n, k) {
        return '<li><span class="ofx-home-block__step-num">' + (k + 1) + "</span><span>" + e(n) + "</span></li>";
      }).join("") + "</ol></section>";
    },
    band: function (p) {
      return '<section class="ofx-home-block__band">' + '<div><h2 class="ofx-home-block__band-title">' + e(p.title) + '</h2><p class="ofx-home-block__band-text">' + e(p.text) + "</p></div>" +
        (p.cta ? '<a class="ofx-btn ofx-btn--hero ofx-btn--lg" href="' + OFX.url(p.cta.page) + '">' + e(p.cta.label) + " " + arrow() + "</a>" : "") + "</section>";
    },
  };
  var def = { defaults: { type: "intro" }, render: function (inst) { return (views[inst.props.type] || views.intro)(inst.props); } };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "home-block", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

/*!
 * Web part: content-section — static editorial block (heading, paragraphs, bullet lists, resource cards, callout).
 * Content is edited through the props (no SharePoint list needed) — in SharePoint this maps to a text web part's properties.
 * Props: eyebrow, title, subtitle, paragraphs[], listTitle, listLead, bullets[], columns (bullets per row, 1|2),
 *        cards[{title,text,icon}], callout{title,text}, closing (bold closing line), tone ("plain"|"soft")
 */
(function () {
  "use strict";
  var def = {
    defaults: { eyebrow: "", title: "", subtitle: "", paragraphs: [], listTitle: "", listLead: "", bullets: [], columns: 2, cards: [], callout: null, closing: "", tone: "plain" },
    render: function (inst) {
      var e = OFX.esc, p = inst.props, h = "";
      h += '<section class="' + OFX.cx("ofx-content-section__panel", p.tone === "soft" && "is-soft") + '">';
      if (p.eyebrow) h += '<p class="ofx-content-section__eyebrow">' + e(p.eyebrow) + "</p>";
      if (p.title) h += '<h2 class="ofx-content-section__title">' + e(p.title) + "</h2>";
      if (p.subtitle) h += '<p class="ofx-content-section__subtitle">' + e(p.subtitle) + "</p>";
      (p.paragraphs || []).forEach(function (t) { h += '<p class="ofx-content-section__text">' + e(t) + "</p>"; });
      if (p.listTitle) h += '<h3 class="ofx-content-section__list-title">' + e(p.listTitle) + "</h3>";
      if (p.listLead) h += '<p class="ofx-content-section__text">' + e(p.listLead) + "</p>";
      if ((p.bullets || []).length) {
        h += '<ul class="' + OFX.cx("ofx-content-section__list", Number(p.columns) === 1 && "is-single") + '">' +
          p.bullets.map(function (b) { return "<li>" + OFX.icon("check", "ofx-icon--sm") + "<span>" + e(b) + "</span></li>"; }).join("") + "</ul>";
      }
      if ((p.cards || []).length) {
        h += '<div class="ofx-content-section__cards">' + p.cards.map(function (c) {
          return '<article class="ofx-content-section__card"><span class="ofx-content-section__card-icon">' + OFX.icon(c.icon || "file-text") + "</span>" +
            '<h3 class="ofx-content-section__card-title">' + e(c.title) + '</h3><p class="ofx-content-section__card-text">' + e(c.text) + "</p></article>";
        }).join("") + "</div>";
      }
      if (p.closing) h += '<p class="ofx-content-section__closing">' + e(p.closing) + "</p>";
      if (p.callout) h += '<div class="ofx-content-section__callout">' + OFX.icon("life-buoy") + '<div><h3 class="ofx-content-section__callout-title">' + e(p.callout.title) + "</h3><p>" + e(p.callout.text) + "</p></div></div>";
      return h + "</section>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "content-section", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

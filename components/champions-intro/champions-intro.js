/*!
 * Web part: champions-intro — "What is a Change Champion?" explainer panel.
 * Static content — edit the props, no list needed.
 * Props: title, text, bullets (array of strings), showViewAll (link to the Change Champions page), viewAllLabel
 */
(function () {
  "use strict";
  var def = {
    defaults: {
      title: "What is a Change Champion?",
      text: "Change Champions are trusted colleagues in every division who act as the bridge between the program and their teams. They share updates, gather feedback, help colleagues prepare for training and support them during go-live.",
      bullets: ["Share program news with your team", "Collect questions and feedback", "Promote training completion", "Support colleagues at go-live"],
      showViewAll: false, viewAllLabel: "Meet the Change Champions",
    },
    render: function (inst) {
      var e = OFX.esc, p = inst.props;
      return '<div class="ofx-champions-intro__panel"><h2 class="ofx-champions-intro__title">' + e(p.title) + '</h2><p class="ofx-champions-intro__text">' + e(p.text) + "</p>" +
        '<ul class="ofx-champions-intro__list">' + (p.bullets || []).map(function (b) { return "<li>" + OFX.icon("check", "ofx-icon--sm") + e(b) + "</li>"; }).join("") + "</ul>" +
        (p.showViewAll ? '<a class="ofx-btn ofx-btn--primary ofx-champions-intro__cta" href="' + OFX.url("champions") + '">' + e(p.viewAllLabel) + " " + OFX.icon("arrow-right", "ofx-icon--sm ofx-champions-intro__cta-icon") + "</a>" : "") + "</div>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "champions-intro", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

/*!
 * Web part: survey-list — survey cards showing open / closed / completed-by-me.
 * SharePoint lists: Surveys (+ SurveyResponses)
 * Props: none
 */
(function () {
  "use strict";
  var def = {
    defaults: { restricted: true },
    watch: ["survey-submissions"],
    load: function () { return OFX.services.getSurveys(); },
    render: function (inst) {
      var e = OFX.esc, subs = OFX.storage.read(OFX.storage.keys.surveySubmissions, {});
      if (!inst.data.length) return OFX.ui.empty("No surveys available.");
      return '<div class="ofx-grid" data-cols="3">' + inst.data.map(function (s) {
        var done = (subs[String(s.Id)] || []).length > 0, open = s.Status === "Open" && !done;
        return '<article class="ofx-survey-list__card"><div class="ofx-survey-list__top">' + OFX.icon("clipboard-list", "ofx-survey-list__icon") +
          OFX.ui.badge(done ? "Completed by me" : s.Status, done ? "teal" : s.Status === "Open" ? "success" : "muted") + "</div>" +
          '<h3 class="ofx-survey-list__title">' + e(s.Title) + '</h3><p class="ofx-survey-list__desc">' + e(s.Description) + "</p>" +
          '<p class="ofx-survey-list__meta">' + s.Questions.length + " questions · Closes " + e(OFX.formatDate(s.Deadline)) + "</p>" +
          '<a class="' + OFX.cx("ofx-btn ofx-survey-list__btn", open ? "ofx-btn--primary" : "ofx-btn--outline") + '" href="' + OFX.url("surveyDetail", { id: s.Id }) + '">' + (open ? "Take survey" : "View results") + "</a></article>";
      }).join("") + "</div>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "survey-list", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

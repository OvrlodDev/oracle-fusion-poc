/*!
 * Web part: survey-detail — take a survey (?id=1), then see the thank-you and results preview.
 * Question types: single, multiple, rating, likert, text.
 * SharePoint lists: Surveys (+ SurveyResponses write)
 * Props: showResults
 */
(function () {
  "use strict";
  var LIKERT = ["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"];

  function isEmpty(v) { return v === undefined || v === "" || (Array.isArray(v) && v.length === 0); }

  function questionInput(inst, q) {
    var e = OFX.esc, v = inst.state.answers[q.id], name = inst.id(q.id);
    switch (q.type) {
      case "single":
        return '<div class="ofx-survey-detail__options">' + (q.options || []).map(function (o, k) {
          return '<label class="ofx-survey-detail__option"><input type="radio" id="' + name + "-" + k + '" name="' + name + '" value="' + e(o) + '" data-change="answer" data-q="' + q.id + '"' + (v === o ? " checked" : "") + ">" + e(o) + "</label>";
        }).join("") + "</div>";
      case "multiple":
        var arr = Array.isArray(v) ? v : [];
        return '<div class="ofx-survey-detail__options">' + (q.options || []).map(function (o, k) {
          return '<label class="ofx-survey-detail__option"><input type="checkbox" id="' + name + "-" + k + '" name="' + name + '" value="' + e(o) + '" data-change="answer-multi" data-q="' + q.id + '"' + (arr.indexOf(o) > -1 ? " checked" : "") + ">" + e(o) + "</label>";
        }).join("") + "</div>";
      case "rating":
        var n = typeof v === "number" ? v : 0;
        return '<div class="ofx-survey-detail__stars" role="radiogroup" aria-label="Rating">' + [1, 2, 3, 4, 5].map(function (s) {
          return '<button type="button" id="' + inst.id(q.id + "-star" + s) + '" role="radio" aria-checked="' + (n === s) + '" aria-label="' + s + " star" + (s > 1 ? "s" : "") + '" class="' + OFX.cx("ofx-survey-detail__star", s <= n && "is-on") + '" data-action="rate" data-q="' + q.id + '" data-value="' + s + '">' + OFX.icon("star") + "</button>";
        }).join("") + "</div>";
      case "likert":
        return '<div class="ofx-survey-detail__likert">' + LIKERT.map(function (o, k) {
          return '<label class="ofx-survey-detail__option ofx-survey-detail__option--stacked"><input type="radio" id="' + name + "-" + k + '" name="' + name + '" value="' + e(o) + '" data-change="answer" data-q="' + q.id + '"' + (v === o ? " checked" : "") + ">" + e(o) + "</label>";
        }).join("") + "</div>";
      default:
        return '<textarea class="ofx-textarea" rows="4" id="' + name + '" aria-label="' + e(q.label) + '" data-input="answer" data-q="' + q.id + '">' + e(typeof v === "string" ? v : "") + "</textarea>";
    }
  }

  function results(survey, submissions) {
    var e = OFX.esc;
    var chartable = survey.Questions.filter(function (q) { return q.type !== "text"; });
    return '<section class="ofx-survey-detail__results">' + OFX.ui.sectionHeader("Results preview", submissions.length + " response(s) on this device") +
      (submissions.length === 0 ? OFX.ui.empty("No responses yet.") : '<div class="ofx-grid" data-cols="2">' + chartable.map(function (q) {
        var opts = q.type === "rating" ? ["1", "2", "3", "4", "5"] : q.type === "likert" ? LIKERT : q.options || [];
        var counts = opts.map(function (o) {
          return submissions.filter(function (s) { var v = s[q.id]; return Array.isArray(v) ? v.indexOf(o) > -1 : String(v) === o; }).length;
        });
        var max = Math.max.apply(null, [1].concat(counts));
        return '<div class="ofx-panel"><p class="ofx-survey-detail__rq">' + e(q.label) + '</p><ul class="ofx-survey-detail__bars">' + opts.map(function (o, i) {
          return '<li><span class="ofx-survey-detail__bar-label">' + e(q.type === "rating" ? o + " ★" : o) + '</span><span class="ofx-survey-detail__bar"><span style="width:' + (counts[i] / max) * 100 + '%"></span></span><span class="ofx-survey-detail__bar-count">' + counts[i] + "</span></li>";
        }).join("") + "</ul></div>";
      }).join("") + "</div>") + "</section>";
  }

  var def = {
    defaults: { showResults: true, restricted: true, loadingHeight: 20 },
    state: function () { return { answers: {}, errors: {} }; },
    watch: ["survey-submissions"],
    load: function () { return OFX.services.getSurveyById(OFX.query("id")).then(function (s) { return { survey: s }; }); },
    render: function (inst) {
      var e = OFX.esc, survey = inst.data.survey, st = inst.state;
      if (!survey) return OFX.ui.empty("", "Survey not found");
      var mine = OFX.storage.read(OFX.storage.keys.surveySubmissions, {})[String(survey.Id)] || [];
      var done = mine.length > 0, closed = survey.Status === "Closed";
      var top;
      if (done) {
        top = '<div class="ofx-panel ofx-survey-detail__thanks">' + OFX.icon("check-circle", "ofx-survey-detail__thanks-icon") + '<h2 class="ofx-survey-detail__thanks-title">Thank you!</h2>' +
          '<p class="ofx-muted">Your response to “' + e(survey.Title) + "” has been recorded. You can't submit this survey again.</p>" +
          '<a class="ofx-btn ofx-btn--outline" href="' + OFX.url("surveys") + '">Back to surveys</a></div>';
      } else if (closed) {
        top = OFX.ui.empty("", "This survey is closed");
      } else {
        top = '<form class="ofx-survey-detail__form" data-submit="submit" novalidate>' + survey.Questions.map(function (q, i) {
          var err = !!st.errors[q.id];
          return '<fieldset id="' + inst.id("fs-" + q.id) + '" class="' + OFX.cx("ofx-survey-detail__q", err && "has-error") + '"' + (err ? ' aria-invalid="true"' : "") + '><legend class="ofx-sr-only">' + e(q.label) + "</legend>" +
            '<p class="ofx-survey-detail__label">' + (i + 1) + ". " + e(q.label) + (q.required ? '<span class="ofx-survey-detail__req"> *</span>' : "") + "</p>" +
            '<div class="ofx-survey-detail__input">' + questionInput(inst, q) + "</div>" +
            (err ? '<p class="ofx-survey-detail__error" role="alert">This question is required.</p>' : "") + "</fieldset>";
        }).join("") + '<button type="submit" class="ofx-btn ofx-btn--primary ofx-btn--lg">Submit survey</button></form>';
      }
      return '<div class="ofx-survey-detail__wrap">' + top + (inst.props.showResults && (done || closed) ? results(survey, mine) : "") + "</div>";
    },
    actions: {
      answer: function (inst, el) { setAnswer(inst, el.getAttribute("data-q"), el.value); },
      "answer-multi": function (inst, el) {
        var q = el.getAttribute("data-q"), arr = (inst.state.answers[q] || []).slice();
        if (el.checked) arr.push(el.value); else arr = arr.filter(function (x) { return x !== el.value; });
        setAnswer(inst, q, arr);
      },
      rate: function (inst, el) { setAnswer(inst, el.getAttribute("data-q"), Number(el.getAttribute("data-value")), true); },
      submit: function (inst) {
        var survey = inst.data.survey, errs = {};
        survey.Questions.forEach(function (q) { if (q.required && isEmpty(inst.state.answers[q.id])) errs[q.id] = true; });
        inst.setState({ errors: errs });
        var first = Object.keys(errs)[0];
        if (first) {
          var fs = document.getElementById(inst.id("fs-" + first));
          if (fs) fs.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }
        var answers = inst.state.answers;
        OFX.storage.update(OFX.storage.keys.surveySubmissions, {}, function (p) {
          var n = Object.assign({}, p), k = String(survey.Id);
          n[k] = (n[k] || []).concat([answers]);
          return n;
        });
        OFX.toast("Survey submitted — thank you!");
        window.scrollTo({ top: 0, behavior: "smooth" });
      },
    },
  };

  function setAnswer(inst, q, value, forceRender) {
    inst.state.answers[q] = value;
    var hadError = inst.state.errors[q];
    inst.state.errors[q] = false;
    if (hadError || forceRender) inst.render();
  }

  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "survey-detail", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

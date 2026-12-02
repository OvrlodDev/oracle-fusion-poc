/*!
 * Web part: program-overview — introductory paragraphs about the program.
 *   variant "full" (default): every overview paragraph, for the About page.
 *   variant "summary": home-page teaser — headline, first paragraph, module chips, key figures,
 *   objective highlights and a link to the About page.
 * SharePoint lists: AboutContent (Overview; summary also reads Objectives, Scope) + ProgramInfo (summary)
 * Props: title, variant, headline, maxObjectives, ctaLabel
 */
(function () {
  "use strict";
  var e = function (v) { return OFX.esc(v); };

  function summary(inst) {
    var p = inst.props, about = inst.data.about, info = inst.data.program;
    var fact = function (value, label) { return '<div class="ofx-program-overview__fact"><p class="ofx-program-overview__fact-value">' + e(value) + '</p><p class="ofx-program-overview__fact-label">' + e(label) + "</p></div>"; };
    var objectives = about.Objectives.slice(0, Number(p.maxObjectives) || 3);
    return '<section class="ofx-program-overview__summary">' +
      '<div class="ofx-program-overview__intro">' +
        '<p class="ofx-program-overview__eyebrow">' + OFX.icon("info", "ofx-icon--sm") + e(p.title) + "</p>" +
        '<h2 class="ofx-program-overview__headline">' + e(p.headline) + "</h2>" +
        '<p class="ofx-program-overview__lead">' + e(about.Overview[0]) + "</p>" +
        '<ul class="ofx-program-overview__modules" aria-label="Modules in scope">' + about.Scope.map(function (s) { return "<li>" + e(s.Module) + "</li>"; }).join("") + "</ul>" +
        '<a class="ofx-btn ofx-btn--primary ofx-btn--lg ofx-program-overview__cta" href="' + OFX.url("about") + '">' + e(p.ctaLabel) + " " + OFX.icon("arrow-right", "ofx-icon--sm ofx-program-overview__cta-icon") + "</a>" +
      "</div>" +
      '<div class="ofx-program-overview__facts">' +
        '<div class="ofx-program-overview__progress"><div class="ofx-program-overview__progress-head"><span>Overall progress</span><strong>' + info.PercentComplete + "%</strong></div>" +
          '<div class="ofx-program-overview__bar" role="progressbar" aria-label="Overall progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + info.PercentComplete + '"><span style="width:' + info.PercentComplete + '%"></span></div></div>' +
        '<div class="ofx-program-overview__fact-grid">' + fact(OFX.formatDate(info.GoLiveDate), "Planned go-live") + fact(info.ModulesCount, "Fusion modules") + fact(info.ChampionsCount, "Change champions") + "</div>" +
      "</div>" +
      '<ul class="ofx-program-overview__objectives">' + objectives.map(function (o) {
        return '<li class="ofx-program-overview__objective"><span class="ofx-program-overview__objective-icon">' + OFX.icon(o.Icon) + "</span>" +
          '<div><p class="ofx-program-overview__objective-title">' + e(o.Title) + '</p><p class="ofx-program-overview__objective-desc">' + e(o.Description) + "</p></div></li>";
      }).join("") + "</ul>" +
      "</section>";
  }

  var def = {
    defaults: { title: "Program overview", variant: "full", headline: "One Bank. One Platform. Transforming together.", maxObjectives: 3, ctaLabel: "Learn more about the program" },
    load: function (inst) {
      if (inst.props.variant !== "summary") return OFX.services.getAbout();
      return Promise.all([OFX.services.getAbout(), OFX.services.getProgramInfo()]).then(function (r) { return { about: r[0], program: r[1] }; });
    },
    render: function (inst) {
      if (inst.props.variant === "summary") return summary(inst);
      var a = inst.data, e2 = OFX.esc;
      var list = function (items, icon) { return '<ul class="ofx-program-overview__list">' + items.map(function (i) { return "<li>" + OFX.icon(icon, "ofx-icon--sm") + "<span>" + e2(i) + "</span></li>"; }).join("") + "</ul>"; };
      var note = function (t) { return t ? '<p class="ofx-program-overview__note">' + e2(t) + "</p>" : ""; };
      var card = function (c, icon, withTitle) {
        return '<div class="ofx-program-overview__card"><h3 class="ofx-program-overview__h">' + e2(c.Heading) + "</h3><p>" + e2(c.Intro) + "</p>" +
          (c.ListTitle ? '<p class="ofx-program-overview__list-title">' + e2(c.ListTitle) + "</p>" : "") + list(c.Items, icon) + note(c.Note) + "</div>";
      };
      return '<section class="ofx-program-overview__wrap">' + OFX.ui.sectionHeader(inst.props.title) +
        '<div class="ofx-program-overview__blocks">' + a.OverviewBlocks.map(function (b) {
          return '<div><h3 class="ofx-program-overview__h">' + e2(b.Heading) + "</h3><p>" + e2(b.Text) + "</p></div>";
        }).join("") + "</div>" +
        '<div class="ofx-program-overview__cards">' + card(a.Why, "check-circle") + card(a.EmployeeImpact, "check-circle") + card(a.NotChanging, "check-circle") + "</div>" +
        '<p class="ofx-program-overview__closing">' + e2(a.Closing) + "</p></section>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "program-overview", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

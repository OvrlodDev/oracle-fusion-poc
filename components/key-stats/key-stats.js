/*!
 * Web part: key-stats — "Program at a glance": go-live countdown, progress and key figures.
 * SharePoint lists: ProgramInfo, KeyStats
 * Props: title, maxItems, showViewAll
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "Program at a glance", maxItems: 4, showViewAll: true },
    load: function () {
      return Promise.all([OFX.services.getProgramInfo(), OFX.services.getKeyStats()]).then(function (r) { return { program: r[0], stats: r[1] }; });
    },
    render: function (inst) {
      var e = OFX.esc, p = inst.props, prog = inst.data.program;
      return '<section aria-label="' + e(p.title) + '">' +
        OFX.ui.sectionHeader(p.title, "", p.showViewAll ? OFX.ui.viewAll("milestones", "View timeline") : "") +
        '<div class="ofx-key-stats__panel">' +
        '<div class="ofx-key-stats__countdown"><p class="ofx-key-stats__eyebrow">' + OFX.icon("calendar-clock", "ofx-icon--sm") + " Go-Live in</p>" +
        '<p class="ofx-key-stats__days">' + OFX.daysUntil(prog.GoLiveDate) + "<span>days</span></p>" +
        '<p class="ofx-key-stats__target">Target: ' + e(OFX.formatLongDate(prog.GoLiveDate)) + "</p>" +
        '<div class="ofx-key-stats__progress"><div class="ofx-key-stats__progress-label"><span>Overall progress</span><strong>' + prog.PercentComplete + "%</strong></div>" +
        OFX.ui.progress(prog.PercentComplete, "Overall program progress") + "</div></div>" +
        '<dl class="ofx-key-stats__figures">' + inst.data.stats.slice(0, p.maxItems).map(function (s) {
          return '<div class="ofx-key-stats__figure">' + OFX.icon(s.Icon, "ofx-key-stats__icon") + '<dd class="ofx-key-stats__value">' + e(s.Value) + '</dd><dt class="ofx-key-stats__label">' + e(s.Label) + "</dt></div>";
        }).join("") + "</dl></div></section>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "key-stats", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

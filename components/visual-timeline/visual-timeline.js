/*!
 * Web part: visual-timeline — phase progress cards + filterable milestone timeline.
 * SharePoint list: Milestones
 * Props: phases (array, order of the progress cards), showFilters
 */
(function () {
  "use strict";
  var STATUSES = ["Completed", "In Progress", "Upcoming", "Delayed"];
  var DOT = { Completed: ["check-circle", "is-completed"], "In Progress": ["clock", "is-progress"], Upcoming: ["circle", "is-upcoming"], Delayed: ["alert-triangle", "is-delayed"] };
  var WEIGHT = { Completed: 1, "In Progress": 0.5, Delayed: 0.4, Upcoming: 0 };

  var def = {
    defaults: { phases: ["Mobilize", "Design", "Build", "Test", "Deploy", "Hypercare"], showFilters: true },
    state: function () { return { status: "all", phase: "all" }; },
    load: function () { return OFX.services.getMilestones(); },
    render: function (inst) {
      var e = OFX.esc, p = inst.props, s = inst.state, ms = inst.data;
      var progress = p.phases.map(function (ph) {
        var list = ms.filter(function (m) { return m.Phase === ph; });
        var pct = list.length ? (list.reduce(function (t, m) { return t + WEIGHT[m.Status]; }, 0) / list.length) * 100 : 0;
        return '<div class="ofx-visual-timeline__phase"><p class="ofx-visual-timeline__phase-name">' + e(ph) + '</p><p class="ofx-visual-timeline__phase-pct">' + Math.round(pct) + "% complete</p>" + OFX.ui.progress(pct, ph + " progress") + "</div>";
      }).join("");
      var filtered = ms.filter(function (m) { return (s.status === "all" || m.Status === s.status) && (s.phase === "all" || m.Phase === s.phase); });
      var filters = p.showFilters ? '<div class="ofx-visual-timeline__filters">' +
        '<select class="ofx-select" aria-label="Filter by status" data-change="status">' + OFX.ui.options(STATUSES, s.status, "All statuses") + "</select>" +
        '<select class="ofx-select" aria-label="Filter by phase" data-change="phase">' + OFX.ui.options(p.phases, s.phase, "All phases") + "</select></div>" : "";
      var list = filtered.length ? '<ol class="ofx-visual-timeline__list">' + filtered.map(function (m) {
        var dot = DOT[m.Status];
        return '<li class="ofx-visual-timeline__item"><span class="' + OFX.cx("ofx-visual-timeline__dot", dot[1]) + '">' + OFX.icon(dot[0], "ofx-icon--sm") + "</span>" +
          '<div class="ofx-visual-timeline__card"><div class="ofx-visual-timeline__meta"><span class="ofx-visual-timeline__tag">' + e(m.Phase) + "</span>" + OFX.ui.statusBadge(m.Status) +
          '<span class="ofx-visual-timeline__dates">' + e(OFX.formatDate(m.StartDate)) + " – " + e(OFX.formatDate(m.EndDate)) + "</span></div>" +
          '<h3 class="ofx-visual-timeline__title">' + e(m.Title) + '</h3><p class="ofx-visual-timeline__desc">' + e(m.Description) + "</p></div></li>";
      }).join("") + "</ol>" : OFX.ui.empty("No milestones match these filters.");
      return '<div class="ofx-visual-timeline__wrap"><div class="ofx-visual-timeline__phases">' + progress + "</div>" + filters + list + "</div>";
    },
    actions: {
      status: function (inst, el) { inst.setState({ status: el.value }); },
      phase: function (inst, el) { inst.setState({ phase: el.value }); },
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "visual-timeline", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

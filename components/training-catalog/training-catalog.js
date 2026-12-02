/*!
 * Web part: training-catalog — filterable course cards; users mark courses complete.
 * SharePoint lists: TrainingCourses (+ TrainingCompletions for the "completed" flag)
 * Props: title
 */
(function () {
  "use strict";
  var FORMAT_ICON = { eLearning: "book-open", Classroom: "users", Video: "play-circle", Guide: "file-text" };

  var def = {
    defaults: { title: "Training catalog" },
    state: function () { return { mod: "all", fmt: "all" }; },
    watch: ["training-completed"],
    load: function () { return OFX.services.getCourses(); },
    render: function (inst) {
      var e = OFX.esc, s = inst.state, allCourses = inst.data;
      // Only Guide and Video courses are shown; the module list still comes from ALL courses.
      var courses = allCourses.filter(function (c) { return c.Format === "Guide" || c.Format === "Video"; });
      var done = OFX.storage.read(OFX.storage.keys.trainingDone, []);
      var modules = OFX.uniq(allCourses.map(function (c) { return c.Module; }));
      var formats = OFX.uniq(courses.map(function (c) { return c.Format; }));
      var filtered = courses.filter(function (c) { return (s.mod === "all" || c.Module === s.mod) && (s.fmt === "all" || c.Format === s.fmt); });
      var pct = courses.length ? (done.length / courses.length) * 100 : 0;

      return "<section>" + (inst.props.title ? OFX.ui.sectionHeader(inst.props.title) : "") +
        '<div class="ofx-training-catalog__toolbar"><div class="ofx-training-catalog__mine"><p class="ofx-training-catalog__mine-title">My learning progress</p>' +
        '<p class="ofx-training-catalog__mine-sub">' + done.length + " of " + courses.length + " courses completed</p>" + OFX.ui.progress(pct, "My learning progress") + "</div>" +
        '<div class="ofx-training-catalog__filters"><select class="ofx-select" aria-label="Filter by module" data-change="mod">' + OFX.ui.options(modules, s.mod, "All modules") + "</select>" +
        '<select class="ofx-select" aria-label="Filter by format" data-change="fmt">' + OFX.ui.options(formats, s.fmt, "All formats") + "</select></div></div>" +
        (filtered.length ? '<div class="ofx-grid" data-cols="3">' + filtered.map(function (c) {
          var isDone = done.indexOf(c.Id) > -1, sw = inst.id("done-" + c.Id);
          return '<article class="' + OFX.cx("ofx-training-catalog__card", isDone && "is-done") + '"><div class="ofx-training-catalog__top"><span class="ofx-training-catalog__icon">' + OFX.icon(FORMAT_ICON[c.Format]) + "</span>" +
            (isDone ? '<span class="ofx-training-catalog__check" aria-label="Completed" role="img">' + OFX.icon("check-circle") + "</span>" : "") + "</div>" +
            '<h3 class="ofx-training-catalog__title">' + e(c.Title) + '</h3><p class="ofx-training-catalog__desc">' + e(c.Description) + "</p>" +
            '<div class="ofx-training-catalog__badges">' + OFX.ui.badge(c.Module, "teal") + OFX.ui.badge(c.Format, "muted") + OFX.ui.badge(c.Level, "outline") + "</div>" +
            '<div class="ofx-training-catalog__foot"><span>' + OFX.icon("clock", "ofx-icon--sm") + e(c.Duration) + '</span><a href="' + e(c.Link) + '" target="_blank" rel="noreferrer">Open ' + OFX.icon("external-link", "ofx-icon--sm") + "</a></div>" +
            '<label class="ofx-training-catalog__toggle" for="' + sw + '">Mark as completed<input type="checkbox" class="ofx-switch" id="' + sw + '" data-change="toggle" data-id="' + c.Id + '"' + (isDone ? " checked" : "") + ' aria-label="Mark ' + e(c.Title) + ' as completed"></label></article>';
        }).join("") + "</div>" : OFX.ui.empty("No courses match these filters.")) + "</section>";
    },
    actions: {
      mod: function (inst, el) { inst.setState({ mod: el.value }); },
      fmt: function (inst, el) { inst.setState({ fmt: el.value }); },
      toggle: function (inst, el) {
        var id = Number(el.getAttribute("data-id")), on = el.checked;
        OFX.storage.update(OFX.storage.keys.trainingDone, [], function (prev) {
          return on ? OFX.uniq(prev.concat([id])) : prev.filter(function (x) { return x !== id; });
        });
        OFX.toast(on ? "Marked as completed" : "Marked as not completed");
      },
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "training-catalog", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

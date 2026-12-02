/*!
 * Web part: learning-paths — role-based paths with per-path progress.
 * Updates live when a course is marked complete in the training-catalog web part.
 * SharePoint lists: LearningPaths, TrainingCourses (+ TrainingCompletions)
 * Props: title, subtitle
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "Learning paths by role", subtitle: "Follow the path that matches your role" },
    watch: ["training-completed"],
    load: function () {
      return Promise.all([OFX.services.getLearningPaths(), OFX.services.getCourses()]).then(function (r) { return { paths: r[0], courses: r[1] }; });
    },
    render: function (inst) {
      var e = OFX.esc, done = OFX.storage.read(OFX.storage.keys.trainingDone, []);
      var byId = {};
      inst.data.courses.forEach(function (c) { byId[c.Id] = c; });
      return "<section>" + OFX.ui.sectionHeader(inst.props.title, inst.props.subtitle) + '<div class="ofx-grid" data-cols="4">' +
        inst.data.paths.map(function (path) {
          var items = path.CourseIds.map(function (id) { return byId[id]; }).filter(Boolean);
          var count = items.filter(function (c) { return done.indexOf(c.Id) > -1; }).length;
          return '<div class="ofx-learning-paths__card"><h3 class="ofx-learning-paths__title">' + e(path.Title) + '</h3><p class="ofx-learning-paths__desc">' + e(path.Description) + "</p>" +
            '<ol class="ofx-learning-paths__steps">' + items.map(function (c, i) {
              return '<li><span class="' + OFX.cx("ofx-learning-paths__num", done.indexOf(c.Id) > -1 && "is-done") + '">' + (i + 1) + "</span><span>" + e(c.Title) + "</span></li>";
            }).join("") + "</ol>" +
            '<div class="ofx-learning-paths__progress"><p>' + count + "/" + items.length + " done</p>" + OFX.ui.progress(items.length ? (count / items.length) * 100 : 0, path.Title + " progress") + "</div></div>";
        }).join("") + "</div></section>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "learning-paths", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

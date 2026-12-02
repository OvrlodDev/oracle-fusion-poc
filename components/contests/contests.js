/*!
 * Web part: contests — active contests with a live countdown; "Enter contest" opens the contest detail page.
 * SharePoint lists: Contests (+ ContestEntries)
 * Props: title
 */
(function () {
  "use strict";
  function countdown(deadline) {
    var ms = Math.max(0, new Date(deadline).getTime() - Date.now());
    var p = function (n) { return (n < 10 ? "0" : "") + n; };
    return Math.floor(ms / 86400000) + "d " + p(Math.floor(ms / 3600000) % 24) + "h " + p(Math.floor(ms / 60000) % 60) + "m " + p(Math.floor(ms / 1000) % 60) + "s";
  }

  var def = {
    defaults: { title: "Active contests", restricted: true },
    watch: ["contest-entries"],
    load: function () { return OFX.services.getContests(); },
    render: function (inst) {
      var e = OFX.esc, entered = OFX.storage.read(OFX.storage.keys.contestEntries, []);
      return "<section>" + OFX.ui.sectionHeader(inst.props.title) + '<div class="ofx-grid" data-cols="3">' +
        inst.data.map(function (c) {
          var done = entered.indexOf(c.Id) > -1;
          return '<article class="ofx-contests__card"><h3 class="ofx-contests__title">' + e(c.Title) + '</h3><p class="ofx-contests__desc">' + e(c.Description) + "</p>" +
            '<p class="ofx-contests__prize">' + OFX.icon("gift", "ofx-icon--sm") + e(c.Prize) + "</p>" +
            '<p class="ofx-contests__time">' + OFX.icon("hourglass", "ofx-icon--sm") + '<span class="ofx-contests__countdown" data-deadline="' + e(c.Deadline) + '">' + countdown(c.Deadline) + "</span></p>" +
            '<a class="' + OFX.cx("ofx-btn ofx-contests__btn", done ? "ofx-btn--secondary" : "ofx-btn--teal") + '" href="' + OFX.url("contestDetail", { id: c.Id }) + '">' + (done ? "Entered ✓ · View details" : "Enter contest") + "</a></article>";
        }).join("") + "</div></section>";
    },
    init: function (inst) {
      // Tick the countdowns in place every second (no re-render).
      var t = setInterval(function () {
        if (!document.contains(inst.el)) return clearInterval(t);
        Array.prototype.forEach.call(inst.el.querySelectorAll("[data-deadline]"), function (s) { s.textContent = countdown(s.getAttribute("data-deadline")); });
      }, 1000);
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "contests", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

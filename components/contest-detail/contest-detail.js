/*!
 * Web part: contest-detail — one contest, read from the page URL (?id=1): prize, live countdown,
 * details, rules and an "Enter contest" button.
 * SharePoint lists: Contests (+ ContestEntries write)
 * Props: backLabel
 */
(function () {
  "use strict";
  function countdown(deadline) {
    var ms = Math.max(0, new Date(deadline).getTime() - Date.now());
    var p = function (n) { return (n < 10 ? "0" : "") + n; };
    return Math.floor(ms / 86400000) + "d " + p(Math.floor(ms / 3600000) % 24) + "h " + p(Math.floor(ms / 60000) % 60) + "m " + p(Math.floor(ms / 1000) % 60) + "s";
  }
  var isClosed = function (c) { return new Date(c.Deadline).getTime() <= Date.now(); };

  var def = {
    defaults: { backLabel: "Back to Games & Contests", restricted: true, loadingHeight: 24 },
    watch: ["contest-entries"],
    load: function () { return OFX.services.getContestById(OFX.query("id")).then(function (item) { return { item: item }; }); },
    render: function (inst) {
      var e = OFX.esc, c = inst.data.item;
      if (!c) return OFX.ui.empty("", "Contest not found");
      var entered = OFX.storage.read(OFX.storage.keys.contestEntries, []).indexOf(c.Id) > -1, closed = isClosed(c);
      var label = entered ? "Entered ✓" : closed ? "Contest closed" : "Enter contest";
      return '<div class="ofx-contest-detail__panel">' +
        '<div class="ofx-contest-detail__facts">' +
          '<div class="ofx-contest-detail__fact">' + OFX.icon("gift", "ofx-contest-detail__fact-icon") + '<div><p class="ofx-contest-detail__fact-label">Prize</p><p class="ofx-contest-detail__fact-value">' + e(c.Prize) + "</p></div></div>" +
          '<div class="ofx-contest-detail__fact">' + OFX.icon("calendar-days", "ofx-contest-detail__fact-icon") + '<div><p class="ofx-contest-detail__fact-label">Closes</p><p class="ofx-contest-detail__fact-value">' + e(OFX.formatDate(c.Deadline)) + "</p></div></div>" +
          '<div class="ofx-contest-detail__fact">' + OFX.icon("hourglass", "ofx-contest-detail__fact-icon ofx-contest-detail__fact-icon--warn") + '<div><p class="ofx-contest-detail__fact-label">Time left</p><p class="ofx-contest-detail__fact-value ofx-contest-detail__countdown" data-deadline="' + e(c.Deadline) + '">' + countdown(c.Deadline) + "</p></div></div>" +
        "</div>" +
        '<div class="ofx-contest-detail__body">' +
          (c.Details ? '<p class="ofx-contest-detail__details">' + e(c.Details) + "</p>" : "") +
          (c.Rules && c.Rules.length ? '<h2 class="ofx-contest-detail__heading">How it works</h2><ul class="ofx-contest-detail__rules">' +
            c.Rules.map(function (r) { return "<li>" + OFX.icon("check", "ofx-icon--sm") + e(r) + "</li>"; }).join("") + "</ul>" : "") +
          '<div class="ofx-contest-detail__actions">' +
            '<button type="button" class="' + OFX.cx("ofx-btn ofx-btn--lg", entered || closed ? "ofx-btn--secondary" : "ofx-btn--teal") + '" data-action="enter"' + (entered || closed ? " disabled" : "") + ">" + (entered || closed ? "" : OFX.icon("send") + " ") + label + "</button>" +
            '<a class="ofx-btn ofx-btn--outline ofx-btn--lg" href="' + OFX.url("games") + '">' + OFX.icon("arrow-left", "ofx-contest-detail__back-icon") + " " + e(inst.props.backLabel) + "</a>" +
          "</div>" +
          '<p class="ofx-contest-detail__status" aria-live="polite">' + (entered ? "You're in. Winners are announced on the microsite after the deadline." : "") + "</p>" +
        "</div></div>";
    },
    init: function (inst) {
      // Tick the countdown in place every second (no re-render).
      var t = setInterval(function () {
        if (!document.contains(inst.el)) return clearInterval(t);
        var s = inst.el.querySelector("[data-deadline]");
        if (s) s.textContent = countdown(s.getAttribute("data-deadline"));
      }, 1000);
    },
    actions: {
      enter: function (inst) {
        var c = inst.data.item;
        if (!c || isClosed(c)) return;
        OFX.storage.update(OFX.storage.keys.contestEntries, [], function (p) { return OFX.uniq(p.concat([c.Id])); });
        OFX.toast("You've entered " + c.Title + ". Good luck!");
      },
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "contest-detail", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

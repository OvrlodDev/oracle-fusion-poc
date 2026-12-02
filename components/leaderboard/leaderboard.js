/*!
 * Web part: leaderboard — ranked players; the current user is always shown (even outside the top N).
 * SharePoint list: GameScores (aggregated)
 * Props: title, maxItems
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "Leaderboard", maxItems: 10, restricted: true },
    watch: ["game-scores", "role"],
    load: function () { return OFX.services.getLeaderboard(); },
    render: function (inst) {
      var e = OFX.esc, max = Number(inst.props.maxItems) || 10, me = OFX.gameScores.me();
      var entries = me.score > 0 ? inst.data.concat([me]) : inst.data.slice();
      var ranked = entries.slice().sort(function (a, b) { return b.score - a.score; }).map(function (x, i) { return Object.assign({}, x, { rank: i + 1 }); });
      var rows = ranked.slice(0, max);
      var mine = ranked.filter(function (x) { return x.isCurrentUser; })[0];
      if (mine && mine.rank > max) rows.push(mine);
      return '<div class="ofx-panel"><h2 class="ofx-leaderboard__title">' + OFX.icon("trophy", "ofx-leaderboard__trophy") + e(inst.props.title) + '</h2><ol class="ofx-leaderboard__list">' +
        rows.map(function (x) {
          var i = x.rank - 1;
          return '<li class="' + OFX.cx("ofx-leaderboard__row", x.isCurrentUser ? "is-me" : i < 3 && "is-top") + '"><span class="' + OFX.cx("ofx-leaderboard__rank", i === 0 ? "is-first" : i < 3 && "is-podium") + '">' + x.rank + "</span>" +
            '<span class="ofx-leaderboard__name">' + e(x.name) + (x.isCurrentUser ? " (you)" : "") + '</span><span class="ofx-leaderboard__org">' + e(x.organisation) + '</span><span class="ofx-leaderboard__score">' + x.score + "</span></li>";
        }).join("") + "</ol></div>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "leaderboard", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

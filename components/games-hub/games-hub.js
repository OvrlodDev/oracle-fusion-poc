/*!
 * Web part: games-hub — game tiles with the user's best score.
 * SharePoint lists: Games (+ GameScores)
 * Props: title, subtitle
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "Games", subtitle: "Learn about Oracle Fusion while you play", restricted: true },
    watch: ["game-scores", "role"],
    load: function () { return OFX.services.getGames(); },
    render: function (inst) {
      var e = OFX.esc, best = OFX.gameScores.best();
      return "<section>" + OFX.ui.sectionHeader(inst.props.title, inst.props.subtitle) + '<div class="ofx-grid" data-cols="3">' +
        inst.data.map(function (g) {
          return '<a class="ofx-games-hub__tile" href="' + OFX.url("gameDetail", { gameId: g.GameId }) + '"><span class="ofx-games-hub__icon">' + OFX.icon(g.Icon, "ofx-icon--lg") + "</span>" +
            '<h3 class="ofx-games-hub__title">' + e(g.Title) + '</h3><p class="ofx-games-hub__desc">' + e(g.Description) + "</p>" +
            (best[g.GameId] !== undefined ? OFX.ui.badge("Your best: " + best[g.GameId], "teal", "ofx-games-hub__best") : "") + "</a>";
        }).join("") + "</div></section>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "games-hub", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

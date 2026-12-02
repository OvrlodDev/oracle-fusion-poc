/*!
 * Web part: game-spotlight — a quick quiz played right on the home page. On completion the score is
 * added to the leaderboard, which is then shown with a link to all games.
 * Lifecycle: intro → play → result (score + leaderboard + play again / all games).
 * SharePoint lists: QuizQuestions (+ GameScores write, aggregated GameScores read)
 * Props: title, subtitle, gameId (score is saved under this game), questionCount, seconds,
 *        leaderboardSize, viewAllLabel
 */
(function () {
  "use strict";
  var e = function (v) { return OFX.esc(v); };

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function stopTimer(inst) { if (inst.timer) { clearInterval(inst.timer); inst.timer = null; } }

  function finish(inst) {
    if (inst.state.stage !== "play") return; // guard against double-finish (timer + last answer)
    stopTimer(inst);
    var score = inst.state.correct * 10;
    inst.setState({ stage: "result", score: score });
    OFX.gameScores.add(inst.props.gameId, score);
    OFX.toast("Score of " + score + " added to the leaderboard");
  }

  function start(inst) {
    stopTimer(inst);
    var p = inst.props;
    inst.setState({ stage: "play", qs: shuffle(inst.data.quiz).slice(0, Number(p.questionCount) || 5), idx: 0, correct: 0, picked: null, left: Number(p.seconds) || 45 });
    var first = inst.el.querySelector("[data-action=answer]");
    if (first) first.focus();
    inst.timer = setInterval(function () {
      // Tick the timer in place so a running question isn't re-rendered every second.
      inst.state.left--;
      var t = inst.el.querySelector(".ofx-game-spotlight__timer");
      if (t) { t.lastChild.nodeValue = Math.max(0, inst.state.left) + "s"; t.setAttribute("aria-label", Math.max(0, inst.state.left) + " seconds left"); }
      if (inst.state.left <= 0) finish(inst);
    }, 1000);
  }

  function leaderboard(inst) {
    var max = Number(inst.props.leaderboardSize) || 5, me = OFX.gameScores.me();
    var entries = me.score > 0 ? inst.data.leaderboard.concat([me]) : inst.data.leaderboard.slice();
    var ranked = entries.sort(function (a, b) { return b.score - a.score; }).map(function (x, i) { return Object.assign({}, x, { rank: i + 1 }); });
    var rows = ranked.slice(0, max), mine = ranked.filter(function (x) { return x.isCurrentUser; })[0];
    if (mine && mine.rank > max) rows.push(mine);
    return '<div class="ofx-game-spotlight__board"><h3 class="ofx-game-spotlight__board-title">' + OFX.icon("trophy", "ofx-game-spotlight__trophy") + "Leaderboard</h3>" +
      '<ol class="ofx-game-spotlight__list">' + rows.map(function (x) {
        return '<li class="' + OFX.cx("ofx-game-spotlight__row", x.isCurrentUser ? "is-me" : x.rank <= 3 && "is-top") + '"><span class="' + OFX.cx("ofx-game-spotlight__rank", x.rank === 1 ? "is-first" : x.rank <= 3 && "is-podium") + '">' + x.rank + "</span>" +
          '<span class="ofx-game-spotlight__name">' + e(x.name) + (x.isCurrentUser ? " (you)" : "") + '</span><span class="ofx-game-spotlight__org">' + e(x.organisation) + '</span><span class="ofx-game-spotlight__points">' + x.score + "</span></li>";
      }).join("") + "</ol></div>";
  }

  var def = {
    defaults: {
      title: "Play & learn", subtitle: "A quick Oracle Fusion quiz — finish it to see where you rank",
      gameId: "quiz", questionCount: 5, seconds: 45, leaderboardSize: 5, viewAllLabel: "All games",
      restricted: true, loadingHeight: 18,
    },
    state: function () { return { stage: "intro", qs: [], idx: 0, correct: 0, picked: null, left: 0, score: 0 }; },
    watch: ["game-scores"],
    load: function () {
      return Promise.all([OFX.services.getQuizQuestions(), OFX.services.getLeaderboard()])
        .then(function (r) { return { quiz: r[0], leaderboard: r[1] }; });
    },
    render: function (inst) {
      var p = inst.props, st = inst.state, body;
      if (st.stage === "intro") {
        body = '<div class="ofx-game-spotlight__intro">' + OFX.icon("brain", "ofx-game-spotlight__intro-icon") +
          '<div><h3 class="ofx-game-spotlight__heading">Oracle Fusion Quiz</h3><p class="ofx-muted">' + e(Number(p.questionCount) || 5) + " questions · " + e(Number(p.seconds) || 45) + " seconds · 10 points per correct answer</p></div>" +
          '<button type="button" class="ofx-btn ofx-btn--primary ofx-btn--lg" data-action="start">' + OFX.icon("play") + " Start</button></div>";
      } else if (st.stage === "play") {
        var q = st.qs[st.idx];
        body = '<div class="ofx-game-spotlight__hud"><span>Question ' + (st.idx + 1) + " / " + st.qs.length + '</span><span class="ofx-game-spotlight__timer" aria-label="' + Math.max(0, st.left) + ' seconds left">' + OFX.icon("timer", "ofx-icon--sm") + Math.max(0, st.left) + "s</span></div>" +
          OFX.ui.progress((st.idx / st.qs.length) * 100, "Quiz progress") +
          '<h3 class="ofx-game-spotlight__question" id="' + inst.id("q") + '" aria-live="polite">' + e(q.question) + "</h3>" +
          '<div class="ofx-game-spotlight__answers" role="group" aria-labelledby="' + inst.id("q") + '">' + q.options.map(function (o, i) {
            var cls = st.picked !== null && i === q.answer ? "is-correct" : st.picked === i && i !== q.answer ? "is-wrong" : "";
            return '<button type="button" class="' + OFX.cx("ofx-btn ofx-btn--outline ofx-game-spotlight__answer", cls) + '" data-action="answer" data-i="' + i + '"' + (st.picked !== null ? ' aria-disabled="true"' : "") + '><span class="ofx-game-spotlight__letter">' + String.fromCharCode(65 + i) + ".</span>" + e(o) + "</button>";
          }).join("") + "</div>" +
          '<p class="ofx-sr-only" aria-live="assertive">' + (st.picked !== null ? (st.picked === q.answer ? "Correct" : "Incorrect. The answer is " + e(q.options[q.answer])) : "") + "</p>";
      } else {
        body = '<div class="ofx-game-spotlight__result"><div class="ofx-game-spotlight__summary">' + OFX.icon("party-popper", "ofx-game-spotlight__summary-icon") +
          '<p class="ofx-muted">Your score</p><p class="ofx-game-spotlight__score" aria-live="polite">' + st.score + "</p>" +
          '<p class="ofx-muted">' + st.correct + " of " + st.qs.length + " correct · added to the leaderboard</p>" +
          '<div class="ofx-game-spotlight__actions"><button type="button" class="ofx-btn ofx-btn--outline" data-action="start">' + OFX.icon("rotate-ccw") + " Play again</button>" +
          '<a class="ofx-btn ofx-btn--primary" href="' + OFX.url("games") + '">' + OFX.icon("gamepad-2") + " " + e(p.viewAllLabel) + "</a></div></div>" +
          leaderboard(inst) + "</div>";
      }
      return "<section>" + OFX.ui.sectionHeader(p.title, p.subtitle, OFX.ui.viewAll("games", p.viewAllLabel)) +
        '<div class="ofx-panel ofx-game-spotlight__card" tabindex="-1">' + body + "</div></section>";
    },
    afterRender: function (inst) {
      // Move focus to the result so keyboard / screen-reader users hear the score.
      if (inst.lastStage !== inst.state.stage) {
        if (inst.lastStage === "play" && inst.state.stage === "result") inst.el.querySelector(".ofx-game-spotlight__card").focus();
        inst.lastStage = inst.state.stage;
      }
    },
    actions: {
      start: function (inst) { start(inst); },
      answer: function (inst, el) {
        var st = inst.state;
        if (st.stage !== "play" || st.picked !== null) return;
        var picked = Number(el.getAttribute("data-i")), q = st.qs[st.idx];
        inst.setState({ picked: picked, correct: st.correct + (picked === q.answer ? 1 : 0) });
        setTimeout(function () {
          if (inst.state.stage !== "play") return;
          if (inst.state.idx + 1 >= inst.state.qs.length) finish(inst);
          else {
            inst.setState({ idx: inst.state.idx + 1, picked: null });
            var first = inst.el.querySelector("[data-action=answer]");
            if (first) first.focus();
          }
        }, 700);
      },
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "game-spotlight", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

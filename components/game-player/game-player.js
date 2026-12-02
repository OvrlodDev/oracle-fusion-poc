/*!
 * Web part: game-player — plays one game, chosen by ?gameId= in the URL (or the gameId prop).
 * Lifecycle for every game: intro → play → result → submit / play again / back.
 *
 * Games in this file (each is a self-contained function: GAMES[id](host, ctx) → cleanup):
 *   quiz · trivia · word-search · sliding-puzzle · spin-wheel · prediction
 *
 * SharePoint lists: Games, QuizQuestions, TriviaStatements (+ GameScores, Predictions write)
 * Props: gameId (optional override), predictionQuestion
 */
(function () {
  "use strict";
  var e = function (v) { return OFX.esc(v); };
  var realToday = function () { return new Date().toISOString().slice(0, 10); };
  var spinKey = function () { return OFX.storage.roleKey(OFX.storage.keys.spinLast, OFX.getUser().userType); };
  var predictionKey = function () { return OFX.storage.roleKey(OFX.storage.keys.prediction, OFX.getUser().userType); };
  var prizePoints = function (prize) { var n = parseInt(prize, 10); return isNaN(n) ? 0 : n; };

  /* =====================================================================
   * Game: quiz — 10 multiple-choice questions, 60 seconds in total
   * =================================================================== */
  function quiz(host, ctx) {
    var qs = ctx.data.quiz, seconds = 60, idx = 0, correct = 0, picked = null, left = seconds, alive = true;
    function draw() {
      var q = qs[idx];
      host.innerHTML = '<div class="ofx-panel ofx-game-player__card ofx-game-player__card--wide">' +
        '<div class="ofx-game-player__hud"><span>Question ' + (idx + 1) + " / " + qs.length + '</span><span class="ofx-game-player__timer" aria-label="' + Math.max(0, left) + ' seconds left">' + OFX.icon("timer", "ofx-icon--sm") + Math.max(0, left) + "s</span></div>" +
        OFX.ui.progress((idx / qs.length) * 100, "Quiz progress") +
        '<h2 class="ofx-game-player__question" id="' + ctx.id("quiz-q") + '" aria-live="polite">' + e(q.question) + "</h2>" +
        '<div class="ofx-game-player__answers" role="group" aria-labelledby="' + ctx.id("quiz-q") + '">' + q.options.map(function (o, i) {
          var cls = picked !== null && i === q.answer ? "is-correct" : picked === i && i !== q.answer ? "is-wrong" : "";
          return '<button type="button" class="' + OFX.cx("ofx-btn ofx-btn--outline ofx-btn--lg ofx-game-player__answer", cls) + '" data-i="' + i + '"' + (picked !== null ? ' aria-disabled="true"' : "") + '><span class="ofx-game-player__letter">' + String.fromCharCode(65 + i) + ".</span>" + e(o) + "</button>";
        }).join("") + "</div>" +
        '<p class="ofx-sr-only" aria-live="assertive">' + (picked !== null ? (picked === q.answer ? "Correct" : "Incorrect. The answer is " + e(q.options[q.answer])) : "") + "</p></div>";
    }
    function onClick(ev) {
      var b = ev.target.closest("[data-i]");
      if (!b || picked !== null) return;
      picked = Number(b.getAttribute("data-i"));
      if (picked === qs[idx].answer) correct++;
      draw();
      setTimeout(function () {
        if (!alive) return;
        if (idx + 1 >= qs.length) ctx.finish(correct * 10);
        else { idx++; picked = null; draw(); var first = host.querySelector("[data-i]"); if (first) first.focus(); }
      }, 700);
    }
    var timer = setInterval(function () {
      left--;
      var t = host.querySelector(".ofx-game-player__timer");
      if (t) { t.lastChild.nodeValue = Math.max(0, left) + "s"; t.setAttribute("aria-label", Math.max(0, left) + " seconds left"); }
      if (left <= 0) ctx.finish(correct * 10);
    }, 1000);
    host.addEventListener("click", onClick);
    draw();
    host.querySelector("[data-i]").focus();
    return function () { alive = false; clearInterval(timer); host.removeEventListener("click", onClick); };
  }

  /* =====================================================================
   * Game: trivia — rapid true/false, 30 seconds, keys T / F
   * =================================================================== */
  function trivia(host, ctx) {
    var list = ctx.data.trivia, idx = 0, score = 0, left = 30, flash = "";
    function draw() {
      host.innerHTML = '<div class="' + OFX.cx("ofx-panel ofx-game-player__card ofx-game-player__card--wide ofx-game-player__trivia", flash && "is-" + flash) + '">' +
        '<div class="ofx-game-player__hud"><span>' + (idx + 1) + " / " + list.length + " · Score " + score + '</span><span class="ofx-game-player__timer" aria-label="' + Math.max(0, left) + ' seconds left">' + OFX.icon("timer", "ofx-icon--sm") + Math.max(0, left) + "s</span></div>" +
        '<p class="ofx-game-player__statement" aria-live="polite">' + e(list[idx].statement) + "</p>" +
        '<div class="ofx-game-player__tf"><button type="button" class="ofx-btn ofx-btn--teal ofx-btn--lg" data-v="true" aria-keyshortcuts="T">' + OFX.icon("check") + ' True <kbd>T</kbd></button>' +
        '<button type="button" class="ofx-btn ofx-btn--destructive ofx-btn--lg" data-v="false" aria-keyshortcuts="F">' + OFX.icon("x") + " False <kbd>F</kbd></button></div></div>";
    }
    function answer(v) {
      var ok = list[idx].answer === v;
      if (ok) score += 10;
      flash = ok ? "ok" : "bad";
      setTimeout(function () { flash = ""; var c = host.querySelector(".ofx-game-player__trivia"); if (c) c.classList.remove("is-ok", "is-bad"); }, 300);
      if (idx + 1 >= list.length) { draw(); ctx.finish(score); } else { idx++; draw(); }
    }
    function onClick(ev) { var b = ev.target.closest("[data-v]"); if (b) answer(b.getAttribute("data-v") === "true"); }
    function onKey(ev) {
      if (/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
      var k = ev.key.toLowerCase();
      if (k === "t") answer(true);
      if (k === "f") answer(false);
    }
    var timer = setInterval(function () {
      left--;
      var t = host.querySelector(".ofx-game-player__timer");
      if (t) t.lastChild.nodeValue = Math.max(0, left) + "s";
      if (left <= 0) ctx.finish(score);
    }, 1000);
    host.addEventListener("click", onClick);
    window.addEventListener("keydown", onKey);
    draw();
    return function () { clearInterval(timer); host.removeEventListener("click", onClick); window.removeEventListener("keydown", onKey); };
  }

  /* =====================================================================
   * Game: word-search — drag (or arrows + Enter) across letters
   * =================================================================== */
  function wordSearch(host, ctx) {
    var size = 10, LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    var grid = [], placed = [], r, c;
    for (r = 0; r < size; r++) { grid.push([]); for (c = 0; c < size; c++) grid[r].push(""); }
    ctx.data.words.forEach(function (w) {
      if (w.length > size) return;
      for (var attempt = 0; attempt < 200; attempt++) {
        var horiz = Math.random() < 0.5;
        var r0 = Math.floor(Math.random() * (horiz ? size : size - w.length + 1));
        var c0 = Math.floor(Math.random() * (horiz ? size - w.length + 1 : size));
        var cells = w.split("").map(function (_, i) { return horiz ? [r0, c0 + i] : [r0 + i, c0]; });
        if (cells.every(function (p, i) { return grid[p[0]][p[1]] === "" || grid[p[0]][p[1]] === w[i]; })) {
          cells.forEach(function (p, i) { grid[p[0]][p[1]] = w[i]; });
          placed.push(w);
          break;
        }
      }
    });
    for (r = 0; r < size; r++) for (c = 0; c < size; c++) if (!grid[r][c]) grid[r][c] = LETTERS[Math.floor(Math.random() * 26)];

    var start = null, end = null, dragging = false, focus = [0, 0], found = [], foundCells = {}, message = "", secs = 0, done = false;
    var key = function (p) { return p[0] + "-" + p[1]; };
    function line(a, b) {
      var out = [], i;
      if (a[0] === b[0]) { for (i = Math.min(a[1], b[1]); i <= Math.max(a[1], b[1]); i++) out.push([a[0], i]); return out; }
      if (a[1] === b[1]) { for (i = Math.min(a[0], b[0]); i <= Math.max(a[0], b[0]); i++) out.push([i, a[1]]); return out; }
      return [a];
    }

    host.innerHTML = '<div class="ofx-game-player__ws"><div class="ofx-panel ofx-game-player__ws-board"><div class="ofx-game-player__ws-grid" role="grid" aria-label="Word search grid. Use arrow keys to move, Enter to select start and end letters." style="grid-template-columns:repeat(' + size + ',2.5rem)">' +
      grid.map(function (row, rr) {
        return '<div role="row" class="ofx-game-player__ws-row">' + row.map(function (ch, cc) {
          return '<button type="button" role="gridcell" class="ofx-game-player__ws-cell" data-r="' + rr + '" data-c="' + cc + '" tabindex="-1">' + ch + "</button>";
        }).join("") + "</div>";
      }).join("") + "</div></div>" +
      '<div class="ofx-panel"><p class="ofx-game-player__ws-status"></p><p class="ofx-game-player__ws-msg" aria-live="polite"></p><ul class="ofx-game-player__ws-words" aria-label="Words to find"></ul>' +
      '<p class="ofx-game-player__hint">Keyboard: arrows to move · Enter on first and last letter · Esc to cancel</p></div></div>';
    var cellsEl = host.querySelectorAll(".ofx-game-player__ws-cell");
    var cellAt = function (p) { return cellsEl[p[0] * size + p[1]]; };

    function paint() {
      var sel = {};
      (start && end ? line(start, end) : start ? [start] : []).forEach(function (p) { sel[key(p)] = true; });
      Array.prototype.forEach.call(cellsEl, function (b) {
        var p = [Number(b.getAttribute("data-r")), Number(b.getAttribute("data-c"))], k = key(p);
        b.classList.toggle("is-selected", !!sel[k]);
        b.classList.toggle("is-found", !!foundCells[k] && !sel[k]);
        b.setAttribute("aria-selected", String(!!sel[k]));
        b.setAttribute("tabindex", p[0] === focus[0] && p[1] === focus[1] ? "0" : "-1");
        b.setAttribute("aria-label", grid[p[0]][p[1]] + ", row " + (p[0] + 1) + ", column " + (p[1] + 1) + (foundCells[k] ? ", found" : ""));
      });
      host.querySelector(".ofx-game-player__ws-status").textContent = "Time: " + secs + "s · Found " + found.length + "/" + placed.length;
      host.querySelector(".ofx-game-player__ws-msg").textContent = message;
      host.querySelector(".ofx-game-player__ws-words").innerHTML = placed.map(function (w) {
        var f = found.indexOf(w) > -1;
        return '<li class="' + OFX.cx("ofx-game-player__ws-word", f && "is-found") + '">' + w + (f ? '<span class="ofx-sr-only"> (found)</span>' : "") + "</li>";
      }).join("");
    }
    function commit(a, b) {
      var cells = line(a, b);
      if (cells.length > 1) {
        var str = cells.map(function (p) { return grid[p[0]][p[1]]; }).join(""), rev = str.split("").reverse().join("");
        var w = placed.filter(function (x) { return found.indexOf(x) < 0 && (x === str || x === rev); })[0];
        if (w) { found.push(w); cells.forEach(function (p) { foundCells[key(p)] = true; }); message = "Found " + w + "!"; }
        else message = "Not a word — try again.";
      }
      start = end = null;
      paint();
      if (!done && placed.length && found.length === placed.length) {
        done = true;
        setTimeout(function () { ctx.finish(Math.max(20, 100 - Math.floor(secs / 3))); }, 400);
      }
    }
    var cellOf = function (t) { var b = t.closest && t.closest(".ofx-game-player__ws-cell"); return b ? [Number(b.getAttribute("data-r")), Number(b.getAttribute("data-c"))] : null; };
    function onDown(ev) { var p = cellOf(ev.target); if (!p) return; ev.preventDefault(); start = p; end = p; dragging = true; focus = p; paint(); }
    function onOver(ev) { if (!dragging) return; var p = cellOf(ev.target); if (p) { end = p; paint(); } }
    function onUp() { if (dragging && start && end) commit(start, end); dragging = false; }
    function onKey(ev) {
      var p = cellOf(ev.target);
      if (!p) return;
      var moves = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }, m = moves[ev.key];
      if (m) {
        ev.preventDefault();
        focus = [Math.max(0, Math.min(size - 1, p[0] + m[0])), Math.max(0, Math.min(size - 1, p[1] + m[1]))];
        if (start && !dragging) end = focus;
        paint();
        cellAt(focus).focus();
        return;
      }
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        if (!start) { start = p; end = p; message = "Started at " + grid[p[0]][p[1]] + ". Move to the last letter and press Enter."; paint(); }
        else commit(start, p);
      }
      if (ev.key === "Escape") { start = end = null; message = "Selection cancelled."; paint(); }
    }
    function onFocus(ev) { var p = cellOf(ev.target); if (p) focus = p; }
    var board = host.querySelector(".ofx-game-player__ws-grid");
    board.addEventListener("mousedown", onDown);
    board.addEventListener("mouseover", onOver);
    board.addEventListener("keydown", onKey);
    board.addEventListener("focusin", onFocus);
    document.addEventListener("mouseup", onUp);
    var timer = setInterval(function () { secs++; host.querySelector(".ofx-game-player__ws-status").textContent = "Time: " + secs + "s · Found " + found.length + "/" + placed.length; }, 1000);
    paint();
    return function () { clearInterval(timer); document.removeEventListener("mouseup", onUp); };
  }

  /* =====================================================================
   * Game: sliding-puzzle — order tiles 1–8; click or arrow keys
   * =================================================================== */
  function slidingPuzzle(host, ctx) {
    var SOLVED = [1, 2, 3, 4, 5, 6, 7, 8, 0];
    function neighbours(i) {
      var r = Math.floor(i / 3), c = i % 3, out = [];
      if (r > 0) out.push(i - 3);
      if (r < 2) out.push(i + 3);
      if (c > 0) out.push(i - 1);
      if (c < 2) out.push(i + 1);
      return out;
    }
    function shuffle() { // random valid moves keep the puzzle solvable
      var b = SOLVED.slice(), empty = 8;
      for (var i = 0; i < 120; i++) {
        var n = neighbours(empty), pick = n[Math.floor(Math.random() * n.length)];
        b[empty] = b[pick]; b[pick] = 0; empty = pick;
      }
      return b.join() === SOLVED.join() ? shuffle() : b;
    }
    var board = shuffle(), moves = 0, solved = false;
    function draw() {
      var empty = board.indexOf(0), movable = neighbours(empty);
      host.innerHTML = '<div class="ofx-panel ofx-game-player__card ofx-game-player__puzzle"><p class="ofx-game-player__moves" aria-live="polite">Moves: <strong>' + moves + "</strong>" + (solved ? " · Solved!" : "") + "</p>" +
        '<div class="ofx-game-player__tiles" tabindex="0" role="group" aria-label="Sliding puzzle. Use arrow keys to slide a tile into the gap, or click a tile next to the gap.">' +
        board.map(function (n, i) {
          var canMove = movable.indexOf(i) > -1 && n !== 0;
          return '<button type="button" tabindex="-1" class="' + OFX.cx("ofx-game-player__tile", n === 0 && "is-empty", canMove && "is-movable") + '" data-i="' + i + '"' + (n === 0 ? " disabled" : "") +
            ' aria-label="' + (n ? "Tile " + n + (canMove ? ", can move" : "") : "Empty space") + '">' + (n || "") + "</button>";
        }).join("") + '</div><p class="ofx-game-player__hint">Keyboard: focus the board and use the arrow keys</p></div>';
    }
    function move(i) {
      if (solved) return;
      var empty = board.indexOf(0);
      if (neighbours(empty).indexOf(i) < 0) return;
      board[empty] = board[i]; board[i] = 0; moves++;
      if (board.join() === SOLVED.join()) {
        solved = true;
        setTimeout(function () { ctx.finish(Math.max(10, 100 - Math.max(0, moves - 20))); }, 400);
      }
      draw();
      host.querySelector(".ofx-game-player__tiles").focus();
    }
    function onClick(ev) { var b = ev.target.closest("[data-i]"); if (b) move(Number(b.getAttribute("data-i"))); }
    function onKey(ev) {
      if (!ev.target.closest(".ofx-game-player__tiles")) return;
      var empty = board.indexOf(0), r = Math.floor(empty / 3), c = empty % 3;
      // Arrow = direction the tile moves (the tile on the opposite side of the gap slides in).
      var map = { ArrowUp: r < 2 ? empty + 3 : null, ArrowDown: r > 0 ? empty - 3 : null, ArrowLeft: c < 2 ? empty + 1 : null, ArrowRight: c > 0 ? empty - 1 : null };
      if (!(ev.key in map)) return;
      ev.preventDefault();
      if (map[ev.key] !== null) move(map[ev.key]);
    }
    host.addEventListener("click", onClick);
    host.addEventListener("keydown", onKey);
    draw();
    host.querySelector(".ofx-game-player__tiles").focus();
    return function () { host.removeEventListener("click", onClick); host.removeEventListener("keydown", onKey); };
  }

  /* =====================================================================
   * Game: spin-wheel — one spin per day per role
   * =================================================================== */
  function spinWheel(host, ctx) {
    var prizes = ctx.data.prizes, n = prizes.length, seg = 360 / n, angle = 0, spinning = false, result = null;
    var FILLS = ["var(--ofx-primary)", "var(--ofx-teal)", "var(--ofx-primary-deep)", "var(--ofx-chart-3)"];
    var used = function () { return OFX.storage.read(spinKey(), null) === realToday(); };
    function arc(i) {
      var a0 = ((i * seg - 90) * Math.PI) / 180, a1 = (((i + 1) * seg - 90) * Math.PI) / 180;
      return "M100,100 L" + (100 + 95 * Math.cos(a0)) + "," + (100 + 95 * Math.sin(a0)) + " A95,95 0 0,1 " + (100 + 95 * Math.cos(a1)) + "," + (100 + 95 * Math.sin(a1)) + " Z";
    }
    var wheel = prizes.map(function (p, i) {
      var mid = ((i + 0.5) * seg - 90) * (Math.PI / 180), tx = 100 + 60 * Math.cos(mid), ty = 100 + 60 * Math.sin(mid);
      return '<g><path d="' + arc(i) + '" fill="' + FILLS[i % FILLS.length] + '" stroke="var(--ofx-card)" stroke-width="1.5"></path>' +
        '<text x="' + tx + '" y="' + ty + '" fill="#fcfcfc" font-size="9" font-weight="700" text-anchor="middle" dominant-baseline="middle" transform="rotate(' + (i + 0.5) * seg + " " + tx + " " + ty + ')">' + e(p) + "</text></g>";
    }).join("");
    host.innerHTML = '<div class="ofx-panel ofx-game-player__card ofx-game-player__spin"><div class="ofx-game-player__wheel-wrap"><span class="ofx-game-player__pointer" aria-hidden="true"></span>' +
      '<svg class="ofx-game-player__wheel" viewBox="0 0 200 200" role="img" aria-label="Prize wheel with ' + e(prizes.join(", ")) + '">' + wheel + '<circle cx="100" cy="100" r="14" fill="var(--ofx-card)"></circle></svg></div>' +
      '<div class="ofx-game-player__spin-result" aria-live="polite"></div><button type="button" class="ofx-btn ofx-btn--primary ofx-btn--lg ofx-btn--block ofx-game-player__spin-btn"></button>' +
      '<p class="ofx-game-player__hint ofx-game-player__spin-note" hidden>You\'ve already spun today. Come back tomorrow for another spin.</p></div>';
    var svg = host.querySelector(".ofx-game-player__wheel"), btn = host.querySelector(".ofx-game-player__spin-btn");
    function paint() {
      var u = used();
      btn.disabled = (u && !result) || spinning || !!result;
      btn.textContent = spinning ? "Spinning…" : result ? "Done!" : u ? "Come back tomorrow" : "Spin";
      host.querySelector(".ofx-game-player__spin-result").textContent = spinning ? "Spinning…" : result ? "You got: " + result + "!" : "";
      host.querySelector(".ofx-game-player__spin-note").hidden = !(u && !result);
    }
    var timers = [];
    btn.addEventListener("click", function () {
      var idx = Math.floor(Math.random() * n), prize = prizes[idx];
      angle = angle + 360 * 5 + (360 - (idx * seg + seg / 2)) - (angle % 360);
      spinning = true;
      svg.style.transition = "transform 4s cubic-bezier(.17,.67,.2,1)";
      svg.style.transform = "rotate(" + angle + "deg)";
      paint();
      timers.push(setTimeout(function () {
        spinning = false;
        result = prize;
        OFX.storage.write(spinKey(), realToday());
        if (prize === "Fun fact") OFX.toast("Fun fact: Oracle Fusion Cloud gets 4 updates a year!", "info");
        else if (!prizePoints(prize)) OFX.toast("Better luck tomorrow!", "info");
        paint();
        timers.push(setTimeout(function () { ctx.finish(prizePoints(prize)); }, 1200));
      }, 4200));
    });
    paint();
    if (!btn.disabled) btn.focus();
    return function () { timers.forEach(clearTimeout); };
  }

  /* =====================================================================
   * Game: prediction — one go-live adoption prediction per person
   * =================================================================== */
  function prediction(host, ctx) {
    var entry = OFX.storage.read(predictionKey(), null), value = 75, qid = ctx.id("pred-q");
    var head = '<div class="ofx-panel ofx-game-player__card ofx-game-player__prediction">' + OFX.icon("target", "ofx-game-player__pred-icon") + '<h2 class="ofx-game-player__pred-q" id="' + qid + '">' + e(ctx.props.predictionQuestion) + "</h2>";
    if (entry) {
      host.innerHTML = head + '<div class="ofx-game-player__pred-entry"><p class="ofx-muted">Your submitted prediction</p><p class="ofx-game-player__pred-value">' + entry.value + "%</p>" +
        '<p class="ofx-game-player__hint">Submitted ' + e(new Date(entry.submittedAt).toLocaleString("en-GB")) + ". One entry per person — results announced after go-live.</p></div></div>";
      return function () {};
    }
    host.innerHTML = head + '<p class="ofx-game-player__pred-big" aria-hidden="true">' + value + "%</p>" +
      '<input type="range" class="ofx-game-player__range" min="0" max="100" step="1" value="' + value + '" aria-labelledby="' + qid + '" aria-valuetext="' + value + ' percent">' +
      '<p class="ofx-game-player__hint">Use arrow keys or Page Up / Page Down to adjust.</p><button type="button" class="ofx-btn ofx-btn--primary ofx-btn--lg ofx-btn--block ofx-game-player__lock">Lock in prediction</button></div>';
    var range = host.querySelector(".ofx-game-player__range");
    range.addEventListener("input", function () {
      value = Number(range.value);
      range.setAttribute("aria-valuetext", value + " percent");
      host.querySelector(".ofx-game-player__pred-big").textContent = value + "%";
    });
    host.querySelector(".ofx-game-player__lock").addEventListener("click", function () { ctx.finish(value); });
    range.focus();
    return function () {};
  }

  var GAMES = { quiz: quiz, trivia: trivia, "word-search": wordSearch, "sliding-puzzle": slidingPuzzle, "spin-wheel": spinWheel, prediction: prediction };

  /* Per-game result screen wording and what "Submit" does. */
  function resultConfig(gameId) {
    if (gameId === "spin-wheel") return {
      label: "Points won", format: String, submitLabel: function () { return "Submit points"; },
      submit: function (pts) { OFX.gameScores.add(gameId, pts); OFX.toast(pts ? pts + " points added to the leaderboard" : "No points this time — come back tomorrow!", pts ? "success" : "info"); },
    };
    if (gameId === "prediction") return {
      label: "Your prediction", format: function (v) { return v + "%"; },
      submitLabel: function () { return OFX.storage.read(predictionKey(), null) ? "Already submitted" : "Submit prediction"; },
      submit: function (v) {
        if (OFX.storage.read(predictionKey(), null)) { OFX.toast("You've already submitted a prediction.", "info"); return; }
        OFX.storage.write(predictionKey(), { value: v, submittedAt: new Date().toISOString() });
        OFX.gameScores.add(gameId, 10);
        OFX.toast("Prediction of " + v + "% submitted — 10 participation points added");
      },
    };
    return {
      label: "Your score", format: String, submitLabel: function () { return "Submit score"; },
      submit: function (s) { OFX.gameScores.add(gameId, s); OFX.toast("Score of " + s + " submitted to the leaderboard"); },
    };
  }

  /* =====================================================================
   * The web part (game shell)
   * =================================================================== */
  function stopGame(inst) { if (inst.cleanup) { inst.cleanup(); inst.cleanup = null; } inst.gameHost = null; }

  function startRound(inst) {
    stopGame(inst);
    var round = ++inst.round;
    var host = document.createElement("div");
    host.className = "ofx-game-player__host";
    inst.gameHost = host;
    inst.setState({ stage: "play", submitted: false });
    var ctx = {
      data: inst.data, props: inst.props, id: inst.id,
      finish: function (score) {
        if (inst.finishedRound === round) return; // guard against double-finish (timer + last answer)
        inst.finishedRound = round;
        stopGame(inst);
        inst.setState({ stage: "result", score: score });
      },
    };
    inst.cleanup = GAMES[inst.data.meta.GameId](host, ctx);
  }

  var def = {
    defaults: {
      gameId: "", restricted: true, loadingHeight: 24,
      predictionQuestion: "What % of users will actively use Oracle Fusion in the first month after go-live?",
    },
    state: function () { return { stage: "intro", score: 0, submitted: false }; },
    load: function (inst) {
      var s = OFX.services;
      inst.round = 0;
      return Promise.all([s.getGameById(inst.props.gameId || OFX.query("gameId")), s.getQuizQuestions(), s.getTriviaStatements(), s.getWordSearchWords(), s.getSpinPrizes()])
        .then(function (r) { return { meta: r[0], quiz: r[1], trivia: r[2], words: r[3], prizes: r[4] }; });
    },
    render: function (inst) {
      var meta = inst.data.meta, st = inst.state;
      if (!meta || !GAMES[meta.GameId]) return OFX.ui.empty("", "Game not found");
      var back = '<a class="ofx-btn ofx-btn--outline" href="' + OFX.url("games") + '">' + OFX.icon("arrow-left", "ofx-game-player__back-icon") + " Back to Games</a>";
      var body;
      if (st.stage === "intro") {
        body = '<div class="ofx-panel ofx-game-player__card"><h2 class="ofx-game-player__heading">How to play</h2><ul class="ofx-game-player__rules">' +
          meta.Instructions.map(function (i) { return "<li>" + e(i) + "</li>"; }).join("") + '</ul><button type="button" class="ofx-btn ofx-btn--primary ofx-btn--lg ofx-btn--block" data-action="start">' + OFX.icon("play") + " Start</button></div>";
      } else if (st.stage === "play") {
        body = '<div class="ofx-game-player__slot"></div>';
      } else {
        var rc = resultConfig(meta.GameId);
        body = '<div class="ofx-panel ofx-game-player__card ofx-game-player__result">' + OFX.icon("trophy", "ofx-game-player__trophy") + '<h2 class="ofx-muted">' + e(rc.label) + "</h2>" +
          '<p class="ofx-game-player__score" aria-live="polite">' + e(rc.format(st.score)) + "</p>" +
          '<button type="button" class="ofx-btn ofx-btn--primary ofx-btn--lg ofx-btn--block" data-action="submit"' + (st.submitted ? " disabled" : "") + ">" + OFX.icon("send") + " " + (st.submitted ? "Submitted ✓" : e(rc.submitLabel())) + "</button>" +
          '<div class="ofx-game-player__result-actions"><button type="button" class="ofx-btn ofx-btn--outline" data-action="again">' + OFX.icon("rotate-ccw") + " Play again</button>" + back + "</div></div>";
      }
      return '<div class="ofx-game-player__top">' + back + '<span class="ofx-muted" aria-live="polite">' + (st.stage === "intro" ? "Ready" : st.stage === "play" ? "Playing" : "Finished") + "</span></div>" +
        '<div class="ofx-game-player__stage" tabindex="-1">' + body + "</div>";
    },
    afterRender: function (inst) {
      // Re-attach the running game so a re-render (e.g. role change) never interrupts play.
      var slot = inst.el.querySelector(".ofx-game-player__slot");
      if (slot && inst.gameHost) slot.appendChild(inst.gameHost);
      // Move focus to the new stage so keyboard / screen-reader users follow along (not on first load).
      if (inst.lastStage !== inst.state.stage) {
        var first = inst.lastStage === undefined;
        inst.lastStage = inst.state.stage;
        if (!first && inst.state.stage !== "play") inst.el.querySelector(".ofx-game-player__stage").focus();
      }
    },
    actions: {
      start: function (inst) { startRound(inst); },
      again: function (inst) { startRound(inst); },
      submit: function (inst) {
        resultConfig(inst.data.meta.GameId).submit(inst.state.score);
        inst.setState({ submitted: true });
      },
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "game-player", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

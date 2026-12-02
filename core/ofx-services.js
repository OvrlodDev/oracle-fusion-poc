/*!
 * OFX services — the data access layer. Every function returns a Promise, so the mock data
 * can be swapped for SharePoint REST calls without touching any web part.
 *
 * Going live: replace a function body with a list call, for example
 *
 *   getNews: function () {
 *     return spList("News", "$orderby=PublishDate desc").then(function (rows) {
 *       return rows.map(function (r) { return { Id: r.Id, Title: r.Title, Category: r.Category, ... }; });
 *     });
 *   },
 *
 * spList() below is ready to use on a SharePoint page (_spPageContextInfo must be present).
 */
(function () {
  "use strict";
  var w = window;
  if (w.OFX && w.OFX.services) return;
  var OFX = (w.OFX = w.OFX || {});

  var D = function () { return w.OFX_DATA; };
  var delay = function (value, ms) {
    return new Promise(function (res) { setTimeout(function () { res(value); }, ms === undefined ? 180 : ms); });
  };
  var byDateDesc = function (field) { return function (a, b) { return String(b[field]).localeCompare(String(a[field])); }; };
  var find = function (list, field, value) { return list.filter(function (x) { return x[field] === value; })[0] || null; };

  /** GET items from a SharePoint list on the current site (for when you go live). */
  function spList(listTitle, query) {
    var ctx = w._spPageContextInfo;
    if (!ctx) return Promise.reject(new Error("Not running on a SharePoint page"));
    var url = ctx.webAbsoluteUrl + "/_api/web/lists/getbytitle('" + encodeURIComponent(listTitle) + "')/items" + (query ? "?" + query : "");
    return fetch(url, { headers: { Accept: "application/json;odata=nometadata" }, credentials: "same-origin" })
      .then(function (r) { if (!r.ok) throw new Error(listTitle + ": HTTP " + r.status); return r.json(); })
      .then(function (j) { return j.value; });
  }

  OFX.services = {
    spList: spList,

    getNavigation: function () { return delay(D().navigation, 0); },
    getHeroSlides: function () { return delay(D().heroSlides); },
    getKeyStats: function () { return delay(D().keyStats); },
    getProgramInfo: function () { return delay(D().programInfo); },
    getLeadershipMessage: function () { return delay(D().leadershipMessage); },
    getAbout: function () { return delay(D().about); },

    getNews: function () { return delay(D().news.slice().sort(byDateDesc("PublishDate"))); },
    getNewsById: function (id) { return delay(find(D().news, "Id", Number(id))); },
    getUrgentAnnouncements: function () { return delay(D().news.filter(function (n) { return n.IsUrgent; })); },

    getMilestones: function () { return delay(D().milestones); },
    getFaqs: function () { return delay(D().faqs); },
    getChampions: function () { return delay(D().champions); },

    getEvents: function () { return delay(D().events.slice().sort(function (a, b) { return a.EventDate.localeCompare(b.EventDate); })); },
    getEventById: function (id) { return delay(find(D().events, "Id", Number(id))); },

    getVideos: function () { return delay(D().videos.slice().sort(byDateDesc("PublishDate"))); },
    getStories: function () { return delay(D().stories.slice().sort(byDateDesc("PublishDate"))); },
    getStoryById: function (id) { return delay(find(D().stories, "Id", Number(id))); },

    getCourses: function () { return delay(D().courses); },
    getLearningPaths: function () { return delay(D().learningPaths); },

    getActivities: function () { return delay(D().activities); },
    getSurveys: function () { return delay(D().surveys); },
    getSurveyById: function (id) { return delay(find(D().surveys, "Id", Number(id))); },

    getGames: function () { return delay(D().games); },
    getGameById: function (gameId) { return delay(find(D().games, "GameId", gameId)); },
    getQuizQuestions: function () { return delay(D().quizQuestions); },
    getTriviaStatements: function () { return delay(D().triviaStatements); },
    getWordSearchWords: function () { return delay(D().wordSearchWords); },
    getSpinPrizes: function () { return delay(D().spinPrizes); },
    getLeaderboard: function () { return delay(D().leaderboard); },
    getContests: function () { return delay(D().contests); },
    getContestById: function (id) { return delay(find(D().contests, "Id", Number(id))); },

    getResources: function () { return delay(D().resources); },
    getSupportChannels: function () { return delay(D().supportChannels); },
    getEscalationMatrix: function () { return delay(D().escalationMatrix); },

    searchSite: function (query) {
      var q = String(query || "").trim().toLowerCase();
      if (q.length < 2) return Promise.resolve([]);
      var hit = function () { return Array.prototype.some.call(arguments, function (f) { return String(f).toLowerCase().indexOf(q) > -1; }); };
      var data = D();
      var results = []
        .concat(data.news.filter(function (n) { return hit(n.Title, n.Summary); }).map(function (n) { return { id: "n" + n.Id, title: n.Title, kind: "News", snippet: n.Summary, page: "newsDetail", params: { id: n.Id } }; }))
        .concat(data.faqs.filter(function (f) { return hit(f.Title, f.Answer); }).map(function (f) { return { id: "f" + f.Id, title: f.Title, kind: "FAQ", snippet: f.Answer, page: "faqs" }; }))
        .concat(data.resources.filter(function (r) { return hit(r.Title, r.Description, r.Module); }).map(function (r) { return { id: "r" + r.Id, title: r.Title, kind: "Resource", snippet: r.Type + " · " + r.Module, page: "resources" }; }));
      return delay(results.slice(0, 10), 60);
    },
  };

  if (OFX.flush) OFX.flush();
})();

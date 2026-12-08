/*!
 * OFX site configuration — the ONLY file you need to edit when moving to SharePoint.
 *
 * pages:      where each page lives. Locally these are the demo .html files; in SharePoint
 *             point them at your .aspx pages, e.g. "/sites/ofx/SitePages/News.aspx".
 * demoLogin:  show the demo sign-in screen (login-gate web part). Set false in SharePoint,
 *             where the user is already authenticated.
 * today:      the "current" date used by date-driven web parts (upcoming events, active
 *             campaigns). Leave null to use the real date.
 */
(function () {
  "use strict";
  var w = window;
  if (w.OFX_CONFIG) return; // a page may define its own config before this file loads
  w.OFX_CONFIG = {
    siteName: "SNB Oracle Fusion Transformation",
    pages: {
      home: "index-summary-updated.html",
      about: "about-updated.html",
      milestones: "milestones.html",
      news: "news.html",
      newsDetail: "news-detail.html",
      training: "how-to-guides.html",
      faqs: "faqs.html",
      champions: "change-champions-updated.html",
      events: "events.html",
      eventDetail: "event-detail.html",
      media: "media.html",
      storyDetail: "story-detail.html",
      engagement: "engagement.html",
      surveys: "surveys.html",
      surveyDetail: "survey-detail.html",
      games: "games-updated.html",
      gameDetail: "game-detail.html",
      contestDetail: "contest-detail.html",
      resources: "resources.html",
    },
    altLang: "ar",
    altLabel: "العربية",
    altPages: {
      home: "index-summary-updated-ar.html",
      about: "about-updated-ar.html",
      training: "how-to-guides-ar.html",
      champions: "change-champions-updated-ar.html",
      games: "games-updated-ar.html",
    },
    demoLogin: true,
    today: "2026-10-16",
  };
})();

/*!
 * Overrides for the UPDATED pages only (loaded after ofx-data.js by the *-updated.html / how-to-guides.html pages).
 * The original pages never load this file, so they are unaffected.
 */
(function () {
  "use strict";
  var d = window.OFX_DATA;
  // 4 main tabs; Home is reached through the logo.
  d.navigation = [
    { Title: "About the Program", Page: "about", Icon: "info" },
    { Title: "How-to-Guides", Page: "training", Icon: "book-open" },
    { Title: "Change Champions", Page: "champions", Icon: "award" },
    { Title: "Games & Contests", Page: "games", Icon: "gamepad-2", Restricted: true, Also: ["gameDetail", "contestDetail"] },
  ];
  // Home teaser uses the new About the Program introduction.
  d.about.Overview[0] = "SNB Group is embarking on an exciting digital transformation journey with Oracle Fusion, a modern, unified platform designed to bring together people, processes, tools, and data in one seamless experience.";
})();

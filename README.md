# SNB Oracle Fusion microsite — SharePoint web parts (HTML / CSS / vanilla JS)

The React/TanStack POC rebuilt as **46 standalone web parts** with no framework and no build step, ready for
**SharePoint Server Subscription Edition classic pages** (Content Editor / Script Editor web parts).

Every web part has its own folder with three files:

```
components/latest-news/
  latest-news.html   ← the snippet a Content Editor web part links to (mount point + includes)
  latest-news.css    ← styles, all scoped under .ofx-latest-news
  latest-news.js     ← behaviour, registered as "latest-news"
```

## Folder layout

| Path | What it is |
|---|---|
| `core/ofx-config.js` | **The file you edit for SharePoint**: page URLs, demo login on/off, demo "today". |
| `core/ofx-core.css` | Design tokens (`--ofx-*`), a SharePoint-proof scoped reset, shared buttons/badges/cards/modal/toast. |
| `core/ofx-core.js` | Runtime: component registry and auto-mount, storage (the only `localStorage` code), user context, toasts, dialogs, shared card partials. |
| `core/ofx-icons.js` | Lucide icons embedded as inline SVG (no CDN needed on the internal network). |
| `core/ofx-data.js` | Mock data — one array per SharePoint list. |
| `core/ofx-services.js` | Data access layer (Promises). Swap bodies for SharePoint REST to go live. |
| `components/<name>/` | The 46 web parts. |
| `*.html` (root) | 20 demo pages that recreate the original site from the web parts. |
| `tools/` | `build.js` (regenerate snippets / package for SharePoint), `serve.js` (local preview), `webparts.json` (catalogue). |

## Why a web part can be moved anywhere without breaking

* **Self-mounting.** Markup is just `<div data-ofx-component="news-feed" data-ofx-props='{"pageSize":6}'></div>`.
  The core finds and mounts every such element, wherever it is on the page.
* **Load order doesn't matter.** Component files queue themselves (`window.OFX_PENDING`); the core mounts them
  once config, core, data and services are all present. Scripts can arrive in any order, which matters because
  SharePoint sometimes injects Content Editor scripts asynchronously.
* **Core loads once.** Every snippet includes the core files; if three web parts are on one page the core runs
  once and the other copies do nothing.
* **No collisions.** Every element id is prefixed per instance (`ofx3-q`), so two copies of the same web part on
  one page work independently. Every CSS rule is prefixed by the web part's root class (`.ofx-news-feed …`) and the
  shared primitives by `.ofx-scope`, so web parts never style each other and SharePoint's `corev15.css` /
  `.ms-rtestate-field` rules can't leak in.
* **Sizes itself to its zone.** Each web part root is a CSS *container*; layouts use `@container` queries, so a
  web part dropped into a narrow right-hand zone switches to its narrow layout even on a wide screen.
* **No dependencies between web parts.** A web part depends only on `core/`. Shared pieces (news card, story card,
  video player) live in the core, not in another web part. Web parts that relate to each other talk through
  storage events: mark a course complete in **training-catalog** and **learning-paths** updates, wherever it is.

## Run it locally

```bash
node tools/serve.js 5500
```

Open http://localhost:5500/. The demo sign-in screen comes from the `login-gate` web part (credentials are the
same demo values as the React POC — see `components/login-gate/login-gate.js`). Use the role switcher in the
header to swap between the SNB and ITQAN demo users.

## Deploy to SharePoint Server SE (classic pages)

1. **Package with absolute URLs** for your Site Assets folder (run from PowerShell or cmd; in Git Bash prefix the
   command with `MSYS_NO_PATHCONV=1`):

   ```bash
   node tools/build.js --sharepoint /sites/ofx/SiteAssets/ofx
   ```

   This writes `dist/sharepoint/` with `core/` and `components/`, and every snippet pointing at
   `/sites/ofx/SiteAssets/ofx/...`.
2. **Edit `dist/sharepoint/core/ofx-config.js`:** point `pages` at your `.aspx` pages
   (e.g. `newsDetail: "/sites/ofx/SitePages/NewsDetail.aspx"`), set `demoLogin: false`, and set `today: null`
   to use the real date.
3. **Upload** the contents of `dist/sharepoint/` to `Site Assets/ofx/` (keep the folder structure).
4. **Create the pages** (Site Pages → web part pages, one per entry in `pages`).
5. **Add web parts:** Insert → Web Part → Media and Content → **Content Editor** → Edit Web Part →
   **Content Link** = `/sites/ofx/SiteAssets/ofx/components/latest-news/latest-news.html`. Set Chrome Type to
   *None*. Repeat for each web part, in any zone, in any order.
6. **Configure a web part** by editing `data-ofx-props` in its snippet — e.g. `maxItems`, `title`,
   `showViewAll`. Each `.js` file lists its props in the header comment. To use one web part twice with different
   settings, copy its `.html` snippet (e.g. `latest-news-sidebar.html`) and change only the props.
7. **Leave out** `login-gate` (SharePoint already authenticates users). `site-header` / `site-footer` are
   optional if your master page already provides navigation.

Tips:

* Turn off **Minimal Download Strategy** (Site Settings → Manage site features) on classic team sites, so pages
  load scripts normally.
* If your farm's browser file handling blocks `.html` links, rename the snippets to `.txt` — the Content Editor
  web part renders them the same way.
* Detail pages read the item from the query string: `NewsDetail.aspx?id=3`, `GameDetail.aspx?gameId=quiz`.

## Going live with real data

Web parts never read `ofx-data.js`; they only call `OFX.services.*`. To move a list to SharePoint, replace one
service function body with a REST call — `ofx-services.js` already includes an `spList()` helper:

```js
getNews: function () {
  return spList("News", "$orderby=PublishDate desc").then(function (rows) {
    return rows.map(function (r) {
      return { Id: r.Id, Title: r.Title, Category: r.Category, Summary: r.Summary, Body: (r.Body || "").split("\n\n"),
               ImageUrl: r.ImageUrl, PublishDate: r.PublishDate, Author: r.Author, IsUrgent: r.IsUrgent };
    });
  });
},
```

User submissions (training completions, registrations, survey answers, scores …) go through `OFX.storage` in
`ofx-core.js` — the only code that touches `localStorage`. Replace those reads/writes with list writes when you go live.
The demo user comes from `OFX.getUser()`; on SharePoint read `_spPageContextInfo` instead.

## Writing a new web part

```js
(function () {
  "use strict";
  var def = {
    defaults: { title: "My list", maxItems: 5 },                 // overridden by data-ofx-props
    state: function (props) { return { q: "" }; },                // UI state that survives re-renders
    watch: ["training-completed"],                               // re-render when this storage key changes
    load: function (inst) { return OFX.services.getNews(); },     // Promise → inst.data
    render: function (inst) {                                    // return an HTML string; escape with OFX.esc
      return OFX.ui.sectionHeader(inst.props.title) + inst.data.slice(0, inst.props.maxItems)
        .map(function (n) { return '<p data-action="pick" data-id="' + n.Id + '">' + OFX.esc(n.Title) + "</p>"; }).join("");
    },
    actions: { pick: function (inst, el) { OFX.toast("Picked " + el.getAttribute("data-id")); } },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "my-list", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();
```

`data-action` wires clicks, `data-change` / `data-input` wire form controls, `data-submit` wires forms. Give inputs an
`id` from `inst.id("…")` and the core keeps focus and caret position across re-renders. Add an entry to
`tools/webparts.json` and run `node tools/build.js` to generate its `.html` snippet.

## Web part catalogue

| Web part | SharePoint list(s) | Used on |
|---|---|---|
| login-gate | — (demo only) | all demo pages |
| site-header / site-footer | Navigation | all pages |
| page-banner | — (`dynamic` mode reads the detail item) | all inner pages |
| announcement-ticker, hero-banner, key-stats, quick-links | News, HeroSlides, ProgramInfo, KeyStats, Navigation | Home |
| latest-news, upcoming-events, engagement-snapshot, story-cards, leadership-message | News, Events, Activities, Stories, LeadershipMessages | Home |
| program-overview, transformation-objectives, program-scope, partners-strip, governance-structure | AboutContent | About |
| visual-timeline | Milestones | Milestones |
| news-feed, article-detail | News / Stories | News, News detail, Story detail |
| learning-paths, training-catalog | LearningPaths, TrainingCourses, TrainingCompletions | Training |
| faq-accordion | FAQs, FaqFeedback | FAQs |
| champions-intro, champion-interest-form, champions-directory | ChangeChampions, ChampionApplications | Change Champions |
| campaign-banner, events-view, event-detail | Events | Events, Event detail |
| media-tabs, video-gallery | Videos, Stories | Media |
| support-channels, resource-library, escalation-matrix | SupportChannels, Resources, EscalationMatrix | Resources & Support |
| activity-list, my-registrations, cta-card | Activities, ActivityRegistrations | Engagement |
| survey-list, survey-detail | Surveys, SurveyResponses | Surveys, Survey detail |
| games-hub, leaderboard, contests, contest-detail, game-player | Games, GameScores, Contests, QuizQuestions, TriviaStatements | Games, Game detail, Contest detail |

## Browser support

Current Edge and Chrome (the browsers SharePoint Server SE supports). Layouts use CSS container queries
(Edge/Chrome 105+); older browsers still get a working single-column layout. Internet Explorer is not supported.

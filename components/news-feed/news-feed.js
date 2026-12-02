/*!
 * Web part: news-feed — all news with category filter, search and pagination.
 * SharePoint list: News
 * Props: pageSize, showFilters
 */
(function () {
  "use strict";
  var def = {
    defaults: { pageSize: 6, showFilters: true },
    state: function () { return { cat: "All", q: "", page: 1 }; },
    load: function () { return OFX.services.getNews(); },
    render: function (inst) {
      var p = inst.props, s = inst.state, size = Number(p.pageSize) || 6;
      var cats = ["All"].concat(OFX.uniq(inst.data.map(function (i) { return i.Category; })));
      var q = s.q.toLowerCase();
      var filtered = inst.data.filter(function (i) { return (s.cat === "All" || i.Category === s.cat) && (i.Title + i.Summary).toLowerCase().indexOf(q) > -1; });
      var pages = Math.max(1, Math.ceil(filtered.length / size));
      var current = Math.min(s.page, pages);
      var shown = filtered.slice((current - 1) * size, current * size);

      var filters = p.showFilters ? '<div class="ofx-news-feed__filters"><div class="ofx-news-feed__cats" role="group" aria-label="Filter by category">' +
        cats.map(function (c) {
          return '<button type="button" class="' + OFX.cx("ofx-btn ofx-btn--sm", c === s.cat ? "ofx-btn--primary" : "ofx-btn--outline") + '" aria-pressed="' + (c === s.cat) + '" data-action="cat" data-value="' + OFX.esc(c) + '">' + OFX.esc(c) + "</button>";
        }).join("") + "</div>" + OFX.ui.searchBox(inst.id("q"), s.q, "Search news", "search", "ofx-news-feed__search") + "</div>" : "";

      var pager = "";
      if (pages > 1) {
        pager = '<nav class="ofx-news-feed__pager" aria-label="Pagination"><button type="button" class="ofx-btn ofx-btn--outline ofx-btn--sm" data-action="page" data-value="' + (current - 1) + '"' + (current === 1 ? " disabled" : "") + ">Previous</button>";
        for (var n = 1; n <= pages; n++) {
          pager += '<button type="button" class="' + OFX.cx("ofx-btn ofx-btn--sm ofx-news-feed__num", n === current ? "ofx-btn--primary" : "ofx-btn--outline") + '" data-action="page" data-value="' + n + '"' + (n === current ? ' aria-current="page"' : "") + ">" + n + "</button>";
        }
        pager += '<button type="button" class="ofx-btn ofx-btn--outline ofx-btn--sm" data-action="page" data-value="' + (current + 1) + '"' + (current === pages ? " disabled" : "") + ">Next</button></nav>";
      }
      return '<div class="ofx-news-feed__wrap">' + filters +
        (shown.length ? '<div class="ofx-grid" data-cols="3">' + shown.map(OFX.ui.newsCard).join("") + "</div>" : OFX.ui.empty("No news matches your search.")) +
        pager + "</div>";
    },
    actions: {
      cat: function (inst, el) { inst.setState({ cat: el.getAttribute("data-value"), page: 1 }); },
      search: function (inst, el) { inst.setState({ q: el.value, page: 1 }); },
      page: function (inst, el) { inst.setState({ page: Number(el.getAttribute("data-value")) }); },
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "news-feed", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

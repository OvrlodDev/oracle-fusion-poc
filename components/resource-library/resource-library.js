/*!
 * Web part: resource-library — searchable guides, manuals, videos and links.
 * SharePoint list: Resources (or a document library)
 * Props: title
 */
(function () {
  "use strict";
  var TYPES = ["PDF", "Video", "Link", "Page"];
  var TYPE_ICON = { PDF: "file-text", Video: "play-circle", Link: "globe", Page: "layout-grid" };

  var def = {
    defaults: { title: "Resource library" },
    state: function () { return { q: "", type: "all", mod: "all" }; },
    load: function () { return OFX.services.getResources(); },
    render: function (inst) {
      var e = OFX.esc, s = inst.state, q = s.q.toLowerCase();
      var modules = OFX.uniq(inst.data.map(function (r) { return r.Module; }));
      var filtered = inst.data.filter(function (r) { return (s.type === "all" || r.Type === s.type) && (s.mod === "all" || r.Module === s.mod) && (r.Title + r.Description).toLowerCase().indexOf(q) > -1; });
      var tools = '<div class="ofx-resource-library__tools">' + OFX.ui.searchBox(inst.id("q"), s.q, "Search resources", "search", "ofx-resource-library__search") +
        '<select class="ofx-select ofx-resource-library__type" aria-label="Filter by type" data-change="type">' + OFX.ui.options(TYPES, s.type, "All types") + "</select>" +
        '<select class="ofx-select ofx-resource-library__mod" aria-label="Filter by module" data-change="mod">' + OFX.ui.options(modules, s.mod, "All modules") + "</select></div>";
      return "<section>" + OFX.ui.sectionHeader(inst.props.title, "", tools) +
        (filtered.length ? '<div class="ofx-grid" data-cols="2">' + filtered.map(function (r) {
          return '<a class="ofx-resource-library__item" href="' + e(r.Url) + '" target="_blank" rel="noreferrer"><span class="ofx-resource-library__icon">' + OFX.icon(TYPE_ICON[r.Type]) + "</span>" +
            '<div class="ofx-resource-library__text"><p class="ofx-resource-library__title">' + e(r.Title) + '</p><p class="ofx-resource-library__desc">' + e(r.Description) + "</p></div>" +
            '<div class="ofx-resource-library__tags">' + OFX.ui.badge(r.Type, "muted") + "<span>" + e(r.Module) + "</span></div>" + OFX.icon("external-link", "ofx-resource-library__ext") + "</a>";
        }).join("") + "</div>" : OFX.ui.empty("No resources match your filters.")) + "</section>";
    },
    actions: {
      search: function (inst, el) { inst.setState({ q: el.value }); },
      type: function (inst, el) { inst.setState({ type: el.value }); },
      mod: function (inst, el) { inst.setState({ mod: el.value }); },
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "resource-library", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

/*!
 * Web part: champions-directory — searchable, filterable champion profile cards.
 * SharePoint list: ChangeChampions
 * Props: title
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "Champions directory" },
    state: function () { return { q: "", dept: "all" }; },
    load: function () { return OFX.services.getChampions(); },
    render: function (inst) {
      var e = OFX.esc, s = inst.state, q = s.q.toLowerCase();
      var depts = OFX.uniq(inst.data.map(function (c) { return c.Department; })).sort();
      var filtered = inst.data.filter(function (c) { return (s.dept === "all" || c.Department === s.dept) && (c.Title + c.Division + c.Location).toLowerCase().indexOf(q) > -1; });
      var tools = '<div class="ofx-champions-directory__tools">' + OFX.ui.searchBox(inst.id("q"), s.q, "Search champions", "search", "ofx-champions-directory__search") +
        '<select class="ofx-select ofx-champions-directory__dept" aria-label="Filter by department" data-change="dept">' + OFX.ui.options(depts, s.dept, "All departments") + "</select></div>";
      return "<section>" + OFX.ui.sectionHeader(inst.props.title, "", tools) +
        (filtered.length ? '<div class="ofx-grid" data-cols="4">' + filtered.map(function (c) {
          return '<div class="ofx-champions-directory__card"><img class="ofx-champions-directory__photo" src="' + e(c.PhotoUrl) + '" alt="" loading="lazy">' +
            '<p class="ofx-champions-directory__name">' + e(c.Title) + '</p><p class="ofx-champions-directory__dept-name">' + e(c.Department) + '</p><p class="ofx-champions-directory__division">' + e(c.Division) + "</p>" +
            '<p class="ofx-champions-directory__loc">' + OFX.icon("map-pin", "ofx-icon--xs") + e(c.Location) + "</p>" +
            '<a class="ofx-champions-directory__mail" href="mailto:' + e(c.Email) + '">' + OFX.icon("mail", "ofx-icon--xs") + "Email</a></div>";
        }).join("") + "</div>" : OFX.ui.empty("No champions found.")) + "</section>";
    },
    actions: {
      search: function (inst, el) { inst.setState({ q: el.value }); },
      dept: function (inst, el) { inst.setState({ dept: el.value }); },
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "champions-directory", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

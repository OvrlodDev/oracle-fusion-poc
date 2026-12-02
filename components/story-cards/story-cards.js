/*!
 * Web part: story-cards — success stories / program highlights as cards.
 * SharePoint list: Stories
 * Props: title, maxItems, showViewAll, onlyFeatured, kind ("" | "Success Story" | "Program Highlight")
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "", maxItems: 99, showViewAll: false, onlyFeatured: false, kind: "" },
    load: function () { return OFX.services.getStories(); },
    render: function (inst) {
      var p = inst.props;
      var shown = inst.data.filter(function (s) { return (!p.onlyFeatured || s.IsFeatured) && (!p.kind || s.Kind === p.kind); }).slice(0, p.maxItems);
      return "<section>" + (p.title ? OFX.ui.sectionHeader(p.title, "", p.showViewAll ? OFX.ui.viewAll("media") : "") : "") +
        (shown.length ? '<div class="ofx-grid" data-cols="3">' + shown.map(OFX.ui.storyCard).join("") + "</div>" : OFX.ui.empty("No stories yet.")) +
        "</section>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "story-cards", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

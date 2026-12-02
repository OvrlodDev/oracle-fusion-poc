/*!
 * Web part: media-tabs — Leadership Videos / Success Stories / Program Highlights in tabs.
 * (Self-contained: it does not need the video-gallery or story-cards web parts on the page.)
 * SharePoint lists: Videos, Stories
 * Props: defaultTab ("videos" | "stories" | "highlights")
 */
(function () {
  "use strict";
  var TABS = [
    { key: "videos", label: "Leadership Videos" },
    { key: "stories", label: "Success Stories", kind: "Success Story" },
    { key: "highlights", label: "Program Highlights", kind: "Program Highlight" },
  ];

  var def = {
    defaults: { defaultTab: "videos", loadingHeight: 18 },
    state: function (props) { return { tab: props.defaultTab }; },
    load: function () {
      return Promise.all([OFX.services.getVideos(), OFX.services.getStories()]).then(function (r) { return { videos: r[0], stories: r[1] }; });
    },
    render: function (inst) {
      var e = OFX.esc, s = inst.state, panel;
      var tab = TABS.filter(function (t) { return t.key === s.tab; })[0] || TABS[0];
      if (tab.key === "videos") {
        panel = inst.data.videos.length ? '<div class="ofx-grid ofx-media-tabs__videos" data-cols="3">' + inst.data.videos.map(function (v, i) {
          return "<div>" + OFX.ui.videoThumb(v.PosterUrl, v.Title, v.Duration, 'data-action="play" data-index="' + i + '"') +
            '<h3 class="ofx-media-tabs__title">' + e(v.Title) + '</h3><p class="ofx-media-tabs__speaker">' + e(v.Speaker) + "</p></div>";
        }).join("") + "</div>" : OFX.ui.empty("No videos yet.");
      } else {
        var items = inst.data.stories.filter(function (x) { return x.Kind === tab.kind; });
        panel = items.length ? '<div class="ofx-grid" data-cols="3">' + items.map(OFX.ui.storyCard).join("") + "</div>" : OFX.ui.empty("No stories yet.");
      }
      return '<div class="ofx-media-tabs__list" role="tablist" aria-label="Media">' + TABS.map(function (t) {
        var on = t.key === tab.key;
        return '<button type="button" role="tab" id="' + inst.id("tab-" + t.key) + '" aria-selected="' + on + '" aria-controls="' + inst.id("panel") + '" tabindex="' + (on ? 0 : -1) + '" class="' + OFX.cx("ofx-media-tabs__tab", on && "is-active") + '" data-action="tab" data-value="' + t.key + '">' + e(t.label) + "</button>";
      }).join("") + '</div><div class="ofx-media-tabs__panel" role="tabpanel" id="' + inst.id("panel") + '" aria-labelledby="' + inst.id("tab-" + tab.key) + '">' + panel + "</div>";
    },
    init: function (inst) {
      // Arrow keys move between tabs (WAI-ARIA tabs pattern).
      inst.el.addEventListener("keydown", function (ev) {
        if (!ev.target.closest(".ofx-media-tabs__tab") || (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft")) return;
        var i = TABS.map(function (t) { return t.key; }).indexOf(inst.state.tab);
        var next = TABS[(i + (ev.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length].key;
        inst.setState({ tab: next });
        document.getElementById(inst.id("tab-" + next)).focus();
      });
    },
    actions: {
      tab: function (inst, el) { inst.setState({ tab: el.getAttribute("data-value") }); },
      play: function (inst, el) { OFX.ui.playVideo(inst.data.videos[Number(el.getAttribute("data-index"))]); },
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "media-tabs", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

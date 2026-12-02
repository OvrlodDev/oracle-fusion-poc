/*!
 * Web part: video-gallery — video posters that play in a dialog.
 * SharePoint list: Videos
 * Props: title, maxItems, onlyFeatured
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "", maxItems: 99, onlyFeatured: false },
    load: function () { return OFX.services.getVideos(); },
    render: function (inst) {
      var e = OFX.esc, p = inst.props;
      var shown = inst.data.filter(function (v) { return !p.onlyFeatured || v.IsFeatured; }).slice(0, p.maxItems);
      inst.shown = shown;
      return "<section>" + (p.title ? OFX.ui.sectionHeader(p.title) : "") +
        (shown.length ? '<div class="ofx-grid ofx-video-gallery__grid" data-cols="3">' + shown.map(function (v, i) {
          return "<div>" + OFX.ui.videoThumb(v.PosterUrl, v.Title, v.Duration, 'data-action="play" data-index="' + i + '"') +
            '<h3 class="ofx-video-gallery__title">' + e(v.Title) + '</h3><p class="ofx-video-gallery__speaker">' + e(v.Speaker) + "</p></div>";
        }).join("") + "</div>" : OFX.ui.empty("No videos yet.")) + "</section>";
    },
    actions: {
      play: function (inst, el) { OFX.ui.playVideo(inst.shown[Number(el.getAttribute("data-index"))]); },
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "video-gallery", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

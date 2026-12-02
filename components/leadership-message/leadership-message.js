/*!
 * Web part: leadership-message — sponsor quote with a video that plays in a dialog.
 * SharePoint list: LeadershipMessages
 * Props: title (overrides the item title), showViewAll
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "", showViewAll: true },
    load: function () { return OFX.services.getLeadershipMessage(); },
    render: function (inst) {
      var e = OFX.esc, m = inst.data, p = inst.props;
      return '<section class="ofx-leadership-message__panel">' +
        OFX.ui.videoThumb(m.PosterUrl, m.Title, "", 'data-action="play"') +
        '<div><p class="ofx-leadership-message__eyebrow">' + e(p.title || m.Title) + "</p>" + OFX.icon("quote", "ofx-leadership-message__quote-icon") +
        '<blockquote class="ofx-leadership-message__quote">' + e(m.Quote) + "</blockquote>" +
        '<p class="ofx-leadership-message__author">' + e(m.Author) + '</p><p class="ofx-leadership-message__role">' + e(m.Role) + "</p>" +
        (p.showViewAll ? '<div class="ofx-leadership-message__more">' + OFX.ui.viewAll("media", "More leadership videos") + "</div>" : "") +
        "</div></section>";
    },
    actions: {
      play: function (inst) {
        var m = inst.data;
        OFX.ui.playVideo({ Title: m.Title, VideoUrl: m.VideoUrl, PosterUrl: m.PosterUrl, Summary: m.Quote });
      },
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "leadership-message", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

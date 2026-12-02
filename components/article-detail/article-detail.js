/*!
 * Web part: article-detail — a full news article or story, with related items alongside.
 * Reads the item id from the page URL (?id=3).
 * SharePoint lists: News or Stories
 * Props: source ("news" | "story"), relatedCount, showRelated
 */
(function () {
  "use strict";
  var SOURCES = {
    news: {
      get: function (id) { return Promise.all([OFX.services.getNewsById(id), OFX.services.getNews()]); },
      tag: function (i) { return i.Category; },
      related: function (item, all, n) {
        var others = all.filter(function (x) { return x.Id !== item.Id; });
        return others.filter(function (x) { return x.Category === item.Category; }).concat(others.filter(function (x) { return x.Category !== item.Category; })).slice(0, n);
      },
      relatedTitle: function () { return "Related news"; },
      card: function (i) { return OFX.ui.newsCard(i); },
      missing: "Article not found",
    },
    story: {
      get: function (id) { return Promise.all([OFX.services.getStoryById(id), OFX.services.getStories()]); },
      tag: function (i) { return i.Kind; },
      related: function (item, all, n) { return all.filter(function (x) { return x.Id !== item.Id && x.Kind === item.Kind; }).slice(0, n); },
      relatedTitle: function (i) { return "More " + (i.Kind === "Success Story" ? "stories" : "highlights"); },
      card: function (i) { return OFX.ui.storyCard(i); },
      missing: "Story not found",
    },
  };

  var def = {
    defaults: { source: "news", relatedCount: 3, showRelated: true, loadingHeight: 24 },
    load: function (inst) {
      var src = SOURCES[inst.props.source] || SOURCES.news;
      return src.get(OFX.query("id")).then(function (r) { return { item: r[0], all: r[1] }; });
    },
    render: function (inst) {
      var e = OFX.esc, p = inst.props, src = SOURCES[p.source] || SOURCES.news, item = inst.data.item;
      if (!item) return OFX.ui.empty("It may have been removed.", src.missing);
      var related = p.showRelated ? src.related(item, inst.data.all, p.relatedCount) : [];
      return '<div class="' + OFX.cx("ofx-article-detail__layout", related.length && "has-aside") + '">' +
        '<article class="ofx-article-detail__article"><img class="ofx-article-detail__img" src="' + e(item.ImageUrl.replace("/800/500", "/1200/600")) + '" alt="">' +
        '<div class="ofx-article-detail__body"><div class="ofx-article-detail__meta">' + OFX.ui.badge(src.tag(item), "teal") +
        '<time datetime="' + e(item.PublishDate) + '">' + e(OFX.formatLongDate(item.PublishDate)) + "</time>" + (item.Author ? "<span>· " + e(item.Author) + "</span>" : "") + "</div>" +
        '<h2 class="ofx-article-detail__title">' + e(item.Title) + '</h2><div class="ofx-article-detail__text">' + item.Body.map(function (para) { return "<p>" + e(para) + "</p>"; }).join("") + "</div></div></article>" +
        (related.length ? '<aside class="ofx-article-detail__aside">' + OFX.ui.sectionHeader(src.relatedTitle(item)) + '<div class="ofx-article-detail__related">' + related.map(src.card).join("") + "</div></aside>" : "") +
        "</div>";
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "article-detail", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

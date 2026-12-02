/*!
 * Web part: faq-accordion — searchable FAQs grouped by category, with "Was this helpful?".
 * SharePoint lists: FAQs (+ FaqFeedback)
 * Props: showSearch, category (show one category only; "" = all)
 */
(function () {
  "use strict";
  var def = {
    defaults: { showSearch: true, category: "" },
    state: function () { return { q: "", open: {} }; },
    watch: ["faq-feedback"],
    load: function () { return OFX.services.getFaqs(); },
    render: function (inst) {
      var e = OFX.esc, s = inst.state, q = s.q.toLowerCase();
      var feedback = OFX.storage.read(OFX.storage.keys.faqFeedback, {});
      var filtered = inst.data.filter(function (f) { return (!inst.props.category || f.Category === inst.props.category) && (f.Title + f.Answer).toLowerCase().indexOf(q) > -1; });
      var cats = OFX.uniq(filtered.map(function (f) { return f.Category; }));
      return '<div class="ofx-faq-accordion__wrap">' +
        (inst.props.showSearch ? OFX.ui.searchBox(inst.id("q"), s.q, "Search FAQs", "search", "ofx-faq-accordion__search") : "") +
        (cats.length === 0 ? OFX.ui.empty("No FAQs match your search.") : "") +
        cats.map(function (cat) {
          return '<section><h2 class="ofx-faq-accordion__cat">' + e(cat) + '</h2><div class="ofx-faq-accordion__panel">' +
            filtered.filter(function (f) { return f.Category === cat; }).map(function (f) {
              var open = !!s.open[f.Id], pid = inst.id("a" + f.Id), bid = inst.id("q" + f.Id);
              return '<div class="ofx-faq-accordion__item"><h3><button type="button" id="' + bid + '" class="ofx-faq-accordion__trigger" aria-expanded="' + open + '" aria-controls="' + pid + '" data-action="toggle" data-id="' + f.Id + '">' +
                "<span>" + e(f.Title) + "</span>" + OFX.icon("chevron-down", "ofx-faq-accordion__chev") + "</button></h3>" +
                '<div class="ofx-faq-accordion__answer" id="' + pid + '" role="region" aria-labelledby="' + bid + '"' + (open ? "" : " hidden") + '><p class="ofx-muted">' + e(f.Answer) + "</p>" +
                '<div class="ofx-faq-accordion__feedback">' + (feedback[f.Id]
                  ? '<span class="ofx-faq-accordion__thanks">Thanks for your feedback!</span>'
                  : '<span class="ofx-muted">Was this helpful?</span><button type="button" class="ofx-btn ofx-btn--outline ofx-btn--sm" data-action="feedback" data-id="' + f.Id + '" data-value="yes">' + OFX.icon("thumbs-up") + " Yes</button>" +
                    '<button type="button" class="ofx-btn ofx-btn--outline ofx-btn--sm" data-action="feedback" data-id="' + f.Id + '" data-value="no">' + OFX.icon("thumbs-down") + " No</button>") +
                "</div></div></div>";
            }).join("") + "</div></section>";
        }).join("") + "</div>";
    },
    actions: {
      search: function (inst, el) { inst.setState({ q: el.value }); },
      toggle: function (inst, el) {
        var id = el.getAttribute("data-id");
        inst.state.open[id] = !inst.state.open[id];
        inst.render();
      },
      feedback: function (inst, el) {
        var id = el.getAttribute("data-id"), v = el.getAttribute("data-value");
        OFX.storage.update(OFX.storage.keys.faqFeedback, {}, function (p) { var n = Object.assign({}, p); n[id] = v; return n; });
        OFX.toast("Thanks for your feedback");
      },
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "faq-accordion", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

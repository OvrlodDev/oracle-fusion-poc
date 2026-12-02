/*!
 * Web part: hero-banner — auto-playing image carousel with call to action.
 * SharePoint list: HeroSlides (CtaPage = a page key from ofx-config.js)
 * Props: autoPlayMs (0 = no autoplay), height (px),
 *        ctaPages (optional list of page keys; a slide whose CtaPage isn't listed shows no button)
 */
(function () {
  "use strict";
  // Slide changes only swap classes/text so the images can cross-fade (no full re-render).
  function hasCta(inst, s) { var only = inst.props.ctaPages || []; return !only.length || only.indexOf(s.CtaPage) > -1; }

  function show(inst, idx) {
    var n = inst.data.length, el = inst.el, s;
    inst.state.i = ((idx % n) + n) % n;
    s = inst.data[inst.state.i];
    Array.prototype.forEach.call(el.querySelectorAll(".ofx-hero-banner__img"), function (img, k) { img.classList.toggle("is-active", k === inst.state.i); });
    Array.prototype.forEach.call(el.querySelectorAll(".ofx-hero-banner__dot"), function (dot, k) {
      dot.classList.toggle("is-active", k === inst.state.i);
      dot.setAttribute("aria-current", String(k === inst.state.i));
    });
    el.querySelector(".ofx-hero-banner__tagline").textContent = s.Tagline;
    el.querySelector(".ofx-hero-banner__title").textContent = s.Title;
    el.querySelector(".ofx-hero-banner__intro").textContent = s.Intro;
    var cta = el.querySelector(".ofx-hero-banner__cta");
    cta.textContent = s.CtaLabel;
    cta.setAttribute("href", OFX.url(s.CtaPage).replace(/&amp;/g, "&"));
    cta.hidden = !hasCta(inst, s);
  }

  var def = {
    defaults: { autoPlayMs: 7000, height: 460, ctaPages: [] },
    state: function () { return { i: 0 }; },
    load: function () { return OFX.services.getHeroSlides(); },
    loading: function (inst) { return '<div class="ofx-hero-banner__stage" style="height:' + inst.props.height + 'px"></div>'; },
    render: function (inst) {
      var e = OFX.esc, slides = inst.data, n = slides.length;
      if (!n) return "";
      var s = slides[inst.state.i] || slides[0];
      return '<section class="ofx-hero-banner__stage" aria-roledescription="carousel" aria-label="Program highlights" style="height:' + Number(inst.props.height) + 'px">' +
        slides.map(function (sl, k) { return '<img class="' + OFX.cx("ofx-hero-banner__img", k === inst.state.i && "is-active") + '" src="' + e(sl.ImageUrl) + '" alt="">'; }).join("") +
        '<div class="ofx-hero-banner__shade"></div>' +
        '<div class="ofx-hero-banner__content" aria-live="polite"><p class="ofx-hero-banner__tagline">' + e(s.Tagline) + '</p><h1 class="ofx-hero-banner__title">' + e(s.Title) + "</h1>" +
        '<p class="ofx-hero-banner__intro">' + e(s.Intro) + '</p><div><a class="ofx-btn ofx-btn--hero ofx-btn--lg ofx-hero-banner__cta" href="' + OFX.url(s.CtaPage) + '"' + (hasCta(inst, s) ? "" : " hidden") + ">" + e(s.CtaLabel) + "</a></div></div>" +
        (n > 1 ? '<div class="ofx-hero-banner__controls">' +
          '<button type="button" class="ofx-btn ofx-btn--hero-outline ofx-btn--icon" data-action="prev" aria-label="Previous slide">' + OFX.icon("chevron-left") + "</button>" +
          slides.map(function (sl, k) { return '<button type="button" class="' + OFX.cx("ofx-hero-banner__dot", k === inst.state.i && "is-active") + '" data-action="go" data-index="' + k + '" aria-label="Go to slide ' + (k + 1) + '" aria-current="' + (k === inst.state.i) + '"></button>'; }).join("") +
          '<button type="button" class="ofx-btn ofx-btn--hero-outline ofx-btn--icon" data-action="next" aria-label="Next slide">' + OFX.icon("chevron-right") + "</button></div>" : "") +
        "</section>";
    },
    init: function (inst) {
      var ms = Number(inst.props.autoPlayMs);
      if (inst.data.length < 2 || !ms) return;
      inst.timer = setInterval(function () { if (document.contains(inst.el)) show(inst, inst.state.i + 1); else clearInterval(inst.timer); }, ms);
    },
    actions: {
      prev: function (inst) { show(inst, inst.state.i - 1); },
      next: function (inst) { show(inst, inst.state.i + 1); },
      go: function (inst, el) { show(inst, Number(el.getAttribute("data-index"))); },
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "hero-banner", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

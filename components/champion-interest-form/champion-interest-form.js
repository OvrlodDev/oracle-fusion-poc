/*!
 * Web part: champion-interest-form — "Become a Champion" registration form.
 * SharePoint list: ChampionApplications (write)
 * Props: title, intro
 */
(function () {
  "use strict";
  var def = {
    defaults: { title: "Become a Champion", intro: "Register your interest and the Change team will be in touch." },
    state: function () { return { name: null, department: "", reason: "" }; },
    watch: ["champion-applications"],
    render: function (inst) {
      var e = OFX.esc, p = inst.props, s = inst.state;
      var applied = OFX.storage.read(OFX.storage.keys.championApplications, []).length > 0;
      var name = s.name === null ? inst.user.name : s.name;
      return '<div class="ofx-panel ofx-champion-interest-form__panel"><h3 class="ofx-champion-interest-form__title">' + e(p.title) + '</h3><p class="ofx-champion-interest-form__intro">' + e(p.intro) + "</p>" +
        (applied ? '<p class="ofx-champion-interest-form__done">You have already registered your interest. Thank you!</p>' : "") +
        '<form class="ofx-champion-interest-form__form" data-submit="submit">' +
        '<div class="ofx-field"><label class="ofx-label" for="' + inst.id("name") + '">Full name *</label><input class="ofx-input" id="' + inst.id("name") + '" name="name" required value="' + e(name) + '" data-input="field"></div>' +
        '<div class="ofx-field"><label class="ofx-label" for="' + inst.id("dept") + '">Department *</label><input class="ofx-input" id="' + inst.id("dept") + '" name="department" required value="' + e(s.department) + '" data-input="field"></div>' +
        '<div class="ofx-field"><label class="ofx-label" for="' + inst.id("why") + '">Why do you want to be a champion?</label><textarea class="ofx-textarea" id="' + inst.id("why") + '" name="reason" rows="3" data-input="field">' + e(s.reason) + "</textarea></div>" +
        '<button type="submit" class="ofx-btn ofx-btn--teal ofx-btn--block">Submit interest</button></form></div>';
    },
    actions: {
      field: function (inst, el) { inst.state[el.name] = el.value; }, // keep typed values across re-renders
      submit: function (inst, form) {
        if (!form.reportValidity()) return;
        var f = form.elements;
        var app = { name: f.namedItem("name").value.trim(), department: f.namedItem("department").value.trim(), reason: f.namedItem("reason").value.trim(), submittedAt: new Date().toISOString() };
        if (!app.name || !app.department) return;
        inst.state.reason = "";
        OFX.storage.update(OFX.storage.keys.championApplications, [], function (p) { return p.concat([app]); });
        OFX.toast("Thank you! Your interest has been registered.");
      },
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "champion-interest-form", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

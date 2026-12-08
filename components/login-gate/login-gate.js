/*!
 * Web part: login-gate — demo sign-in screen (frontend POC only, not real security).
 * In SharePoint the user is already authenticated: set demoLogin:false in ofx-config.js
 * or simply don't add this web part to the page.
 */
(function () {
  "use strict";
  // Demo-only credentials, copied from the React POC.
  var DEMO_USER = "ovrlod";
  var DEMO_PASS = "SNB@16102026";

  var def = {
    state: function () { return { error: "", user: "" }; },
    render: function (inst) {
      var signedIn = OFX.storage.read(OFX.storage.keys.session, false);
      var on = OFX.config().demoLogin !== false && !signedIn;
      document.documentElement.classList.toggle("ofx-no-scroll", on);
      if (!on) return "";
      var e = OFX.esc;
      return '<div class="ofx-login-gate__screen"><form class="ofx-login-gate__form" data-submit="signin" novalidate>' +
        '<div class="ofx-login-gate__head"><p class="ofx-login-gate__brand">SNB</p><h1 class="ofx-login-gate__title">' + e(OFX.t("Oracle Fusion Transformation")) + '</h1><p class="ofx-muted">' + e(OFX.t("Sign in to continue")) + '</p></div>' +
        '<div class="ofx-field"><label class="ofx-label" for="' + inst.id("user") + '">' + e(OFX.t("Username")) + '</label><input class="ofx-input" id="' + inst.id("user") + '" name="username" autocomplete="username" required value="' + e(inst.state.user) + '"></div>' +
        '<div class="ofx-field"><label class="ofx-label" for="' + inst.id("pass") + '">' + e(OFX.t("Password")) + '</label><input class="ofx-input" id="' + inst.id("pass") + '" name="password" type="password" autocomplete="current-password" required></div>' +
        (inst.state.error ? '<p class="ofx-login-gate__error" role="alert">' + e(inst.state.error) + "</p>" : "") +
        '<button type="submit" class="ofx-btn ofx-btn--primary ofx-btn--block">' + e(OFX.t("Sign in")) + "</button></form></div>";
    },
    afterRender: function (inst) {
      var u = inst.el.querySelector("input[name=username]");
      if (u && !inst.el.contains(document.activeElement)) u.focus();
    },
    actions: {
      signin: function (inst, form) {
        var user = String(form.username.value).trim(), pass = form.password.value;
        if (user === DEMO_USER && pass === DEMO_PASS) {
          OFX.storage.write(OFX.storage.keys.session, true);
          inst.setState({ error: "" });
        } else {
          inst.setState({ error: OFX.t("Incorrect username or password."), user: user });
        }
      },
    },
  };
  (window.OFX_PENDING = window.OFX_PENDING || []).push({ name: "login-gate", def: def });
  if (window.OFX && window.OFX.flush) window.OFX.flush();
})();

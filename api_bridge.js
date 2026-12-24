// ============================================================
// CSC WORKSPACE PRO — GITHUB TO APPS SCRIPT JSON API BRIDGE
// ============================================================
(function () {
  var GAS_API_URL = "https://script.google.com/macros/s/AKfycby7SopBWaf4PpiEz1USqQiif97d8G9ZNKO3DZwcAN3SCNzzU-WxpEfxrRGRzaRkfEJ-/exec";
  var APP_KEY = "CSC_VIZAG_PRO_2026";

  function createRunner(state) {
    return new Proxy({}, {
      get: function (_target, prop) {
        if (prop === "then") return undefined;
        if (prop === "withSuccessHandler") {
          return function (fn) {
            return createRunner({
              success: typeof fn === "function" ? fn : null,
              failure: state.failure,
              userObj: state.userObj
            });
          };
        }
        if (prop === "withFailureHandler") {
          return function (fn) {
            return createRunner({
              success: state.success,
              failure: typeof fn === "function" ? fn : null,
              userObj: state.userObj
            });
          };
        }
        if (prop === "withUserObject") {
          return function (obj) {
            return createRunner({
              success: state.success,
              failure: state.failure,
              userObj: obj
            });
          };
        }

        return function () {
          var args = Array.prototype.slice.call(arguments);
          fetch(GAS_API_URL, {
            method: "POST",
            redirect: "follow",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({
              appKey: APP_KEY,
              fn: String(prop),
              args: args
            })
          })
            .then(function (res) { return res.text(); })
            .then(function (txt) {
              var json;
              try {
                json = JSON.parse(txt);
              } catch (e) {
                throw new Error("Server response invalid (Apps Script deploy check cheyandi).");
              }
              if (json && json.ok) {
                if (state.success) state.success(json.data, state.userObj);
              } else {
                var errObj = new Error((json && json.error) ? json.error : "Unknown server error");
                if (state.failure) state.failure(errObj, state.userObj);
                else console.error("[GAS API Error]", prop, errObj);
              }
            })
            .catch(function (err) {
              if (state.failure) state.failure(err, state.userObj);
              else console.error("[GAS Fetch Error]", prop, err);
            });
        };
      }
    });
  }

  window.google = window.google || {};
  window.google.script = window.google.script || {};
  if (!window.google.script.run) {
    window.google.script.run = createRunner({ success: null, failure: null, userObj: undefined });
  }
  window.google.script.host = window.google.script.host || {
    close: function () {},
    origin: window.location.origin
  };
})();

/* Runs before first paint: enables the JS-only animation states and sends
   German-speaking first-time visitors from / to /de/.
   A language choice is only stored when the visitor clicks the EN/DE switch. */
(function () {
  var root = document.documentElement;
  root.classList.add("js");
  try {
    var saved = localStorage.getItem("aeolune-lang");
    var page = (root.getAttribute("lang") || "en").slice(0, 2);
    var browser = ((navigator.languages && navigator.languages[0]) || navigator.language || "").toLowerCase();
    var want = saved || (browser.indexOf("de") === 0 ? "de" : "en");
    if (page === "en" && want === "de" && (location.pathname === "/" || location.pathname === "/index.html")) {
      location.replace("/de/" + location.hash);
    }
  } catch (e) { /* storage blocked - just stay on this page */ }
})();

// Runs in <head> before first paint.
// 1. Marks the page as JS-enabled so CSS can enable the mobile menu.
// 2. Re-applies the theme the visitor picked earlier (avoids a flash).
// 3. Decides the language: saved choice first, then browser language, else English.
(function () {
    var root = document.documentElement;
    root.classList.add("js");

    var theme = null;
    var lang = null;

    try {
        theme = localStorage.getItem("theme");
        lang = localStorage.getItem("lang");
    } catch (error) {
        // Storage can be blocked; defaults are used instead.
    }

    if (theme === "light" || theme === "dark") {
        root.dataset.theme = theme;
    }

    if (lang !== "en" && lang !== "de") {
        var browser = (navigator.language || "en").toLowerCase();
        lang = browser.indexOf("de") === 0 ? "de" : "en";
    }
    root.dataset.lang = lang;

    // Failsafe: never keep text hidden if the translation script does not run.
    setTimeout(function () {
        root.classList.add("i18n-ready");
    }, 2500);
})();

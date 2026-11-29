/*
 * Minimal i18n.
 *
 *   data-i18n="key"                        replaces the element's text
 *   data-i18n-attr="attr=key;attr2=key2"   replaces attribute values
 *
 * Strings live in lang/<code>.json. A key missing from a file keeps
 * the text that is already in the HTML.
 *
 * Other scripts can use:  i18n.t("key", "fallback")
 * and listen for:         document "i18n:change"
 */
(function () {
    "use strict";

    var SUPPORTED = ["en", "de"];
    var root = document.documentElement;
    var cache = {};
    var dictionary = {};
    var language = root.dataset.lang || "en";

    function has(key) {
        return Object.prototype.hasOwnProperty.call(dictionary, key);
    }

    function t(key, fallback) {
        if (has(key)) return dictionary[key];
        return fallback !== undefined ? fallback : key;
    }

    function load(lang) {
        if (cache[lang]) return Promise.resolve(cache[lang]);

        return fetch("lang/" + lang + ".json")
            .then(function (response) {
                if (!response.ok) throw new Error("HTTP " + response.status);
                return response.json();
            })
            .then(function (data) {
                cache[lang] = data;
                return data;
            });
    }

    function apply() {
        root.lang = language;

        document.querySelectorAll("[data-i18n]").forEach(function (element) {
            var key = element.dataset.i18n;
            if (has(key)) element.textContent = dictionary[key];
        });

        document.querySelectorAll("[data-i18n-attr]").forEach(function (element) {
            element.dataset.i18nAttr.split(";").forEach(function (pair) {
                var separator = pair.indexOf("=");
                if (separator === -1) return;

                var attribute = pair.slice(0, separator).trim();
                var key = pair.slice(separator + 1).trim();
                if (has(key)) element.setAttribute(attribute, dictionary[key]);
            });
        });

        document.dispatchEvent(new CustomEvent("i18n:change", { detail: { language: language } }));
    }

    function setLanguage(lang, persist) {
        if (SUPPORTED.indexOf(lang) === -1) return Promise.resolve();

        return load(lang)
            .then(function (data) {
                dictionary = data;
                language = lang;
                root.dataset.lang = lang;

                if (persist) {
                    try {
                        localStorage.setItem("lang", lang);
                    } catch (error) {
                        // Storage can be blocked; the choice just won't persist.
                    }
                }

                apply();
            })
            .catch(function (error) {
                // e.g. opened via file:// or offline: the HTML fallback text stays.
                console.warn("Could not load language '" + lang + "':", error);
            })
            .then(function () {
                root.classList.add("i18n-ready");
            });
    }

    window.i18n = {
        t: t,
        setLanguage: setLanguage,
        current: function () { return language; }
    };

    var toggle = document.getElementById("langToggle");
    if (toggle) {
        toggle.addEventListener("click", function () {
            setLanguage(language === "de" ? "en" : "de", true);
        });
    }

    setLanguage(language, false);
})();

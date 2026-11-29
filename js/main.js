(function () {
    "use strict";

    var root = document.documentElement;

    // Translated string if the language files are loaded, otherwise the English fallback
    function t(key, fallback) {
        return window.i18n ? window.i18n.t(key, fallback) : fallback;
    }

    /* Footer year ---------------------------------------------------------- */

    var year = document.getElementById("year");
    if (year) {
        year.textContent = new Date().getFullYear();
    }

    /* Mobile navigation ---------------------------------------------------- */

    var menuToggle = document.getElementById("menuToggle");
    var navigation = document.getElementById("navigation");

    function setMenu(open) {
        navigation.classList.toggle("is-open", open);
        menuToggle.setAttribute("aria-expanded", String(open));
        menuToggle.setAttribute(
            "aria-label",
            open ? t("menu.close", "Close navigation") : t("menu.open", "Open navigation")
        );
    }

    if (menuToggle && navigation) {
        menuToggle.addEventListener("click", function () {
            setMenu(!navigation.classList.contains("is-open"));
        });

        navigation.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                setMenu(false);
            });
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && navigation.classList.contains("is-open")) {
                setMenu(false);
                menuToggle.focus();
            }
        });
    }

    /* Theme toggle --------------------------------------------------------- */

    var themeToggle = document.getElementById("themeToggle");
    var systemDark = window.matchMedia("(prefers-color-scheme: dark)");

    function currentTheme() {
        return root.dataset.theme || (systemDark.matches ? "dark" : "light");
    }

    function updateThemeLabel() {
        if (!themeToggle) return;
        var next = currentTheme() === "dark" ? "light" : "dark";
        // Pages without the language files (e.g. the German legal pages) can
        // provide their own labels via data-label-to-dark / data-label-to-light.
        themeToggle.setAttribute(
            "aria-label",
            next === "dark"
                ? themeToggle.dataset.labelToDark || t("theme.toDark", "Switch to dark theme")
                : themeToggle.dataset.labelToLight || t("theme.toLight", "Switch to light theme")
        );
    }

    if (themeToggle) {
        updateThemeLabel();

        themeToggle.addEventListener("click", function () {
            var next = currentTheme() === "dark" ? "light" : "dark";
            root.dataset.theme = next;

            try {
                localStorage.setItem("theme", next);
            } catch (error) {
                // Storage can be blocked; the choice just won't persist.
            }

            updateThemeLabel();
        });

        // Keep the label correct if the system theme changes while no choice is saved
        systemDark.addEventListener("change", updateThemeLabel);
    }

    /* Refresh JS-set labels after a language change ------------------------- */

    document.addEventListener("i18n:change", function () {
        updateThemeLabel();

        if (menuToggle && navigation) {
            setMenu(navigation.classList.contains("is-open"));
        }
    });

    /* Highlight the nav link of the section in view ------------------------ */

    var links = {};
    navigation && navigation.querySelectorAll('a[href^="#"]').forEach(function (link) {
        links[link.getAttribute("href").slice(1)] = link;
    });

    var sections = document.querySelectorAll("main section[id]");

    if ("IntersectionObserver" in window && sections.length) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;

                Object.keys(links).forEach(function (id) {
                    if (id === entry.target.id) {
                        links[id].setAttribute("aria-current", "true");
                    } else {
                        links[id].removeAttribute("aria-current");
                    }
                });
            });
        }, { rootMargin: "-45% 0px -50% 0px" });

        sections.forEach(function (section) {
            observer.observe(section);
        });
    }

    /* Copy email address --------------------------------------------------- */

    var copyButton = document.getElementById("copyEmail");
    var copyStatus = document.getElementById("copyStatus");
    var statusTimer;

    function showStatus(message) {
        copyStatus.textContent = message;
        clearTimeout(statusTimer);
        statusTimer = setTimeout(function () {
            copyStatus.textContent = "";
        }, 3000);
    }

    if (copyButton && copyStatus) {
        if (!navigator.clipboard) {
            // Clipboard API unavailable: the mailto button still works.
            copyButton.remove();
        } else {
            copyButton.addEventListener("click", function () {
                navigator.clipboard.writeText(copyButton.dataset.email)
                    .then(function () {
                        showStatus(t("copy.done", "Address copied."));
                    })
                    .catch(function () {
                        showStatus(t("copy.failed", "Could not copy. Please select the address manually."));
                    });
            });
        }
    }
})();

// sd-forge-gallery-toggle
// Adds a Show/Hide button to the generated image section (txt2img, img2img, extras)
// so you can collapse/hide the current generated images (and live preview) with one click.

(function () {
    "use strict";

    const TABS = ["txt2img", "img2img", "extras"];
    const STORAGE_PREFIX = "sd_forge_gallery_hidden_";

    function isHiddenSaved(tab) {
        try {
            return localStorage.getItem(STORAGE_PREFIX + tab) === "1";
        } catch (e) {
            return false;
        }
    }

    function saveHidden(tab, hidden) {
        try {
            localStorage.setItem(STORAGE_PREFIX + tab, hidden ? "1" : "0");
        } catch (e) {
            /* ignore storage errors */
        }
    }

    function applyState(tab, container, btn, banner, hidden) {
        container.classList.toggle("sd-gallery-hidden", hidden);
        btn.classList.toggle("sd-gallery-toggle-active", hidden);
        btn.textContent = hidden ? "\uD83D\uDC41\uFE0F Show" : "\uD83D\uDE48 Hide";
        btn.title = hidden
            ? "Show generated images"
            : "Hide generated images";
        btn.setAttribute("aria-pressed", hidden ? "true" : "false");
        if (banner) {
            banner.style.display = hidden ? "flex" : "none";
        }
    }

    function attachForTab(root, tab) {
        const btnRow = root.querySelector(`#image_buttons_${tab}`);
        const container =
            root.querySelector(`#${tab}_gallery_container`) ||
            root.querySelector(`#${tab}_gallery`);

        if (!btnRow || !container) {
            return;
        }

        const btnId = `${tab}_toggle_gallery_visibility`;
        if (root.querySelector(`#${btnId}`)) {
            return;
        }

        // Copy button classes from an existing sibling button so it matches Forge's theme
        const existingBtn = btnRow.querySelector("button");
        const btn = document.createElement("button");
        btn.id = btnId;
        btn.type = "button";
        btn.className = existingBtn
            ? existingBtn.className.replace(/\btool\b/g, "").trim() + " sd-gallery-toggle-btn"
            : "lg secondary gradio-button sd-gallery-toggle-btn";

        // Subtle clickable banner shown in place of the hidden gallery
        let banner = root.querySelector(`#${tab}_gallery_hidden_banner`);
        if (!banner) {
            banner = document.createElement("div");
            banner.id = `${tab}_gallery_hidden_banner`;
            banner.className = "sd-gallery-hidden-banner";
            banner.textContent = "Images hidden \u2014 click to show";
            banner.title = "Click to reveal generated images";
            container.parentNode.insertBefore(banner, container);
        }

        let hidden = isHiddenSaved(tab);
        applyState(tab, container, btn, banner, hidden);

        function toggle() {
            hidden = !hidden;
            saveHidden(tab, hidden);
            applyState(tab, container, btn, banner, hidden);
        }

        btn.addEventListener("click", toggle);
        banner.addEventListener("click", () => {
            if (hidden) {
                toggle();
            }
        });

        btnRow.appendChild(btn);
    }

    function initAll() {
        const root = typeof gradioApp === "function" ? gradioApp() : document;
        if (!root) {
            return;
        }
        for (const tab of TABS) {
            attachForTab(root, tab);
        }
    }

    if (typeof onUiLoaded === "function") {
        onUiLoaded(() => {
            initAll();
            // Also re-check if Gradio re-renders parts of the DOM
            const root = typeof gradioApp === "function" ? gradioApp() : document.body;
            if (root && typeof MutationObserver !== "undefined") {
                const observer = new MutationObserver(() => initAll());
                observer.observe(root, { childList: true, subtree: true });
            }
        });
    } else {
        window.addEventListener("DOMContentLoaded", initAll);
    }
})();

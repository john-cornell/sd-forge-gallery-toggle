// sd-forge-gallery-toggle
// Adds a fixed Show/Hide button above the generated image gallery (txt2img, img2img, extras)
// so toggling visibility never shifts the button's position.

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

    function applyState(container, btn, banner, hidden) {
        container.classList.toggle("sd-gallery-hidden", hidden);
        btn.classList.toggle("sd-gallery-toggle-active", hidden);
        btn.textContent = hidden ? "\uD83D\uDC41\uFE0F Show Images" : "\uD83D\uDE48 Hide Images";
        btn.title = hidden
            ? "Show generated images"
            : "Hide generated images";
        btn.setAttribute("aria-pressed", hidden ? "true" : "false");
        if (banner) {
            banner.style.display = hidden ? "flex" : "none";
        }
    }

    function attachForTab(root, tab) {
        const container =
            root.querySelector(`#${tab}_gallery_container`) ||
            root.querySelector(`#${tab}_gallery`);
        const panel =
            root.querySelector(`#${tab}_results_panel`) ||
            (container ? container.parentNode : null);

        if (!container || !panel) {
            return;
        }

        const btnId = `${tab}_toggle_gallery_visibility`;
        if (root.querySelector(`#${btnId}`)) {
            return;
        }

        // Copy Forge theme button classes from an existing image button if available
        const sampleBtn = root.querySelector(`#image_buttons_${tab} button`);
        const btn = document.createElement("button");
        btn.id = btnId;
        btn.type = "button";
        btn.className = sampleBtn
            ? sampleBtn.className.replace(/\btool\b/g, "").trim() + " sd-gallery-toggle-btn"
            : "lg secondary gradio-button sd-gallery-toggle-btn";

        // Top toolbar sits above both the progress bar and the gallery so the button never moves
        const bar = document.createElement("div");
        bar.id = `${tab}_gallery_toggle_bar`;
        bar.className = "sd-gallery-toggle-bar";
        bar.appendChild(btn);

        // Subtle clickable banner shown in place of the hidden gallery
        const banner = document.createElement("div");
        banner.id = `${tab}_gallery_hidden_banner`;
        banner.className = "sd-gallery-hidden-banner";
        banner.textContent = "Images hidden \u2014 click to show";
        banner.title = "Click to reveal generated images";

        // Insert top bar as the first element in the results panel, and banner right above the gallery
        panel.insertBefore(bar, panel.firstChild);
        container.parentNode.insertBefore(banner, container);

        let hidden = isHiddenSaved(tab);
        applyState(container, btn, banner, hidden);

        function toggle() {
            hidden = !hidden;
            saveHidden(tab, hidden);
            applyState(container, btn, banner, hidden);
        }

        btn.addEventListener("click", toggle);
        banner.addEventListener("click", () => {
            if (hidden) {
                toggle();
            }
        });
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

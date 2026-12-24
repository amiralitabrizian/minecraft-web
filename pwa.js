(() => {
  "use strict";
  const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  const installPanel = document.getElementById("pwa-install-panel");
  const updatePanel = document.getElementById("pwa-update-panel");
  const installButton = document.getElementById("pwa-install-button");
  const iosHelp = document.getElementById("pwa-ios-help");
  let installPrompt = null;
  let registration = null;
  let reloading = false;

  function recentlyDismissed(key) {
    try { return Date.now() - Number(localStorage.getItem(key) || 0) < 7 * 86400000; } catch (_) { return false; }
  }
  function dismiss(panel, key) {
    if (panel) panel.hidden = true;
    try { localStorage.setItem(key, String(Date.now())); } catch (_) {}
  }
  document.querySelectorAll("[data-pwa-dismiss]").forEach(button => button.addEventListener("click", () => {
    const panel = button.closest(".pwa-dialog");
    dismiss(panel, panel && panel.id === "pwa-update-panel" ? "pwa-update-dismissed" : "pwa-install-dismissed");
  }));

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    if (!isStandalone() && !recentlyDismissed("pwa-install-dismissed") && installPanel) {
      iosHelp.hidden = true;
      installButton.textContent = "نصب بازی";
      installPanel.hidden = false;
    }
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    if (installPanel) installPanel.hidden = true;
  });
  if (installButton) installButton.addEventListener("click", async () => {
    if (installPrompt) {
      const promptEvent = installPrompt;
      installPrompt = null;
      try {
        await promptEvent.prompt();
        await promptEvent.userChoice;
      } catch (error) { console.warn("PWA install prompt:", error); }
      if (installPanel) installPanel.hidden = true;
    } else if (isIOS() && !isStandalone()) {
      iosHelp.hidden = false;
      installButton.textContent = "متوجه شدم";
      installButton.onclick = () => { installPanel.hidden = true; };
    }
  });

  if (isIOS() && !isStandalone() && installPanel && !recentlyDismissed("pwa-install-dismissed")) {
    window.setTimeout(() => {
      if (!isStandalone() && !recentlyDismissed("pwa-install-dismissed")) {
        iosHelp.hidden = false;
        installButton.textContent = "راهنمای نصب";
        installPanel.hidden = false;
      }
    }, 1800);
  }

  if (!("serviceWorker" in navigator) || !(location.protocol === "https:" || location.hostname === "localhost")) return;
  window.addEventListener("load", async () => {
    try {
      registration = await navigator.serviceWorker.register("./service-worker.js", { scope: "./", updateViaCache: "none" });
      registration.update().catch(() => {});
      const showUpdate = () => {
        if (registration && registration.waiting && navigator.serviceWorker.controller &&
            updatePanel && !recentlyDismissed("pwa-update-dismissed")) updatePanel.hidden = false;
      };
      showUpdate();
      registration.addEventListener("updatefound", () => {
        const worker = registration.installing;
        if (!worker) return;
        worker.addEventListener("statechange", () => {
          if (worker.state === "installed" && navigator.serviceWorker.controller) showUpdate();
        });
      });
      if (installPanel && !isStandalone() && !installPrompt && !isIOS()) {
        // Chromium only raises beforeinstallprompt after eligibility is met.
        installPanel.hidden = true;
      }
    } catch (error) { console.warn("Service worker registration failed:", error); }
  });

  const updateButton = document.getElementById("pwa-update-button");
  if (updateButton) updateButton.addEventListener("click", () => {
    if (registration && registration.waiting) {
      updateButton.disabled = true;
      registration.waiting.postMessage({ type: "SKIP_WAITING" });
    }
  });
  navigator.serviceWorker && navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (reloading) return;
    reloading = true;
    window.location.reload();
  });
})();

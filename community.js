/* Minecraft2D Community statistics client.
 * Sends only game statistics to the private Google Sheet's write endpoint.
 * The endpoint accepts public writes; never put admin credentials here.
 */
"use strict";

(() => {
  const API_URL = "https://script.google.com/macros/s/AKfycbzlc0a-1BahFcvIXxN97d5SZD9H-ndRF6oqyMwyvstnmqhSafknauTma5o5nC9fJe78/exec";
  const STORAGE_KEY = "minecraft2d-community-stats-v1";
  const SYNC_INTERVAL_SECONDS = 30;
  const SAVE_INTERVAL_SECONDS = 5;

  function randomHex(bytes = 16) {
    try {
      const data = new Uint8Array(bytes);
      crypto.getRandomValues(data);
      return Array.from(data, b => b.toString(16).padStart(2, "0")).join("");
    } catch (_) {
      return Array.from({ length: bytes * 2 }, () =>
        Math.floor(Math.random() * 16).toString(16)).join("");
    }
  }

  function loadStats() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved && typeof saved === "object" &&
          /^p_[a-f0-9]{32}$/.test(saved.playerId || "")) {
        return {
          playerId: saved.playerId,
          displayName: String(saved.displayName || "").slice(0, 40) || "Player",
          totalPlayTime: Math.max(0, Number(saved.totalPlayTime) || 0),
          blocksBroken: Math.max(0, Number(saved.blocksBroken) || 0),
          blocksPlaced: Math.max(0, Number(saved.blocksPlaced) || 0),
          enemiesKilled: Math.max(0, Number(saved.enemiesKilled) || 0),
          deathCount: Math.max(0, Number(saved.deathCount) || 0)
        };
      }
    } catch (_) {}
    return {
      playerId: "p_" + randomHex(16),
      displayName: "Player-" + randomHex(3).toUpperCase(),
      totalPlayTime: 0,
      blocksBroken: 0,
      blocksPlaced: 0,
      enemiesKilled: 0,
      deathCount: 0
    };
  }

  const stats = loadStats();
  const sessionId = "s_" + randomHex(16);
  let sessionSeconds = 0;
  let syncTimer = 0;
  let saveTimer = 0;
  let sending = false;
  let pending = false;

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch (error) {
      console.warn("[Community] Could not save local statistics:", error);
    }
  }

  function payload() {
    return {
      action: "sync",
      playerId: stats.playerId,
      displayName: stats.displayName,
      sessionId,
      totalPlayTime: Math.floor(stats.totalPlayTime),
      lastSession: Math.floor(sessionSeconds),
      blocksBroken: stats.blocksBroken,
      blocksPlaced: stats.blocksPlaced,
      enemiesKilled: stats.enemiesKilled,
      deathCount: stats.deathCount
    };
  }

  function sync() {
    persist();
    if (sending) {
      pending = true;
      return;
    }
    sending = true;
    fetch(API_URL, {
      method: "POST",
      mode: "no-cors",
      redirect: "follow",
      keepalive: true,
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload())
    }).catch(error => {
      console.warn("[Community] Statistics sync failed; will retry:", error);
    }).finally(() => {
      sending = false;
      if (pending) {
        pending = false;
        sync();
      }
    });
  }

  function record(key) {
    if (!["blocksBroken", "blocksPlaced", "enemiesKilled", "deathCount"].includes(key)) return;
    stats[key] = Math.max(0, Math.floor(Number(stats[key]) || 0)) + 1;
    persist();
  }

  function tick(dt) {
    if (document.hidden || !Number.isFinite(dt) || dt <= 0) return;
    const safeDt = Math.min(dt, 0.25);
    stats.totalPlayTime += safeDt;
    sessionSeconds += safeDt;
    saveTimer += safeDt;
    syncTimer += safeDt;

    if (saveTimer >= SAVE_INTERVAL_SECONDS) {
      saveTimer = 0;
      persist();
    }
    if (syncTimer >= SYNC_INTERVAL_SECONDS) {
      syncTimer = 0;
      sync();
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) sync();
  });
  window.addEventListener("pagehide", sync);
  window.addEventListener("beforeunload", sync);

  persist();
  window.MinecraftCommunity = Object.freeze({ tick, record, sync });
})();

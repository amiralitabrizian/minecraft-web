"use strict";

(() => {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const gameShell = document.getElementById("game-shell");
  const statusText = document.getElementById("debug-status");
  const rotateScreen = document.getElementById("rotate-screen");
  const tryLandscapeButton = document.getElementById("try-landscape");
  const leftButton = document.getElementById("left-button");
  const rightButton = document.getElementById("right-button");
  const jumpButton = document.getElementById("jump-button");
  const breakButton = document.getElementById("break-button");
  const placeButton = document.getElementById("place-button");
  const touchBreakButton = document.getElementById("touch-break-button");
  const touchPlaceButton = document.getElementById("touch-place-button");
  const blockTypeSelect = document.getElementById("block-type");
  const hotbarElement = document.getElementById("hotbar");
  const inventoryElement = document.getElementById("inventory-panel");
  const inventoryToggle = document.getElementById("inventory-toggle");
  const craftingToggle = document.getElementById("crafting-toggle");
  const craftingPanel = document.getElementById("crafting-panel");
  const furnacePanel = document.getElementById("furnace-panel");
  const vitalsElement = document.getElementById("vitals-hud");
  const clockElement = document.getElementById("clock-hud");
  const deathPanel = document.getElementById("death-panel");
  const mainMenuPanel = document.getElementById("main-menu-panel");
  const saveButton = document.getElementById("save-button");
  const loadButton = document.getElementById("load-button");
  const newGameButton = document.getElementById("new-game-button");
  const touchAttackButton = document.getElementById("touch-attack-button");
  const touchEatButton = document.getElementById("touch-eat-button");
  const touchInteractButton = document.getElementById("touch-interact-button");
  const touchPickupButton = document.getElementById("touch-pickup-button");
  const pauseMenuButton = document.getElementById("pause-menu-button");
  const menuSaveButton = document.getElementById("menu-save-button");
  const menuSaveStatus = document.getElementById("menu-save-status");
  const soundToggleButton = document.getElementById("sound-toggle");
  const musicVolumeInput = document.getElementById("music-volume");
  const effectsVolumeInput = document.getElementById("effects-volume");
  const musicVolumeValue = document.getElementById("music-volume-value");
  const effectsVolumeValue = document.getElementById("effects-volume-value");
  const aboutToggleButton = document.getElementById("about-toggle");
  const aboutPanel = document.getElementById("about-panel");
  const helpToggleButton = document.getElementById("help-toggle");
  const mobileHelpPanel = document.getElementById("mobile-help-panel");
  const mobileHelpCloseButton = document.getElementById("mobile-help-close");

  if (!canvas || !ctx || !window.MinecraftWorld || !window.MinecraftSystems) throw new Error("Game setup failed. Check index.html, world.js and survival.js.");

  const { World, BLOCK_SIZE, COLORS, rectanglesOverlap, surfaceY } = window.MinecraftWorld;
  const Systems = window.MinecraftSystems;
  const { TOOL_INFO, RECIPES, ITEM_NAMES, FOOD_VALUES, SMELT_RECIPES, BLOCK_HARDNESS, GameClock, MobSystem, furnaceState, updateFurnace } = Systems;
  // A persistent landmark that connects the block world to the city module.
  const CITY_PORTAL_X = 2400;
  let cityPortalHoldStarted = 0;
  let cityPortalAutoEntering = false;
  const CITY_PORTAL_HOLD_MS = 2600;
  const isTouchPortalDevice = () => window.matchMedia("(pointer: coarse)").matches || window.innerWidth <= 760;
  function isNearCityPortal() {
    return Math.abs((player?.x || 0) - CITY_PORTAL_X) < 132;
  }
  function updateCityPortalAccess() {
    const button = document.getElementById("menu-city-button");
    const hint = document.getElementById("city-portal-hint");
    const near = isNearCityPortal();
    const mobile = isTouchPortalDevice();
    if (button) {
      button.disabled = !near;
      button.textContent = near ? "🌿 ورود به نفس شهر" : "🌿 نفس شهر 🔒";
      button.setAttribute("aria-label", near ? "ورود به نفس شهر" : "برای ورود، دروازه را در دنیا پیدا کن");
    }
    if (hint) hint.textContent = near
      ? (mobile ? "داخل دروازه بمان تا انتقال کامل شود…" : "دروازه پیدا شد؛ کلید G را بزن یا وارد شهر شو")
      : "در دنیا دنبال دروازه بگرد";

    if (!mobile) {
      cityPortalHoldStarted = 0;
      cityPortalAutoEntering = false;
      const oldProgress = document.getElementById("city-portal-hold-progress");
      if (oldProgress) oldProgress.remove();
      return;
    }
    let progress = document.getElementById("city-portal-hold-progress");
    if (near && !cityPortalAutoEntering) {
      if (!progress) {
        progress = document.createElement("div");
        progress.id = "city-portal-hold-progress";
        progress.innerHTML = '<span>برای ورود، داخل دروازه بمان</span><i><b></b></i>';
        progress.style.cssText = "position:fixed;z-index:9998;left:50%;bottom:max(24px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(300px,82vw);padding:12px 16px;border:1px solid #a8ffe1;border-radius:16px;background:#082b32ed;color:#fff;text-align:center;font:700 13px/1.7 Tahoma,Arial,sans-serif;box-shadow:0 8px 30px #0008;pointer-events:none";
        progress.querySelector("i").style.cssText = "display:block;height:8px;margin-top:7px;border-radius:20px;background:#ffffff35;overflow:hidden";
        progress.querySelector("b").style.cssText = "display:block;width:0;height:100%;border-radius:20px;background:linear-gradient(90deg,#65e6a0,#a6f3e8);transition:width .08s linear";
        document.body.appendChild(progress);
      }
      if (!cityPortalHoldStarted) cityPortalHoldStarted = performance.now();
      const ratio = Math.min(1, (performance.now() - cityPortalHoldStarted) / CITY_PORTAL_HOLD_MS);
      progress.querySelector("b").style.width = `${ratio * 100}%`;
      if (ratio >= 1) {
        cityPortalAutoEntering = true;
        progress.querySelector("span").textContent = "در حال انتقال به نفس شهر…";
        enterCityFromPortal();
      }
    } else {
      cityPortalHoldStarted = 0;
      if (progress) progress.remove();
    }
  }
  function enterCityFromPortal() {
    if (!isNearCityPortal()) return false;
    const cityButton = document.getElementById("menu-city-button");
    if (cityButton) {
      Sound.unlock();
      let veil = document.getElementById("city-portal-transition");
      if (!veil) {
        veil = document.createElement("div");
        veil.id = "city-portal-transition";
        veil.setAttribute("aria-hidden", "true");
        veil.style.cssText = "position:fixed;inset:0;z-index:9999;pointer-events:none;opacity:0;background:radial-gradient(circle at center,#8affd8 0%,#167e83 38%,#071b2b 100%);transition:opacity .42s ease";
        document.body.appendChild(veil);
      }
      veil.style.opacity = "1";
      window.setTimeout(() => {
        cityButton.click();
        window.setTimeout(() => { veil.style.opacity = "0"; }, 100);
      }, 420);
      return true;
    }
    setStatus("درگاه نفس شهر هنوز آماده نیست؛ صفحه را دوباره بارگذاری کن.");
    return true;
  }

  // Sound is unlocked only after the first user gesture (browser autoplay policy).
  const Sound = (() => {
    let enabled = localStorage.getItem("minecraft2d-sound") !== "off";
    let unlocked = false;
    let audioContext = null;
    let music = null;
    const readVolume = (key, fallback) => {
      const raw = localStorage.getItem(key);
      if (raw === null || raw === "") return fallback;
      const stored = Number(raw);
      return Number.isFinite(stored) ? Math.max(0, Math.min(100, stored)) : fallback;
    };
    let musicVolume = readVolume("minecraft2d-music-volume", 18);
    let effectsVolume = readVolume("minecraft2d-effects-volume", 100);
    const files = {
      food: "./sounds/food.mp3",
      sheep: "./sounds/sheep-hit.mp3",
      cow: "./sounds/cow-hit.mp3",
      zombie: "./sounds/zombie.mp3"
    };
    function updateButton() {
      if (soundToggleButton) soundToggleButton.textContent = enabled ? "♫ صدا روشن" : "♫ صدا خاموش";
    }
    function startMusic() {
      if (!enabled || !unlocked) return;
      if (!music) {
        music = new Audio("./sounds/background_music.mp3");
        music.loop = true;
        music.preload = "none";
        music.volume = musicVolume / 100;
      }
      music.volume = musicVolume / 100;
      if (music.paused && musicVolume > 0) music.play().catch(() => {});
    }
    function unlock() {
      unlocked = true;
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass && !audioContext) {
        try { audioContext = new AudioContextClass(); } catch (_) { audioContext = null; }
      }
      if (audioContext && audioContext.state === "suspended") audioContext.resume().catch(() => {});
      startMusic();
    }
    function tone(frequency, duration = 0.08, wave = "square", volume = 0.045, endFrequency = null) {
      if (!enabled || !audioContext) return;
      try {
        const now = audioContext.currentTime;
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.type = wave;
        oscillator.frequency.setValueAtTime(Math.max(35, frequency), now);
        if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(35, endFrequency), now + duration);
        gain.gain.setValueAtTime(volume * effectsVolume / 100, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        oscillator.connect(gain); gain.connect(audioContext.destination);
        oscillator.start(now); oscillator.stop(now + duration);
      } catch (_) { /* Audio is optional; never interrupt gameplay. */ }
    }
    function noise(duration = 0.075, volume = 0.045) {
      if (!enabled || !audioContext) return;
      try {
        const length = Math.max(1, Math.floor(audioContext.sampleRate * duration));
        const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
        const channel = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) channel[i] = (Math.random() * 2 - 1) * (1 - i / length);
        const source = audioContext.createBufferSource();
        const gain = audioContext.createGain();
        source.buffer = buffer; gain.gain.value = volume * effectsVolume / 100;
        source.connect(gain); gain.connect(audioContext.destination); source.start();
      } catch (_) { /* Audio is optional. */ }
    }
    function file(name, volume = 0.55) {
      if (!enabled || !unlocked || !files[name]) return;
      try {
        const audio = new Audio(files[name]);
        audio.volume = volume * effectsVolume / 100;
        audio.play().catch(() => {});
      } catch (_) { /* Audio is optional. */ }
    }
    function play(kind) {
      if (!enabled || !unlocked) return;
      switch (kind) {
        case "break": noise(0.09, 0.07); tone(120, 0.07, "triangle", 0.025, 65); break;
        case "place": tone(245, 0.07, "square", 0.035, 180); break;
        case "pickup": tone(620, 0.07, "sine", 0.045, 880); break;
        case "jump": tone(260, 0.11, "triangle", 0.035, 430); break;
        case "attack": tone(190, 0.06, "sawtooth", 0.035, 95); break;
        case "hurt": tone(115, 0.16, "sawtooth", 0.055, 55); break;
        case "food": file("food", 0.55); tone(580, 0.07, "sine", 0.018, 760); break;
        case "sheep": file("sheep", 0.65); break;
        case "cow": file("cow", 0.65); break;
        case "zombie": file("zombie", 0.48); break;
      }
    }
    function setMusicVolume(value) {
      musicVolume = Math.max(0, Math.min(100, Number(value) || 0));
      localStorage.setItem("minecraft2d-music-volume", String(musicVolume));
      if (music) {
        music.volume = musicVolume / 100;
        if (musicVolume === 0) music.pause();
        else if (enabled && unlocked && music.paused) music.play().catch(() => {});
      }
      return musicVolume;
    }
    function setEffectsVolume(value) {
      effectsVolume = Math.max(0, Math.min(100, Number(value) || 0));
      localStorage.setItem("minecraft2d-effects-volume", String(effectsVolume));
      return effectsVolume;
    }
    function toggle() {
      enabled = !enabled;
      localStorage.setItem("minecraft2d-sound", enabled ? "on" : "off");
      if (!enabled && music) music.pause();
      if (enabled) unlock();
      updateButton();
      return enabled;
    }
    function getVolumes() { return { music: musicVolume, effects: effectsVolume }; }
    updateButton();
    return { unlock, play, toggle, setMusicVolume, setEffectsVolume, getVolumes, isEnabled: () => enabled, updateButton,
      pauseMusic: () => { if (music) music.pause(); },
      resumeMusic: startMusic
    };
  })();
  // رابط کنترل موسیقی بین بازی اصلی و محیط مستقل نفس شهر.
  window.Minecraft2DAudio = Sound;
  const world = new World();
  const player = { x: 80, y: 0, width: 32, height: 72, vx: 0, vy: 0, onGround: false,
    health: 20, maxHealth: 20, hunger: 20, maxHunger: 20, hungerTimer: 0, starvationTimer: 0,
    regenTimer: 0, fallStartY: null, alive: true, damageTimer: 0 };
  const camera = { x: 0, y: 0 };
  let cameraInitialized = false;
  const keys = { left: false, right: false, sprint: false, sprintLeft: false, sprintRight: false };
  const touch = { left: false, right: false, sprintLeft: false, sprintRight: false };
  let lastLeftPress = 0, lastRightPress = 0;
  let selectedBlock = null;
  let hoveredBlock = null;
  let pointerWorld = null;
  let lastTime = 0;
  let worldReady = false;
  let dpr = 1;
  let breakState = null;
  const drops = [];
  const clock = new GameClock(360);
  const mobs = new MobSystem();
  const furnaces = new Map();
  let activeStationKey = null;
  let activeStationType = null;
  let activeCraftingRecipe = 0;
  let attackCooldown = 0;
  let eatCooldown = 0;
  let autoSaveTimer = 0;
  let hudRefreshTimer = 0;
  let deathShown = false;
  const inventory = Array(36).fill(null);
  inventory[0] = { type: "torch", count: 16 };
  let selectedSlot = 0;
  let inventoryOpen = false;
  let walkTime = 0;
  let dragSourceIndex = null;
  let dragStartPoint = null;
  let dragPointerId = null;
  let pendingTouchMoveIndex = null;
  let suppressSlotClick = false;
  let lastFoodTap = { index: -1, time: 0 };
  const STACK_LIMIT = 64;
  const PLACEABLE_TYPES = new Set(["grass", "dirt", "stone", "wood", "leaves", "leaf", "coal", "iron", "gold", "diamond", "torch", "crafting_table", "furnace", "planks"]);
  const NON_DROPPABLE_WITHOUT_PICKAXE = new Set(["stone", "coal", "iron", "gold", "diamond"]);
  const MAX_INTERACT_DISTANCE = BLOCK_SIZE * 4.5;
  const MAX_PLACE_DISTANCE = BLOCK_SIZE * 3;
  const FALL_DAMAGE_THRESHOLD = BLOCK_SIZE * 4;
  function selectedStack() { return inventory[selectedSlot]; }
  function selectedToolInfo() { const stack = selectedStack(); return stack ? TOOL_INFO[stack.type] || null : null; }
  function breakDurationFor(block) {
    const hardness = BLOCK_HARDNESS[block && block.type] ?? .8;
    const tool = selectedToolInfo();
    const selected = selectedStack();
    const effective = !!(tool && tool.targets.includes(block && block.type) && (!selected || selected.durability !== 0));
    return effective ? Math.max(120, hardness * 1000 / tool.speed) : hardness * 1800;
  }

  // Convert the original Pygame per-frame values (speed=2, gravity=.4, jump=-6.3 at 60 FPS) to per-second physics.
  const MOVE_SPEED = 120;
  const GRAVITY = 1440;
  const JUMP_SPEED = 378;
  function setStatus(message) { statusText.textContent = message; }
  function playerRect() { return { x: player.x, y: player.y, width: player.width, height: player.height }; }
  function centerDistance(block) {
    const dx = player.x + player.width / 2 - (block.x + BLOCK_SIZE / 2);
    const dy = player.y + player.height / 2 - (block.y + BLOCK_SIZE / 2);
    return Math.hypot(dx, dy);
  }
  function isInReach(block) {
    return !!block && centerDistance(block) <= MAX_INTERACT_DISTANCE;
  }
  function isWithinPlaceReach(block) {
    return !!block && centerDistance(block) <= MAX_PLACE_DISTANCE;
  }

  function resizeCanvas() {
    const rect = gameShell.getBoundingClientRect();
    const touchLike = navigator.maxTouchPoints > 0 || matchMedia("(pointer: coarse)").matches;
    dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, touchLike ? 1.5 : 2));
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    keepPlayerInWorld();
    updateCamera(true);
    if (worldReady) render();
  }

  function isPortraitViewport() {
    // Use the live viewport first; some mobile browsers update the orientation
    // media query a little later than the visible screen after rotation.
    const viewport = window.visualViewport;
    const width = Math.round(viewport?.width || window.innerWidth || document.documentElement.clientWidth);
    const height = Math.round(viewport?.height || window.innerHeight || document.documentElement.clientHeight);
    const orientationType = screen.orientation?.type || "";
    if (orientationType.startsWith("landscape")) return false;
    if (orientationType.startsWith("portrait")) return true;
    return height > width || matchMedia("(orientation: portrait)").matches;
  }

  function updateDeviceMode() {
    const touchDevice = navigator.maxTouchPoints > 0 || "ontouchstart" in window ||
      matchMedia("(pointer: coarse)").matches || matchMedia("(hover: none)").matches;
    document.body.classList.toggle("touch-device", touchDevice);
    const portrait = isPortraitViewport();
    // اجرای گوشی در هر دو جهت؛ صفحهٔ چرخاندن اجباری دیگر بازی را مسدود نمی‌کند.
    const needsLandscape = false;
    document.body.classList.toggle("needs-landscape", false);
    document.body.classList.toggle("phone-landscape", touchDevice && !portrait);
    document.body.classList.toggle("phone-portrait", touchDevice && portrait);
    setStatus("بازی آماده است — بلاک‌ها را لمس یا کلیک کن");
    console.log("[DEVICE]", { touchDevice, portrait, needsLandscape, width: innerWidth, height: innerHeight });
  }

  async function requestLandscape() {
    // Orientation lock works on many Android browsers and installed PWAs.
    // iOS/Safari may reject it; the rotate screen remains until the user
    // physically turns the phone, then the game appears automatically.
    try {
      if (screen.orientation && typeof screen.orientation.lock === "function") {
        await screen.orientation.lock("landscape");
      }
    } catch (error) {
      console.info("This browser needs manual rotation to landscape:", error.message);
    }
    updateDeviceMode();
    resizeCanvas();
  }

  function releaseInputs() {
    keys.left = keys.right = keys.sprint = keys.sprintLeft = keys.sprintRight = touch.left = touch.right = touch.sprintLeft = touch.sprintRight = false;
    [leftButton, rightButton, jumpButton].forEach(button => button && button.classList.remove("is-pressed"));
    cancelBreaking();
  }

  function keepPlayerInWorld() {
    const viewWidth = gameShell.clientWidth;
    // Keep the player in the visible camera area, while the camera can follow along the world.
    if (!Number.isFinite(player.x)) player.x = 80;
    player.x = Math.max(-BLOCK_SIZE * 100000, Math.min(player.x, BLOCK_SIZE * 100000));
    if (viewWidth <= 0) player.x = 80;
  }

  function updateCamera(snap = false, dt = 1 / 60) {
    const w = gameShell.clientWidth;
    const h = gameShell.clientHeight;
    // Follow the player near screen center, with smoothing like the original Camera class.
    const targetX = player.x + player.width / 2 - w * 0.5;
    const targetY = player.y + player.height / 2 - h * 0.5;
    if (!cameraInitialized || snap) {
      camera.x = targetX;
      camera.y = targetY;
      cameraInitialized = true;
    } else {
      const follow = 1 - Math.pow(1 - 0.15, Math.max(0, dt) * 60);
      camera.x += (targetX - camera.x) * follow;
      camera.y += (targetY - camera.y) * follow;
    }
  }

  function jump(source) {
    if (!player.alive || anyPanelOpen() || document.body.classList.contains("needs-landscape")) return;
    if (player.onGround) {
      player.vy = -JUMP_SPEED;
      player.onGround = false;
      Sound.play("jump");
      setStatus("پرش!");
      console.log("[JUMP]", source);
    }
  }

  function keyDown(event) {
    const code = event.code;
    const key = event.key.toLowerCase();
    if (code === "KeyA" || key === "a" || code === "ArrowLeft") {
      if (!event.repeat) { const now = performance.now(); if (now - lastLeftPress < 350) keys.sprintLeft = true; lastLeftPress = now; }
      keys.left = true; event.preventDefault();
    }
    if (code === "KeyD" || key === "d" || code === "ArrowRight") {
      if (!event.repeat) { const now = performance.now(); if (now - lastRightPress < 350) keys.sprintRight = true; lastRightPress = now; }
      keys.right = true; event.preventDefault();
    }
    if (code === "ShiftLeft" || code === "ShiftRight") keys.sprint = true;
    if (code === "Space" || code === "ArrowUp" || key === "w") { event.preventDefault(); if (!event.repeat) jump("keyboard"); }
    if (!event.repeat && (key === "e" || code === "KeyE")) { event.preventDefault(); if (!anyPanelOpen()) { inventoryOpen = !inventoryOpen; renderInventory(); } else closeAllPanels(); return; }
    if (!event.repeat && (key === "f" || code === "KeyF")) { event.preventDefault(); attackAtPointer(); }
    if (!event.repeat && (key === "r" || code === "KeyR")) { event.preventDefault(); eatSelectedFood(); }
    if (!event.repeat && (key === "g" || code === "KeyG")) { event.preventDefault(); if (!isTouchPortalDevice() && !enterCityFromPortal()) interactAtPointer(); }
    if (!event.repeat && (key === "c" || code === "KeyC")) { event.preventDefault(); if (anyPanelOpen()) closeAllPanels(); else openCraftingMenu(false); }
    if (!event.repeat && /^[1-9]$/.test(key)) { selectedSlot = Number(key) - 1; renderInventory(); }
    if (!event.repeat && (code === "Backspace" || code === "Delete")) { event.preventDefault(); startBreaking(hoveredBlock || selectedBlock); }
    if (!event.repeat && (key === "q" || code === "KeyQ")) { event.preventDefault(); placeBlockNearSelection(); }
  }

  function keyUp(event) {
    const code = event.code;
    const key = event.key.toLowerCase();
    if (code === "KeyA" || key === "a" || code === "ArrowLeft") { keys.left = false; keys.sprintLeft = false; }
    if (code === "KeyD" || key === "d" || code === "ArrowRight") { keys.right = false; keys.sprintRight = false; }
    if (code === "ShiftLeft" || code === "ShiftRight") keys.sprint = false;
    if (key === "e" || code === "KeyE" || code === "Backspace" || code === "Delete") cancelBreaking();
  }

  function connectHoldButton(button, direction) {
    if (!button) return;
    const activePointers = new Set();
    let lastPress = 0;
    const sprintKey = direction === "left" ? "sprintLeft" : "sprintRight";
    const begin = event => {
      if (document.body.classList.contains("needs-landscape")) return;
      if (event.cancelable) event.preventDefault();
      if (event.pointerId !== undefined) activePointers.add(event.pointerId);
      const now = performance.now();
      if (now - lastPress < 350) touch[sprintKey] = true;
      lastPress = now;
      touch[direction] = true;
      button.classList.add("is-pressed");
    };
    const finish = event => {
      if (event && event.pointerId !== undefined) activePointers.delete(event.pointerId);
      // The window-level release below also handles a finger leaving the button.
      if (event && activePointers.size && event.pointerId !== undefined) return;
      activePointers.clear();
      touch[direction] = false;
      touch[sprintKey] = false;
      button.classList.remove("is-pressed");
    };
    button.addEventListener("pointerdown", begin, { passive: false });
    window.addEventListener("pointerup", finish, { passive: true });
    window.addEventListener("pointercancel", finish, { passive: true });
    // Fallback for older mobile browsers without Pointer Events.
    if (!window.PointerEvent) {
      button.addEventListener("touchstart", begin, { passive: false });
      window.addEventListener("touchend", finish, { passive: true });
      window.addEventListener("touchcancel", finish, { passive: true });
      button.addEventListener("mousedown", begin);
      window.addEventListener("mouseup", finish);
    }
    button.addEventListener("contextmenu", event => event.preventDefault());
    button.addEventListener("dragstart", event => event.preventDefault());
  }

  function screenToWorld(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left + camera.x, y: event.clientY - rect.top + camera.y };
  }

  function blockAtPoint(point) {
    const bx = Math.floor(point.x / BLOCK_SIZE) * BLOCK_SIZE;
    const by = Math.floor(point.y / BLOCK_SIZE) * BLOCK_SIZE;
    return world.getAt(bx, by);
  }

  function updateHoveredBlock(event) {
    pointerWorld = screenToWorld(event);
    const block = blockAtPoint(pointerWorld);
    hoveredBlock = block && isInReach(block) ? block : null;
    // Keep the current target in sync for the touch action buttons too.
    if (hoveredBlock && !breakState) selectedBlock = hoveredBlock;
    render();
  }

  function collectDropAtWorldPoint(point) {
    if (!point || !player.alive || anyPanelOpen()) return false;
    let bestIndex = -1, bestDistance = Infinity;
    for (let i = 0; i < drops.length; i++) {
      const drop = drops[i];
      const dx = point.x - (drop.x + 9), dy = point.y - (drop.y + 9);
      const distance = Math.hypot(dx, dy);
      if (distance <= 25 && distance < bestDistance) { bestDistance = distance; bestIndex = i; }
    }
    if (bestIndex < 0) return false;
    const drop = drops[bestIndex];
    const added = addItemPartial(drop.type, Math.max(1, drop.count || 1), drop.durability ?? null, false);
    if (added <= 0) { setStatus("کیف ابزار جا ندارد؛ ابتدا یک خانه را خالی کن"); return true; }
    drop.count = Math.max(0, (drop.count || 1) - added);
    if (drop.count <= 0) drops.splice(bestIndex, 1);
    renderInventory();
    Sound.play("pickup");
    setStatus(`${typeName(drop.type)} جمع شد و وارد کیف ابزار شد`);
    return true;
  }

  function handleCanvasPointer(event) {
    if (document.body.classList.contains("needs-landscape") || anyPanelOpen() || !player.alive) return;
    pointerWorld = screenToWorld(event);
    const block = blockAtPoint(pointerWorld);

    // A direct tap on a dropped item picks it up; the hotbar never blocks this action.
    if (event.pointerType !== "mouse" && collectDropAtWorldPoint(pointerWorld)) {
      event.preventDefault();
      render();
      return;
    }

    // Desktop keeps the familiar mouse scheme: hold left to mine/hit, right to use/place.
    if (event.pointerType === "mouse") {
      event.preventDefault();
      if (event.button === 0) {
        const mobHere = mobs.entities.some(m => m.alive && pointerWorld.x >= m.x && pointerWorld.x <= m.x + m.width && pointerWorld.y >= m.y && pointerWorld.y <= m.y + m.height);
        if (mobHere) attackAtPointer();
        else if (block && isInReach(block)) { selectedBlock = block; startBreaking(block); }
        else setStatus("روی یک بلوک نزدیک نگه دار یا برای حمله روی موجود کلیک کن");
      } else if (event.button === 2) {
        const held = selectedStack();
        if (held && FOOD_VALUES[held.type]) eatSelectedFood();
        else if (!interactAtWorldPoint(pointerWorld)) placeAtWorldPoint(pointerWorld);
      }
      hoveredBlock = block && isInReach(block) ? block : null;
      render();
      return;
    }

    // Mobile: no extra attack/break/place buttons. Tap a mob to hit it,
    // hold a block to mine it, tap a station to open it, and tap an empty
    // adjacent cell to place the selected block.
    event.preventDefault();
    try { canvas.setPointerCapture(event.pointerId); } catch (_) {}
    const mobHere = mobs.entities.find(m => m.alive && pointerWorld.x >= m.x && pointerWorld.x <= m.x + m.width && pointerWorld.y >= m.y && pointerWorld.y <= m.y + m.height);
    if (mobHere) {
      selectedBlock = null; hoveredBlock = null;
      attackAtPointer();
      render();
      return;
    }
    if (block && isInReach(block)) {
      if (block.type === "crafting_table" || block.type === "furnace") {
        interactAtWorldPoint(pointerWorld);
      } else {
        selectedBlock = block;
        hoveredBlock = block;
        startBreaking(block);
      }
    } else {
      selectedBlock = null;
      hoveredBlock = null;
      placeAtWorldPoint(pointerWorld);
    }
    render();
  }

  function typeName(type) {
    const names = {
      grass: "بلوک چمن", dirt: "خاک", stone: "سنگ", wood: "چوب", leaves: "برگ",
      leaf: "برگ", bedrock: "سنگ‌بستر", coal: "زغال‌سنگ", iron: "سنگ‌آهن",
      gold: "سنگ طلا", diamond: "الماس", torch: "مشعل", crafting_table: "میز کار",
      furnace: "کوره", planks: "تختهٔ چوب", stick: "چوب‌دستی", bone: "استخوان",
      iron_ingot: "شمش آهن", gold_ingot: "شمش طلا", meat: "گوشت خام گاو",
      mutton: "گوشت خام گوسفند", cooked_beef: "گوشت پخته", cooked_mutton: "گوشت پختهٔ گوسفند",
      wool: "پشم", apple: "سیب", zombie_meat: "گوشت فاسد",
      wooden_pickaxe: "کلنگ چوبی", iron_pickaxe: "کلنگ آهنی", golden_pickaxe: "کلنگ طلایی", diamond_pickaxe: "کلنگ الماسی",
      wooden_axe: "تبر چوبی", iron_axe: "تبر آهنی", golden_axe: "تبر طلایی", diamond_axe: "تبر الماسی",
      wooden_sword: "شمشیر چوبی", iron_sword: "شمشیر آهنی", golden_sword: "شمشیر طلایی", diamond_sword: "شمشیر الماسی"
    };
    return names[type] || ITEM_NAMES[type] || String(type || "وسیله").replace(/_/g, " ");
  }

  function slotMarkup(index, stack, selected = false) {
    const name = stack ? typeName(stack.type) : "خالی";
    const durability = stack && Number.isFinite(stack.durability) ? `<span class="slot-durability"><i style="width:${100 * Math.max(0, stack.durability) / Math.max(1, stack.maxDurability || 1)}%"></i></span>` : "";
    return `<span class="slot-number">${index + 1}</span>${stack ? `<span class="slot-icon ${stack.type}"></span>${stack.count > 1 ? `<span class="slot-count">${stack.count}</span>` : ""}${durability}` : ""}<span class="slot-tooltip">${name}${stack && Number.isFinite(stack.durability) ? ` (${stack.durability}/${stack.maxDurability})` : ""}</span>`;
  }

  function swapSlots(a, b) {
    if (a === b || a == null || b == null || a < 0 || b < 0 || a >= inventory.length || b >= inventory.length) return;
    const temp = inventory[a]; inventory[a] = inventory[b]; inventory[b] = temp;
    if (a < 9) selectedSlot = a;
    else if (b < 9) selectedSlot = b;
    renderInventory();
    setStatus(inventory[selectedSlot] ? `انتخاب شد: ${typeName(inventory[selectedSlot].type)}` : "جای خانه‌های کیف ابزار عوض شد");
  }

  function attachSlotInteractions(slot, index) {
    slot.dataset.slotIndex = String(index);
    slot.draggable = false;
    slot.addEventListener("pointerdown", event => {
      if (event.button !== undefined && event.button !== 0) return;
      // Capture the active pointer so touch/mouse release is still received
      // when the pointer leaves the source slot during a drag.
      dragSourceIndex = index;
      dragPointerId = event.pointerId;
      dragStartPoint = { x: event.clientX, y: event.clientY };
      slot.classList.add("drag-source");
      if (typeof slot.setPointerCapture === "function") {
        try { slot.setPointerCapture(event.pointerId); } catch (_) { /* fallback: document-level pointerup */ }
      }
    });
    slot.addEventListener("click", event => {
      if (suppressSlotClick) { event.preventDefault(); event.stopPropagation(); return; }
      if (pendingTouchMoveIndex !== null && pendingTouchMoveIndex !== index) {
        const source = pendingTouchMoveIndex;
        pendingTouchMoveIndex = null;
        swapSlots(source, index);
        setStatus("وسایل جابه‌جا شدند");
        return;
      }
      if (index >= 9 && inventory[index]) {
        // On touch screens, tap an item and then its destination to move it reliably.
        if (matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0) {
          pendingTouchMoveIndex = index;
          setStatus(`وسیلهٔ ${typeName(inventory[index].type)} انتخاب شد؛ خانهٔ مقصد را لمس کن.`);
        } else {
          swapSlots(index, selectedSlot);
        }
      } else if (index < 9) {
        const now = performance.now();
        const isTouch = matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
        const isFood = inventory[index] && FOOD_VALUES[inventory[index].type];
        if (isTouch && selectedSlot === index && isFood && lastFoodTap.index === index && now - lastFoodTap.time < 420) {
          lastFoodTap = { index: -1, time: 0 };
          eatSelectedFood();
          return;
        }
        selectedSlot = index;
        lastFoodTap = { index, time: now };
        renderInventory();
        setStatus(inventory[index] ? `انتخاب شد: ${typeName(inventory[index].type)} ×${inventory[index].count}` : "خانهٔ خالی نوار ابزار");
      } else {
        pendingTouchMoveIndex = index;
        setStatus("خانهٔ خالی انتخاب شد؛ خانهٔ دیگری را برای جابه‌جایی لمس کن.");
      }
    });
  }

  // Resolve drag destinations globally so pointer-up works even when the browser
  // reports the original slot as the event target. This supports mouse and touch.
  document.addEventListener("pointerup", event => {
    if (dragSourceIndex === null || (dragPointerId !== null && event.pointerId !== dragPointerId)) return;
    const source = dragSourceIndex;
    const start = dragStartPoint;
    dragSourceIndex = null;
    dragStartPoint = null;
    dragPointerId = null;
    document.querySelectorAll(".drag-source").forEach(el => el.classList.remove("drag-source"));
    const targetElement = document.elementFromPoint(event.clientX, event.clientY)?.closest?.(".inventory-slot");
    const target = targetElement && targetElement.dataset.slotIndex !== undefined ? Number(targetElement.dataset.slotIndex) : null;
    const moved = start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 7;
    if (moved && target !== null && target !== source) {
      event.preventDefault();
      suppressSlotClick = true;
      pendingTouchMoveIndex = null;
      swapSlots(source, target);
      setStatus("وسایل جابه‌جا شدند");
      setTimeout(() => { suppressSlotClick = false; }, 80);
    }
  }, true);
  document.addEventListener("pointercancel", event => {
    if (dragPointerId !== null && event.pointerId !== dragPointerId) return;
    dragSourceIndex = null;
    dragStartPoint = null;
    dragPointerId = null;
    document.querySelectorAll(".drag-source").forEach(el => el.classList.remove("drag-source"));
  });

  function addItemPartial(type, amount = 1, durability = null, rerender = true) {
    let remaining = Math.max(0, Math.floor(Number(amount) || 0));
    const tool = TOOL_INFO[type];
    if (tool) {
      while (remaining > 0) {
        const empty = inventory.findIndex(slot => !slot);
        if (empty < 0) break;
        inventory[empty] = { type, count: 1, durability: durability ?? tool.maxDurability, maxDurability: tool.maxDurability };
        remaining--;
      }
    } else {
      for (const stack of inventory) {
        if (stack && stack.type === type && stack.count < STACK_LIMIT) {
          const added = Math.min(STACK_LIMIT - stack.count, remaining);
          stack.count += added; remaining -= added;
          if (!remaining) break;
        }
      }
      for (let i = 0; i < inventory.length && remaining > 0; i++) {
        if (!inventory[i]) {
          const added = Math.min(STACK_LIMIT, remaining);
          inventory[i] = { type, count: added }; remaining -= added;
        }
      }
    }
    if (rerender) renderInventory();
    return Math.max(0, Math.floor(Number(amount) || 0)) - remaining;
  }

  function addItem(type, amount = 1, durability = null) {
    return addItemPartial(type, amount, durability) >= Math.max(0, Math.floor(Number(amount) || 0));
  }

  function itemCount(type) {
    return inventory.reduce((sum, stack) => sum + (stack && stack.type === type ? stack.count : 0), 0);
  }

  function consumeItems(type, amount) {
    let remaining = amount;
    for (let i = 0; i < inventory.length && remaining > 0; i++) {
      const stack = inventory[i];
      if (!stack || stack.type !== type) continue;
      const take = Math.min(stack.count, remaining);
      stack.count -= take; remaining -= take;
      if (stack.count <= 0) inventory[i] = null;
    }
    return remaining === 0;
  }

  function consumeSelectedItem() {
    const stack = inventory[selectedSlot];
    if (!stack || !PLACEABLE_TYPES.has(stack.type) || stack.count < 1) return false;
    stack.count--;
    if (stack.count <= 0) inventory[selectedSlot] = null;
    renderInventory();
    return true;
  }

  function selectedItemType() {
    const stack = inventory[selectedSlot];
    return stack && PLACEABLE_TYPES.has(stack.type) ? stack.type : null;
  }

  function renderInventory() {
    if (!hotbarElement) return;
    hotbarElement.innerHTML = "";
    for (let i = 0; i < 9; i++) {
      const slot = document.createElement("button");
      slot.type = "button";
      slot.className = "inventory-slot" + (selectedSlot === i ? " selected" : "");
      slot.setAttribute("aria-label", `خانهٔ ${i + 1}: ${inventory[i] ? `${typeName(inventory[i].type)}، ${inventory[i].count}` : "خالی"}`);
      slot.title = inventory[i] ? `${typeName(inventory[i].type)} ×${inventory[i].count}` : "خانهٔ خالی";
      slot.innerHTML = slotMarkup(i, inventory[i], selectedSlot === i);
      attachSlotInteractions(slot, i);
      hotbarElement.appendChild(slot);
    }
    if (!inventoryElement) return;
    inventoryElement.hidden = !inventoryOpen;
    if (!inventoryOpen) return;
    inventoryElement.innerHTML = '<div class="inventory-heading"><div class="inventory-title">کیف ابزار <span>وسیله را بکش یا لمس کن، سپس خانهٔ مقصد را انتخاب کن</span></div><button type="button" id="inventory-close">✕</button></div><div class="inventory-grid-scroll"><div class="inventory-grid"></div></div>';
    inventoryElement.querySelector("#inventory-close").addEventListener("click", () => { inventoryOpen = false; renderInventory(); });
    const grid = inventoryElement.querySelector(".inventory-grid");
    for (let i = 9; i < 36; i++) {
      const slot = document.createElement("button");
      slot.type = "button";
      slot.className = "inventory-slot";
      slot.setAttribute("aria-label", `خانهٔ کیف ابزار ${i + 1}: ${inventory[i] ? `${typeName(inventory[i].type)}، ${inventory[i].count}` : "خالی"}`);
      slot.title = inventory[i] ? `${typeName(inventory[i].type)} ×${inventory[i].count}` : "خانهٔ خالی";
      slot.innerHTML = slotMarkup(i, inventory[i]);
      attachSlotInteractions(slot, i);
      grid.appendChild(slot);
    }
  }

  function spawnDrop(block) {
    const dropType = block.type === "leaves" || block.type === "leaf" ? "leaves" : block.type;
    drops.push({ type: dropType, count: 1, x: block.x + BLOCK_SIZE / 2 - 9, y: block.y + BLOCK_SIZE / 2 - 9,
      vx: (Math.random() - 0.5) * 55, vy: -100, age: 0 });
  }

  function updateDrops(dt) {
    let inventoryChanged = false;
    for (let i = drops.length - 1; i >= 0; i--) {
      const drop = drops[i];
      drop.age += dt;
      drop.vy += 420 * dt;
      drop.x += drop.vx * dt; drop.y += drop.vy * dt;
      const below = world.getAt(Math.floor((drop.x + 9) / BLOCK_SIZE) * BLOCK_SIZE,
        Math.floor((drop.y + 18) / BLOCK_SIZE) * BLOCK_SIZE);
      if (below && world.isSolid(below) && drop.vy > 0 && drop.y + 18 >= below.y && drop.y < below.y) {
        drop.y = below.y - 18; drop.vy = 0; drop.vx *= 0.6;
      }
      const dx = player.x + player.width / 2 - (drop.x + 9);
      const dy = player.y + player.height / 2 - (drop.y + 9);
      if (player.alive && Math.hypot(dx, dy) < 58) {
        // Do not rebuild the entire DOM inventory on every animation frame when
        // the inventory is full. Batch the visual refresh after all drops update.
        const added = addItemPartial(drop.type, drop.count || 1, drop.durability ?? null, false);
        if (added > 0) { inventoryChanged = true; Sound.play("pickup"); }
        drop.count = Math.max(0, (drop.count || 1) - added);
        if (drop.count <= 0) {
          drops.splice(i, 1);
          setStatus(`${typeName(drop.type)} جمع شد و وارد کیف ابزار شد`);
        } else if (added > 0) setStatus("کیف ابزار جا ندارد؛ بخشی از وسیله جمع شد");
      }
      // Remove abandoned drops after five minutes to keep long sessions light.
      if (drop.age > 300) drops.splice(i, 1);
    }
    if (inventoryChanged) renderInventory();
  }

  function drawItemSprite(type, size = 24) {
    const scale = size / 32;
    ctx.save();
    ctx.scale(scale, scale);
    ctx.imageSmoothingEnabled = false;
    const isTool = /^(wooden|iron|golden|diamond)_(pickaxe|axe|sword)$/.test(type);
    if (isTool) {
      const material = type.startsWith("wooden_") ? "#b9824d" : type.startsWith("iron_") ? "#d5dce2" : type.startsWith("golden_") ? "#f7d34b" : "#55d6d3";
      const dark = type.startsWith("wooden_") ? "#59391f" : type.startsWith("iron_") ? "#56616b" : type.startsWith("golden_") ? "#896318" : "#126d78";
      // Dark outline and wooden grip.
      ctx.strokeStyle = "#31251d"; ctx.lineWidth = 7; ctx.lineCap = "square";
      ctx.beginPath(); ctx.moveTo(-10, 12); ctx.lineTo(10, -11); ctx.stroke();
      ctx.strokeStyle = "#a87543"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-10, 12); ctx.lineTo(10, -11); ctx.stroke();
      ctx.strokeStyle = "rgba(255,225,178,.7)"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-8, 9); ctx.lineTo(7, -9); ctx.stroke();
      if (type.endsWith("pickaxe")) {
        ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-14, -11); ctx.quadraticCurveTo(-4, -17, 1, -11); ctx.lineTo(11, -12); ctx.lineTo(14, -7); ctx.lineTo(2, -5); ctx.quadraticCurveTo(-4, -3, -9, -6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = material; ctx.beginPath(); ctx.moveTo(-13, -12); ctx.quadraticCurveTo(-4, -16, 1, -10); ctx.lineTo(11, -11); ctx.lineTo(12, -8); ctx.lineTo(1, -7); ctx.quadraticCurveTo(-5, -5, -9, -8); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillRect(-7, -12, 7, 2);
      } else if (type.endsWith("axe")) {
        ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(1, -15); ctx.lineTo(14, -13); ctx.lineTo(12, -2); ctx.lineTo(6, 2); ctx.lineTo(-1, -3); ctx.closePath(); ctx.fill();
        ctx.fillStyle = material; ctx.beginPath(); ctx.moveTo(2, -14); ctx.lineTo(12, -12); ctx.lineTo(10, -3); ctx.lineTo(5, -1); ctx.lineTo(0, -5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillRect(4, -12, 6, 2);
      } else {
        ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-2, -12); ctx.lineTo(3, -15); ctx.lineTo(13, -4); ctx.lineTo(13, 4); ctx.lineTo(9, 8); ctx.lineTo(-1, -4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = material; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(3, -15); ctx.lineTo(11, -5); ctx.lineTo(10, 1); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.58)"; ctx.beginPath(); ctx.moveTo(2, -12); ctx.lineTo(4, -14); ctx.lineTo(12, -3); ctx.lineTo(11, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#6d4a2b"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-5, -1); ctx.lineTo(2, 6); ctx.stroke();
      }
    } else if (type === "torch") {
      ctx.fillStyle = "#4d2d19"; ctx.fillRect(-2.5, -1, 5, 17);
      ctx.fillStyle = "#bd854a"; ctx.fillRect(-1.5, 0, 2, 14);
      ctx.fillStyle = "#ef751c"; ctx.beginPath(); ctx.moveTo(-6, 1); ctx.quadraticCurveTo(-9, -9, 0, -15); ctx.quadraticCurveTo(10, -8, 5, 1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffe78b"; ctx.beginPath(); ctx.moveTo(-2, 0); ctx.quadraticCurveTo(-4, -7, 1, -11); ctx.quadraticCurveTo(6, -4, 2, 1); ctx.closePath(); ctx.fill();
    } else if (["coal", "iron", "gold", "diamond"].includes(type)) {
      const palette = type === "coal" ? ["#4b5058", "#191d22", "#080a0d"] : type === "iron" ? ["#8e7969", "#e0c4a9", "#baa18d"] : type === "gold" ? ["#a87913", "#f4ce3d", "#fff1a2"] : ["#176f7a", "#57d7d1", "#c5ffff"];
      ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(-12, -9, 24, 21);
      ctx.fillStyle = palette[0]; ctx.fillRect(-12, -12, 23, 22);
      ctx.fillStyle = palette[1]; ctx.fillRect(-9, -10, 17, 15);
      ctx.fillStyle = palette[2]; ctx.fillRect(-6, -9, 6, 4); ctx.fillRect(3, -3, 5, 5);
      ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1.2; ctx.strokeRect(-11.5, -11.5, 22, 21);
    } else if (["grass", "dirt", "stone", "wood", "leaves", "leaf", "bedrock", "planks", "crafting_table", "furnace"].includes(type)) {
      const palettes = {
        grass: ["#8d5a32", "#68c943", "#3f8629"], dirt: ["#95603a", "#704329", "#bd8050"],
        stone: ["#858b92", "#5f6670", "#b5bbc0"], wood: ["#956034", "#c18b50", "#684327"],
        leaves: ["#2a7c32", "#49aa43", "#83d85c"], leaf: ["#2a7c32", "#49aa43", "#83d85c"],
        bedrock: ["#282e37", "#414955", "#11151b"], planks: ["#95603a", "#c18a50", "#70482b"],
        crafting_table: ["#87532f", "#c58a4e", "#5f391f"], furnace: ["#555b64", "#8a9098", "#20262e"]
      };
      const c = palettes[type];
      ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.fillRect(-12, -9, 24, 22);
      ctx.fillStyle = c[0]; ctx.fillRect(-12, -12, 24, 24);
      ctx.fillStyle = c[1]; ctx.fillRect(-11, -11, 22, type === "grass" ? 7 : 4);
      ctx.fillStyle = c[2]; ctx.fillRect(-11, -3, 22, 13);
      if (type === "grass") { ctx.fillStyle = "#8a5732"; ctx.fillRect(-11, -4, 22, 15); ctx.fillStyle = "#59bd39"; ctx.fillRect(-11,-11,22,6); }
      if (type === "stone" || type === "bedrock") { ctx.fillStyle = c[1]; ctx.fillRect(-7,-6,4,3); ctx.fillRect(3,2,5,3); }
      if (type === "wood" || type === "planks") { ctx.fillStyle = c[2]; ctx.fillRect(-6,-10,2,19); ctx.fillRect(2,-10,2,19); }
      if (type === "crafting_table") { ctx.fillStyle = "#e6c18b"; ctx.fillRect(-5,-8,10,4); ctx.strokeStyle="#4c2d1b"; ctx.strokeRect(-8,-3,16,10); }
      if (type === "furnace") { ctx.fillStyle="#141a20"; ctx.fillRect(-6,-1,12,10); ctx.fillStyle="#f68a24"; ctx.fillRect(-3,4,6,4); }
      ctx.strokeStyle = "rgba(255,255,255,.26)"; ctx.lineWidth = 1; ctx.strokeRect(-11.5,-11.5,23,23);
    } else if (type === "iron_ingot" || type === "gold_ingot") {
      const gold = type === "gold_ingot";
      ctx.fillStyle = gold ? "#a87912" : "#606a74";
      ctx.beginPath(); ctx.moveTo(-13, -6); ctx.lineTo(8, -9); ctx.lineTo(14, -1); ctx.lineTo(9, 9); ctx.lineTo(-11, 7); ctx.lineTo(-15, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = gold ? "#f6d84b" : "#d4dce2";
      ctx.beginPath(); ctx.moveTo(-11, -5); ctx.lineTo(7, -7); ctx.lineTo(11, -1); ctx.lineTo(7, 5); ctx.lineTo(-9, 4); ctx.lineTo(-12, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.65)"; ctx.fillRect(-8,-4,8,2);
    } else if (type === "stick") {
      ctx.strokeStyle="#52371f"; ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(-10,12); ctx.lineTo(10,-12); ctx.stroke();
      ctx.strokeStyle="#c7955d"; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(-10,11); ctx.lineTo(9,-12); ctx.stroke();
    } else if (type === "apple") {
      ctx.fillStyle="#8e1e1d"; ctx.beginPath(); ctx.arc(-4,0,9,0,Math.PI*2); ctx.arc(4,0,9,0,Math.PI*2); ctx.fill();
      ctx.fillStyle="#e33c35"; ctx.beginPath(); ctx.arc(-4,-2,7,0,Math.PI*2); ctx.arc(4,-2,7,0,Math.PI*2); ctx.fill();
      ctx.fillStyle="#6ca842"; ctx.beginPath(); ctx.ellipse(5,-12,5,2.7,-.35,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle="#57391e"; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,-8); ctx.lineTo(1,-14); ctx.stroke();
    } else if (["meat", "mutton", "cooked_beef", "cooked_mutton", "zombie_meat"].includes(type)) {
      const cooked = type.startsWith("cooked");
      ctx.fillStyle = cooked ? "#572b22" : type === "zombie_meat" ? "#567347" : "#9f3545";
      ctx.beginPath(); ctx.moveTo(-12,3); ctx.quadraticCurveTo(-14,-8,-5,-10); ctx.lineTo(6,-8); ctx.quadraticCurveTo(15,-3,11,7); ctx.quadraticCurveTo(1,14,-9,8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = cooked ? "#bd7350" : type === "zombie_meat" ? "#a1b16a" : "#e9878a";
      ctx.beginPath(); ctx.ellipse(-2,-3,7,4,-.2,0,Math.PI*2); ctx.fill();
      ctx.fillStyle="#eee0d0"; ctx.beginPath(); ctx.arc(10,8,3,0,Math.PI*2); ctx.fill();
    } else if (type === "wool") {
      ctx.fillStyle="#aeb5b6"; ctx.beginPath(); ctx.arc(-7,1,7,0,Math.PI*2); ctx.arc(0,-5,8,0,Math.PI*2); ctx.arc(8,1,7,0,Math.PI*2); ctx.arc(0,6,8,0,Math.PI*2); ctx.fill();
      ctx.fillStyle="#fffefa"; ctx.beginPath(); ctx.arc(-7,-1,5,0,Math.PI*2); ctx.arc(0,-7,6,0,Math.PI*2); ctx.arc(7,-1,5,0,Math.PI*2); ctx.arc(0,4,6,0,Math.PI*2); ctx.fill();
    } else if (type === "bone") {
      ctx.strokeStyle="#e8dfc8"; ctx.lineWidth=7; ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(-9,8); ctx.lineTo(8,-8); ctx.stroke();
      ctx.fillStyle="#fff3dc"; ctx.beginPath(); ctx.arc(-11,7,4,0,Math.PI*2); ctx.arc(-6,12,4,0,Math.PI*2); ctx.arc(6,-12,4,0,Math.PI*2); ctx.arc(11,-7,4,0,Math.PI*2); ctx.fill();
    } else {
      ctx.fillStyle="#7e8792"; ctx.fillRect(-10,-10,20,20); ctx.fillStyle="#d5dee7"; ctx.fillRect(-8,-8,8,5);
    }
    ctx.restore();
  }

  function drawDrops() {
    for (const drop of drops) {
      const x = Math.round(drop.x - camera.x), y = Math.round(drop.y - camera.y);
      if (x < -24 || x > gameShell.clientWidth + 24 || y < -24 || y > gameShell.clientHeight + 24) continue;
      const bob = Math.sin(drop.age * 5) * 1.2;
      ctx.save(); ctx.translate(x + 9, y + 9 + bob); ctx.rotate(Math.sin(drop.age * 5) * 0.08);
      ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.beginPath(); ctx.ellipse(0, 11, 10, 3, 0, 0, Math.PI * 2); ctx.fill();
      drawItemSprite(drop.type, 26);
      if (drop.count > 1) {
        ctx.direction = "ltr"; ctx.font = "bold 9px Tahoma"; ctx.textAlign = "right";
        ctx.lineWidth = 2; ctx.strokeStyle = "#111"; ctx.strokeText(String(drop.count), 14, 15);
        ctx.fillStyle = "#fff"; ctx.fillText(String(drop.count), 14, 15);
      }
      ctx.restore();
    }
  }

  function breakSelectedBlock(target = selectedBlock) {
    if (!player.alive || anyPanelOpen()) return false;
    if (!target || !world.blocks.includes(target)) { setStatus("اول یک بلاک را انتخاب کن"); return false; }
    if (target.type === "bedrock") { setStatus("سنگ‌بستر قابل شکستن نیست"); return false; }
    if (!isInReach(target)) { setStatus("بلاک خارج از دسترس است"); return false; }
    const underPlayer = target.x < player.x + player.width && target.x + BLOCK_SIZE > player.x && Math.abs(target.y + BLOCK_SIZE - (player.y + player.height)) <= 3;
    if (underPlayer) { setStatus("نمی‌توان بلاکی را که روی آن ایستاده‌ای بشکنی"); return false; }
    const name = typeName(target.type);
    const stack = selectedStack();
    const tool = selectedToolInfo();
    const effectiveTool = tool && tool.targets.includes(target.type) && stack && stack.durability > 0;
    // Original project drops the mined block; a matching tool only changes speed and durability.
    spawnDrop(target);
    if (effectiveTool) {
      stack.durability -= 1;
      if (stack.durability <= 0) { inventory[selectedSlot] = null; setStatus(`${typeName(stack.type)} شکست`); }
    }
    world.removeBlock(target);
    if (window.MinecraftCommunity) window.MinecraftCommunity.record("blocksBroken");
    Sound.play("break");
    if (selectedBlock === target) selectedBlock = null;
    if (hoveredBlock === target) hoveredBlock = null;
    breakState = null;
    setStatus(`${name} شکسته شد`);
    render();
    return true;
  }

  function startBreaking(target = hoveredBlock || selectedBlock) {
    if (!player.alive || anyPanelOpen()) return;
    if (!target || !world.blocks.includes(target)) { setStatus("اول روی یک بلاک نزدیک برو یا آن را انتخاب کن"); return; }
    if (target.type === "bedrock") { setStatus("سنگ‌بستر قابل شکستن نیست"); return; }
    if (!isInReach(target)) { setStatus("بلاک خارج از دسترس است"); return; }
    const underPlayer = target.x < player.x + player.width && target.x + BLOCK_SIZE > player.x && Math.abs(target.y + BLOCK_SIZE - (player.y + player.height)) <= 3;
    if (underPlayer) { setStatus("نمی‌توان بلاکی را که روی آن ایستاده‌ای بشکنی"); return; }
    cancelBreaking(false);
    selectedBlock = target;
    const duration = breakDurationFor(target);
    if (!Number.isFinite(duration)) { setStatus("این بلاک قابل شکستن نیست"); return; }
    breakState = { target, startedAt: performance.now(), duration, timer: null };
    setStatus(`در حال شکستن ${typeName(target.type)}… دکمه را ${(duration / 1000).toLocaleString("fa-IR", { maximumFractionDigits: 2 })} ثانیه نگه دار`);
    const state = breakState;
    state.timer = window.setTimeout(() => {
      if (breakState !== state) return;
      breakState = null;
      breakSelectedBlock(target);
    }, duration);
    render();
  }

  function cancelBreaking(showMessage = false) {
    if (!breakState) return;
    const duration = breakState.duration;
    window.clearTimeout(breakState.timer);
    breakState = null;
    if (showMessage) setStatus(`شکستن لغو شد؛ دکمه را ${(duration / 1000).toLocaleString("fa-IR", { maximumFractionDigits: 2 })} ثانیه نگه دار`);
    render();
  }

  function connectBreakHold(button) {
    if (!button) return;
    button.addEventListener("pointerdown", event => {
      event.preventDefault();
      const target = hoveredBlock || selectedBlock;
      startBreaking(target);
      try { button.setPointerCapture(event.pointerId); } catch (_) {}
    });
    const stop = () => {
      if (breakState) {
        const elapsed = performance.now() - breakState.startedAt;
        if (elapsed < breakState.duration) cancelBreaking(true);
      }
    };
    button.addEventListener("pointerup", stop);
    button.addEventListener("pointercancel", stop);
    button.addEventListener("lostpointercapture", stop);
  }

  function findTorchPlacement(x, y) {
    const candidates = [[x, y], [x - BLOCK_SIZE, y], [x + BLOCK_SIZE, y]];
    for (const [cx, cy] of candidates) {
      const support = world.getAt(cx, cy + BLOCK_SIZE);
      if (world.getAt(cx, cy) || !support || !world.isSolid(support)) continue;
      if (rectanglesOverlap(cx, cy, BLOCK_SIZE, BLOCK_SIZE, player.x, player.y, player.width, player.height)) continue;
      return { x: cx, y: cy };
    }
    return null;
  }

  function placeBlockAtPointer(block, point) {
    if (!player.alive || anyPanelOpen()) return;
    if (!block || !world.blocks.includes(block)) { setStatus("اول روی یک بلاک کلیک کن"); return; }
    if (!isWithinPlaceReach(block)) { setStatus("برای ساختن باید نزدیک‌تر شوی"); return; }

    // Place on the face nearest to the cursor, like a simple Minecraft block interaction.
    const localX = point.x - block.x;
    const localY = point.y - block.y;
    const distances = [
      { side: "left", value: localX },
      { side: "right", value: BLOCK_SIZE - localX },
      { side: "top", value: localY },
      { side: "bottom", value: BLOCK_SIZE - localY }
    ];
    distances.sort((a, b) => a.value - b.value);
    const side = distances[0].side;
    let x = block.x, y = block.y;
    if (side === "left") x -= BLOCK_SIZE;
    else if (side === "right") x += BLOCK_SIZE;
    else if (side === "top") y -= BLOCK_SIZE;
    else y += BLOCK_SIZE;

    const type = selectedItemType();
    const placeAt = type === "torch" ? findTorchPlacement(block.x, block.y - BLOCK_SIZE) : world.canPlace(x, y, playerRect());
    if (!placeAt) { setStatus(type === "torch" ? "مشعل را روی سطح خالیِ بالای یک بلاک و کنار بازیکن قرار بده" : "این محل پر است، به بلاک دیگری وصل نیست یا داخل بازیکن قرار می‌گیرد"); return; }
    if (!type) { setStatus("اول یک خانه از نوار ابزار را انتخاب کن؛ خانهٔ انتخاب‌شده بلوکی ندارد"); return; }
    const newBlock = world.addBlock(placeAt.x, placeAt.y, type);
    if (newBlock) {
      consumeSelectedItem();
      if (window.MinecraftCommunity) window.MinecraftCommunity.record("blocksPlaced");
      Sound.play("place");
      selectedBlock = newBlock;
      hoveredBlock = newBlock;
      setStatus(`${typeName(type)} قرار داده شد`);
    }
    render();
  }

  function placeAtWorldPoint(point) {
    if (!player.alive || anyPanelOpen()) return;
    if (!point) { setStatus("روی محل موردنظر کلیک یا لمس کن"); return; }
    const gx = Math.floor(point.x / BLOCK_SIZE) * BLOCK_SIZE;
    const gy = Math.floor(point.y / BLOCK_SIZE) * BLOCK_SIZE;
    const occupied = world.getAt(gx, gy);

    // If the pointer is over a block, place on the nearest face. If it is over an empty
    // cell, place directly in that cell when it touches an existing block.
    if (occupied) {
      if (!isInReach(occupied)) { setStatus("این بلاک خارج از دسترس است"); return; }
      placeBlockAtPointer(occupied, point);
      return;
    }

    const neighbors = [[BLOCK_SIZE,0],[-BLOCK_SIZE,0],[0,BLOCK_SIZE],[0,-BLOCK_SIZE]]
      .map(([dx,dy]) => world.getAt(gx + dx, gy + dy))
      .filter(Boolean);
    if (!neighbors.some(isWithinPlaceReach)) { setStatus("برای قراردادن، کنار یک بلاک نزدیک را انتخاب کن"); return; }
    const type = selectedItemType();
    const placeAt = type === "torch" ? findTorchPlacement(gx, gy) : world.canPlace(gx, gy, playerRect());
    if (!placeAt) { setStatus(type === "torch" ? "مشعل باید روی یک بلاک قرار بگیرد؛ خانهٔ خالیِ بالای زمین را لمس کن" : "این محل پر است یا داخل بازیکن قرار می‌گیرد"); return; }
    if (!type) { setStatus("اول یک خانه از نوار ابزار را انتخاب کن؛ خانهٔ انتخاب‌شده بلوکی ندارد"); return; }
    const newBlock = world.addBlock(placeAt.x, placeAt.y, type);
    if (newBlock) {
      consumeSelectedItem();
      if (window.MinecraftCommunity) window.MinecraftCommunity.record("blocksPlaced");
      Sound.play("place");
      selectedBlock = newBlock;
      hoveredBlock = newBlock;
      setStatus(`${typeName(type)} قرار داده شد`);
    }
    render();
  }

  function placeBlockNearSelection() {
    if (!player.alive || anyPanelOpen()) return;
    const target = hoveredBlock || selectedBlock;
    const point = pointerWorld || (target ? { x: target.x + BLOCK_SIZE / 2, y: target.y + BLOCK_SIZE / 2 } : null);
    if (!target || !point) { setStatus("اول یک بلاک را لمس یا انتخاب کن"); return; }
    placeAtWorldPoint(point);
  }

  function anyPanelOpen() {
    return inventoryOpen || (craftingPanel && !craftingPanel.hidden) || (furnacePanel && !furnacePanel.hidden) || (mobileHelpPanel && !mobileHelpPanel.hidden) || (mainMenuPanel && !mainMenuPanel.hidden);
  }
  function closeAllPanels() {
    inventoryOpen = false;
    if (craftingPanel) craftingPanel.hidden = true;
    if (furnacePanel) furnacePanel.hidden = true;
    if (inventoryElement) inventoryElement.hidden = true;
    if (mobileHelpPanel) mobileHelpPanel.hidden = true;
    activeStationKey = null; activeStationType = null;
    renderInventory();
  }
  function renderHud() {
    if (vitalsElement) {
      const hearts = Array.from({ length: 10 }, (_, i) => `<span class="stat-heart ${player.health >= (i + 1) * 2 ? "full" : player.health > i * 2 ? "half" : "empty"}">♥</span>`).join("");
      const food = Array.from({ length: 10 }, (_, i) => `<span class="stat-food ${player.hunger >= (i + 1) * 2 ? "full" : player.hunger > i * 2 ? "half" : "empty"}">◆</span>`).join("");
      vitalsElement.innerHTML = `<div class="health-row" aria-label="سلامتی ${player.health} از ۲۰">${hearts}</div><div class="hunger-row" aria-label="گرسنگی ${player.hunger} از ۲۰">${food}</div>`;
    }
    if (clockElement) {
      const phase = ({ night: "شب", sunrise: "سپیده‌دم", sunset: "غروب", day: "روز" })[clock.phase] || "روز";
      const dayProgress = Math.max(0, Math.min(100, (clock.minutes / 1440) * 100));
      clockElement.innerHTML = `<span class="clock-icon">${clock.phase === "night" ? "☾" : "☀"}</span><span class="clock-time">${clock.text}</span><small>${phase}</small><i class="clock-progress" aria-label="پیشرفت زمان روز"><b style="width:${dayProgress}%"></b></i>`;
    }
  }
  function damagePlayer(amount, source = "") {
    if (!player.alive || amount <= 0) return;
    player.health = Math.max(0, player.health - amount); player.damageTimer = .3;
    Sound.play("hurt");
    if (source) setStatus(`${source}: ${amount} آسیب`);
    if (player.health <= 0) onPlayerDeath();
    renderHud();
  }
  function updateSurvival(dt) {
    if (!player.alive) return;
    player.hungerTimer += dt;
    if (player.hungerTimer >= 60) { player.hunger = Math.max(0, player.hunger - 1); player.hungerTimer %= 60; }
    if (player.hunger >= 18 && player.health < player.maxHealth) {
      player.regenTimer += dt;
      if (player.regenTimer >= 4) { player.health = Math.min(player.maxHealth, player.health + 1); player.hunger = Math.max(0, player.hunger - 1); player.regenTimer = 0; }
    } else player.regenTimer = 0;
    if (player.hunger <= 0) { player.starvationTimer += dt; if (player.starvationTimer >= 2) { player.starvationTimer = 0; damagePlayer(1, "Starvation"); } }
    else player.starvationTimer = 0;
    player.damageTimer = Math.max(0, player.damageTimer - dt); renderHud();
  }
  function eatSelectedFood() {
    if (!player.alive || anyPanelOpen() || eatCooldown > 0) return false;
    const stack = selectedStack(); const value = stack && FOOD_VALUES[stack.type];
    if (!value) { setStatus("در خانهٔ انتخاب‌شده غذا نیست"); return false; }
    player.hunger = Math.min(player.maxHunger, player.hunger + value); player.health = Math.min(player.maxHealth, player.health + 2);
    stack.count--; if (stack.count <= 0) inventory[selectedSlot] = null; eatCooldown = .38;
    Sound.play("food");
    renderInventory(); renderHud(); setStatus(`${typeName(stack.type)} خورده شد`); return true;
  }
  function canFitItem(type, count = 1) {
    if (TOOL_INFO[type]) return inventory.filter(x => !x).length >= count;
    let remaining = count;
    for (const stack of inventory) if (stack && stack.type === type) remaining -= Math.max(0, STACK_LIMIT - stack.count);
    return remaining <= inventory.filter(x => !x).length * STACK_LIMIT;
  }
  function openCraftingMenu(fromTable = false) {
    if (!craftingPanel) return;
    inventoryOpen = false; if (inventoryElement) inventoryElement.hidden = true;
    if (furnacePanel) furnacePanel.hidden = true;
    if (!fromTable) { activeStationKey = null; activeStationType = null; }
    else activeStationType = "crafting_table";
    craftingPanel.hidden = false; activeCraftingRecipe = Math.min(activeCraftingRecipe, RECIPES.length - 1);
    renderCraftingPanel(); setStatus(fromTable ? "میز کار باز شد" : "بخش ساخت‌وساز باز شد — بدون میز فقط میز کار قابل ساخت است");
  }
  function openCraftingTable() { openCraftingMenu(true); }
  function hasNearbyCraftingTable() {
    if (activeStationType !== "crafting_table" || !activeStationKey) return false;
    const [x, y] = activeStationKey.split(",").map(Number);
    const block = Number.isFinite(x) && Number.isFinite(y) ? world.getAt(x, y) : null;
    return !!(block && block.type === "crafting_table" && isInReach(block));
  }
  function renderCraftingPanel() {
    if (!craftingPanel) return;
    const recipe = RECIPES[activeCraftingRecipe] || RECIPES[0];
    const recipeRows = RECIPES.map((r, i) => {
      const enough = Object.entries(r.ingredients).every(([type, n]) => itemCount(type) >= n);
      const uniqueOkay = !r.unique || itemCount(r.output) === 0;
      return `<button type="button" class="recipe-row ${i === activeCraftingRecipe ? "active" : ""}" data-recipe="${i}"><span>${r.name}</span><small>${Object.entries(r.ingredients).map(([type,n]) => `${ITEM_NAMES[type] || type} ×${n}`).join(" · ")}</small><b>${enough && uniqueOkay ? "✓" : "…"}</b></button>`;
    }).join("");
    const ingredients = Object.entries(recipe.ingredients).map(([type, n]) => `<span class="recipe-ingredient ${itemCount(type) >= n ? "ready" : "missing"}">${ITEM_NAMES[type] || type}<b>${itemCount(type)}/${n}</b></span>`).join("");
    const allowed = (!recipe.requiresTable || hasNearbyCraftingTable()) && Object.entries(recipe.ingredients).every(([type,n]) => itemCount(type) >= n) && (!recipe.unique || itemCount(recipe.output) === 0) && canFitItem(recipe.output, recipe.count);
    craftingPanel.innerHTML = `<div class="system-panel-head"><strong>ساخت‌وساز</strong><button type="button" data-close="crafting">✕</button></div><div class="system-panel-body"><div class="recipe-list">${recipeRows}</div><div class="recipe-detail"><h3>${recipe.name}</h3><p>مواد اولیهٔ موردنیاز</p><div class="recipe-ingredients">${ingredients}</div><div class="recipe-output"><span class="slot-icon ${recipe.output}"></span><span>${ITEM_NAMES[recipe.output] || recipe.output} ×${recipe.count}</span></div><button type="button" id="craft-confirm" ${allowed ? "" : "disabled"}>بساز</button><small>${recipe.requiresTable ? "نیازمند میز کارِ قرارگرفته در جهان" : "در هر جایی قابل ساخت است"}</small></div></div>`;
    craftingPanel.querySelectorAll("[data-recipe]").forEach(button => button.addEventListener("click", () => { activeCraftingRecipe = Number(button.dataset.recipe); renderCraftingPanel(); }));
    craftingPanel.querySelector("[data-close]").addEventListener("click", closeAllPanels);
    craftingPanel.querySelector("#craft-confirm").addEventListener("click", craftSelectedRecipe);
  }
  function craftSelectedRecipe() {
    const recipe = RECIPES[activeCraftingRecipe]; if (!recipe) return;
    if (recipe.requiresTable && !hasNearbyCraftingTable()) { setStatus("برای ساخت این وسیله باید نزدیک میز کار باشی"); return; }
    if (recipe.unique && itemCount(recipe.output) > 0) { setStatus("این ابزار را از قبل ساخته‌ای"); return; }
    if (!Object.entries(recipe.ingredients).every(([type,n]) => itemCount(type) >= n)) { setStatus("مواد اولیه کافی نیست"); return; }
    if (!canFitItem(recipe.output, recipe.count)) { setStatus("فضای کیف ابزار کافی نیست"); return; }
    for (const [type, n] of Object.entries(recipe.ingredients)) consumeItems(type, n);
    addItem(recipe.output, recipe.count); renderInventory(); renderCraftingPanel(); setStatus(`${recipe.name} ساخته شد`);
  }
  function furnaceKey(block) { return `${block.x},${block.y}`; }
  function openFurnace(block) {
    if (!furnacePanel) return;
    inventoryOpen = false; if (inventoryElement) inventoryElement.hidden = true;
    if (craftingPanel) craftingPanel.hidden = true;
    activeStationKey = furnaceKey(block); activeStationType = "furnace"; if (!furnaces.has(activeStationKey)) furnaces.set(activeStationKey, furnaceState());
    furnacePanel.hidden = false; renderFurnacePanel(); setStatus("کوره باز شد");
  }
  function renderFurnacePanel() {
    if (!furnacePanel || !activeStationKey) return;
    const state = furnaces.get(activeStationKey) || furnaceState();
    const slot = (name, item) => `<div class="furnace-slot"><strong>${name}</strong><span class="slot-icon ${item ? item.type : ""}"></span><b>${item ? `${ITEM_NAMES[item.type] || item.type} ×${item.count}` : "خالی"}</b></div>`;
    const fuelPct = Math.max(0, Math.min(100, state.burnTime / 8 * 100)); const cookPct = Math.max(0, Math.min(100, state.cookTime / 4 * 100));
    furnacePanel.innerHTML = `<div class="system-panel-head"><strong>کوره</strong><button type="button" data-close="furnace">✕</button></div><div class="furnace-content"><div class="furnace-slots">${slot("ورودی", state.input)}<div class="furnace-meter"><span style="height:${cookPct}%"></span></div>${slot("سوخت", state.fuel)}<div class="furnace-meter fuel"><span style="height:${fuelPct}%"></span></div>${slot("خروجی", state.output)}</div><div class="furnace-actions"><button id="furnace-put-input" type="button">استفاده از وسیلهٔ انتخاب‌شده به‌عنوان ورودی</button><button id="furnace-put-fuel" type="button">استفاده از وسیلهٔ انتخاب‌شده به‌عنوان سوخت</button><button id="furnace-take-output" type="button" ${state.output ? "" : "disabled"}>برداشتن محصول</button></div><p>هر زغال‌سنگ: ۸ ثانیه سوخت · زمان پخت هر وسیله: ۴ ثانیه</p></div>`;
    furnacePanel.querySelector("[data-close]").addEventListener("click", closeAllPanels);
    furnacePanel.querySelector("#furnace-put-input").addEventListener("click", () => {
      const stack = selectedStack(); if (!stack || !SMELT_RECIPES[stack.type]) { setStatus("برای ورودی، سنگ‌آهن، سنگ طلا یا گوشت خام انتخاب کن"); return; }
      if (state.input && state.input.type !== stack.type) { setStatus("ابتدا ورودی قبلی را خالی کن"); return; }
      state.input = state.input || { type: stack.type, count: 0 }; state.input.count += stack.count; inventory[selectedSlot] = null; renderInventory(); renderFurnacePanel();
    });
    furnacePanel.querySelector("#furnace-put-fuel").addEventListener("click", () => {
      const stack = selectedStack(); if (!stack || stack.type !== "coal") { setStatus("برای سوخت، زغال‌سنگ انتخاب کن"); return; }
      state.fuel = state.fuel || { type: "coal", count: 0 }; state.fuel.count += stack.count; inventory[selectedSlot] = null; renderInventory(); renderFurnacePanel();
    });
    furnacePanel.querySelector("#furnace-take-output").addEventListener("click", () => {
      if (!state.output) return; const added = addItemPartial(state.output.type, state.output.count);
      state.output.count -= added; if (state.output.count <= 0) state.output = null; renderFurnacePanel(); setStatus(added ? "محصول کوره برداشته شد" : "کیف ابزار جا ندارد");
    });
  }
  function interactAtWorldPoint(point = pointerWorld) {
    if (!player.alive || anyPanelOpen() || !point) return false;
    const x = Math.floor(point.x / BLOCK_SIZE) * BLOCK_SIZE, y = Math.floor(point.y / BLOCK_SIZE) * BLOCK_SIZE;
    const block = world.getAt(x, y); if (!block || !isInReach(block)) return false;
    if (block.type === "crafting_table") { activeStationKey = furnaceKey(block); openCraftingTable(); return true; }
    if (block.type === "furnace") { openFurnace(block); return true; }
    return false;
  }
  function interactAtPointer() {
    if (!pointerWorld) { setStatus("اول میز کار یا کوره را لمس کن"); return false; }
    const done = interactAtWorldPoint(pointerWorld);
    if (!done) setStatus("برای تعامل، میز کار یا کوره را لمس کن");
    return done;
  }

  function collectNearbyDrops() {
    if (!player.alive || anyPanelOpen()) return false;
    let collected = 0;
    let inventoryChanged = false;
    const pickupRadius = 170;
    for (let i = drops.length - 1; i >= 0; i--) {
      const drop = drops[i];
      const dx = player.x + player.width / 2 - (drop.x + 9);
      const dy = player.y + player.height / 2 - (drop.y + 9);
      if (Math.hypot(dx, dy) > pickupRadius) continue;
      const amount = Math.max(0, drop.count || 1);
      const added = addItemPartial(drop.type, amount, drop.durability ?? null, false);
      if (added > 0) {
        collected += added;
        inventoryChanged = true;
        Sound.play("pickup");
        drop.count = amount - added;
        if (drop.count <= 0) drops.splice(i, 1);
      }
    }
    if (inventoryChanged) renderInventory();
    setStatus(collected ? `${collected} وسیله جمع‌آوری شد` : "وسیله‌ای در نزدیکی نیست یا کیف ابزار جا ندارد");
    return collected > 0;
  }

  function attackAtPointer() {
    if (!pointerWorld || !player.alive || anyPanelOpen()) return false;
    const stack = selectedStack(), tool = selectedToolInfo(); const damage = tool && tool.kind === "sword" ? tool.damage : 5;
    const target = mobs.entities.find(m => m.alive && pointerWorld.x >= m.x && pointerWorld.x <= m.x + m.width && pointerWorld.y >= m.y && pointerWorld.y <= m.y + m.height);
    const hit = mobs.hitAt(pointerWorld.x, pointerWorld.y, player, damage, onMobDeath);
    if (hit) {
      Sound.play("attack");
      if (target && target.kind === "sheep") Sound.play("sheep");
      if (target && target.kind === "cow") Sound.play("cow");
      if (target && target.kind === "zombie") Sound.play("zombie");
      if (tool && tool.kind === "sword" && stack) { stack.durability--; if (stack.durability <= 0) inventory[selectedSlot] = null; renderInventory(); }
      setStatus("حمله انجام شد"); return true;
    }
    setStatus("موجودی در این نقطه نیست یا از دسترس دور است"); return false;
  }
  function onMobDeath(mob) {
    if (window.MinecraftCommunity) window.MinecraftCommunity.record("enemiesKilled");
    if (mob.kind === "sheep") { Sound.play("sheep"); drops.push({ type: "mutton", count: 1, x: mob.x + 10, y: mob.y + 18, vx: 0, vy: -80, age: 0 }); drops.push({ type: "wool", count: 1, x: mob.x + 24, y: mob.y + 12, vx: 0, vy: -80, age: 0 }); }
    else if (mob.kind === "cow") { Sound.play("cow"); drops.push({ type: "meat", count: 3, x: mob.x + 15, y: mob.y + 18, vx: 0, vy: -80, age: 0 }); }
    else if (mob.kind === "zombie") { Sound.play("zombie"); drops.push({ type: "zombie_meat", count: 1, x: mob.x + 12, y: mob.y + 18, vx: 0, vy: -80, age: 0 }); }
    else drops.push({ type: "bone", count: 1, x: mob.x + 12, y: mob.y + 18, vx: 0, vy: -80, age: 0 });
    setStatus(`${({ sheep: "گوسفند", cow: "گاو", zombie: "زامبی", skeleton: "اسکلت" })[mob.kind] || "موجود"} شکست خورد`);
  }
  function onPlayerDeath() {
    if (deathShown) return; deathShown = true; player.alive = false;
    if (window.MinecraftCommunity) window.MinecraftCommunity.record("deathCount");
    for (const stack of inventory) if (stack && stack.count > 0) drops.push({ type: stack.type, count: stack.count, durability: stack.durability, maxDurability: stack.maxDurability, x: player.x + player.width / 2, y: player.y + player.height - 18, vx: (Math.random() - .5) * 80, vy: -120, age: 0 });
    inventory.fill(null); closeAllPanels(); if (deathPanel) deathPanel.hidden = false; releaseInputs(); setStatus("شکست خوردی");
  }
  function findSafeSpawn(preferredX = 80) {
    const base = Math.round(preferredX / BLOCK_SIZE) * BLOCK_SIZE;
    for (let radius = 0; radius <= 24; radius++) {
      const candidates = radius === 0 ? [base] : [base + radius * BLOCK_SIZE, base - radius * BLOCK_SIZE];
      for (const x of candidates) {
        world.generateAround(x);
        const y = surfaceY(x) - player.height;
        const blocked = world.blocksInRect(x, y, x + player.width, y + player.height).some(b =>
          rectanglesOverlap(x, y, player.width, player.height, b.x, b.y, BLOCK_SIZE, BLOCK_SIZE));
        if (!blocked) return { x, y };
      }
    }
    return { x: base, y: surfaceY(base) - player.height };
  }
  function respawnPlayer() {
    const spawn = findSafeSpawn(80);
    player.x = spawn.x; player.y = spawn.y; player.vx = 0; player.vy = 0; player.onGround = false;
    player.health = 20; player.hunger = 20; player.hungerTimer = 0; player.starvationTimer = 0; player.regenTimer = 0; player.fallStartY = null; player.alive = true;
    deathShown = false; if (deathPanel) deathPanel.hidden = true; cameraInitialized = false; updateCamera(true); renderHud();
    setStatus("دوباره به جهان برگشتی؛ وسایلت همچنان در جهان هستند");
  }
  function refreshMenuButtons() {
    let hasSave = false;
    try { hasSave = !!localStorage.getItem("minecraft2d-web-save-v3"); } catch (_) {}
    if (menuContinueButton) menuContinueButton.disabled = !hasSave;
    if (menuLoadButton) menuLoadButton.disabled = !hasSave;
    // The first save must be possible even before a save file exists.
    if (menuSaveButton) menuSaveButton.disabled = false;
  }
  function startNewWorld() {
    localStorage.removeItem("minecraft2d-web-save-v3");
    world.importChanges([], 80);
    player.x = 80; player.y = surfaceY(player.x) - player.height;
    player.vx = 0; player.vy = 0; player.onGround = false;
    player.health = 20; player.hunger = 20; player.hungerTimer = 0;
    player.starvationTimer = 0; player.regenTimer = 0; player.fallStartY = null;
    player.alive = true; player.damageTimer = 0;
    inventory.fill(null); inventory[0] = { type: "torch", count: 16 };
    selectedSlot = 0; drops.length = 0; furnaces.clear();
    mobs.entities.length = 0; mobs.arrows.length = 0; mobs.spawnTimer = 0; mobs.wasNight = false; mobs.attackCooldown = 0;
    clock.minutes = 360; selectedBlock = null; hoveredBlock = null; pointerWorld = null;
    activeStationKey = null; activeStationType = null; activeCraftingRecipe = 0;
    deathShown = false; inventoryOpen = false;
    if (deathPanel) deathPanel.hidden = true;
    if (mainMenuPanel) mainMenuPanel.hidden = true;
    closeAllPanels();
    cameraInitialized = false; updateCamera(true);
    renderInventory(); renderHud();
    autoSaveTimer = 0; saveGame(false); refreshMenuButtons();
    Sound.unlock();
    setStatus("جهان تازه ساخته شد؛ ماجراجویی شروع شد");
  }

  function saveGame(showMessage = true) {
    const data = { version: 3, world: world.exportChanges(), player: { x: player.x, y: player.y, vy: player.vy, onGround: player.onGround, health: player.health, hunger: player.hunger, hungerTimer: player.hungerTimer, starvationTimer: player.starvationTimer, regenTimer: player.regenTimer, fallStartY: player.fallStartY, alive: player.alive }, inventory, selectedSlot, drops, clock: clock.minutes, mobs: mobs.save(), furnaces: [...furnaces.entries()] };
    try {
      localStorage.setItem("minecraft2d-web-save-v3", JSON.stringify(data));
      refreshMenuButtons();
      if (menuSaveStatus) menuSaveStatus.textContent = "جهان با موفقیت ذخیره شد ✓";
      if (showMessage) setStatus("بازی ذخیره شد");
      return true;
    } catch (error) {
      console.warn("Save failed", error);
      if (menuSaveStatus) menuSaveStatus.textContent = "ذخیره انجام نشد؛ فضای ذخیره‌سازی مرورگر را بررسی کن.";
      if (showMessage) setStatus("ذخیره‌سازی در این مرورگر در دسترس نیست");
      return false;
    }
  }
  function loadGame(showMessage = true) {
    try {
      const raw = localStorage.getItem("minecraft2d-web-save-v3"); if (!raw) { if (showMessage) setStatus("ذخیره‌ای پیدا نشد"); return false; }
      const data = JSON.parse(raw); if (!data || typeof data !== "object") throw new Error("Invalid save data");
      world.importChanges(data.world, Number(data.player?.x) || 0);
      const savedX = Number(data.player?.x), savedY = Number(data.player?.y), savedHealth = Number(data.player?.health), savedHunger = Number(data.player?.hunger);
      const savedFallStartY = data.player?.fallStartY;
      Object.assign(player, { x: Number.isFinite(savedX) ? savedX : 80, y: Number.isFinite(savedY) ? savedY : surfaceY(80) - player.height, vy: Number(data.player?.vy) || 0,
        onGround: !!data.player?.onGround, health: Number.isFinite(savedHealth) ? Math.max(0, Math.min(20, savedHealth)) : 20, hunger: Number.isFinite(savedHunger) ? Math.max(0, Math.min(20, savedHunger)) : 20,
        hungerTimer: Number(data.player?.hungerTimer) || 0, starvationTimer: Number(data.player?.starvationTimer) || 0, regenTimer: Number(data.player?.regenTimer) || 0, fallStartY: typeof savedFallStartY === "number" && Number.isFinite(savedFallStartY) ? savedFallStartY : null, alive: data.player?.alive !== false });
      if (Array.isArray(data.inventory)) for (let i = 0; i < 36; i++) { const item = data.inventory[i]; inventory[i] = item && typeof item.type === "string" && Number.isFinite(item.count) && item.count > 0 ? { ...item } : null; }
      selectedSlot = Math.max(0, Math.min(8, Number(data.selectedSlot) || 0));
      drops.length = 0; if (Array.isArray(data.drops)) for (const d of data.drops) if (d && typeof d.type === "string" && Number.isFinite(d.x) && Number.isFinite(d.y)) drops.push({ ...d, age: Number(d.age) || 0 });
      const savedClock = Number(data.clock); clock.minutes = ((Number.isFinite(savedClock) ? savedClock : 360) % 1440 + 1440) % 1440; mobs.load(data.mobs); furnaces.clear();
      activeStationKey = null; activeStationType = null; closeAllPanels();
      if (Array.isArray(data.furnaces)) for (const pair of data.furnaces) if (Array.isArray(pair) && pair.length === 2 && pair[1] && typeof pair[1] === "object") furnaces.set(String(pair[0]), { ...furnaceState(), ...pair[1] });
      deathShown = !player.alive; if (deathPanel) deathPanel.hidden = !deathShown; cameraInitialized = false; updateCamera(true); renderInventory(); renderHud();
      refreshMenuButtons();
      if (showMessage) setStatus("بازی بارگذاری شد"); return true;
    } catch (error) { console.warn("بارگذاری ناموفق بود", error); if (showMessage) setStatus("فایل ذخیره خراب یا ناسازگار است"); return false; }
  }
  let visibleBlocksForLighting = [];
  function applyDarkness(width, height) {
    const underground = player.y > surfaceY(player.x) + BLOCK_SIZE * 2;
    const darkness = Math.min(.76, Math.max((1 - clock.light) * .62, underground ? .62 : 0));
    if (darkness <= .02) return;
    ctx.save();
    ctx.fillStyle = `rgba(5, 10, 27, ${darkness})`;
    ctx.fillRect(0, 0, width, height);
    // Warm two-layer torch pools: a broad amber halo and a brighter local core.
    // Only visible torches are processed, with a small cap for low-end phones.
    ctx.globalCompositeOperation = "screen";
    const visibleTorches = visibleBlocksForLighting.filter(b => b.type === "torch").slice(0, 10);
    const lights = visibleTorches.map(b => ({
      x: b.x + BLOCK_SIZE / 2 - camera.x,
      y: b.y + 10 - camera.y,
      seed: b.x * .013 + b.y * .017,
      torch: true
    }));
    lights.push({ x: player.x + player.width / 2 - camera.x, y: player.y + player.height / 2 - camera.y, seed: 0, torch: false });
    for (const light of lights) {
      const radius = light.torch ? 185 : 72;
      if (light.x < -radius || light.x > width + radius || light.y < -radius || light.y > height + radius) continue;
      const flicker = light.torch ? Math.sin(performance.now() / 105 + light.seed) * .035 : 0;
      const halo = ctx.createRadialGradient(light.x, light.y, 2, light.x, light.y, radius);
      halo.addColorStop(0, `rgba(255, 196, 112, ${darkness * (light.torch ? .52 + flicker : .13)})`);
      halo.addColorStop(.35, `rgba(255, 145, 67, ${darkness * (light.torch ? .28 : .05)})`);
      halo.addColorStop(1, "rgba(255, 145, 65, 0)");
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(light.x, light.y, radius, 0, Math.PI * 2); ctx.fill();
      if (light.torch) {
        const core = ctx.createRadialGradient(light.x, light.y, 1, light.x, light.y, 64);
        core.addColorStop(0, `rgba(255, 235, 164, ${darkness * .38})`);
        core.addColorStop(.5, `rgba(255, 175, 86, ${darkness * .18})`);
        core.addColorStop(1, "rgba(255, 175, 86, 0)");
        ctx.fillStyle = core; ctx.beginPath(); ctx.arc(light.x, light.y, 64, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  function update(dt) {
    if (mainMenuPanel && !mainMenuPanel.hidden) return;
    if (window.MinecraftCommunity) window.MinecraftCommunity.tick(dt);
    clock.update(dt);
    hudRefreshTimer += dt; if (hudRefreshTimer >= .2) { hudRefreshTimer = 0; renderHud(); }
    eatCooldown = Math.max(0, eatCooldown - dt);
    attackCooldown = Math.max(0, attackCooldown - dt);
    autoSaveTimer += dt;
    if (autoSaveTimer >= 25) { autoSaveTimer = 0; saveGame(false); }

    if (player.alive) {
      const direction = anyPanelOpen() ? 0 : (keys.left || touch.left ? -1 : 0) + (keys.right || touch.right ? 1 : 0);
      const sprinting = !anyPanelOpen() && (keys.sprint || (direction < 0 && (keys.sprintLeft || touch.sprintLeft)) || (direction > 0 && (keys.sprintRight || touch.sprintRight)));
      player.vx = direction * MOVE_SPEED * (sprinting ? 2 : 1);
      if (direction !== 0 && player.onGround) walkTime += dt * 10;

      // Horizontal movement and collision against solid blocks.
      player.x += player.vx * dt;
      let nearby = world.blocksInRect(player.x - BLOCK_SIZE, player.y - BLOCK_SIZE, player.x + player.width + BLOCK_SIZE, player.y + player.height + BLOCK_SIZE);
      for (const block of nearby) {
        if (!rectanglesOverlap(player.x, player.y, player.width, player.height, block.x, block.y, BLOCK_SIZE, BLOCK_SIZE)) continue;
        if (player.vx > 0) player.x = block.x - player.width;
        else if (player.vx < 0) player.x = block.x + BLOCK_SIZE;
      }

      // Track the start of a fall. The original game applies damage only after four blocks.
      const oldY = player.y;
      const oldBottom = oldY + player.height;
      if (player.vy > 0 && player.fallStartY === null) player.fallStartY = oldY;
      player.vy += GRAVITY * dt;
      const nextY = player.y + player.vy * dt;
      const nextBottom = nextY + player.height;
      player.y = nextY;
      player.onGround = false;
      nearby = world.blocksInRect(player.x - 1, Math.min(oldY, nextY) - 1, player.x + player.width + 1, Math.max(oldBottom, nextBottom) + 1);
      for (const block of nearby) {
        const horizontalOverlap = player.x < block.x + BLOCK_SIZE && player.x + player.width > block.x;
        if (!horizontalOverlap) continue;
        if (player.vy >= 0 && oldBottom <= block.y + 2 && nextBottom >= block.y) {
          player.y = block.y - player.height; player.vy = 0; player.onGround = true;
          if (player.fallStartY !== null) {
            const fallDistance = Math.max(0, player.y - player.fallStartY);
            if (fallDistance > FALL_DAMAGE_THRESHOLD) {
              const damage = Math.max(1, Math.floor((fallDistance - FALL_DAMAGE_THRESHOLD) / BLOCK_SIZE));
              damagePlayer(damage, "Fall damage");
            }
            player.fallStartY = null;
          }
        } else if (player.vy < 0 && oldY >= block.y + BLOCK_SIZE - 2 && nextY <= block.y + BLOCK_SIZE) {
          player.y = block.y + BLOCK_SIZE; player.vy = 0;
        }
      }
    } else { player.vx = 0; }

    updateDrops(dt);
    for (const [key, state] of furnaces) updateFurnace(state, dt);
    mobs.update(dt, player, world, BLOCK_SIZE, surfaceY, clock.night, amount => damagePlayer(amount, "Mob attack"), onMobDeath);
    updateSurvival(dt);
    keepPlayerInWorld();
    world.generateAround(player.x);
    updateCamera(false, dt);
    if (furnacePanel && !furnacePanel.hidden && Math.floor(clock.minutes * 2) !== Math.floor((clock.minutes - dt) * 2)) renderFurnacePanel();
  }

  function drawBlock(block, width, height) {
    const x = Math.round(block.x - camera.x);
    const y = Math.round(block.y - camera.y);
    if (x < -BLOCK_SIZE || x > width || y < -BLOCK_SIZE || y > height) return;
    const type = block.type;
    const colors = COLORS[type] || COLORS.dirt;
    const seedBase = (Math.imul(Math.floor(block.x / BLOCK_SIZE) | 0, 73856093) ^ Math.imul(Math.floor(block.y / BLOCK_SIZE) | 0, 19349663)) >>> 0;
    let seed = seedBase || 1;
    const rand = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; };
    const specks = (count, palette, minSize = 2, maxSize = 5) => {
      for (let i = 0; i < count; i++) {
        const px = x + 3 + Math.floor(rand() * 33), py = y + 3 + Math.floor(rand() * 33);
        const size = minSize + Math.floor(rand() * (maxSize - minSize + 1));
        ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
        ctx.fillRect(px, py, size, Math.max(2, size - 1));
      }
    };

    ctx.save();
    if (type === "torch") {
      // A torch is a small world object, not a 40×40 solid cube.
      // Its base aligns with the supporting block and the flame remains readable.
      const flicker = Math.sin(performance.now() / 82 + seedBase) * 1.8;
      const glow = ctx.createRadialGradient(x + 20, y + 10, 2, x + 20, y + 10, 27);
      glow.addColorStop(0, "rgba(255,222,125,.35)");
      glow.addColorStop(.45, "rgba(255,146,42,.15)");
      glow.addColorStop(1, "rgba(255,130,20,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x + 20, y + 10, 27, 0, Math.PI * 2); ctx.fill();
      // Wooden shaft with bevel and a small dark collar.
      ctx.fillStyle = "#4b2c18"; ctx.beginPath(); ctx.moveTo(x + 17, y + 15); ctx.lineTo(x + 23, y + 13); ctx.lineTo(x + 25, y + 38); ctx.lineTo(x + 20, y + 39); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ad7440"; ctx.beginPath(); ctx.moveTo(x + 18, y + 17); ctx.lineTo(x + 21, y + 16); ctx.lineTo(x + 23, y + 36); ctx.lineTo(x + 20, y + 37); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#5a321b"; ctx.fillRect(x + 17, y + 17, 7, 3);
      // Warm, animated flame with a bright core.
      ctx.fillStyle = "#e66a16"; ctx.beginPath(); ctx.moveTo(x + 14, y + 18); ctx.quadraticCurveTo(x + 8, y + 6 - flicker, x + 19, y + 1 - flicker); ctx.quadraticCurveTo(x + 31, y + 7, x + 25, y + 18); ctx.quadraticCurveTo(x + 21, y + 22, x + 14, y + 18); ctx.fill();
      ctx.fillStyle = "#ffb52e"; ctx.beginPath(); ctx.moveTo(x + 17, y + 17); ctx.quadraticCurveTo(x + 14, y + 9, x + 20, y + 5 - flicker * .35); ctx.quadraticCurveTo(x + 27, y + 11, x + 22, y + 18); ctx.fill();
      ctx.fillStyle = "#fff4a6"; ctx.beginPath(); ctx.ellipse(x + 20, y + 13, 2.7, 5.2, .12, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return;
    }
    // Dark side face and subtle top highlight give every cube a consistent 2D volume.
    ctx.fillStyle = colors.side;
    ctx.fillRect(x, y, BLOCK_SIZE, BLOCK_SIZE);
    ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(x + 1, y + 1, BLOCK_SIZE - 2, 2);
    ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.fillRect(x + 1, y + BLOCK_SIZE - 3, BLOCK_SIZE - 2, 2);

    if (type === "grass") {
      ctx.fillStyle = "#82502e"; ctx.fillRect(x + 1, y + 9, 38, 30);
      specks(12, ["#704329", "#925b35", "#a56b41", "#63391f"], 2, 4);
      ctx.fillStyle = "#438f29"; ctx.fillRect(x + 1, y + 2, 38, 10);
      ctx.fillStyle = "#6fc83e"; ctx.fillRect(x + 1, y + 1, 38, 5);
      ctx.fillStyle = "#8cdb53"; ctx.fillRect(x + 2, y + 1, 12, 2);
      for (let i = 0; i < 8; i++) {
        const gx = x + 2 + Math.floor(rand() * 36), gh = 2 + Math.floor(rand() * 5);
        ctx.fillStyle = i % 2 ? "#3e8627" : "#5dbb35"; ctx.fillRect(gx, y + 8 - gh, 2, gh);
      }
    } else if (type === "dirt") {
      ctx.fillStyle = "#80502f"; ctx.fillRect(x + 1, y + 1, 38, 38);
      specks(18, ["#633a24", "#9b633c", "#ae7546", "#704329", "#c0834c"], 2, 4);
    } else if (["stone", "coal", "iron", "gold", "diamond"].includes(type)) {
      ctx.fillStyle = "#777d85"; ctx.fillRect(x + 1, y + 1, 38, 38);
      specks(20, ["#5e646d", "#92979d", "#a9adb1", "#666c73"], 2, 5);
      ctx.strokeStyle = "rgba(38,43,49,.55)"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x + 6, y + 8); ctx.lineTo(x + 12, y + 13); ctx.lineTo(x + 9, y + 19);
      ctx.moveTo(x + 28, y + 5); ctx.lineTo(x + 25, y + 12); ctx.lineTo(x + 31, y + 17);
      ctx.moveTo(x + 15, y + 30); ctx.lineTo(x + 20, y + 25); ctx.lineTo(x + 25, y + 32); ctx.stroke();
      if (type !== "stone") {
        const ore = type === "coal" ? ["#181b20", "#30343a", "#090b0e"] : type === "iron" ? ["#d1ad8f", "#f0d8c1", "#a98770"] : type === "gold" ? ["#f2cd37", "#ffe981", "#b17e10"] : ["#4cd4d0", "#b3ffff", "#167d91"];
        for (let i = 0; i < 6; i++) {
          const ox = x + 5 + Math.floor(rand() * 27), oy = y + 5 + Math.floor(rand() * 27);
          ctx.fillStyle = ore[Math.floor(rand() * ore.length)];
          ctx.fillRect(ox, oy, 4 + Math.floor(rand() * 4), 3 + Math.floor(rand() * 4));
          ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fillRect(ox, oy, 2, 1);
        }
      }
    } else if (type === "wood") {
      ctx.fillStyle = "#87532e"; ctx.fillRect(x + 1, y + 1, 38, 38);
      for (let i = 0; i < 7; i++) {
        const bx = x + 3 + i * 5;
        ctx.fillStyle = i % 2 ? "#a16a3d" : "#6f4326"; ctx.fillRect(bx, y + 2, 2, 36);
        ctx.fillStyle = "rgba(226,174,104,.35)"; ctx.fillRect(bx + 2, y + 4, 1, 30);
      }
      ctx.fillStyle = "#c8955d"; ctx.fillRect(x + 3, y + 5, 2, 8);
    } else if (type === "leaves" || type === "leaf") {
      ctx.fillStyle = "#236d2d"; ctx.fillRect(x + 1, y + 1, 38, 38);
      specks(24, ["#2d8737", "#399b3e", "#4eae46", "#1a5b28", "#66bd4d"], 2, 5);
      ctx.fillStyle = "rgba(180,245,123,.48)"; ctx.fillRect(x + 5, y + 5, 7, 3); ctx.fillRect(x + 24, y + 18, 5, 3);
      ctx.fillStyle = "rgba(10,54,24,.35)"; ctx.fillRect(x + 2, y + 33, 35, 4);
    } else if (type === "bedrock") {
      ctx.fillStyle = "#252a32"; ctx.fillRect(x + 1, y + 1, 38, 38);
      specks(20, ["#10141b", "#424955", "#303741", "#090c11"], 2, 6);
      ctx.strokeStyle = "#080b10"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 4, y + 8); ctx.lineTo(x + 34, y + 31); ctx.moveTo(x + 27, y + 3); ctx.lineTo(x + 9, y + 37); ctx.stroke();
      ctx.strokeStyle = "rgba(174,184,198,.25)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 5, y + 7); ctx.lineTo(x + 33, y + 30); ctx.stroke();
    } else if (type === "planks") {
      ctx.fillStyle = "#9b673d"; ctx.fillRect(x + 1, y + 1, 38, 38);
      for (let row = 0; row < 4; row++) {
        const yy = y + row * 10;
        ctx.fillStyle = row % 2 ? "#b9814c" : "#c9955f"; ctx.fillRect(x + 2, yy + 1, 36, 8);
        ctx.strokeStyle = "#714529"; ctx.lineWidth = 1; ctx.strokeRect(x + 2, yy + 1, 36, 8);
        ctx.fillStyle = "#e3b47a"; ctx.fillRect(x + 5, yy + 3, 12, 1);
      }
    } else if (type === "crafting_table") {
      ctx.fillStyle = "#83502e"; ctx.fillRect(x + 1, y + 1, 38, 38);
      ctx.fillStyle = "#c58a4e"; ctx.fillRect(x + 2, y + 2, 36, 11);
      ctx.fillStyle = "#e1b878"; ctx.fillRect(x + 4, y + 3, 32, 2);
      ctx.fillStyle = "#5f391f"; ctx.fillRect(x + 2, y + 14, 36, 24);
      ctx.fillStyle = "#a96f3e"; ctx.fillRect(x + 5, y + 16, 30, 18);
      ctx.strokeStyle = "#4a2d1b"; ctx.lineWidth = 2; ctx.strokeRect(x + 6, y + 17, 28, 16);
      ctx.beginPath(); ctx.moveTo(x + 6, y + 25); ctx.lineTo(x + 34, y + 25); ctx.moveTo(x + 20, y + 17); ctx.lineTo(x + 20, y + 33); ctx.stroke();
      ctx.fillStyle = "#e5c18c"; ctx.fillRect(x + 9, y + 19, 5, 4); ctx.fillRect(x + 26, y + 27, 5, 4);
    } else if (type === "furnace") {
      ctx.fillStyle = "#565b63"; ctx.fillRect(x + 1, y + 1, 38, 38);
      specks(10, ["#777d85", "#3e444c", "#969ba0"], 2, 3);
      ctx.fillStyle = "#252a31"; ctx.fillRect(x + 8, y + 11, 24, 25);
      ctx.fillStyle = "#11161d"; ctx.fillRect(x + 11, y + 14, 18, 18);
      ctx.fillStyle = "#9b4420"; ctx.fillRect(x + 14, y + 24, 12, 8);
      const flicker = Math.sin(performance.now() / 125 + seedBase) * 2;
      ctx.fillStyle = "#f28a28"; ctx.beginPath(); ctx.moveTo(x + 16, y + 29); ctx.lineTo(x + 18, y + 20 - flicker); ctx.lineTo(x + 22, y + 26); ctx.lineTo(x + 25, y + 18 + flicker); ctx.lineTo(x + 26, y + 31); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffe47c"; ctx.fillRect(x + 19, y + 25, 4, 6);
    } else {
      ctx.fillStyle = colors.top; ctx.fillRect(x + 1, y + 1, 38, 38); specks(12, [colors.detail, colors.side, colors.top], 2, 4);
    }

    ctx.strokeStyle = "rgba(0,0,0,.42)"; ctx.lineWidth = 1.2; ctx.strokeRect(x + .6, y + .6, BLOCK_SIZE - 1.2, BLOCK_SIZE - 1.2);
    ctx.strokeStyle = "rgba(255,255,255,.14)"; ctx.beginPath(); ctx.moveTo(x + 2, y + 2); ctx.lineTo(x + BLOCK_SIZE - 3, y + 2); ctx.stroke();
    if (hoveredBlock === block && selectedBlock !== block) { ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 2; ctx.strokeRect(x + 2, y + 2, BLOCK_SIZE - 4, BLOCK_SIZE - 4); }
    if (selectedBlock === block) { ctx.strokeStyle = "#fff36a"; ctx.lineWidth = 2.5; ctx.strokeRect(x + 2, y + 2, BLOCK_SIZE - 4, BLOCK_SIZE - 4); }
    if (breakState && breakState.target === block) {
      const progress = Math.min(1, (performance.now() - breakState.startedAt) / breakState.duration);
      ctx.strokeStyle = "rgba(15,18,22,.95)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + 7, y + 5); ctx.lineTo(x + 18, y + 18); ctx.lineTo(x + 12, y + 27);
      if (progress > .25) { ctx.moveTo(x + 18, y + 18); ctx.lineTo(x + 30, y + 10); }
      if (progress > .5) { ctx.moveTo(x + 18, y + 18); ctx.lineTo(x + 31, y + 31); }
      if (progress > .75) { ctx.moveTo(x + 12, y + 27); ctx.lineTo(x + 4, y + 35); }
      ctx.stroke();
      ctx.fillStyle = "rgba(0,0,0,.72)"; ctx.fillRect(x, y - 6, BLOCK_SIZE, 4);
      ctx.fillStyle = "#ffe66d"; ctx.fillRect(x, y - 6, BLOCK_SIZE * progress, 4);
    }
    ctx.restore();
  }

  function render() {
    updateCityPortalAccess();
    const width = gameShell.clientWidth;
    const height = gameShell.clientHeight;
    const minutes = clock.minutes;
    const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, t))));
    const keyframes = [
      { t: 0, top: [7, 14, 34], bottom: [27, 39, 60] },
      { t: 300, top: [38, 50, 83], bottom: [117, 91, 104] },
      { t: 360, top: [225, 139, 104], bottom: [255, 204, 150] },
      { t: 480, top: [94, 174, 220], bottom: [203, 232, 244] },
      { t: 720, top: [66, 164, 225], bottom: [191, 231, 249] },
      { t: 1020, top: [244, 139, 89], bottom: [255, 191, 132] },
      { t: 1140, top: [130, 68, 91], bottom: [74, 57, 83] },
      { t: 1200, top: [7, 14, 34], bottom: [27, 39, 60] },
      { t: 1440, top: [7, 14, 34], bottom: [27, 39, 60] }
    ];
    let segment = 0;
    while (segment < keyframes.length - 1 && minutes > keyframes[segment + 1].t) segment++;
    const a = keyframes[segment], b = keyframes[Math.min(segment + 1, keyframes.length - 1)];
    const progress = b.t === a.t ? 0 : (minutes - a.t) / (b.t - a.t);
    const skyTop = mix(a.top, b.top, progress), skyBottom = mix(a.bottom, b.bottom, progress);
    const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, rgb(skyTop)); gradient.addColorStop(1, rgb(skyBottom));
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, width, height);

    // Distant pixel-art mountain silhouettes add depth while staying inexpensive to render.
    const mountainDrift = camera.x * .12;
    // هر لایه یک خط‌الرأس پیوسته می‌سازد؛ چندضلعیِ بسته مانع ایجاد شکاف
    // در لبهٔ قله‌ها هنگام حرکت دوربین و تغییر عرض صفحه می‌شود.
    for (let layer = 0; layer < 3; layer++) {
      const baseY = height * (.57 + layer * .055);
      const step = 250 + layer * 72;
      const offset = ((mountainDrift * (1 + layer * .65)) % step + step) % step;
      const peakColor = ["#e9f5f477", "#d4e6e066", "#b5d2d055"][layer];
      const ridge = [];
      for (let i = -2; i <= Math.ceil(width / step) + 3; i++) {
        const mx = i * step - offset;
        const seed = Math.abs((i * 47 + layer * 31) % 75);
        const peak = 92 + seed;
        const shoulder = baseY - peak * .30;
        ridge.push({x:mx - step * .50, y:baseY});
        ridge.push({x:mx, y:baseY - peak});
        ridge.push({x:mx + step * .50, y:shoulder});
      }
      ctx.beginPath();
      ctx.moveTo(-step * 2, height + 4);
      ctx.lineTo(ridge[0].x, ridge[0].y);
      for (const point of ridge) ctx.lineTo(point.x, point.y);
      ctx.lineTo(width + step * 2, height + 4);
      ctx.closePath();
      ctx.fillStyle = ["#8bb2bd55", "#587f8e88", "#355e6cbb"][layer];
      ctx.fill();
      // کلاهک‌های برفی روی قله‌ها، مستقل از چندضلعی اصلی رسم می‌شوند.
      ctx.fillStyle = peakColor;
      for (let i = 0; i < ridge.length; i += 3) {
        const peak = ridge[i + 1];
        if (!peak || peak.x < -step || peak.x > width + step) continue;
        ctx.beginPath();
        ctx.moveTo(peak.x - 31, peak.y + 38);
        ctx.lineTo(peak.x, peak.y);
        ctx.lineTo(peak.x + 34, peak.y + 39);
        ctx.lineTo(peak.x + 10, peak.y + 29);
        ctx.lineTo(peak.x, peak.y + 43);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Stars fade around dawn and dusk; their positions remain deterministic.
    if (clock.night || clock.phase === "sunrise" || clock.phase === "sunset") {
      const starAlpha = clock.night ? 0.88 : 0.88 * (1 - clock.light) * 1.6;
      ctx.fillStyle = `rgba(255,255,235,${Math.max(0, Math.min(.9, starAlpha))})`;
      for (let i = 0; i < 64; i++) {
        const sx = (i * 97 + 31) % Math.max(1, width);
        const sy = (i * 53 + 17) % Math.max(1, Math.floor(height * .58));
        ctx.fillRect(sx, sy, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
      }
    }

    // Celestial bodies follow the same 06:00 sunrise / 17:00 sunset / 20:00 night rhythm as Python.
    if (minutes >= 360 && minutes < 1020) {
      const p = (minutes - 360) / (1020 - 360);
      const sx = width * (.08 + .84 * p);
      const sy = height * (.39 - Math.sin(Math.PI * p) * .31);
      const glow = ctx.createRadialGradient(sx, sy, 5, sx, sy, 52);
      glow.addColorStop(0, "rgba(255,238,164,.42)"); glow.addColorStop(1, "rgba(255,238,164,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy, 52, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff0a4"; ctx.beginPath(); ctx.arc(sx, sy, 23, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,225,.8)"; ctx.beginPath(); ctx.arc(sx - 6, sy - 6, 7, 0, Math.PI * 2); ctx.fill();
    } else if (minutes >= 1200 || minutes < 300) {
      const elapsed = minutes >= 1200 ? minutes - 1200 : 1440 - 1200 + minutes;
      const p = elapsed / 540;
      const mx = width * (.1 + .8 * p);
      const my = height * (.36 - Math.sin(Math.PI * p) * .26);
      ctx.fillStyle = "rgba(218,231,255,.12)"; ctx.beginPath(); ctx.arc(mx, my, 39, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#e7edda"; ctx.beginPath(); ctx.arc(mx, my, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = rgb(skyTop); ctx.beginPath(); ctx.arc(mx + 9, my - 6, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.arc(mx - 7, my - 8, 3, 0, Math.PI * 2); ctx.fill();
    }

    // Drifting layered clouds provide motion without adding heavy image assets.
    const drift = (performance.now() * .006) % (width + 150);
    ctx.globalAlpha = .78 * Math.max(.22, clock.light);
    for (const cloud of [{x:width*.16,y:height*.17,s:1},{x:width*.52,y:height*.24,s:.8},{x:width*.84,y:height*.13,s:1.12}]) {
      const cx = (cloud.x + drift * cloud.s + width + 90) % (width + 150) - 75;
      const cy = cloud.y;
      ctx.fillStyle = "rgba(255,255,255,.92)";
      ctx.beginPath();
      ctx.ellipse(cx, cy + 7, 35 * cloud.s, 11 * cloud.s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 17 * cloud.s, cy + 5, 18 * cloud.s, 10 * cloud.s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 13 * cloud.s, cy, 21 * cloud.s, 15 * cloud.s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(205,226,238,.65)"; ctx.beginPath(); ctx.ellipse(cx, cy + 12, 28 * cloud.s, 5 * cloud.s, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    const visibleBlocks = world.blocksInRect(
      camera.x - BLOCK_SIZE, camera.y - BLOCK_SIZE,
      camera.x + width + BLOCK_SIZE, camera.y + height + BLOCK_SIZE, true
    );
    visibleBlocksForLighting = visibleBlocks;
    for (const block of visibleBlocks) drawBlock(block, width, height);

    // Animated emerald/teal portal, anchored to the terrain so it remains part of the world.
    {
      const portalGround = surfaceY(CITY_PORTAL_X);
      const portalX = Math.round(CITY_PORTAL_X - camera.x);
      const portalY = Math.round(portalGround - camera.y);
      if (portalX > -120 && portalX < width + 120) {
        const pulse = .5 + .5 * Math.sin(performance.now() * .0032);
        ctx.save();
        ctx.globalAlpha = .28 + pulse * .18;
        const glow = ctx.createRadialGradient(portalX, portalY - 65, 8, portalX, portalY - 65, 100);
        glow.addColorStop(0, "#7effd9aa"); glow.addColorStop(1, "#20c9a000");
        ctx.fillStyle = glow; ctx.fillRect(portalX - 110, portalY - 175, 220, 180);
        ctx.restore();
        // Block-built frame
        const bx = portalX - 48, by = portalY - 142;
        ctx.fillStyle = "#244f50"; ctx.fillRect(bx - 11, by - 10, 116, 157);
        ctx.fillStyle = "#4e9b78"; ctx.fillRect(bx, by, 94, 139);
        ctx.fillStyle = "#a6e8b1"; ctx.fillRect(bx + 9, by + 9, 76, 121);
        ctx.fillStyle = "#174b59"; ctx.fillRect(bx + 18, by + 18, 58, 103);
        const shimmer = ctx.createLinearGradient(bx, by, bx + 94, by + 139);
        shimmer.addColorStop(0, `rgba(75,255,206,${.28 + pulse * .28})`);
        shimmer.addColorStop(.5, `rgba(31,177,190,${.48 + pulse * .2})`);
        shimmer.addColorStop(1, `rgba(12,90,126,${.55 + pulse * .2})`);
        ctx.fillStyle = shimmer; ctx.fillRect(bx + 18, by + 18, 58, 103);
        for (let i = 0; i < 7; i++) {
          const py = by + 22 + ((performance.now() * (.025 + i * .001) + i * 19) % 94);
          ctx.fillStyle = `rgba(205,255,226,${.45 + .5 * Math.sin(performance.now() * .004 + i) ** 2})`;
          ctx.fillRect(bx + 24 + ((i * 13) % 42), py, 3, 5);
        }
        ctx.fillStyle = "#f1fff7"; ctx.textAlign = "center"; ctx.font = "bold 15px NotoGame, Tahoma,Arial,sans-serif";
        ctx.shadowColor = "#073c37"; ctx.shadowBlur = 7;
        ctx.fillText("ورود به نفس شهر", portalX, by - 18);
        ctx.shadowBlur = 0;
        if (isNearCityPortal()) {
          ctx.fillStyle = "#102c35dd"; ctx.fillRect(portalX - 96, by - 48, 192, 22);
          ctx.fillStyle = "#ffffff"; ctx.font = "bold 12px NotoGame, Tahoma,Arial,sans-serif";
          ctx.fillText("برای ورود کلید G را بزن", portalX, by - 33);
        }
        ctx.restore();
      }
    }
    drawDrops();
    mobs.draw(ctx, camera, width, height);

    // Pixel-art player adapted directly from player_draw.py (32x72 proportions).
    const px = Math.round(player.x - camera.x), py = Math.round(player.y - camera.y);
    const moving = Math.abs(player.vx) > 1 && player.onGround;
    const swing = moving ? Math.sin(walkTime) * 4 : 0;
    const outline = "#181b22", skin = "#e0b891", skinDark = "#be916e";
    const hair = "#342218", hairLight = "#533523";
    const shirt = "#3773cd", shirtLight = "#5291e1", shirtDark = "#2852a0";
    const pants = "#233773", pantsLight = "#324891", shoes = "#1c1c20";
    const faceRight = player.vx >= 0;
    ctx.fillStyle = "rgba(45,45,45,.8)";
    ctx.beginPath(); ctx.ellipse(px + 16, py + 71, 15, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    // Legs and shoes use the same offsets and swing as the Pygame renderer.
    const leftLegY = py + 55 - Math.round(swing), rightLegY = py + 55 + Math.round(swing);
    ctx.fillStyle = outline;
    ctx.fillRect(px + 4, leftLegY - 1, 12, 16); ctx.fillRect(px + 16, rightLegY - 1, 12, 16);
    ctx.fillStyle = pants;
    ctx.fillRect(px + 5, leftLegY, 10, 14); ctx.fillRect(px + 17, rightLegY, 10, 14);
    ctx.fillStyle = pantsLight;
    ctx.fillRect(px + 7, leftLegY, 4, 10); ctx.fillRect(px + 19, rightLegY, 4, 10);
    ctx.fillStyle = outline;
    ctx.fillRect(px + 3, py + 66 - Math.round(swing), 13, 5);
    ctx.fillRect(px + 16, py + 66 + Math.round(swing), 13, 5);
    ctx.fillStyle = shoes;
    ctx.fillRect(px + 5, py + 66 - Math.round(swing), 10, 3);
    ctx.fillRect(px + 17, py + 66 + Math.round(swing), 10, 3);
    // Torso, belt, arms and hands.
    ctx.fillStyle = outline; ctx.fillRect(px + 5, py + 28, 22, 30);
    ctx.fillStyle = shirt; ctx.fillRect(px + 7, py + 30, 18, 26);
    ctx.fillStyle = shirtLight; ctx.fillRect(px + 9, py + 32, 4, 17);
    ctx.fillStyle = shirtDark; ctx.fillRect(px + 7, py + 50, 18, 6);
    ctx.fillStyle = "#1c2337"; ctx.fillRect(px + 7, py + 48, 18, 3);
    ctx.fillStyle = "#e1be50"; ctx.fillRect(px + 15, py + 49, 4, 4);
    const armSwing = swing * .8;
    ctx.fillStyle = outline;
    ctx.fillRect(px - 1, py + 29 + armSwing, 8, 26); ctx.fillRect(px + 25, py + 29 - armSwing, 8, 26);
    ctx.fillStyle = skin;
    ctx.fillRect(px, py + 30 + armSwing, 6, 24); ctx.fillRect(px + 26, py + 30 - armSwing, 6, 24);
    ctx.fillStyle = skinDark;
    ctx.fillRect(px, py + 47 + armSwing, 6, 7); ctx.fillRect(px + 26, py + 47 - armSwing, 6, 7);
    // Show the selected handheld tool/torch beside the active hand.
    const heldItem = selectedStack();
    if (heldItem && (TOOL_INFO[heldItem.type] || heldItem.type === "torch")) {
      ctx.save();
      ctx.translate(px + (faceRight ? 31 : 1), py + 47);
      if (!faceRight) ctx.scale(-1, 1);
      ctx.rotate(faceRight ? -.08 : .08);
      drawItemSprite(heldItem.type, 25);
      ctx.restore();
    }
    // Neck, head outline, skin, ears and hair.
    ctx.fillStyle = outline; ctx.fillRect(px + 11, py + 24, 10, 8);
    ctx.fillStyle = skin; ctx.fillRect(px + 12, py + 25, 8, 7);
    const hx = px + 2, hy = py + 2;
    ctx.fillStyle = outline; ctx.fillRect(hx - 1, hy - 1, 26, 27);
    ctx.fillStyle = skin; ctx.fillRect(hx, hy, 24, 25);
    ctx.fillStyle = skinDark; ctx.fillRect(hx - 3, hy + 12, 4, 7); ctx.fillRect(hx + 23, hy + 12, 4, 7);
    ctx.fillStyle = hair; ctx.fillRect(hx, hy, 24, 7); ctx.fillRect(hx, hy + 5, 6, 12); ctx.fillRect(hx + 18, hy + 5, 6, 9);
    ctx.fillStyle = hairLight; ctx.fillRect(hx + 4, hy + 2, 5, 3); ctx.fillRect(hx + 7, hy + 6, 4, 4);
    // Eyes follow facing direction, matching the original pixel-art face.
    const nearEye = hx + (faceRight ? 16 : 4), farEye = hx + (faceRight ? 20 : 1), eyeY = hy + 13;
    ctx.fillStyle = "#f8f8f5"; ctx.fillRect(nearEye - 1, eyeY - 1, 5, 5); ctx.fillRect(farEye - 1, eyeY, 4, 4);
    ctx.fillStyle = "#121212"; ctx.fillRect(nearEye + (faceRight ? 2 : 0), eyeY, 3, 3); ctx.fillRect(farEye + (faceRight ? 1 : 0), eyeY + 1, 2, 2);
    ctx.fillStyle = skinDark; ctx.fillRect(hx + (faceRight ? 21 : 0), hy + 17, 3, 3);
    ctx.fillStyle = "#693737"; ctx.fillRect(hx + 9, hy + 21, 7, 2);

    // Small crosshair at the last selected/tapped world position.
    if (pointerWorld) {
      const cx = pointerWorld.x - camera.x, cy = pointerWorld.y - camera.y;
      ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - 7, cy); ctx.lineTo(cx + 7, cy); ctx.moveTo(cx, cy - 7); ctx.lineTo(cx, cy + 7); ctx.stroke();
    }
    // Day/night and cave lighting are drawn above all world objects.
    applyDarkness(width, height);
    if (!player.alive) { ctx.fillStyle = "rgba(120,0,0,.18)"; ctx.fillRect(0, 0, width, height); }
  }

  let lastRenderTime = 0;
  function loop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;
    if (!document.body.classList.contains("needs-landscape")) update(dt);
    const touchLike = navigator.maxTouchPoints > 0 || matchMedia("(pointer: coarse)").matches;
    const menuOpen = mainMenuPanel && !mainMenuPanel.hidden;
    const renderInterval = menuOpen ? 1000 / 18 : touchLike ? 1000 / 40 : 1000 / 60;
    if (timestamp - lastRenderTime >= renderInterval) {
      render();
      lastRenderTime = timestamp;
    }
    requestAnimationFrame(loop);
  }

  canvas.addEventListener("pointermove", event => {
    if (event.pointerType === "mouse") updateHoveredBlock(event);
  });
  canvas.addEventListener("pointerleave", event => {
    if (event.pointerType === "mouse") { hoveredBlock = null; render(); }
  });
  canvas.addEventListener("pointerdown", handleCanvasPointer);
  function finishCanvasAction(event) {
    if (!breakState) return;
    if (event && event.pointerType === "mouse" && event.button !== 0) return;
    const elapsed = performance.now() - breakState.startedAt;
    if (elapsed < breakState.duration) cancelBreaking(false);
  }
  canvas.addEventListener("pointerup", finishCanvasAction);
  canvas.addEventListener("pointercancel", () => cancelBreaking(false));
  window.addEventListener("pointerup", finishCanvasAction);
  window.addEventListener("pointercancel", () => cancelBreaking(false));
  canvas.addEventListener("contextmenu", event => event.preventDefault());

  // Mouse wheel: scroll the inventory grid while the pointer is over the inventory;
  // otherwise cycle through the nine hotbar slots, just like a sandbox game.
  window.addEventListener("wheel", event => {
    const target = event.target;
    if (target && target.closest && target.closest("#inventory-panel")) {
      const scroller = inventoryElement && inventoryElement.querySelector(".inventory-grid-scroll");
      if (scroller) {
        event.preventDefault();
        scroller.scrollTop += event.deltaY;
      }
      return;
    }
    if (target && target.closest && target.closest("#game-canvas, #hotbar")) {
      event.preventDefault();
      const direction = event.deltaY > 0 ? 1 : -1;
      selectedSlot = (selectedSlot + direction + 9) % 9;
      renderInventory();
      const stack = inventory[selectedSlot];
      setStatus(stack ? `انتخاب شد: ${typeName(stack.type)} ×${stack.count}` : `خانهٔ ${selectedSlot + 1} نوار ابزار خالی است`);
    }
  }, { passive: false });
  window.addEventListener("keydown", event => {
    if (event.key === "Escape" && mainMenuPanel && !mainMenuPanel.hidden) { event.preventDefault(); mainMenuPanel.hidden = true; return; }
    if (event.key === "Escape" && anyPanelOpen()) { event.preventDefault(); closeAllPanels(); return; }
    keyDown(event);
  });
  window.addEventListener("keyup", keyUp);
  window.addEventListener("blur", () => { releaseInputs(); saveGame(false); });
  window.addEventListener("beforeunload", () => saveGame(false));
  document.addEventListener("visibilitychange", () => { if (document.hidden) { releaseInputs(); saveGame(false); } });
  connectHoldButton(leftButton, "left");
  connectHoldButton(rightButton, "right");
  if (jumpButton) {
    const doJump = event => { if (event.cancelable) event.preventDefault(); jump("touch"); jumpButton.classList.add("is-pressed"); };
    const endJump = () => jumpButton.classList.remove("is-pressed");
    jumpButton.addEventListener("pointerdown", doJump, { passive: false });
    window.addEventListener("pointerup", endJump, { passive: true });
    window.addEventListener("pointercancel", endJump, { passive: true });
    if (!window.PointerEvent) {
      jumpButton.addEventListener("touchstart", doJump, { passive: false });
      window.addEventListener("touchend", endJump, { passive: true });
      window.addEventListener("touchcancel", endJump, { passive: true });
      jumpButton.addEventListener("mousedown", doJump);
      window.addEventListener("mouseup", endJump);
    }
  }
  connectBreakHold(breakButton);
  connectBreakHold(touchBreakButton);
  if (touchPlaceButton) touchPlaceButton.addEventListener("click", placeBlockNearSelection);
  if (touchAttackButton) touchAttackButton.addEventListener("click", attackAtPointer);
  if (touchEatButton) touchEatButton.addEventListener("click", eatSelectedFood);
  if (touchInteractButton) touchInteractButton.addEventListener("click", interactAtPointer);
  if (touchPickupButton) touchPickupButton.addEventListener("click", collectNearbyDrops);
  if (craftingToggle) craftingToggle.addEventListener("click", () => { if (anyPanelOpen()) closeAllPanels(); else openCraftingMenu(false); });
  inventoryToggle.addEventListener("click", () => {
    if (mobileHelpPanel) mobileHelpPanel.hidden = true;
    if (craftingPanel && !craftingPanel.hidden || furnacePanel && !furnacePanel.hidden) closeAllPanels();
    else { inventoryOpen = !inventoryOpen; renderInventory(); }
  });
  placeButton.addEventListener("click", placeBlockNearSelection);
  if (saveButton) saveButton.addEventListener("click", () => saveGame(true));
  if (loadButton) loadButton.addEventListener("click", () => loadGame(true));
  if (newGameButton) newGameButton.addEventListener("click", () => { if (window.confirm("جهان ذخیره‌شده جایگزین شود و یک جهان تازه ساخته شود؟")) startNewWorld(); });
  const respawnButton = document.getElementById("respawn-button");
  const deathExitButton = document.getElementById("death-exit-button");
  if (respawnButton) respawnButton.addEventListener("click", respawnPlayer);
  const menuContinueButton = document.getElementById("menu-continue-button");
  const menuLoadButton = document.getElementById("menu-load-button");
  const menuNewButton = document.getElementById("menu-new-button");
  const menuGuideButton = document.getElementById("menu-guide-button");
  if (deathExitButton) deathExitButton.addEventListener("click", () => {
    saveGame(false);
    if (deathPanel) deathPanel.hidden = true;
    if (mainMenuPanel) mainMenuPanel.hidden = false;
    releaseInputs();
  });
  if (menuContinueButton) menuContinueButton.addEventListener("click", () => {
    Sound.unlock();
    if (mainMenuPanel) mainMenuPanel.hidden = true;
    if (!player.alive && deathPanel) deathPanel.hidden = false;
    setStatus("به جهان خوش آمدی");
  });
  if (menuLoadButton) menuLoadButton.addEventListener("click", () => {
    Sound.unlock();
    if (loadGame(true) && mainMenuPanel) mainMenuPanel.hidden = true;
  });
  if (menuNewButton) menuNewButton.addEventListener("click", () => {
    if (window.confirm("جهان ذخیره‌شده جایگزین شود و یک جهان تازه ساخته شود؟")) startNewWorld();
  });
  if (menuGuideButton) menuGuideButton.addEventListener("click", () => {
    guideIndex = 0;
    if (mainMenuPanel) mainMenuPanel.hidden = true;
    if (welcomeGuide) welcomeGuide.hidden = false;
    renderWelcomeGuide();
  });
  if (menuSaveButton) menuSaveButton.addEventListener("click", () => { Sound.unlock(); saveGame(true); });
  if (soundToggleButton) soundToggleButton.addEventListener("click", () => { Sound.toggle(); });
  const initialAudioVolumes = Sound.getVolumes();
  if (musicVolumeInput) {
    musicVolumeInput.value = String(initialAudioVolumes.music);
    if (musicVolumeValue) musicVolumeValue.textContent = `${initialAudioVolumes.music}%`;
    musicVolumeInput.addEventListener("input", () => {
      const value = Sound.setMusicVolume(musicVolumeInput.value);
      if (musicVolumeValue) musicVolumeValue.textContent = `${value}%`;
    });
  }
  if (effectsVolumeInput) {
    effectsVolumeInput.value = String(initialAudioVolumes.effects);
    if (effectsVolumeValue) effectsVolumeValue.textContent = `${initialAudioVolumes.effects}%`;
    effectsVolumeInput.addEventListener("input", () => {
      const value = Sound.setEffectsVolume(effectsVolumeInput.value);
      if (effectsVolumeValue) effectsVolumeValue.textContent = `${value}%`;
    });
  }
  if (aboutToggleButton && aboutPanel) aboutToggleButton.addEventListener("click", () => {
    aboutPanel.hidden = !aboutPanel.hidden;
    aboutToggleButton.setAttribute("aria-expanded", aboutPanel.hidden ? "false" : "true");
  });
  if (helpToggleButton && mobileHelpPanel) helpToggleButton.addEventListener("click", () => {
    mobileHelpPanel.hidden = !mobileHelpPanel.hidden;
    if (!mobileHelpPanel.hidden) closeOtherGameplayPanelsForHelp();
  });
  if (mobileHelpCloseButton && mobileHelpPanel) mobileHelpCloseButton.addEventListener("click", () => { mobileHelpPanel.hidden = true; });
  function closeOtherGameplayPanelsForHelp() {
    inventoryOpen = false;
    if (inventoryElement) inventoryElement.hidden = true;
    if (craftingPanel) craftingPanel.hidden = true;
    if (furnacePanel) furnacePanel.hidden = true;
    renderInventory();
  }
  if (pauseMenuButton) pauseMenuButton.addEventListener("click", () => {
    Sound.unlock();
    releaseInputs();
    if (mobileHelpPanel) mobileHelpPanel.hidden = true;
    if (mainMenuPanel) mainMenuPanel.hidden = !mainMenuPanel.hidden;
  });
  tryLandscapeButton.addEventListener("click", requestLandscape);
  const refreshViewportAfterRotation = () => {
    // A short second pass handles browsers that report the old dimensions
    // during the first orientationchange/resize event.
    requestAnimationFrame(() => {
      updateDeviceMode();
      resizeCanvas();
      setTimeout(() => { updateDeviceMode(); resizeCanvas(); }, 180);
    });
  };
  window.addEventListener("resize", refreshViewportAfterRotation, { passive: true });
  window.addEventListener("orientationchange", refreshViewportAfterRotation, { passive: true });
  window.addEventListener("pageshow", refreshViewportAfterRotation);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refreshViewportAfterRotation();
  });
  if (screen.orientation && screen.orientation.addEventListener) {
    screen.orientation.addEventListener("change", refreshViewportAfterRotation);
  }

  // Spawn directly above the generated surface, matching the original game's terrain start.
  player.y = surfaceY(player.x) - player.height;
  player.onGround = false;
  world.generateAround(player.x);
  renderInventory();
  const resumed = loadGame(false);
  if (mainMenuPanel) mainMenuPanel.hidden = false;
  // Show the getting-started guide on each visit until the player disables it on this device.
  const welcomeGuide = document.getElementById("welcome-guide");
  const guideStepCount = document.getElementById("guide-step-count");
  const guideTitle = document.getElementById("guide-step-title");
  const guideText = document.getElementById("guide-step-text");
  const guideHint = document.getElementById("guide-step-hint");
  const guideImage = document.getElementById("guide-step-image");
  const guideProgress = document.getElementById("guide-progress-bar");
  const guideBack = document.getElementById("guide-back");
  const guideNext = document.getElementById("guide-next");
  const guideSkip = document.getElementById("guide-skip");
  const guideDoneForever = document.getElementById("guide-done-forever");
  const guideSteps = [
    { image:"step-1.svg", title:"حرکت و پرش", text:"در رایانه با A و D یا کلیدهای چپ و راست حرکت کن. برای پرش از Space، فلش بالا یا W استفاده کن. در گوشی دکمه‌های چپ، راست و پرش را لمس کن.", hint:"برای دویدن، هنگام حرکت کلید Shift را نگه دار یا سریع دوبار جهت را فشار بده." },
    { image:"step-2.svg", title:"شکستن بلاک‌ها و جمع‌آوری", text:"در رایانه نشانگر را روی بلاک نزدیک ببر و کلیک چپ را نگه دار. در گوشی انگشتت را روی بلاک نگه دار. منابع شکسته‌شده به کیف ابزار اضافه می‌شوند.", hint:"برای حمله به موجودات، روی آن‌ها کلیک کن یا در گوشی روی آن‌ها ضربه بزن." },
    { image:"step-3.svg", title:"نوار ابزار و کیف ابزار", text:"برای انتخاب وسیله، روی خانهٔ آن در نوار پایین بزن یا در رایانه کلیدهای ۱ تا ۹ را فشار بده. برای دیدن همهٔ وسایل، E یا دکمهٔ کیف ابزار را بزن.", hint:"در کیف ابزار می‌توانی وسایل را جابه‌جا کنی و خانه‌های نوار ابزار را مرتب کنی." },
    { image:"step-4.svg", title:"ساخت میز کار", text:"ابتدا چوب جمع کن. از بخش ساخت‌وساز با کلید C یا دکمهٔ چکش، دستور «میز کار» را انتخاب کن؛ برای ساخت آن به ۴ چوب نیاز داری.", hint:"میز کار را در یکی از خانه‌های نوار ابزار انتخاب کن و در یک جای خالی کنار بازیکن قرار بده." },
    { image:"step-5.svg", title:"ساخت ابزار با میز کار", text:"به میز کاری که گذاشتی نزدیک شو و روی آن کلیک راست کن؛ در گوشی روی میز کار ضربه بزن. حالا می‌توانی تخته‌چوب، چوب‌دستی، کوره و ابزارهایی را که به میز کار نیاز دارند بسازی.", hint:"مواد لازم هر دستور کنار نام آن نوشته شده است. اگر مواد کافی نباشد یا میز کار نزدیک نباشد، دکمهٔ ساخت غیرفعال می‌ماند." },
    { image:"step-6.svg", title:"کوره، غذا و ذخیرهٔ جهان", text:"کوره را بساز و در جهان قرار بده؛ سپس روی آن کلیک راست کن یا در گوشی لمسش کن تا مواد را بپزی یا سنگ معدن را ذوب کنی. غذا بخور و مراقب سلامتی و گرسنگی باش.", hint:"از منوی بازی می‌توانی جهان را ذخیره یا بارگذاری کنی. دشمنان خطرناک بیشتر در شب ظاهر می‌شوند." }
  ];
  let guideIndex = 0;
  function renderWelcomeGuide() {
    const step = guideSteps[guideIndex];
    if (!step) return;
    if (guideStepCount) guideStepCount.textContent = `${guideIndex + 1} از ${guideSteps.length}`;
    if (guideTitle) guideTitle.textContent = step.title;
    if (guideText) guideText.textContent = step.text;
    if (guideHint) guideHint.textContent = step.hint;
    if (guideImage) { guideImage.src = `./guide/${step.image}`; guideImage.alt = `تصویر آموزشی: ${step.title}`; }
    if (guideProgress) guideProgress.style.width = `${((guideIndex + 1) / guideSteps.length) * 100}%`;
    if (guideBack) guideBack.disabled = guideIndex === 0;
    if (guideNext) guideNext.textContent = guideIndex === guideSteps.length - 1 ? "شروع بازی" : "مرحلهٔ بعد";
  }
  function closeWelcomeGuide(disableForever = false, startGame = false) {
    if (disableForever) {
      try { localStorage.setItem("minecraft2d-guide-disabled-v40", "yes"); } catch (_) {}
    }
    if (welcomeGuide) welcomeGuide.hidden = true;
    if (startGame && mainMenuPanel) {
      Sound.unlock();
      mainMenuPanel.hidden = true;
      if (!player.alive && deathPanel) deathPanel.hidden = false;
    }
  }
  let guideDisabled = false;
  try { guideDisabled = localStorage.getItem("minecraft2d-guide-disabled-v40") === "yes"; } catch (_) {}
  if (welcomeGuide && !guideDisabled) { welcomeGuide.hidden = false; renderWelcomeGuide(); }
  if (guideBack) guideBack.addEventListener("click", () => { guideIndex = Math.max(0, guideIndex - 1); renderWelcomeGuide(); });
  if (guideNext) guideNext.addEventListener("click", () => {
    if (guideIndex < guideSteps.length - 1) { guideIndex++; renderWelcomeGuide(); }
    else closeWelcomeGuide(false, true);
  });
  if (guideSkip) guideSkip.addEventListener("click", () => closeWelcomeGuide(false));
  if (guideDoneForever) guideDoneForever.addEventListener("click", () => closeWelcomeGuide(true));
  refreshMenuButtons();
  Sound.updateButton();
  updateDeviceMode();
  resizeCanvas();
  updateCamera(true);
  renderHud();
  worldReady = true;
  console.log("[INIT] سامانه‌های بقا بارگذاری شدند", {
    blocks: world.blocks.length, chunks: world.loadedChunks.size, blockSize: BLOCK_SIZE
  });
  requestAnimationFrame(loop);
})();

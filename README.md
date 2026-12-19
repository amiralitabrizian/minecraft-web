# Minecraft2D Web — Survival PWA (v30)

A browser-based, 2D block-world survival game. This project is separate from the original Python/Pygame game; its gameplay systems are being ported and adapted for desktop browsers and touch devices.

## Gameplay systems in this build

- Seeded chunk world with grass, dirt, stone, bedrock, trees, caves, and coal/iron/gold/diamond ore
- Player movement, jumping, collision, camera follow, block mining, block placement, and dropped-item pickup
- 36-slot inventory and 9-slot hotbar, stack sizes, item movement, and tool durability
- Wooden, iron, gold, and diamond pickaxes, axes, and swords
- Crafting recipes for the crafting table, planks, sticks, furnace, and tools
- Furnace input/fuel/output, coal fuel, and smelting for ores and raw food
- Day/night cycle, sunrise/sunset, night and cave darkness, and torch lighting
- Sheep, cows, zombies, skeletons, zombie melee attacks, skeleton arrows, and daytime burning for hostile mobs. Zombies and skeletons spawn at night; hostile mobs are cleared at sunrise
- Health, hunger, food, regeneration, starvation, fall damage, death, dropped inventory, and respawn
- Death screen, respawn with dropped inventory left in the world, and a menu exit path
- Manual save/load and automatic local browser save
- Responsive canvas, desktop keyboard/mouse controls, touch controls, landscape prompt, and PWA offline app shell

The web build follows the original game's main rules and data where possible, but it is not a pixel-perfect or code-identical copy of Pygame. Rendering, world generation, and some entity behavior are adapted to JavaScript and the browser.

## Desktop controls

- **A / D** or **← / →** — Move
- **Shift** or quickly double-tap a movement key — Sprint
- **Space** or **↑** — Jump
- **Hold left mouse button** — Mine a block; click a mob to attack
- **Right-click** — Place a block, eat selected food, or interact with a station
- **E** — Open/close inventory
- **C** — Open crafting menu (the first crafting table can be made here)
- **G** — Interact with a nearby crafting table/furnace
- **F** — Attack the mob under the pointer
- **R** — Eat selected food
- **1–9** — Select a hotbar slot
- **Mouse wheel** — Cycle hotbar slots, or scroll the inventory grid

## Mobile controls

1. Open the published site over HTTPS.
2. Rotate the phone to landscape; the app displays a landscape prompt in portrait mode.
3. Use the left/right buttons and jump button to move; there are no separate mobile buttons for mining, placing, attacking, eating, or interacting.
4. Tap a mob to attack it, hold a block to mine it, tap a supported empty cell to place a block, and tap food/stations to use them.
6. Use the Inventory and Craft buttons near the top-left for item management and crafting. Open Help for the touch-control guide.
7. When the death screen appears, choose RESPAWN to continue in the same world or EXIT TO MENU to load/continue/start another world.

Touch behavior and layout depend on the device/browser. The project has not been physically tested on every Android/iPhone model.

## PWA installation and offline use

1. Publish this folder to the configured GitHub Pages source and confirm the HTTPS page opens.
2. Open the HTTPS URL in Chrome on Android (or a supported browser on another device).
3. Let the app finish loading once while online so the service worker can cache its app shell and icons.
4. Use the browser's **Install app** or **Add to Home Screen** option, if available.
5. Launch the installed app, rotate to landscape, and test controls.
6. For an offline test, open the app online first, then enable airplane mode and relaunch it.

The manifest requests standalone display and landscape orientation. Browser/OS behavior can vary, and orientation locking is not guaranteed on every device.

## Project files

- `index.html` — Page structure, PWA metadata, and interface controls
- `style.css` — Responsive desktop/mobile layout
- `script.js` — Main game loop, player, inventory, mining, crafting, furnace, survival, save/load, and input
- `world.js` — Deterministic chunk terrain and block management
- `survival.js` — Tool/recipe data, game clock, mob AI, and furnace simulation
- `manifest.json` — PWA app name, icons, orientation, and display mode
- `sw.js` — Versioned app-shell cache and offline fallback
- `icons/` — PWA app icons

## Verification status

Automated checks were run for JavaScript syntax, world generation/edit persistence, time phases, crafting recipe rules, tool data, and furnace smelting. A full physical-device matrix and GitHub Pages deployment check remain manual. See `PWA_TEST_REPORT.md` for the exact checks.

## Related project

Original Python/Pygame project: https://github.com/amiralitabrizian/Minecraft2D

## Developer

Developed by Amir Ali Tabrizian.

## Version 30 — Audio volume, hostile spawning and clock behavior

- Added separate Music and Sound Effects volume sliders (0–100%) to the start menu. Both values persist in local storage and apply to background music, generated tones/noises, and file-based effects.
- The default music volume remains 18% and the default sound-effects volume is 100%; a missing saved setting correctly uses these defaults.
- Confirmed the night spawn system creates up to three zombies and two skeletons around the player. Zombies chase and attack at close range; skeletons keep distance and fire arrows. Hostiles are removed at sunrise and may burn in daylight when uncovered.
- The in-game clock advances at the same rate as the Python GameTime class: one in-game minute per real second. It keeps advancing while gameplay is active, including while inventory/crafting panels are open, and pauses when the main menu/pause overlay is open.
- Updated the service-worker cache and script/style query versions to v30.

## Version 29 — Torch rendering, item art, Help and save fixes

- Fixed world rendering so non-solid torches are included in the visible block pass while collision remains solid-only.
- Torches now render as upright animated flame objects and can be placed on supported empty cells above solid blocks. Placement avoids the player's body and tries an adjacent supported cell when needed.
- Dropped blocks, ores, ingots, food, wool, bones, sticks, torches, and tools now use individual small pixel-art silhouettes instead of one generic square.
- Inventory icons have distinct ore, block, food, torch, ingot, and tool designs.
- Added a creator/About section to the start screen: Amir Ali Tabrizian / امیرعلی تبریزیان.
- Added a compact mobile Help button and a small overlay explaining touch controls. The Help text stays hidden until requested so it does not clutter the game view.
- Fixed the first-run Save button, which was previously disabled when no save existed; save feedback is now visible in the start menu.
- Reduced a repeat Inventory DOM rebuild when drops are near a full inventory; pickup refresh is batched.
- Lighting now checks only visible torches instead of scanning every loaded world block on every rendered frame. Mobile canvas pixel ratio and render cadence are capped to reduce GPU load.
- Day/night timing and the sun/moon path are unchanged: 05:00 sunrise starts, 06:00 day starts, 17:00 sunset starts, and 20:00 night starts, matching the original Python project's GameTime constants.

## Version 28 — Visual and mobile controls update

This update focuses on a cleaner game screen and a closer match to the original Pygame project:

- A dedicated start menu now provides Continue, Load, New World, Save World, and sound settings.
- Mobile touch controls are limited to left, right, and jump. Tapping a mob attacks it; holding a block mines it; tapping an adjacent empty cell places the selected block. Crafting tables and furnaces open by tapping them.
- Desktop keyboard and mouse controls remain available. Left mouse mines or attacks; right mouse places, eats, or interacts.
- The HUD shows health, hunger, and an in-game clock. The sky changes through dawn, day, dusk, and night, with the sun and moon moving across the sky.
- Block textures, ore details, the furnace, sheep, and cows have been redrawn in a more detailed pixel-art style.
- Sound effects and background music are loaded from the `sounds/` folder. The start menu has independent music and sound-effect volume sliders (0–100%) plus a master sound toggle. Browsers require a user gesture before music can start.
- The service-worker cache is versioned `minecraft-web-v28` and includes the local sound assets.

### Controls

**Desktop:** A/D or arrow keys to move, Space to jump, left-click and hold to mine, left-click a mob to attack, right-click to place or interact, E for inventory, C for crafting, F to attack the last targeted position, R to eat, and number keys 1–9 to select a hotbar slot. Mouse wheel changes the selected slot.

**Mobile:** rotate to landscape; use the left/right and jump controls. Tap a mob to attack, hold a block to mine, tap an empty supported cell to place the selected block, and tap a crafting table or furnace to open it. The compact top-left buttons open the menu, Inventory, Crafting, and Help.

Save data is stored locally in the current browser on the current device. It is not automatically synced between devices.

---

## به‌روزرسانی «نَفَسِ شهر» — اقتصاد، مأموریت و چرخهٔ شهر

### اقتصاد بازی
- بودجهٔ شروع شهر: ۱۰۰ سکه.
- جمع‌آوری هر زباله: ۵ سکه؛ هر زباله فقط یک‌بار قابل جمع‌آوری است.
- کاشت اولین درخت: ۵ سکه پاداش مأموریت؛ درخت‌های بعدی فقط هزینه دارند و پاداش تکراری نمی‌دهند.
- مأموریت پاک‌سازی هوا: ۱۵ سکه و فقط یک‌بار.
- تکمیل آزمون آموزشی: ۱۰ سکه و فقط یک‌بار.
- رسیدن کیفیت هوا به ۷۵: ۱۵ سکه و فقط یک‌بار.
- کاشت هر درخت: ۲۰ سکه هزینه؛ ساخت ایستگاه حمل‌ونقل: ۴۰ سکه.

### مکانیک‌های شهر
- جمع‌آوری زباله با نزدیک‌شدن به زباله و فشردن کلید E.
- خاموش/روشن‌کردن کارخانه‌ها با دکمهٔ پنل شهر؛ کارخانهٔ روشن دود بصری و آلودگی تدریجی ایجاد می‌کند.
- ترافیک با رویداد آموزشی افزایش می‌یابد؛ چراغ راهنمایی در تقاطع چرخهٔ قرمز/سبز دارد و خودروها پشت چراغ قرمز می‌ایستند.
- ایستگاه حمل‌ونقل با هزینهٔ ۴۰ سکه ساخته می‌شود و تعداد خودروهای فعال را کم می‌کند.
- درخت‌ها با هزینهٔ ۲۰ سکه کاشته می‌شوند، روی نقشه باقی می‌مانند و به‌تدریج کیفیت هوا را بهتر می‌کنند.
- چرخهٔ روز و شب در محیط شهر اجرا می‌شود و وضعیت روز در رابط کاربری نمایش داده می‌شود.
- کیفیت هوا و سلامت شهروندان به‌صورت تدریجی و بر اساس کارخانه، ترافیک و درخت‌ها محاسبه می‌شود.

### ذخیره‌سازی
اطلاعات شهر در کلید `minecraft2d-city-save-v2` مرورگر ذخیره می‌شود؛ بودجه، شاخص‌ها، کارخانه، ایستگاه، درخت‌ها، زباله‌های جمع‌شده، مأموریت‌های دریافت‌شده و زمان روز/شب در ذخیره باقی می‌مانند. ذخیرهٔ نسخهٔ قبلی شهر نیز برای مهاجرت خوانده می‌شود.

### کنترل‌ها
- حرکت: A / D یا کلیدهای جهت‌دار
- پرش: Space یا W
- جمع‌آوری زباله: E در نزدیکی زباله
- موبایل: دکمه‌های لمسی حرکت و پرش

### یادآوری اقتصاد
پاداش درخت فقط برای مأموریت اولین درخت داده می‌شود؛ بنابراین بازیکن نمی‌تواند با کاشت و دریافت دوبارهٔ پاداش، اقتصاد نامحدود بسازد.

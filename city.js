/* نفس شهر — محیط مستقل شهری برای Minecraft2D
   این فایل به متغیرها و جهان اصلی دست نمی‌زند؛ ذخیرهٔ شهر جداست. */
(() => {
  "use strict";
  const shell = document.getElementById("game-shell");
  const mainMenu = document.getElementById("main-menu-panel");
  if (!shell || !mainMenu) return;

  const $ = (id) => document.getElementById(id);
  const city = {
    active: false, paused: false, x: 150, y: 0, vx: 0, vy: 0, zoom:1, plantingMode:false,
    level: 1, xp: 0, xpTotal: 0, buildingSequence: 0, claimedLevelRewards: [], claimedMissions:{}, buildings: [], unlockedDistricts: ["residential"], event:null, factoryStates:{}, factoryMissions:{}, factoryMini:null, trashMini:null, trashSortCount:0,
    completedObjectives: {}, event: null, eventClock: 0, citizenMood: [],
    onGround: false, camera: 0, air: 70, citizenHealth: 68, happiness: 55,
    budget: 100, factoryOn: true, factoryCount: 5, factoryFault:false, plantedTrees: 0, plantedTreePositions: [], stationBuilt: false, stationX: 0, focusEffect: null,
    coinsEarned: 0, trashCollected: 0, trashPositions: [260,360,560,820,1010,1190,1420,1650,1810,2050,2200,2450,2670,2910,3260,3480,3650,3890,4120,4380,4520,4750,4930,5150,5350,780,1570,2380,3470,4680,5650,5890,6120,6380,6620,6890,7130,7390,7650,7910,8170,8430,8690,11800],
    missions: {firstTree:false, cleanAir:false, quiz:false, airTarget:false, trash5:false, trash20:false, trees3:false, traffic:false},
    daySeconds: 0, dayLength: 240, dayNumber: 1, lastSavedAt: 0,
    weather: "آفتابی", windSpeed: 14, windDirection: 1, weatherClock: 0,
    dustLevel: 0, citizenPopulation: 18, litterClock:0, buildingUpkeepClock:0, citizenLitterCount:0, binCapacity:0, cleanCity:72, education:20, security:30, sickCitizens:3, sicknessClock:0, binCapacity:0, binFill:0,
    smokeParticles: [], factoryFilterLevel: 0,
    noticeBand: null,
    cars: [], bus: null, busPhase: 0, trafficAdded: 0, ambientTrafficClock: 0, elapsed: 0, treeGrowth: [], eventStarted: false, startAir: 70, startCars: 0, baselineSet: false, saveClock: 0,
    keys: Object.create(null), last: 0, raf: 0, width: 0, height: 0,
    scenarioBaseline: null, preQuizDone: false, preQuizScore: null, postQuizScore: null, quizWasPaused: false,
    ground: 0, winTimer: 0, gameEnded: false, message: "به نفس شهر خوش آمدی؛ شهر را بگرد و برای بهبود آن تصمیم بگیر.",
    messageTime: 5
  };

  const canvas = document.createElement("canvas");
  canvas.id = "city-canvas";
  canvas.setAttribute("aria-label", "نقشهٔ مستقل نفس شهر");
  const ctx = canvas.getContext("2d");
  const panel = document.createElement("section");
  panel.id = "city-interface";
  panel.innerHTML = `
    <div class="city-topbar">
      <div class="city-brand"><strong>نَفَسِ شهر</strong><small>شهر سالم، زندگی بهتر</small></div>
      <div class="city-metrics" aria-live="polite">
        <div class="city-metric city-air-metric"><span>🍃 کیفیت هوا <em id="city-air-status">قابل قبول</em></span><strong id="city-air">۷۰ / ۱۰۰</strong><i class="city-air-track"><b id="city-air-bar"></b></i><div class="city-pollution-meter"><small>آلودگی</small><i><b id="city-pollution-bar"></b></i><strong id="city-pollution">۳۰٪</strong></div></div>
        <div class="city-metric"><span>♥ سلامت شهروندان</span><strong id="city-health">۶۸ / ۱۰۰</strong><i><b id="city-health-bar"></b></i></div>
        <div class="city-metric"><span>😊 رضایت مردم</span><strong id="city-happiness">۵۵٪</strong><i><b id="city-happiness-bar"></b></i></div>
        <div class="city-metric"><span>🚗 ترافیک</span><strong id="city-traffic">۶ خودرو</strong></div>
        <div class="city-metric"><span>🪙 بودجه</span><strong id="city-budget">۱۰۰ سکه</strong></div>
        <div class="city-metric"><span>🏭 کارخانه‌ها</span><strong id="city-factories">۵ فعال</strong></div>
        <div class="city-metric"><span>🌗 زمان شهر</span><strong id="city-daytime">شب · روز ۱</strong></div>
        <div class="city-metric"><span>🌦 آب‌وهوا</span><strong id="city-weather">آفتابی</strong></div>
        <div class="city-metric"><span>💨 باد</span><strong id="city-wind">۱۴ · →</strong></div>
      </div>
      <div class="city-save-controls"><button type="button" id="city-save-button" class="city-ui-button">ذخیره</button><button type="button" id="city-load-button" class="city-ui-button">بارگذاری</button><button type="button" id="city-menu-button" class="city-ui-button">بازگشت به منو</button><button type="button" id="city-new-world-button" class="city-ui-button">جهان جدید</button><button type="button" id="city-guide-button" class="city-ui-button">راهنمای بازی</button></div>
    </div>
    <button type="button" id="city-actions-toggle" class="city-actions-toggle" aria-expanded="false">☰ همهٔ امکانات شهر</button>
    <div class="city-actions" id="city-actions">
      <button type="button" id="city-traffic-button" class="city-traffic-button">شروع رویداد افزایش ترافیک</button>
      <button type="button" id="city-clean-air-button">پاک‌سازی هوا · مأموریت +۱۵</button>
      <button type="button" id="city-factory-button">خاموش‌کردن کارخانه‌ها</button>
      <button type="button" id="city-filter-button">♻️ نصب فیلتر دود · ۶۰ سکه</button>
      <button type="button" id="city-station-button">ساخت ایستگاه حمل‌ونقل (۴۰ سکه)</button>
      <button type="button" id="city-tree-button">کاشت درخت (۲۰ سکه)</button>
      <button type="button" id="city-report-button" class="city-report-button">پایان رویداد و گزارش</button>
      <button type="button" id="city-event-button">⚠️ رخداد تصادفی شهر</button>
      <button type="button" id="city-resolve-event-button" disabled>مدیریت بحران</button>
      <button type="button" id="city-recycle-button" disabled>♻️ بازیافت زباله‌ها</button>
      <span id="city-event-status" role="status">فعلاً بحران فعالی وجود ندارد.</span>
      <span id="city-mission-status" role="status">زباله‌ها را پیدا کن و با دکمهٔ جمع‌آوری بردار · ۰/۵</span>
      <span id="city-message" role="status">${city.message}</span>
    </div>
    <section id="city-report" class="city-report" hidden aria-labelledby="city-report-title">
      <div class="city-report-card">
        <div class="city-report-heading"><h2 id="city-report-title">گزارش وضعیت شهر</h2><button type="button" id="city-report-close" aria-label="بستن گزارش">×</button></div>
        <p id="city-report-summary"></p>
        <h3>مقایسهٔ وضعیت شهر</h3>
        <div class="city-report-table-wrap"><table class="city-report-table"><thead><tr><th>شاخص</th><th>قبل</th><th>بعد</th></tr></thead><tbody>
          <tr><th>کیفیت هوا</th><td id="report-air-before"></td><td id="report-air"></td></tr>
          <tr><th>سلامت شهروندان</th><td id="report-health-before"></td><td id="report-health"></td></tr>
          <tr><th>رضایت مردم</th><td id="report-happy-before"></td><td id="report-happy"></td></tr>
          <tr><th>خودروهای فعال</th><td id="report-traffic-before"></td><td id="report-traffic"></td></tr>
          <tr><th>درخت‌های کاشته‌شده</th><td id="report-trees-before"></td><td id="report-trees"></td></tr>
          <tr><th>بودجه</th><td id="report-budget-before"></td><td id="report-budget"></td></tr>
          <tr><th>زباله‌های جمع‌شده</th><td id="report-trash-before"></td><td id="report-trash"></td></tr>
          <tr><th>سکه‌های کسب‌شده</th><td id="report-earned-before"></td><td id="report-earned"></td></tr>
        </tbody></table></div>
        <h3>پیامد تصمیم‌های تو</h3><p id="city-report-effects"></p><h3>پیشنهاد برای بهترشدن شهر</h3><p id="city-report-advice"></p>
        <section id="city-post-quiz" class="city-quiz" aria-label="آزمون پس از بازی"><h3>آزمون یادگیری پس از بازی</h3><div id="city-post-quiz-questions"></div><button id="city-post-quiz-submit" type="button">ثبت پاسخ‌های آزمون</button><p id="city-post-quiz-result" aria-live="polite"></p></section>
      </div>
    </section>
    <section id="city-pre-quiz" class="city-report city-quiz-overlay" hidden aria-label="آزمون پیش از بازی">
      <div class="city-report-card"><h2>آزمون کوتاه پیش از بازی</h2><p>به شش پرسش دشوارتر پاسخ بده؛ بعد رویداد شهر آغاز می‌شود.</p><div id="city-pre-quiz-questions"></div><button id="city-pre-quiz-submit" type="button">ثبت پاسخ‌ها و شروع رویداد</button><p id="city-pre-quiz-result" aria-live="polite"></p></div>
    </section>
    <section id="city-guide-overlay" class="city-guide-overlay" hidden aria-label="آموزش نفس شهر">
      <div class="city-guide-card" role="dialog" aria-modal="true" aria-labelledby="city-guide-title">
        <div class="city-guide-head"><span>🎮 آموزش تصویری</span><span id="city-guide-count">۱ از ۶</span><button id="city-guide-x" type="button" aria-label="بستن راهنما">×</button></div>
        <h2 id="city-guide-title">به نفس شهر خوش آمدی!</h2>
        <div class="city-guide-event" role="status">🚗 رویداد فوری شهر: تعداد خودروها افزایش یافته است. ترافیک، دود و آلودگی را مدیریت کن.</div>
        <div class="city-guide-art" id="city-guide-art"><img id="city-guide-image" src="./guide/city-guide-1.svg" alt="تصویر آموزش حرکت در شهر"></div><div class="city-guide-progress-track" aria-hidden="true"><i id="city-guide-progress"></i></div>
        <p id="city-guide-text">زباله‌های روی زمین را پیدا کن و نزدیکشان با دکمهٔ «جمع‌آوری زباله» بردار.</p>
        <div class="city-guide-actions"><button id="city-guide-prev" type="button">قبلی</button><button id="city-guide-next" type="button">بعدی</button></div>
        <div class="city-guide-footer"><button id="city-guide-skip" type="button">رد کردن آموزش</button><button id="city-guide-close" class="city-guide-close" type="button">شروع بازی</button></div>
      </div>
    </section>
    <div id="city-notice" class="city-notice" role="status" aria-live="polite" hidden></div>
    <section id="city-rank-up" class="city-rank-up" hidden role="dialog" aria-modal="true" aria-labelledby="city-rank-up-title"><div class="city-rank-up-card"><div class="city-rank-up-spark">✦</div><span class="city-rank-up-kicker">ارتقای رتبه</span><div id="city-rank-up-badge" class="city-rank-up-badge">🌱</div><h2 id="city-rank-up-title">رتبه جدید باز شد!</h2><p id="city-rank-up-copy"></p><button type="button" id="city-rank-up-close">ادامه بازی</button></div></section>
    <button id="city-progression-toggle" class="city-progression-toggle" type="button" aria-expanded="false">🏅 رتبه و مأموریت‌ها</button>
    <div class="city-touch" aria-label="کنترل لمسی شهر">
      <div class="city-move-buttons" aria-label="حرکت بازیکن"><button type="button" data-city-key="ArrowLeft" aria-label="حرکت به چپ">◀</button><button type="button" data-city-key="ArrowRight" aria-label="حرکت به راست">▶</button></div>
      <div class="city-touch-actions"><button type="button" data-city-key="Space" aria-label="پرش">پرش ▲</button><button type="button" id="city-collect-button" aria-label="جمع‌آوری زباله">🗑 جمع‌آوری</button></div>
    </div>
    <aside id="city-progression" class="city-progression" aria-label="پیشرفت شهرداری">
      <div class="city-progression-head"><strong>🏅 مسیر شهرداری</strong><span id="city-level-label">رتبه ۱ از ۱۰</span></div>
      <div class="city-rank-heading"><span id="city-level-badge" class="city-level-badge" aria-hidden="true">🌱</span><div class="city-level-title" id="city-level-title">تازه‌کار محیط‌زیست</div></div>
      <div class="city-xp-track"><b id="city-xp-bar"></b></div>
      <small id="city-xp-label">۰ / ۱۰۰ XP</small><small id="city-xp-total-label" class="city-xp-total-label">مجموع تجربه: ۰ XP</small>
      <div class="city-progression-tabs"><button type="button" id="city-missions-tab" class="active">مأموریت‌ها</button><button type="button" id="city-build-tab">ساخت‌وساز</button><button type="button" id="city-map-tab">نقشه</button></div>
      <div id="city-missions-view" class="city-progression-view"></div>
      <div id="city-build-view" class="city-progression-view" hidden></div>
      <div id="city-map-view" class="city-progression-view" hidden></div>
    </aside>
    <div class="city-help">حرکت: A / D یا ← / → · پرش: Space · جمع‌آوری زباله: دکمهٔ جمع‌آوری</div>
  `;

  // Rebuild the city toolbar from the existing functional controls; keep advanced tools accessible.
  const actionBar = panel.querySelector("#city-actions");
  if (actionBar) {
    const collectAction = document.createElement("button");
    collectAction.type = "button";
    collectAction.id = "city-collect-desktop";
    collectAction.className = "city-primary-action city-collect-action";
    collectAction.innerHTML = '<span class="city-action-icon">♻️</span><span class="city-action-copy"><b>جمع‌آوری زباله</b><small>پاک‌سازی محله</small></span>';
    actionBar.insertBefore(collectAction, actionBar.firstChild);
    const primaryIds = ["city-collect-desktop","city-tree-button","city-factory-button","city-station-button","city-report-button"];
    primaryIds.forEach((id) => {
      const el = actionBar.querySelector("#" + id);
      if (el) {
        el.classList.add("city-primary-action");
        if (id !== "city-collect-desktop") {
          const label = el.textContent.trim();
          const icon = id === "city-tree-button" ? "🌳" : id === "city-factory-button" ? "🏭" : id === "city-station-button" ? "🚌" : "📊";
          el.innerHTML = `<span class="city-action-icon">${icon}</span><span class="city-action-copy"><b>${label.split("·")[0].trim()}</b><small>${id === "city-tree-button" ? "۲۰ سکه" : id === "city-station-button" ? "۴۰ سکه" : id === "city-factory-button" ? "کنترل آلودگی" : "آمار و عملکرد"}</small></span>`;
        }
      }
    });
    const emptyBins=document.createElement("button");
    emptyBins.type="button";emptyBins.id="city-empty-bins-button";emptyBins.className="city-secondary-action";
    emptyBins.textContent="🗑️ تخلیه سطل‌ها";
    actionBar.appendChild(emptyBins);
    emptyBins.addEventListener("click",()=>{
      if(!(city.binFill||0)){setMessage("سطل پرشده‌ای برای تخلیه وجود ندارد.");return;}
      const count=city.binFill;city.binFill=0;city.cleanCity=clamp(city.cleanCity+Math.min(8,count*.4),0,100);
      earnCoins(Math.min(20,Math.floor(count/3)),"تخلیه و تحویل زباله‌های سطل");saveCity();updateMetrics();render();
    });
    // Keep every existing management action directly available in the left rail.
    // The previous details/advanced wrapper hid several working controls on phones.
    const saveControls=panel.querySelector('.city-save-controls');
    const topbar=panel.querySelector('.city-topbar');
    const legacyAdvanced=actionBar.querySelector('.city-advanced-tools');
    const legacyAdvancedBody=legacyAdvanced?.querySelector('.city-advanced-body');
    if(legacyAdvancedBody){
      [...legacyAdvancedBody.children].forEach(control=>{
        if(control!==saveControls && !control.classList.contains('city-advanced-close')) actionBar.insertBefore(control,legacyAdvanced);
      });
      legacyAdvanced.remove();
    }
    if(saveControls && topbar && saveControls.parentElement!==topbar) topbar.appendChild(saveControls);
    actionBar.querySelectorAll('button,span').forEach(control=>{
      control.style.pointerEvents='auto';
      if(control.tagName==='BUTTON') control.style.touchAction='manipulation';
    });
    collectAction.addEventListener("click", collectTrash);
    // Prevent the canvas layer from swallowing clicks on the city action bar.
    actionBar.style.pointerEvents = "auto";
    actionBar.querySelectorAll("button, summary").forEach(control => {
      control.style.pointerEvents = "auto";
      control.style.touchAction = "manipulation";
    });
  }

  panel.insertAdjacentHTML("beforeend", `
    <section id="city-mission-guide" class="city-mission-guide" hidden role="dialog" aria-modal="true" aria-label="راهنمای مأموریت">
      <div class="city-guide-card">
        <button type="button" class="city-guide-close" aria-label="بستن">×</button>
        <h3 class="city-guide-title">راهنمای مأموریت</h3>
        <p class="city-guide-goal"></p>
        <p class="city-guide-tools"></p>
        <b>مراحل انجام</b><ol class="city-guide-steps"></ol>
        <p class="city-guide-result"></p>
        <div class="city-guide-meta"><span>هزینه: <b class="city-guide-cost"></b></span><span>پاداش: <b class="city-guide-reward"></b></span><span>پیشرفت فعلی: <b class="city-guide-progress"></b></span><span>شرط تکمیل: <b class="city-guide-condition"></b></span></div>
      </div>
    </section>`);
  panel.addEventListener("click",e=>{
    const help=e.target.closest("[data-mission-help]");
    if(help){openMissionGuide(help.dataset.missionHelp);return;}
    if(e.target.closest(".city-guide-close")||e.target.id==="city-mission-guide"){$("city-mission-guide").hidden=true;}
    if(e.target.closest(".city-building-close")||e.target.id==="city-building-inspector"){$("city-building-inspector").hidden=true;}
  });
  panel.insertAdjacentHTML("beforeend", `
    <section id="city-building-inspector" class="city-mission-guide" hidden role="dialog" aria-modal="true" aria-label="اطلاعات ساختمان">
      <div class="city-guide-card">
        <button type="button" class="city-building-close city-guide-close" aria-label="بستن">×</button>
        <h3 class="city-building-title">اطلاعات ساختمان</h3>
        <p class="city-building-description"></p>
        <div class="city-guide-meta"><span>سطح: <b class="city-building-level"></b></span><span>ظرفیت: <b class="city-building-capacity"></b></span><span>نگهداری در هر دقیقه: <b class="city-building-upkeep"></b></span></div>
      </div>
    </section>
    <section id="city-factory-game" class="city-report city-skill-game" hidden role="dialog" aria-modal="true" aria-label="عملیات نجات هوای شهر">
      <div class="city-report-card city-skill-card">
        <div class="city-report-heading"><h2>🏭 عملیات نجات هوای شهر</h2><button type="button" data-skill-close aria-label="بستن">×</button></div>
        <p id="factory-game-subtitle">سامانه صنعتی را با دقت خاموش کن.</p><p id="factory-game-timer" class="skill-feedback">زمان باقی‌مانده: ۵۵ ثانیه</p>
        <div class="skill-stage"><strong id="factory-stage-title">مرحله ۱: تشخیص مسیر انرژی</strong><p id="factory-stage-help">اتصال‌ها را به ترتیب صحیح انتخاب کن: ۲ ← ۱ ← ۳</p><div id="factory-circuit" class="factory-circuit"><button type="button" data-circuit="1">● ۱</button><button type="button" data-circuit="2">● ۲</button><button type="button" data-circuit="3">● ۳</button></div></div>
        <div class="skill-stage" id="factory-pressure-stage" hidden><strong>مرحله ۲: تنظیم فشار دستگاه</strong><p>وقتی نشانگر وارد محدوده سبز شد، توقف را بزن.</p><div class="pressure-track"><i></i><b id="pressure-marker"></b></div><button type="button" id="factory-pressure-stop">⏹ توقف فشار</button></div>
        <div class="skill-stage" id="factory-valve-stage" hidden><strong>مرحله ۳: بستن شیرهای خروجی</strong><p id="factory-valve-help">شیرها را به ترتیب ۲، ۳، ۱ ببند.</p><div class="factory-valves"><button type="button" data-valve="1">شیر ۱</button><button type="button" data-valve="2">شیر ۲</button><button type="button" data-valve="3">شیر ۳</button></div></div>
        <p id="factory-game-feedback" class="skill-feedback" aria-live="polite">برای شروع آماده‌ای؟</p><button type="button" id="factory-game-start" class="skill-primary">شروع عملیات</button>
      </div>
    </section>
    <section id="city-trash-game" class="city-report city-skill-game" hidden role="dialog" aria-modal="true" aria-label="تفکیک زباله">
      <div class="city-report-card city-skill-card">
        <div class="city-report-heading"><h2>♻️ عملیات پاک‌سازی شهر</h2><button type="button" data-trash-close aria-label="بستن">×</button></div>
        <div class="trash-item-card"><span id="trash-game-icon" aria-hidden="true">♻️</span><div><strong class="trash-item-kicker">زبالهٔ پیدا شده</strong><p id="trash-game-item">زباله را در سطل درست قرار بده.</p></div></div><div class="trash-sort-bins"><button type="button" data-bin="plastic"><span>🧴</span><b>پلاستیک</b><small>بطری و بسته‌بندی</small></button><button type="button" data-bin="paper"><span>📄</span><b>کاغذ</b><small>روزنامه و مقوا</small></button><button type="button" data-bin="metal"><span>🥫</span><b>فلز</b><small>قوطی و کنسرو</small></button><button type="button" data-bin="organic"><span>🍃</span><b>پسماند تر</b><small>پوست میوه و غذا</small></button><button type="button" data-bin="glass"><span>🍾</span><b>شیشه</b><small>ظرف شیشه‌ای</small></button><button type="button" data-bin="dry"><span>🗑️</span><b>پسماند خشک</b><small>مواد غیرقابل‌بازیافت</small></button></div>
        <p id="trash-game-feedback" class="skill-feedback" aria-live="polite">با انتخاب سطل درست، پاکیزگی و XP می‌گیری.</p>
      </div>
    </section>`);
  shell.append(canvas, panel);

  const style = document.createElement("style");
  style.textContent = `
    #city-canvas{position:absolute;inset:0;width:100%;height:100%;display:none;z-index:25;touch-action:none}
    .city-progression{position:absolute;top:104px;right:12px;left:auto;width:min(290px,28vw);max-height:calc(100% - 155px);overflow:auto;pointer-events:auto;background:#102b3aee;border:1px solid #ffffff35;border-radius:15px;padding:12px;box-shadow:0 10px 28px #06111c66;color:#f7fbff}
    .city-progression-head{display:flex;justify-content:space-between;gap:8px;font-size:13px}.city-progression-head span{color:#b9d6e0;font-size:11px}
    .city-level-title{font-size:17px;font-weight:800;color:#c9f5a8;margin:7px 0}.city-xp-track{height:8px;background:#ffffff25;border-radius:8px;overflow:hidden}.city-xp-track b{display:block;height:100%;width:0;background:linear-gradient(90deg,#69c98a,#d5ed82)}
    #city-xp-label{display:block;color:#c8dce4;margin-top:4px}.city-progression-tabs{display:flex;gap:5px;margin:10px 0}.city-progression-tabs button{flex:1;background:#254b60;border:1px solid #ffffff22;border-radius:8px;color:white;padding:7px 3px;font-size:11px}.city-progression-tabs button.active{background:#397c65}
    .city-progression-view{font-size:12px;line-height:1.65}.city-quest{padding:8px;margin:6px 0;background:#ffffff10;border:1px solid #ffffff17;border-radius:9px}.city-quest.done{border-color:#65c88b88;background:#285c4433}.city-quest strong{display:block}.city-quest small{color:#c3d6df}.city-quest progress{width:100%;height:6px;accent-color:#80d59b}
    .city-build-card{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px;margin:6px 0;border-radius:8px;background:#ffffff10}.city-build-card button{background:#397b65;color:white;border:0;border-radius:7px;padding:6px 8px;font-weight:bold}.city-build-card button:disabled{opacity:.4}
    .city-minimap{width:100%;height:88px;border-radius:8px;background:#263f4a;border:1px solid #ffffff33}.city-achievements{margin-top:10px;padding-top:8px;border-top:1px solid #ffffff25}.city-achievements>div{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}.city-achievements span{padding:4px 6px;border-radius:7px;background:#ffffff0b;color:#9eafb8;font-size:10px}.city-achievements span.earned{background:#356e4b;color:#f1ffe7}.city-district-list{display:flex;flex-wrap:wrap;gap:5px;margin-top:7px}.city-district-list span{padding:4px 6px;border-radius:6px;background:#ffffff12}.city-district-list .locked{opacity:.45}
    @media(max-width:760px){.city-progression{top:auto;bottom:92px;left:8px;width:min(250px,58vw);max-height:34vh;padding:8px}.city-topbar{flex-wrap:wrap;gap:6px}.city-metrics{overflow-x:auto;max-width:100%;order:3}.city-brand{min-width:80px}.city-save-controls{margin-right:auto}.city-progression-head{font-size:11px}.city-level-title{font-size:14px}}
    #city-interface{display:none;position:absolute;inset:0;z-index:36;pointer-events:none;direction:rtl;font-family:Vazirmatn,"Noto Sans Arabic","Noto Naskh Arabic",NotoGame,Tahoma,Arial,sans-serif;color:#f8fafc}
    #city-interface button{pointer-events:auto;font-family:inherit;cursor:pointer}
    .trash-item-card{display:flex;align-items:center;gap:14px;padding:12px 14px;margin:10px 0 14px;border-radius:14px;background:linear-gradient(135deg,#e8f5e9,#d9edf0);color:#173b36;border:1px solid #b9d9c8}
    #trash-game-icon{display:grid;place-items:center;flex:0 0 76px;width:76px;height:76px;border-radius:14px;background:linear-gradient(145deg,#ffffff,#cce5d8);font-size:48px;line-height:1;filter:drop-shadow(0 3px 2px #173b3622)}
    @media(min-width:701px){.city-skill-card .trash-item-card{min-height:112px;padding:16px 20px;gap:20px}.city-skill-card #trash-game-icon{flex-basis:96px;width:96px;height:96px;font-size:62px}.city-skill-card .trash-item-card p{font-size:17px;line-height:1.9}.city-skill-card .trash-sort-bins button{min-height:112px}.city-skill-card .trash-sort-bins button span{font-size:34px}}
    .trash-item-card p{margin:0;font-weight:800;font-size:15px}
    .trash-sort-bins{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin:12px 0}
    .trash-sort-bins button{min-height:94px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border:2px solid #ffffff55;border-radius:13px;color:#fff;padding:8px;background:linear-gradient(145deg,#247c9a,#18556d);box-shadow:0 5px 12px #10233330;transition:transform .16s,border-color .16s}
    .trash-sort-bins button:nth-child(2){background:linear-gradient(145deg,#c49a32,#8a681d)}
    .trash-sort-bins button:nth-child(3){background:linear-gradient(145deg,#66747d,#39464e)}
    .trash-sort-bins button:nth-child(4){background:linear-gradient(145deg,#32945d,#1e6542)}
    .trash-sort-bins button:nth-child(5){background:linear-gradient(145deg,#6487bb,#405e91)}
    .trash-sort-bins button:nth-child(6){background:linear-gradient(145deg,#7b6c91,#504461)}
    .trash-sort-bins button:active{transform:translateY(2px) scale(.98);border-color:#fff}
    .trash-sort-bins button span{font-size:25px;line-height:1.1}
    .trash-sort-bins button b{font-size:13px}
    .trash-sort-bins button small{font-size:10px;color:#ffffffd9}
    @media(max-width:560px){.trash-sort-bins{grid-template-columns:repeat(2,minmax(0,1fr))}.trash-sort-bins button{min-height:78px}}
    .city-topbar{position:absolute;top:max(9px,env(safe-area-inset-top));left:10px;right:10px;display:flex;align-items:center;gap:12px;padding:9px 12px;border:1px solid #ffffff30;border-radius:14px;background:#102333eF;box-shadow:0 8px 24px #06111c55}
    .city-brand{min-width:105px;display:flex;flex-direction:column;gap:3px}.city-brand strong{font-size:19px;color:#c9f5a8}.city-brand small{font-size:10px;color:#b7cbd4}
    .city-metrics{display:flex;align-items:center;gap:10px;flex:1}.city-metric{min-width:82px;display:flex;flex-direction:column;gap:4px}.city-metric span{font-size:10px;color:#c6d7df}.city-metric strong{font-size:14px;font-variant-numeric:tabular-nums}.city-metric i{height:5px;border-radius:8px;background:#ffffff25;overflow:hidden}.city-metric i b{display:block;height:100%;width:70%;background:#8ed66e;border-radius:8px}
    .city-ui-button,.city-actions button{border:1px solid #ffffff35;border-radius:9px;background:#31566a;color:#fff;padding:9px 11px;font-size:12px;font-weight:bold}.city-actions{position:absolute;top:92px;right:12px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;max-width:calc(100% - 24px)}.city-actions button{background:#285f4b}.city-actions .city-traffic-button{background:#a45a2a}.city-actions .city-traffic-button:disabled{background:#59636a}.city-actions button:disabled{opacity:.45;cursor:not-allowed}.city-actions span{padding:7px 10px;border-radius:8px;background:#102333d9;color:#eff8ee;font-size:11px;max-width:340px}
    .city-report{position:absolute;inset:0;z-index:40;display:grid;place-items:center;padding:16px;background:#07131d;pointer-events:auto;overscroll-behavior:contain}
    .city-report[hidden]{display:none}.city-report-card{width:min(560px,94%);max-height:86%;overflow:auto;padding:20px;border:1px solid #ffffff35;border-radius:16px;background:linear-gradient(145deg,#18394a,#102333);box-shadow:0 18px 50px #0009;color:#f7fbff}
    .city-report-heading{display:flex;align-items:center;justify-content:space-between;gap:12px}.city-report-heading h2{margin:0;font-size:20px;color:#d4f4b4}.city-report-heading button{width:34px;height:34px;border:0;border-radius:8px;background:#ffffff20;color:white;font-size:24px}
    .city-report-card p{line-height:1.9;font-size:13px;color:#d7e5e9}.city-report-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:14px 0}
    .city-report-grid div{padding:11px;border-radius:10px;background:#ffffff12;display:flex;flex-direction:column;gap:6px}.city-report-grid span{font-size:11px;color:#b9d0d8}.city-report-grid strong{font-size:18px;color:#fff}
    .city-report-card h3{font-size:14px;color:#f3d48a}
    .city-report-table-wrap{overflow-x:auto}.city-report-table{width:100%;border-collapse:collapse;margin:10px 0 16px;font-size:12px}.city-report-table th,.city-report-table td{padding:9px 7px;border-bottom:1px solid #ffffff22;text-align:center}.city-report-table thead th{color:#d4f4b4}.city-report-table tbody th{text-align:right;color:#d7e5e9}.city-quiz{margin-top:18px;padding:13px;border:1px solid #ffffff25;border-radius:12px;background:#ffffff0b}.city-quiz h3{margin-top:4px}.city-quiz-question{margin:12px 0;padding:10px;border-radius:9px;background:#ffffff0b}.city-quiz-question strong{display:block;margin-bottom:8px;font-size:12px}.city-quiz-option{display:flex;align-items:center;gap:7px;margin:7px 0;font-size:12px;color:#e4eef1}.city-quiz-option input{accent-color:#9bd47c}.city-quiz button{border:0;border-radius:8px;background:#4c8c5d;color:white;padding:9px 13px;font-family:inherit;font-weight:bold;cursor:pointer}.city-quiz-overlay{z-index:60;background:#07131d !important}.city-quiz-overlay .city-report-card{width:min(720px,96%);max-height:min(90%,760px);overflow-y:auto;overscroll-behavior:contain;background:linear-gradient(155deg,#173e50,#0c202e);border:2px solid #8fcf83;box-shadow:0 20px 70px #000}.city-quiz-overlay .city-report-card h2{font-size:clamp(20px,3vw,30px);color:#e2f6c9}.city-quiz-overlay .city-report-card>p{font-size:clamp(13px,1.8vw,16px)}.city-quiz-overlay .city-quiz-question{padding:14px;background:#ffffff10;border:1px solid #ffffff25}.city-quiz-overlay .city-quiz-question strong{font-size:clamp(14px,1.8vw,17px);line-height:1.8}.city-quiz-overlay .city-quiz-option{min-height:42px;padding:8px 10px;border-radius:9px;background:#ffffff0b;font-size:clamp(13px,1.6vw,15px);cursor:pointer}.city-quiz-overlay .city-quiz-option input{width:18px;height:18px;flex:0 0 auto}.city-quiz-overlay button{position:sticky;bottom:0;width:100%;min-height:48px;margin-top:12px;font-size:15px;box-shadow:0 4px 0 #245b3a}@media(max-width:600px){.city-quiz-overlay{padding:max(8px,env(safe-area-inset-top)) 8px max(8px,env(safe-area-inset-bottom))}.city-quiz-overlay .city-report-card{width:100%;max-height:100%;padding:14px;border-radius:12px}.city-quiz-overlay .city-quiz-question{margin:9px 0;padding:10px}.city-quiz-overlay .city-quiz-option{min-height:48px}}
    .city-help{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);padding:7px 12px;border-radius:9px;background:#102333d9;font-size:11px;white-space:nowrap;text-align:center}
    .city-touch{display:none;position:absolute;bottom:15px;left:12px;gap:7px;pointer-events:auto;direction:ltr}.city-touch button{min-width:48px;min-height:48px;border:1px solid #ffffff50;border-radius:10px;background:#102333dd;color:#fff;font-weight:bold;font-size:17px;touch-action:none}
    @media(max-width:700px){.city-actions{max-height:30vh;overflow:auto}.city-topbar{left:5px;right:5px;top:5px;padding:7px;gap:6px}.city-brand{min-width:72px}.city-brand strong{font-size:15px}.city-brand small{display:none}.city-metrics{gap:5px}.city-metric{min-width:0;flex:1}.city-metric span{font-size:9px}.city-metric strong{font-size:11px}.city-ui-button{font-size:10px;padding:7px}.city-actions{top:75px;right:6px;gap:5px}.city-actions button{font-size:10px;padding:7px}.city-actions span{font-size:10px;max-width:190px}.city-touch{display:flex}.city-help{bottom:8px;left:auto;right:8px;transform:none;max-width:calc(100% - 180px);white-space:normal;font-size:9px}}
    .city-save-controls{display:flex;gap:5px;flex-wrap:wrap}.city-save-controls button{white-space:nowrap}
    @media(max-height:430px) and (orientation:landscape){.city-topbar{padding:5px}.city-actions{top:64px}.city-help{bottom:5px}.city-touch{bottom:5px}.city-touch button{min-height:40px}}
    .city-guide-overlay{position:absolute;inset:0;z-index:90;display:grid;place-items:center;padding:16px;background:#06131ddd;backdrop-filter:blur(7px);pointer-events:auto}.city-guide-overlay[hidden]{display:none}.city-guide-card{width:min(520px,94vw);padding:20px;border:2px solid #9edb8b;border-radius:20px;background:linear-gradient(145deg,#173b4c,#0b202e);color:#f5fbff;box-shadow:0 24px 80px #000b;text-align:center}.city-guide-head,.city-guide-actions{display:flex;justify-content:space-between;align-items:center;gap:10px}.city-guide-head{color:#c9f5a8;font-weight:800}.city-guide-card h2{margin:16px 0 8px;color:#e5f6c9}.city-guide-art{height:130px;margin:12px 0;border-radius:14px;background:linear-gradient(#8bc7df 0 65%,#5a9a62 65%);display:flex;align-items:end;justify-content:center;gap:22px;padding-bottom:18px;font-size:42px}.city-guide-art .guide-key{font:bold 20px NotoGame,Tahoma;background:#142b3a;color:#fff;padding:9px 14px;border:2px solid #fff;border-radius:9px}.city-guide-card p{font-size:15px;line-height:2;min-height:58px}.city-guide-card button{border:0;border-radius:10px;padding:11px 18px;font:inherit;font-weight:bold;cursor:pointer;background:#3d8060;color:#fff}.city-guide-close{width:100%;margin-top:12px;background:#d39a3c!important;color:#17212b!important}.city-guide-actions{justify-content:space-between}.city-progression-toggle{display:none;position:absolute;right:8px;top:76px;z-index:36;border:1px solid #ffffff44;border-radius:9px;background:#102b3aee;color:#fff;padding:8px 11px;font-weight:bold}
    .city-quiz-nav{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px}.city-quiz-nav button{position:static!important;width:auto!important;flex:1;min-height:44px!important;margin:0!important}.city-quiz-progress{color:#c9f5a8;font-weight:bold;font-size:13px}
    @media(max-width:700px){.city-progression{display:none;left:auto;right:7px;top:116px;bottom:auto;width:min(280px,86vw);max-height:55%;z-index:45}.city-progression.city-progression-open{display:block}.city-progression-toggle{display:block}.city-topbar{right:5px;left:5px;top:5px;padding:5px;gap:4px}.city-brand{display:none}.city-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px}.city-metric{padding:4px 5px;min-height:34px}.city-metric span{font-size:8px}.city-metric strong{font-size:10px}.city-metric i{height:3px}.city-save-controls{display:flex;flex-wrap:wrap;gap:3px}.city-save-controls button{font-size:9px;padding:5px 6px}.city-actions{top:82px;right:6px;left:auto;max-width:calc(100vw - 12px);max-height:42vh;overflow:auto;padding:7px}.city-actions:not(.city-actions-open){display:none}.city-actions-toggle{display:block;top:82px;left:7px;right:auto;font-size:10px;padding:7px 9px}.city-help{display:none}.city-touch{bottom:7px}.city-touch-actions button{min-height:44px;font-size:11px}.city-guide-card{padding:13px}.city-guide-art{height:100px;font-size:32px}.city-quiz-overlay .city-report-card{overflow:hidden}.city-quiz-question{min-height:230px}.city-quiz-option{line-height:1.6}}
    @media(max-width:700px) and (orientation:landscape){.city-topbar{max-width:calc(100% - 10px)}.city-metrics{grid-template-columns:repeat(5,minmax(0,1fr))}.city-actions{top:70px;max-width:245px}.city-actions-toggle{top:70px}.city-progression-toggle{top:70px}.city-progression{top:108px}}

  `;
  style.textContent += `
    .city-skill-game{z-index:75;background:#061521eF;backdrop-filter:blur(5px)}.city-skill-card{width:min(560px,95vw);border:2px solid #7fc99a;background:linear-gradient(145deg,#183f50,#0d2432)}.skill-stage{margin:12px 0;padding:14px;border:1px solid #ffffff28;border-radius:12px;background:#ffffff0b}.skill-stage p{margin:7px 0;color:#cce0e6}.factory-circuit,.factory-valves,.trash-sort-bins{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:12px}.factory-circuit button,.factory-valves button,.trash-sort-bins button,.skill-primary,#factory-pressure-stop{min-height:44px;padding:10px 16px;border:1px solid #ffffff40;border-radius:10px;background:#285b72;color:#fff;font: bold 14px NotoGame,Tahoma}.factory-circuit button.done,.factory-valves button.done{background:#277447;border-color:#9ce5ac}.pressure-track{height:22px;position:relative;margin:20px 0;background:linear-gradient(90deg,#bd5353 0 40%,#58bd70 40% 62%,#bd5353 62%);border:2px solid #d7e6eb;border-radius:12px;overflow:hidden}.pressure-track b{position:absolute;top:0;bottom:0;width:5px;background:#fff;box-shadow:0 0 8px #fff;left:0}.skill-feedback{min-height:26px;padding:8px;border-radius:8px;background:#ffffff12;color:#e4f3e8}.skill-primary{width:100%;background:#347d54}.trash-sort-bins button{flex:1 1 42%;font-size:13px}.city-building-label{display:none}.city-xp-track{position:relative}.city-xp-track b.xp-pulse{animation:xpPulse .65s ease}.city-xp-float{position:relative;display:inline-block;margin-right:10px;opacity:0;pointer-events:none;color:#d8ff9c;font:bold 12px NotoGame,Tahoma;text-shadow:0 1px 4px #102b3a}.city-xp-float.show{animation:xpFloat 1.15s ease forwards}@keyframes xpFloat{0%{opacity:0;transform:translateY(8px)}18%{opacity:1}80%{opacity:1}100%{opacity:0;transform:translateY(-14px)}}@keyframes xpPulse{50%{filter:brightness(1.8);box-shadow:0 0 12px #c5ff9a}}
    @media(max-width:600px){.city-skill-card{max-height:92dvh;overflow:auto;padding:14px}.factory-circuit button,.factory-valves button{flex:1 1 28%;min-height:50px}.trash-sort-bins button{min-height:58px}}

    .city-actions-toggle{display:none;position:absolute;z-index:5;top:100px;right:10px;padding:9px 13px;border:1px solid #ffffff55;border-radius:12px;background:#173e50;color:#fff;font: bold 12px NotoGame,Tahoma;box-shadow:0 4px 12px #0005;pointer-events:auto}
    @media(max-width:700px){
      #city-interface .city-actions-toggle{display:block;top:128px}
      #city-interface .city-actions{display:none;top:170px;right:8px;left:8px;max-width:none;max-height:34vh;overflow-y:auto;overflow-x:hidden;align-items:stretch;flex-direction:column;flex-wrap:nowrap;padding:8px;z-index:6;overscroll-behavior:contain}
      #city-interface .city-actions.city-actions-open{display:flex}
      #city-interface .city-actions button{width:100%;min-height:40px;font-size:12px}
      #city-interface .city-actions span{max-width:none;width:auto;line-height:1.6}
      #city-interface .city-topbar{left:5px;right:5px;top:max(5px,env(safe-area-inset-top));padding:6px;gap:5px}
      #city-interface .city-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;width:100%}
      #city-interface .city-metric{min-width:0;padding:4px 5px}
      #city-interface .city-metric span{font-size:9px}
      #city-interface .city-metric strong{font-size:10px;white-space:nowrap}
      #city-interface .city-save-controls{width:100%;justify-content:center}
      #city-interface .city-save-controls button{font-size:10px;padding:6px 9px}
      #city-interface .city-touch{bottom:max(10px,env(safe-area-inset-bottom));}
    }
    @media(max-width:390px){
      #city-interface .city-metrics{grid-template-columns:repeat(3,minmax(0,1fr))}
      #city-interface .city-actions-toggle{top:160px}
      #city-interface .city-actions{top:202px}
      #city-interface .city-touch-actions{gap:6px}
      #city-interface .city-touch-actions button{min-width:66px;padding:6px 8px}
    }
    @media(hover:none) and (pointer:coarse){
      #city-interface button{min-height:42px}
      #city-interface .city-touch{display:flex}
    }
  `;

  /* v44 — compact phone HUD; keep the centre of the city visible */
  style.textContent += `
    @media (hover:none) and (pointer:coarse) {
      #city-interface .city-topbar {
        left:8px !important; right:8px !important; top:max(6px,env(safe-area-inset-top)) !important;
        padding:5px 7px !important; gap:5px !important; border-radius:12px !important;
        background:rgba(8,27,39,.78) !important; backdrop-filter:blur(7px);
      }
      #city-interface .city-brand { display:none !important; }
      #city-interface .city-metrics {
        display:grid !important; grid-template-columns:repeat(4,minmax(0,1fr)) !important;
        gap:3px !important; width:100% !important;
      }
      #city-interface .city-metric { min-width:0 !important; padding:3px 4px !important; gap:2px !important; }
      #city-interface .city-metric span { font-size:clamp(8px,1.35vw,10px) !important; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      #city-interface .city-metric strong { font-size:clamp(10px,1.65vw,13px) !important; }
      #city-interface .city-metric:nth-child(n+5) { display:none !important; }
      #city-interface .city-save-controls { width:auto !important; gap:3px !important; }
      #city-interface .city-save-controls button { min-height:30px !important; padding:4px 6px !important; font-size:9px !important; }
      #city-interface .city-actions-toggle {
        display:block !important; top:76px !important; right:8px !important; left:auto !important;
        padding:7px 10px !important; min-height:34px !important; font-size:10px !important;
        background:rgba(17,54,67,.88) !important;
      }
      #city-interface .city-actions {
        display:none !important; top:116px !important; right:8px !important; left:8px !important;
        max-width:none !important; max-height:38vh !important; overflow:auto !important;
        padding:7px !important; gap:5px !important; border-radius:12px !important;
        background:rgba(7,25,36,.94) !important; z-index:20 !important;
      }
      #city-interface .city-actions.city-actions-open { display:flex !important; }
      #city-interface .city-actions button { min-height:36px !important; padding:6px 8px !important; font-size:11px !important; }
      #city-interface .city-actions span { font-size:10px !important; max-width:none !important; }
      #city-interface .city-help { display:none !important; }
      #city-interface .city-touch { left:8px !important; right:8px !important; bottom:max(7px,env(safe-area-inset-bottom)) !important; }
      #city-interface .city-joystick { width:82px !important; height:82px !important; }
      #city-interface .city-joystick-ring { width:76px !important; height:76px !important; }
      #city-interface .city-joystick-knob { width:34px !important; height:34px !important; }
      #city-interface .city-touch-actions { gap:6px !important; }
      #city-interface .city-touch-actions button { min-width:62px !important; min-height:48px !important; padding:6px 8px !important; font-size:11px !important; }
      #city-interface .city-touch-actions button:first-child { min-width:66px !important; min-height:54px !important; }
    }
    @media (hover:none) and (pointer:coarse) and (max-height:430px) and (orientation:landscape) {
      #city-interface .city-topbar { max-height:58px !important; }
      #city-interface .city-metric:nth-child(n+5) { display:none !important; }
      #city-interface .city-actions-toggle { top:67px !important; }
      #city-interface .city-actions { top:106px !important; max-height:34vh !important; }
      #city-interface .city-touch { bottom:4px !important; }
    }
  `;


  style.textContent += `
    /* Canonical city layout v2: one grid, no competing absolute-position media layouts. */
    #city-interface {
      position:absolute !important; inset:0 !important; z-index:36 !important;
      display:none; grid-template-rows:auto minmax(0,1fr) auto auto !important;
      gap:clamp(7px,1.1vh,13px) !important; padding:clamp(8px,1vw,16px) !important;
      box-sizing:border-box !important; pointer-events:none !important; overflow:hidden !important;
      direction:rtl !important; isolation:isolate;
    }
    #city-interface[style*="display: block"], #city-interface[style*="display:flex"] { display:grid !important; }
    #city-canvas { position:absolute !important; inset:0 !important; width:100% !important; height:100% !important; z-index:25 !important; }
    #city-interface .city-topbar {
      position:relative !important; inset:auto !important; grid-row:1 !important;
      display:grid !important; grid-template-columns:minmax(110px, .85fr) minmax(0,4fr) auto !important;
      align-items:center !important; gap:clamp(6px,.8vw,12px) !important;
      width:100% !important; max-width:100% !important; min-width:0 !important;
      padding:clamp(7px,.8vw,12px) !important; box-sizing:border-box !important;
      background:linear-gradient(180deg,#164d79f2,#0d3154f2) !important;
      border:1px solid #a9d9f4 !important; border-radius:16px !important;
      box-shadow:0 7px 22px #061a3b55,inset 0 1px #ffffff55 !important;
      pointer-events:auto !important; flex-wrap:nowrap !important;
    }
    #city-interface .city-brand { min-width:0 !important; display:flex !important; }
    #city-interface .city-brand strong { font-size:clamp(13px,1.2vw,19px) !important; white-space:nowrap; }
    #city-interface .city-metrics {
      display:grid !important; grid-template-columns:repeat(5,minmax(70px,1fr)) !important;
      gap:6px !important; min-width:0 !important; width:100% !important; overflow:visible !important;
    }
    #city-interface .city-metric {
      min-width:0 !important; padding:6px 8px !important; gap:3px !important;
      border:1px solid #ffffff28 !important; border-radius:10px !important;
      background:linear-gradient(145deg,#ffffff1b,#ffffff08) !important;
    }
    #city-interface .city-metric span { font-size:clamp(9px,.75vw,11px) !important; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    #city-interface .city-metric strong { font-size:clamp(12px,1vw,16px) !important; white-space:nowrap; }
    #city-interface .city-metric:nth-child(n+6) { display:none !important; }
    #city-interface .city-metric i { height:6px !important; }
    #city-interface .city-save-controls { display:flex !important; flex-wrap:nowrap !important; gap:4px !important; }
    #city-interface .city-save-controls button { min-height:34px !important; padding:5px 8px !important; font-size:10px !important; white-space:nowrap; }
    #city-interface #city-actions-toggle { display:none !important; }
    #city-interface .city-actions {
      position:relative !important; inset:auto !important; grid-row:3 !important;
      display:grid !important; grid-template-columns:repeat(5,minmax(0,1fr)) auto !important;
      align-items:stretch !important; gap:clamp(6px,.8vw,12px) !important;
      width:100% !important; max-width:100% !important; max-height:none !important;
      overflow:visible !important; padding:0 !important; border:0 !important;
      border-radius:0 !important; background:transparent !important; box-shadow:none !important;
      pointer-events:auto !important; touch-action:manipulation !important;
    }
    #city-interface .city-actions > .city-primary-action {
      display:flex !important; align-items:center !important; justify-content:flex-start !important; pointer-events:auto !important; touch-action:manipulation !important;
      gap:clamp(7px,.8vw,12px) !important; min-width:0 !important; min-height:68px !important;
      padding:9px clamp(8px,1vw,15px) !important; box-sizing:border-box !important;
      border:1px solid #d4ecff !important; border-radius:14px !important;
      color:#fff !important; text-align:right !important; white-space:normal !important;
      background:linear-gradient(180deg,#397fa7,#174c70) !important;
      box-shadow:0 4px 0 #0c304b,0 7px 16px #061a3b55,inset 0 1px #ffffff55 !important;
    }
    #city-interface .city-actions > #city-tree-button { background:linear-gradient(#51a85c,#27683b) !important; }
    #city-interface .city-actions > #city-factory-button { background:linear-gradient(#6d8295,#354c61) !important; }
    #city-interface .city-actions > #city-station-button { background:linear-gradient(#378fba,#1b5b82) !important; }
    #city-interface .city-actions > #city-report-button { background:linear-gradient(#527eae,#304f7d) !important; }
    #city-interface .city-action-icon { flex:0 0 auto; font-size:clamp(23px,2.2vw,34px); filter:drop-shadow(0 2px 2px #0005); }
    #city-interface .city-action-copy { display:flex; flex-direction:column; gap:4px; min-width:0; }
    #city-interface .city-action-copy b { font-size:clamp(10px,.9vw,13px); line-height:1.5; }
    #city-interface .city-action-copy small { color:#ffe58c; font-size:clamp(9px,.75vw,11px); font-weight:800; }
    #city-interface .city-advanced-tools { position:relative; align-self:stretch; min-width:116px; pointer-events:auto; }
    #city-interface .city-advanced-tools summary {
      height:100%; min-height:68px; display:flex; align-items:center; justify-content:center; gap:5px;
      padding:8px; box-sizing:border-box; border:1px solid #b9d8e9; border-radius:13px;
      color:#fff; font-size:11px; font-weight:800; cursor:pointer;
      background:linear-gradient(#445f73,#263f54); box-shadow:0 4px 0 #172c3c;
      list-style:none;
    }
    #city-interface .city-advanced-tools summary::-webkit-details-marker { display:none; }
    #city-interface .city-advanced-body {
      position:absolute; bottom:calc(100% + 8px); right:0; z-index:85;
      display:grid; grid-template-columns:repeat(2,minmax(150px,1fr)); gap:6px;
      width:min(430px,80vw); max-height:42vh; overflow:auto; padding:10px;
      border:1px solid #b9d8e9; border-radius:13px; background:#102b3bf2;
      box-shadow:0 12px 34px #0008;
    }
    #city-interface .city-advanced-body > * { min-width:0; }
    #city-interface .city-advanced-body button { min-height:38px; padding:7px 9px; border:1px solid #ffffff35; border-radius:9px; background:#28634d; color:#fff; font-size:11px; font-weight:800; }
    #city-interface .city-advanced-body span { grid-column:1/-1; max-width:none !important; }
    #city-interface .city-progression {
      position:absolute !important; top:calc(clamp(72px,10vh,104px) + 10px) !important;
      right:clamp(8px,1vw,16px) !important; left:auto !important;
      bottom:auto !important; width:clamp(190px,18vw,250px) !important;
      max-height:min(42vh,360px) !important; z-index:32 !important;
      border:1px solid #d4e8ef !important; border-radius:14px !important;
      background:linear-gradient(160deg,#16445beF,#0b2639f2) !important;
      box-shadow:0 8px 24px #06182b66 !important; pointer-events:auto !important;
    }
    #city-interface .city-progression-toggle { position:absolute !important; top:calc(clamp(72px,10vh,104px) + 12px) !important; right:10px !important; z-index:34 !important; }
    #city-interface .city-help {
      position:relative !important; inset:auto !important; grid-row:4 !important;
      justify-self:center !important; transform:none !important; max-width:100% !important;
      padding:5px 12px !important; font-size:10px !important; white-space:normal !important;
      text-align:center !important; pointer-events:none !important;
    }
    #city-interface .city-touch {
      position:absolute !important; left:10px !important; right:auto !important;
      bottom:calc(92px + env(safe-area-inset-bottom,0px)) !important;
      z-index:33 !important; pointer-events:auto !important;
    }
    #city-interface .city-notice {
      position:absolute !important; top:calc(clamp(72px,10vh,104px) + 10px) !important;
      left:12px !important; right:auto !important; transform:none !important;
      width:max-content !important; max-width:min(320px,36vw) !important;
      padding:7px 10px !important; font-size:11px !important; z-index:34 !important;
    }
    #city-interface .city-report, #city-interface .city-guide-overlay { z-index:100 !important; }
    @media (max-width:1100px) {
      #city-interface .city-topbar { grid-template-columns:minmax(0,1fr) auto !important; }
      #city-interface .city-brand { display:none !important; }
      #city-interface .city-metrics { grid-column:1; grid-template-columns:repeat(5,minmax(0,1fr)) !important; }
      #city-interface .city-save-controls { grid-column:2; grid-row:1; }
      #city-interface .city-save-controls button { font-size:9px !important; padding:4px 6px !important; }
      #city-interface .city-actions { grid-template-columns:repeat(5,minmax(0,1fr)) !important; }
      #city-interface .city-advanced-tools { grid-column:1/-1; }
      #city-interface .city-advanced-tools summary { min-height:38px; }
      #city-interface .city-progression { width:190px !important; max-height:30vh !important; }
    }
    @media (max-width:700px) {
      #city-interface { grid-template-rows:auto minmax(0,1fr) auto !important; padding:5px !important; gap:5px !important; }
      #city-interface .city-topbar { grid-template-columns:minmax(0,1fr) !important; padding:5px !important; }
      #city-interface .city-metrics { grid-template-columns:repeat(5,minmax(0,1fr)) !important; gap:3px !important; }
      #city-interface .city-metric { padding:4px 3px !important; }
      #city-interface .city-metric span { font-size:8px !important; }
      #city-interface .city-metric strong { font-size:10px !important; }
      #city-interface .city-save-controls { display:none !important; }
      #city-interface .city-actions { grid-template-columns:repeat(5,minmax(0,1fr)) !important; gap:4px !important; }
      #city-interface .city-actions > .city-primary-action { min-height:56px !important; padding:5px 3px !important; flex-direction:column !important; justify-content:center !important; gap:1px !important; text-align:center !important; }
      #city-interface .city-action-icon { font-size:20px !important; }
      #city-interface .city-action-copy { align-items:center; gap:0; }
      #city-interface .city-action-copy b { font-size:8px !important; }
      #city-interface .city-action-copy small { font-size:7px !important; }
      #city-interface .city-advanced-tools { grid-column:1/-1; }
      #city-interface .city-advanced-tools summary { min-height:30px; font-size:9px; }
      #city-interface .city-progression { display:none !important; }
      #city-interface .city-progression.city-progression-open { display:block !important; top:78px !important; right:6px !important; width:min(230px,62vw) !important; max-height:32vh !important; }
      #city-interface .city-progression-toggle { display:block !important; top:74px !important; right:6px !important; }
      #city-interface .city-help { display:none !important; }
      #city-interface .city-touch { bottom:calc(88px + env(safe-area-inset-bottom,0px)) !important; }
      #city-interface .city-joystick { width:74px !important; height:74px !important; }
      #city-interface .city-joystick-ring { width:68px !important; height:68px !important; }
      #city-interface .city-joystick-knob { width:32px !important; height:32px !important; }
      #city-interface .city-touch-actions button { min-width:56px !important; min-height:44px !important; padding:5px !important; font-size:10px !important; }
      #city-interface .city-notice { top:76px !important; left:6px !important; max-width:38vw !important; font-size:9px !important; }
    }
    @media (max-width:390px) {
      #city-interface .city-metric span { font-size:7px !important; }
      #city-interface .city-metric strong { font-size:9px !important; }
      #city-interface .city-action-copy b { font-size:7px !important; }
      #city-interface .city-actions > .city-primary-action { min-height:52px !important; }
    }
    @media (max-height:520px) and (orientation:landscape) {
      #city-interface { gap:4px !important; padding:5px !important; }
      #city-interface .city-topbar { padding:4px !important; }
      #city-interface .city-metric { padding:3px 5px !important; }
      #city-interface .city-actions > .city-primary-action { min-height:48px !important; }
      #city-interface .city-progression { max-height:24vh !important; }
      #city-interface .city-touch { bottom:58px !important; }
    }
  `;

  style.textContent += `
    .city-quest{position:relative;padding:9px 34px 9px 8px!important}
    .city-quest-help{position:absolute;right:7px;top:8px;width:22px;height:22px;border-radius:50%;border:1px solid #d8edff;background:#e8f4ff;color:#174b68;font-weight:900;cursor:pointer;line-height:18px}
    .city-mission-guide{position:absolute;inset:0;z-index:150;display:grid;place-items:center;padding:16px;background:#071827aa;backdrop-filter:blur(3px);pointer-events:auto}
    .city-mission-guide[hidden]{display:none}
    .city-guide-card{position:relative;width:min(520px,92vw);max-height:82%;overflow:auto;padding:22px;border:1px solid #c8e5f4;border-radius:18px;background:linear-gradient(155deg,#f7fbff,#dcecf4);color:#18364a;box-shadow:0 18px 60px #0008;direction:rtl}
    .city-guide-card h3{margin:0 32px 10px 0;color:#15516d;font-size:19px}
    .city-guide-card p{line-height:1.8;margin:8px 0 14px}
    .city-guide-card ol{padding-right:22px;line-height:2}
    .city-guide-close{position:absolute;left:12px;top:10px;width:32px;height:32px;border:0;border-radius:9px;background:#e3b1a9;color:#6e2424;font-size:22px;cursor:pointer}
    .city-guide-meta{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
    .city-guide-meta span{flex:1;min-width:120px;padding:9px;border-radius:10px;background:#d3e9ee}
    .city-build-group{margin:8px 0 14px;padding-bottom:6px;border-bottom:1px solid #ffffff22}
    .city-map-zoom{display:flex;align-items:center;justify-content:center;gap:10px;margin:6px 0}
    .city-map-zoom button{width:30px;height:28px;border:1px solid #ffffff55;border-radius:7px;background:#34745f;color:white;font-weight:900;cursor:pointer}
    .city-map-zoom span{font-size:11px;color:#e7f3f6}

    .city-build-group h4{margin:4px 0;color:#bde9d1;font-size:13px}
    .city-build-card{align-items:center}
    .city-build-card small{display:block;max-width:205px;line-height:1.7}
    @media(max-width:700px){.city-guide-card{padding:17px}.city-guide-card h3{font-size:16px}.city-guide-card ol{font-size:12px}}
  `;
  style.textContent += `
    /* ابزارهای بیشتر: پنل شناور مستقل از لایه‌های نقشه و رابط بازی */
    #city-interface .city-advanced-tools{position:relative!important;z-index:10000!important;isolation:isolate!important}
    #city-interface .city-advanced-body{position:fixed!important;z-index:2147483000!important;right:12px;bottom:12px;top:auto;width:min(460px,calc(100vw - 20px))!important;max-height:min(70vh,560px)!important;overflow:auto!important;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:12px!important;border:2px solid #9ed5e8!important;border-radius:16px!important;background:#102b3bf7!important;box-shadow:0 18px 48px #000b!important;overscroll-behavior:contain}
    #city-interface .city-advanced-body[hidden]{display:none!important}
    #city-interface .city-advanced-close{grid-column:1/-1!important;justify-self:end!important;min-height:34px!important;background:#8b3940!important}
    #city-interface .city-advanced-body button{min-width:0!important;white-space:normal!important;line-height:1.5!important}
    #city-interface .city-actions{z-index:1000!important;overflow:visible!important}
    #city-interface .city-advanced-tools:not([open]) .city-advanced-body{display:none!important}
    #city-interface .city-advanced-tools[open] .city-advanced-body{display:grid!important}
    #city-interface .city-tree-planting-hint{position:absolute;left:50%;bottom:18%;transform:translateX(-50%);z-index:60}
    #city-interface .city-actions .city-primary-action:active,#city-interface .city-advanced-body button:active{filter:brightness(1.2);transform:translateY(1px)}
    @media(max-width:700px){
      #city-interface .city-advanced-body{right:8px!important;left:8px!important;width:auto!important;bottom:calc(8px + env(safe-area-inset-bottom))!important;max-height:62dvh!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;padding:10px!important}
      #city-interface .city-advanced-body button{min-height:42px!important;font-size:11px!important}
      #city-interface .city-actions{overflow:visible!important}
    }
  `;


  style.textContent += `
    /* Final city presentation: clean scene, compact HUD and a reliably anchored tools popup. */
    #city-interface {
      overflow:hidden !important;
      background:transparent !important;
      isolation:isolate !important;
    }
    #city-interface .city-topbar {
      position:absolute !important;
      top:max(10px,env(safe-area-inset-top)) !important;
      left:12px !important; right:12px !important;
      width:auto !important; max-width:none !important;
      min-height:0 !important;
      display:flex !important; align-items:center !important;
      padding:7px 10px !important; gap:10px !important;
      border-radius:14px !important;
      background:linear-gradient(110deg,rgba(8,29,43,.88),rgba(17,61,68,.82)) !important;
      box-shadow:0 6px 22px rgba(0,0,0,.24),inset 0 1px rgba(255,255,255,.12) !important;
      backdrop-filter:blur(8px) !important;
      pointer-events:auto !important;
    }
    #city-interface .city-brand { display:none !important; }
    #city-interface .city-metrics {
      display:grid !important; grid-template-columns:repeat(5,minmax(78px,1fr)) !important;
      flex:1 1 auto !important; width:auto !important; min-width:0 !important; gap:6px !important;
    }
    #city-interface .city-metric {
      min-width:0 !important; padding:5px 7px !important;
      background:rgba(255,255,255,.075) !important;
      border:1px solid rgba(255,255,255,.13) !important;
      border-radius:9px !important;
    }
    #city-interface .city-metric:nth-child(n+6) { display:none !important; }
    #city-interface .city-metric span { font-size:10px !important; }
    #city-interface .city-metric strong { font-size:13px !important; }
    #city-interface .city-save-controls { display:none !important; }

    #city-interface .city-actions {
      position:absolute !important;
      top:auto !important; right:50% !important; left:auto !important;
      bottom:max(10px,env(safe-area-inset-bottom)) !important;
      transform:translateX(50%) !important;
      display:grid !important;
      grid-template-columns:repeat(5,minmax(0,1fr)) minmax(112px,.85fr) !important;
      width:min(820px,calc(100% - 28px)) !important;
      max-width:820px !important; max-height:none !important;
      gap:7px !important; padding:7px !important;
      border:1px solid rgba(215,239,238,.20) !important;
      border-radius:15px !important;
      background:rgba(7,25,37,.78) !important;
      box-shadow:0 8px 26px rgba(0,0,0,.23) !important;
      backdrop-filter:blur(9px) !important;
      overflow:visible !important;
      z-index:42 !important;
    }
    #city-interface .city-actions > .city-primary-action {
      min-width:0 !important; min-height:54px !important;
      padding:6px 8px !important; gap:6px !important;
      border-radius:10px !important; box-shadow:0 2px 0 rgba(0,0,0,.22) !important;
    }
    #city-interface .city-action-icon { font-size:23px !important; }
    #city-interface .city-action-copy b { font-size:10px !important; }
    #city-interface .city-action-copy small { font-size:9px !important; }
    #city-interface .city-advanced-tools { min-width:0 !important; width:100% !important; }
    #city-interface .city-advanced-tools summary {
      min-height:54px !important; height:100% !important;
      border-radius:10px !important; font-size:11px !important;
    }
    #city-interface .city-advanced-body {
      position:fixed !important;
      top:auto !important; right:14px !important; left:auto !important;
      bottom:86px !important;
      width:min(390px,calc(100vw - 28px)) !important;
      max-height:min(66vh,540px) !important;
      display:none !important;
      grid-template-columns:repeat(2,minmax(0,1fr)) !important;
      overflow:auto !important; overscroll-behavior:contain !important;
      z-index:2147483000 !important;
      background:linear-gradient(145deg,rgba(14,48,62,.99),rgba(6,25,38,.99)) !important;
    }
    #city-interface .city-advanced-tools[open] .city-advanced-body { display:grid !important; }
    #city-interface .city-advanced-body .city-save-controls {
      display:flex !important; grid-column:1/-1 !important;
      flex-wrap:wrap !important; gap:6px !important; width:100% !important;
    }
    #city-interface .city-advanced-body .city-save-controls button {
      flex:1 1 42% !important; min-height:40px !important;
      font-size:11px !important; white-space:normal !important;
    }
    #city-interface .city-advanced-close { grid-column:1/-1 !important; }
    #city-interface .city-progression {
      display:none !important; top:82px !important; right:12px !important;
      left:auto !important; width:min(270px,calc(100vw - 24px)) !important;
      max-height:48vh !important; overflow:auto !important; z-index:48 !important;
    }
    #city-interface .city-progression.city-progression-open { display:block !important; }
    #city-interface .city-progression-toggle {
      display:block !important; top:82px !important; right:12px !important;
      left:auto !important; z-index:49 !important;
    }
    #city-interface .city-help { display:none !important; }
    #city-interface .city-notice {
      top:82px !important; left:12px !important; right:auto !important;
      max-width:min(300px,34vw) !important; font-size:10px !important;
    }

    @media (max-width:760px), (hover:none) and (pointer:coarse) {
      #city-interface .city-topbar {
        top:max(5px,env(safe-area-inset-top)) !important;
        left:6px !important; right:6px !important;
        padding:4px 5px !important; gap:3px !important;
      }
      #city-interface .city-metrics {
        grid-template-columns:repeat(3,minmax(0,1fr)) !important;
        gap:3px !important;
      }
      #city-interface .city-metric { padding:3px 4px !important; }
      #city-interface .city-metric:nth-child(n+4) { display:none !important; }
      #city-interface .city-metric span { font-size:8px !important; }
      #city-interface .city-metric strong { font-size:10px !important; }
      #city-interface .city-actions {
        bottom:max(6px,env(safe-area-inset-bottom)) !important;
        width:min(286px,calc(100% - 112px)) !important;
        min-width:220px !important;
        grid-template-columns:repeat(5,minmax(0,1fr)) !important;
        gap:3px !important; padding:4px !important;
        border-radius:12px !important;
      }
      #city-interface .city-actions > .city-primary-action {
        min-height:40px !important; height:40px !important;
        padding:3px !important; flex-direction:column !important;
        justify-content:center !important; gap:0 !important;
      }
      #city-interface .city-action-icon { font-size:18px !important; }
      #city-interface .city-action-copy { display:none !important; }
      #city-interface .city-advanced-tools { grid-column:auto !important; }
      #city-interface .city-advanced-tools summary {
        min-height:40px !important; height:40px !important;
        padding:3px !important; font-size:8px !important;
      }
      #city-interface .city-advanced-body {
        top:auto !important; right:7px !important; left:7px !important;
        bottom:calc(54px + env(safe-area-inset-bottom)) !important;
        width:auto !important; max-height:58dvh !important;
        grid-template-columns:repeat(2,minmax(0,1fr)) !important;
      }
      #city-interface .city-progression-toggle {
        top:calc(78px + env(safe-area-inset-top)) !important;
        right:7px !important; padding:6px 9px !important;
        min-height:32px !important; font-size:10px !important;
      }
      #city-interface .city-progression {
        top:calc(116px + env(safe-area-inset-top)) !important;
        right:7px !important; width:min(250px,82vw) !important;
        max-height:42dvh !important;
      }
      #city-interface .city-notice {
        top:calc(78px + env(safe-area-inset-top)) !important;
        left:7px !important; max-width:42vw !important;
        padding:5px 7px !important; font-size:8px !important;
      }
      #city-interface .city-touch {
        bottom:max(8px,env(safe-area-inset-bottom)) !important;
        left:7px !important; right:7px !important;
        z-index:2147482000 !important;
      }
    }
    @media (max-width:420px) {
      #city-interface .city-actions { width:calc(100% - 104px) !important; min-width:0 !important; }
      #city-interface .city-advanced-tools summary { font-size:7px !important; }
    }
    @media (max-height:500px) and (orientation:landscape) {
      #city-interface .city-topbar { padding:3px 5px !important; }
      #city-interface .city-metric { padding:2px 4px !important; }
      #city-interface .city-metric span { font-size:7px !important; }
      #city-interface .city-metric strong { font-size:9px !important; }
      #city-interface .city-actions { bottom:4px !important; }
      #city-interface .city-actions > .city-primary-action,
      #city-interface .city-advanced-tools summary { min-height:36px !important; height:36px !important; }
      #city-interface .city-advanced-body { bottom:46px !important; max-height:60dvh !important; }
    }
  `;

  document.head.appendChild(style);

  const fa = (n) => new Intl.NumberFormat("fa-IR").format(Math.round(n));
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const setMessage = (message) => { city.message = message; city.messageTime = 4; $("city-message").textContent = message; };

  function loadCity() {
    try {
      const raw = localStorage.getItem("minecraft2d-city-save-v2") || localStorage.getItem("minecraft2d-city-save-v1");
      if (!raw) return;
      const s = JSON.parse(raw);
      if (!s || ![1,2,3,4,5,6].includes(s.version)) return;
      city.x = clamp(Number(s.x) || 150, 40, 11920);
      city.air = clamp(Number.isFinite(Number(s.air)) ? Number(s.air) : 58, 0, 100);
      city.citizenHealth = clamp(Number.isFinite(Number(s.citizenHealth)) ? Number(s.citizenHealth) : 68, 0, 100);
      city.happiness = clamp(Number.isFinite(Number(s.happiness)) ? Number(s.happiness) : 55, 0, 100);
      city.budget = clamp(Number.isFinite(Number(s.budget)) ? Number(s.budget) : 100, 0, 999999);
      city.factoryFault=s.factoryFault===true; city.factoryOn = s.factoryOn !== false; city.factoryStates=s.factoryStates&&typeof s.factoryStates==="object"?s.factoryStates:Object.fromEntries([2860,3160,3460,9250,10100].map(x=>[String(x),s.factoryOn!==false])); city.factoryMissions=s.factoryMissions&&typeof s.factoryMissions==="object"?s.factoryMissions:{};
      city.plantedTrees = clamp(Number(s.plantedTrees) || 0, 0, 100000);
      city.plantedTreePositions = Array.isArray(s.plantedTreePositions) ? s.plantedTreePositions.slice(0,100000) : [];
      city.treeGrowth = Array.from({length:city.plantedTrees},(_,i)=>({age:5,x:city.plantedTreePositions[i] ?? (220+i*215)}));
      city.stationBuilt = s.stationBuilt === true; city.stationX = Number(s.stationX)||1900;
      city.trafficAdded = clamp(Number(s.trafficAdded) || 0, 0, 18);
      city.bus = city.stationBuilt ? {x:city.stationX-120,phase:0,stopTime:0} : null;
      city.eventStarted = s.eventStarted === true;
      city.startAir = clamp(Number(s.startAir) || 70, 0, 100);
      city.startCars = clamp(Number(s.startCars) || 0, 0, 30);
      city.baselineSet = s.baselineSet === true;
      city.coinsEarned = Math.max(0, Number(s.coinsEarned)||0);
      city.trashPositions=Array.isArray(s.trashPositions)?s.trashPositions.slice(0,120):city.trashPositions;
      city.trashCollected = clamp(Number(s.trashCollected)||0,0,city.trashPositions.length);
      city.trashCollectedFlags = Array.isArray(s.trashCollectedFlags)?s.trashCollectedFlags.slice(0,city.trashPositions.length):Array(city.trashCollected).fill(true).concat(Array(Math.max(0,city.trashPositions.length-city.trashCollected)).fill(false));
      city.missions = {...city.missions, ...(s.missions||{})};
      city.cleanCity=clamp(Number(s.cleanCity)||72,0,100);city.education=clamp(Number(s.education)||20,0,100);city.security=clamp(Number(s.security)||30,0,100);city.sickCitizens=Math.max(0,Number(s.sickCitizens)||3);city.sicknessClock=0;city.citizenLitterCount=Math.max(0,Number(s.citizenLitterCount)||0);city.binCapacity=Math.max(0,Number(s.binCapacity)||0);city.binFill=Math.max(0,Number(s.binFill)||0);
      city.daySeconds = Math.max(0, Number(s.daySeconds)||0);
      city.dayNumber = Math.max(1, Number(s.dayNumber)||1);
      city.weather=s.weather||"آفتابی";city.windSpeed=Number(s.windSpeed)||14;city.windDirection=s.windDirection===-1?-1:1;city.weatherClock=Number(s.weatherClock)||0;
      city.level=Math.max(1,Math.min(10,Number(s.level)||1));city.xp=Math.max(0,Number(s.xp)||0);city.xpTotal=Math.max(0,Number(s.xpTotal)||0);city.buildingSequence=Math.max(Number(s.buildingSequence)||0,...(Array.isArray(s.buildings)?s.buildings.map(b=>Number(String(b.instanceId||'').replace(/\D/g,''))||0):[]));
      city.claimedLevelRewards=Array.isArray(s.claimedLevelRewards)?s.claimedLevelRewards:[];city.claimedMissions=s.claimedMissions||{};city.buildings=Array.isArray(s.buildings)?s.buildings.filter(b=>b.id!=="solar"):[];city.unlockedDistricts=Array.isArray(s.unlockedDistricts)?s.unlockedDistricts.filter(d=>d!=="energy"):["residential"];city.event=s.event&&typeof s.event==="object"?s.event:null;
      const earnedDistricts=CITY_LEVELS.slice(0,city.level).map(level=>level.district);
      city.unlockedDistricts=[...new Set([...city.unlockedDistricts,...earnedDistricts])];
      city.recycled=Math.max(0,Number(s.recycled)||0);city.specialCompleted=Math.max(0,Number(s.specialCompleted)||0);
      city.factoryFilterLevel=clamp(Number(s.factoryFilterLevel)||0,0,3);
      city.gameEnded = false; city.winTimer = 0;
    } catch (e) { console.warn("City save could not be loaded", e); }
  }
  function saveCity() {
    try {
      localStorage.setItem("minecraft2d-city-save-v2", JSON.stringify({version:6,x:city.x,air:city.air,citizenHealth:city.citizenHealth,happiness:city.happiness,budget:city.budget,factoryOn:city.factoryOn,factoryFault:city.factoryFault,factoryStates:city.factoryStates,factoryMissions:city.factoryMissions,plantedTrees:city.plantedTrees,plantedTreePositions:city.plantedTreePositions,stationBuilt:city.stationBuilt,stationX:city.stationX,trafficAdded:city.trafficAdded,eventStarted:city.eventStarted,startAir:city.startAir,startCars:city.startCars,baselineSet:city.baselineSet,coinsEarned:city.coinsEarned,trashCollected:city.trashCollected,trashPositions:city.trashPositions,trashCollectedFlags:city.trashCollectedFlags||[],missions:city.missions,daySeconds:city.daySeconds,dayNumber:city.dayNumber,weather:city.weather,windSpeed:city.windSpeed,windDirection:city.windDirection,weatherClock:city.weatherClock,level:city.level,xp:city.xp,xpTotal:city.xpTotal,buildingSequence:city.buildingSequence,claimedLevelRewards:city.claimedLevelRewards||[],claimedMissions:city.claimedMissions||{},buildings:city.buildings||[],cleanCity:city.cleanCity,education:city.education,security:city.security,sickCitizens:city.sickCitizens,citizenLitterCount:city.citizenLitterCount,binCapacity:city.binCapacity,binFill:city.binFill,unlockedDistricts:city.unlockedDistricts||["residential"],event:city.event||null,recycled:city.recycled||0,specialCompleted:city.specialCompleted||0,factoryFilterLevel:city.factoryFilterLevel}));
    } catch (e) { setMessage("ذخیرهٔ شهر در این مرورگر ممکن نشد."); }
  }
  function earnCoins(amount, reason) {
    city.budget += amount; city.coinsEarned += amount;
    setMessage(`${reason} · ${fa(amount)} سکه جایزه گرفتی.`);
    saveCity(); updateMetrics();
  }
  function updateMissionStatus() {
    const left = city.trashPositions.length-city.trashCollected;
    const el=$("city-mission-status");
    if(el) el.textContent=`📋 مأموریت‌ها: زباله ${fa(city.trashCollected)}/${fa(city.trashPositions.length)} | ۵ زباله: ${city.missions.trash5?"✓":"+۲۵ سکه"} | ۲۰ زباله: ${city.missions.trash20?"✓":"+۷۵ سکه"} | درخت اول: ${city.missions.firstTree?"✓":"+۱۰ سکه"} | ۳ درخت: ${city.missions.trees3?"✓":"+۳۰ سکه"} | هوای پاک: ${city.missions.airTarget?"✓":"+۱۵ سکه در هوای ۷۵"} | آزمون: ${city.missions.quiz?"✓":"+۱۰ سکه"} · ${left?"به زباله نزدیک شو و دکمهٔ جمع‌آوری را بزن":"همه زباله‌ها جمع شد ✓"}`;
    const clean=$("city-clean-air-button");
    if(clean){clean.disabled=!city.eventStarted||city.missions.cleanAir;clean.textContent=city.missions.cleanAir?"پاک‌سازی هوا انجام شد ✓":"پاک‌سازی هوا · مأموریت +۱۵";}
    city.factoryOn=FACTORY_LOCATIONS.some(x=>city.factoryStates?.[String(x)]!==false);
    const factory=$("city-factory-button");
    if(factory){const label=factory.querySelector(".city-action-copy b");if(label)label.textContent=city.factoryOn?"مدیریت کارخانه‌ها":"کارخانه‌ها خاموش‌اند";else factory.textContent=city.factoryOn?"خاموش‌کردن کارخانه‌ها":"روشن‌کردن کارخانه‌ها";factory.setAttribute("aria-pressed",String(!city.factoryOn));}
  }
  function showCityNotice(message, severity="good") {
    const el=$("city-notice"); if(!el)return;
    el.textContent=message;el.dataset.severity=severity;el.hidden=false;
    el.classList.remove("city-notice-show");void el.offsetWidth;el.classList.add("city-notice-show");
    clearTimeout(showCityNotice.timer);showCityNotice.timer=setTimeout(()=>{el.hidden=true;},4200);
  }
  function isCityTouchDevice(){return !!(window.matchMedia("(pointer: coarse)").matches||window.matchMedia("(hover: none)").matches||(navigator.maxTouchPoints||0)>0);}
  function nearestTrashIndex() {
    let index=-1,distance=Infinity;
    city.trashPositions.forEach((x,i)=>{if(city.trashCollectedFlags?.[i])return;const d=Math.abs(x-city.x);if(d<distance){distance=d;index=i;}});
    return distance<=105?index:-1;
  }
  const TRASH_TYPES=[{type:'plastic',name:'بطری پلاستیکی',icon:'🧴'},{type:'metal',name:'قوطی فلزی',icon:'🥫'},{type:'paper',name:'کاغذ باطله',icon:'📄'},{type:'plastic',name:'کیسه پلاستیکی',icon:'🛍️'},{type:'organic',name:'پوست میوه',icon:'🍌'},{type:'glass',name:'بطری شیشه‌ای',icon:'🍾'},{type:'dry',name:'زباله خشک',icon:'🗑️'}];
  function collectTrash() {
    if(!city.active)return;
    const idx=nearestTrashIndex();
    if(idx<0){setMessage('برای جمع‌آوری، به زباله نزدیک شو و دکمهٔ جمع‌آوری را بزن.');return;}
    if(city.trashCollectedFlags?.[idx])return;
    const item=TRASH_TYPES[idx%TRASH_TYPES.length];city.trashMini={index:idx,type:item.type,name:item.name};
    $('trash-game-item').textContent=`${item.name} را در سطل مناسب قرار بده.`;
    $('trash-game-icon').textContent=item.icon;
    $('trash-game-feedback').textContent='یک سطل را انتخاب کن؛ اگر اشتباه باشد راهنمایی می‌شوی و می‌توانی دوباره تلاش کنی.';
    $('city-trash-game').hidden=false;
  }
  function finishTrashSort(selectedBin){
    const mini=city.trashMini;if(!mini)return;
    if(selectedBin!==mini.type){
      const binNames={plastic:'پلاستیک',paper:'کاغذ',metal:'فلز',organic:'پسماند تر',glass:'شیشه',dry:'پسماند خشک'};
      $('trash-game-feedback').textContent=`این سطل مناسب نیست. ${mini.name} باید داخل سطل «${binNames[mini.type]||'مناسب'}» قرار بگیرد. امتیازی کم نمی‌شود؛ دوباره تلاش کن.`;
      city.trashMini.mistakes=(city.trashMini.mistakes||0)+1;return;
    }
    const idx=mini.index;if(city.trashCollectedFlags?.[idx]){$('city-trash-game').hidden=true;return;}
    city.trashCollectedFlags=city.trashCollectedFlags||[];city.trashCollectedFlags[idx]=true;city.trashCollected++;city.trashSortCount++;
    city.cleanCity=clamp((city.cleanCity||70)+1.1,0,100);city.happiness=clamp(city.happiness+.25,0,100);
    city.focusEffect={x:city.trashPositions[idx],until:performance.now()+1100,label:'زباله تفکیک و جمع‌آوری شد'};
    const reward=mini.type==='plastic'||mini.type==='metal'?7:5;
    city.budget+=reward;city.coinsEarned+=reward;city.recycled=(city.recycled||0)+1;
    cityAddXP(5,'جمع‌آوری و تفکیک زباله');
    $('trash-game-feedback').textContent=`آفرین! +${fa(reward)} سکه و ۵ XP · پاکیزگی شهر افزایش یافت.`;
    if(city.trashCollected===5&&!city.missions.trash5){city.missions.trash5=true;city.budget+=25;city.coinsEarned+=25;cityAddXP(15,'ماموریت پاک‌سازی ۵ زباله');}
    if(city.trashCollected===20&&!city.missions.trash20){city.missions.trash20=true;city.budget+=75;city.coinsEarned+=75;cityAddXP(25,'ماموریت پاک‌سازی ۲۰ زباله');}
    saveCity();updateMetrics();updateMissionStatus();render();city.trashMini=null;
    setTimeout(()=>{$('city-trash-game').hidden=true;},850);
  }
  function updateMetrics() {
    $("city-air").textContent = `${fa(city.air)} / ۱۰۰`;
    const pollution=clamp(100-city.air,0,100);
    const airStatus=city.air>=80?"پاک":city.air>=60?"قابل قبول":city.air>=40?"متوسط":city.air>=20?"ناسالم":"خطرناک";
    const airStatusEl=$("city-air-status");if(airStatusEl)airStatusEl.textContent=airStatus;
    if(panel) panel.dataset.airBand=city.air>=75?"clean":city.air>=45?"moderate":"heavy";
    const pollutionValue=$("city-pollution");if(pollutionValue)pollutionValue.textContent=`${fa(Math.round(pollution))}٪`;
    const pollutionBar=$("city-pollution-bar");if(pollutionBar){pollutionBar.style.width=`${pollution}%`;pollutionBar.style.background=pollution>=80?"#e35e57":pollution>=55?"#e6a14e":pollution>=30?"#e5cf65":"#7ed18d";}
    const airStatusColor=city.air<20?"#ef7770":city.air<40?"#e99a5c":city.air<60?"#e8c66a":"#8ed66e";if(airStatusEl)airStatusEl.style.color=airStatusColor;
    const activeFactories=FACTORY_LOCATIONS.filter(x=>city.factoryStates?.[String(x)]!==false).length;const factoriesMetric=$("city-factories");if(factoriesMetric)factoriesMetric.textContent=`${fa(activeFactories)} فعال`;
    $("city-health").textContent = `${fa(city.citizenHealth)} / ۱۰۰`;
    if($("city-happiness"))$("city-happiness").textContent=`${fa(city.happiness)}٪`;
    $("city-budget").textContent = `${fa(city.budget)} سکه`;

    if($("city-daytime")){const totalMinutes=Math.floor((city.daySeconds/city.dayLength)*1440)%1440;const hh=String(Math.floor(totalMinutes/60)).padStart(2,"0");const mm=String(totalMinutes%60).padStart(2,"0");const phaseName=dayPhase(totalMinutes).label;$("city-daytime").textContent=`${hh}:${mm} · ${phaseName} · روز ${fa(city.dayNumber)}`;}
    $("city-traffic").textContent = `${fa(city.cars.length)} خودرو`;
    if($("city-weather"))$("city-weather").textContent=city.weather;
    if($("city-wind"))$("city-wind").textContent=`${fa(Math.round(city.windSpeed))} · ${city.windDirection>0?"→":"←"}`;
    updateMissionStatus();
    const eventStatus=$("city-event-status");
    if(eventStatus&&!city.event)eventStatus.textContent="فعلاً بحران فعالی وجود ندارد.";
    if(eventStatus&&city.event)eventStatus.textContent=`⚠️ ${city.event.name}: ${city.event.description} · ${Math.max(0,Math.ceil(city.event.timeLeft))} ثانیه`;
    $("city-air-bar").style.width = `${city.air}%`;
    $("city-health-bar").style.width = `${city.citizenHealth}%`;
    if($("city-happiness-bar"))$("city-happiness-bar").style.width=`${city.happiness}%`;
    $("city-air-bar").style.background = city.air < 40 ? "#ef7770" : city.air < 65 ? "#e9bd65" : "#8ed66e";
    $("city-health-bar").style.background = city.citizenHealth < 40 ? "#ef7770" : "#8ed66e";
    {const treeLabel=$("city-tree-button").querySelector(".city-action-copy b");if(treeLabel)treeLabel.textContent=`کاشت درخت · ${fa(city.plantedTrees)} عدد`;else $("city-tree-button").textContent = `کاشت درخت (۲۰ سکه) · ${fa(city.plantedTrees)} کاشته‌شده`; }
    {const stationLabel=$("city-station-button").querySelector(".city-action-copy b");if(stationLabel)stationLabel.textContent=city.stationBuilt?"ایستگاه ساخته شد ✓":"حمل‌ونقل عمومی";else $("city-station-button").textContent = city.stationBuilt ? "ایستگاه حمل‌ونقل ساخته شد ✓" : "ساخت ایستگاه حمل‌ونقل (۴۰ سکه)";}
    $("city-station-button").disabled = city.stationBuilt || city.budget < 40;
    $("city-traffic-button").disabled = city.eventStarted || city.trafficAdded >= 18;
    $("city-traffic-button").textContent = city.eventStarted ? "🚗 رویداد ترافیک آغاز شد ✓" : "شروع رویداد افزایش ترافیک";
    $("city-tree-button").disabled = city.budget < 20;
    const filterButton=$("city-filter-button");if(filterButton){filterButton.textContent=`♻️ ارتقای فیلتر دود · سطح ${fa(city.factoryFilterLevel)}/۳ · ${fa(60+city.factoryFilterLevel*40)} سکه`;filterButton.disabled=city.factoryFilterLevel>=3||city.budget<60+city.factoryFilterLevel*40;}
    $("city-station-button").disabled = !city.eventStarted || city.stationBuilt || city.budget < 40;
    $("city-report-button").disabled = !city.eventStarted;
    const recycleButton=$("city-recycle-button");
    if(recycleButton){
      const hasCenter=(city.buildings||[]).some(b=>b.id==="recycling");
      recycleButton.disabled=!hasCenter||city.trashCollected<=(city.recycled||0);
      recycleButton.textContent=`♻️ بازیافت زباله‌ها · ${fa(city.recycled||0)}/${fa(city.trashCollected)}`;
    }
    const eventButton=$("city-event-button");
    if(eventButton)eventButton.disabled=!!city.event;
    const resolveButton=$("city-resolve-event-button");
    if(resolveButton)resolveButton.disabled=!city.event;
    checkMissionRewards();
  }

  function resize() {
    const rect = shell.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    city.width = rect.width; city.height = rect.height;
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    city.ground = Math.round(city.height * .62);
    if (city.y === 0) city.y = city.ground - 62;
    render();
  }
  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
  function drawTree(x, base, scale=1) {
    // سایهٔ نرم و تنهٔ چندبخشی
    ctx.fillStyle="#17252b38";ctx.beginPath();ctx.ellipse(x,base+2,22*scale,5*scale,0,0,Math.PI*2);ctx.fill();
    rect(x-5*scale,base-39*scale,10*scale,39*scale,"#70452e");
    rect(x-2*scale,base-36*scale,3*scale,33*scale,"#98643d");
    // تاج درخت با لایه‌های پیکسلی
    rect(x-20*scale,base-64*scale,40*scale,27*scale,"#287447");
    rect(x-27*scale,base-55*scale,54*scale,19*scale,"#368b4e");
    rect(x-17*scale,base-78*scale,34*scale,20*scale,"#429d55");
    rect(x-9*scale,base-72*scale,8*scale,7*scale,"#75bd63");
    rect(x+8*scale,base-57*scale,8*scale,7*scale,"#75bd63");
    rect(x-15*scale,base-45*scale,9*scale,6*scale,"#4ba45a");
  }

  function drawHouse(x, ground, variant=0) {
    const w=126,h=91;
    const palettes=[
      {wall:"#e8d1a9",roof:"#a94f43",trim:"#704b39"},
      {wall:"#c9dce0",roof:"#527c91",trim:"#425c69"},
      {wall:"#e4c3a2",roof:"#8c5b49",trim:"#674333"}
    ];
    const p=palettes[variant%palettes.length];
    // سایه و پیِ ساختمان
    ctx.fillStyle="#17252b42";ctx.beginPath();ctx.ellipse(x+w/2,ground+3,78,8,0,0,Math.PI*2);ctx.fill();
    rect(x-5,ground-7,w+10,8,"#817f70");
    // دیوار و قاب‌ها
    rect(x,ground-h,w,h,p.wall);
    rect(x+5,ground-h+5,w-10,h-10,"#ffffff18");
    rect(x-5,ground-h-7,w+10,9,p.trim);
    // سقف شیروانی با لبه‌های پیکسلی
    ctx.fillStyle=p.roof;ctx.beginPath();ctx.moveTo(x-12,ground-h-6);ctx.lineTo(x+w/2,ground-h-48);ctx.lineTo(x+w+12,ground-h-6);ctx.closePath();ctx.fill();
    rect(x+13,ground-h-10,w-26,5,p.trim);
    // پنجره‌ها و قاب روشن
    for(const wx of [x+15,x+86]){
      rect(wx-3,ground-67,32,30,p.trim);rect(wx,ground-64,26,24,"#8fc8d8");
      rect(wx+12,ground-64,3,24,"#e8eee5");rect(wx,ground-53,26,3,"#e8eee5");
      rect(wx+3,ground-61,7,6,"#d8f0e8");
    }
    // در ورودی و پله
    rect(x+51,ground-49,27,49,p.trim);rect(x+55,ground-45,19,45,"#a8794f");
    rect(x+68,ground-25,4,4,"#f5d17a");rect(x+45,ground-5,39,5,"#c1b9a5");
    // گلدان کوچک کنار خانه
    rect(x+105,ground-18,11,11,"#b66b4e");rect(x+109,ground-30,4,13,"#39854a");
    rect(x+101,ground-29,7,6,"#4c9a55");rect(x+114,ground-32,7,6,"#4c9a55");
  }

  // چرخهٔ چراغ راهنمایی: قرمز، سبز و زرد؛ هر تقاطع اختلاف فاز کوچکی دارد.
  function trafficSignalState(worldX){
    const cycle=20, offset=([1200,3000,4400].indexOf(worldX)%3)*2.1;
    const t=((city.elapsed+offset)%cycle+cycle)%cycle;
    if(t<8)return 'red';
    if(t<17)return 'green';
    return 'yellow';
  }
  function drawTrafficSignal(sx,ground,worldX){
    const state=trafficSignalState(worldX), lamps=[['red',ground-139],['yellow',ground-119],['green',ground-99]];
    // پایه روی سطح آسفالت/پیاده‌رو می‌نشیند و بدنه کمی پایین‌تر از طرح قبلی است.
    rect(sx-3,ground-91,6,91,'#35434a');rect(sx-5,ground-5,10,5,'#253238');
    rect(sx-16,ground-158,32,68,'#202d33');rect(sx-13,ground-155,26,62,'#52616a');
    for(const [color,y] of lamps){
      const active=state===color;
      if(active){ctx.save();ctx.shadowColor=color==='red'?'#ff3030':color==='yellow'?'#ffd43b':'#36e879';ctx.shadowBlur=13;ctx.fillStyle=ctx.shadowColor;ctx.beginPath();ctx.arc(sx,y,9,0,Math.PI*2);ctx.fill();ctx.restore();}
      ctx.beginPath();ctx.arc(sx,y,6.5,0,Math.PI*2);
      ctx.fillStyle=active?(color==='red'?'#ff4545':color==='yellow'?'#ffd34d':'#42e982'):'#26343a';ctx.fill();
      ctx.strokeStyle='#182329';ctx.lineWidth=1.5;ctx.stroke();
    }
    ctx.fillStyle='#f7f4df';ctx.font='bold 9px NotoGame,Tahoma';ctx.textAlign='center';
    ctx.fillText(state==='red'?'ایست':state==='yellow'?'آماده':'حرکت',sx,ground-166);
  }

  function drawCar(car, ground) {
    const y=ground+51+car.lane*46, color=car.color;
    let x=car.x;
    ctx.save();
    if(car.direction<0){ctx.translate(x+86,0);ctx.scale(-1,1);x=0;}
    // خودروها در دو خط مجزا و با جهت ثابت حرکت می‌کنند.
    ctx.fillStyle="#10182066";ctx.beginPath();ctx.ellipse(x+43,y+38,46,6,0,0,Math.PI*2);ctx.fill();
    rect(x+2,y+13,82,21,"#26323a");
    rect(x,y+8,86,22,color);
    rect(x+15,y-7,55,20,color);
    rect(x+20,y-4,19,14,"#a9d9e8");rect(x+44,y-4,20,14,"#a9d9e8");
    rect(x+4,y+15,7,6,"#f8e6a1");rect(x+77,y+15,6,6,"#ed7768");
    rect(x+35,y+9,12,3,"#ffffff55");
    for(const wx of [x+19,x+67]){
      ctx.fillStyle="#17212a";ctx.beginPath();ctx.arc(wx,y+31,9,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#cbd5d9";ctx.beginPath();ctx.arc(wx,y+31,4,0,Math.PI*2);ctx.fill();
    }
    // دود اگزوز خودروها با حرکت خودروها در خیابان
    if(Math.abs(car.speed||82)>15){const puff=(city.elapsed*25+car.x)%24;ctx.fillStyle=`rgba(100,110,116,${.22-puff/150})`;ctx.beginPath();ctx.arc(x-8-puff*.25,y+13-puff*.2,3+puff*.12,0,Math.PI*2);ctx.fill();}
    ctx.restore();
  }

  function drawFactory(x, ground, worldX=x+city.camera) {
    const isOn=city.factoryStates?.[String(worldX)]!==false;
    const factoryIndex=Math.max(0,FACTORY_LOCATIONS.indexOf(worldX));
    // کارخانهٔ بلوکی با سالن، پنجره‌های صنعتی، دودکش و سایه
    ctx.fillStyle="#17252b66";ctx.beginPath();ctx.ellipse(x+105,ground+4,125,10,0,0,Math.PI*2);ctx.fill();
    rect(x+4,ground-112,204,112,["#596a73","#65766b","#6d687e","#6e747c","#596f78"][factoryIndex%5]);
    rect(x+12,ground-104,190,96,["#84939a","#8a9b83","#91899d","#9aa2a4","#839da2"][factoryIndex%5]);
    rect(x+12,ground-104,190,9,"#aab5b8");
    // بخش مرتفع کارخانه
    rect(x+24,ground-151,77,47,"#71838b");
    rect(x+30,ground-145,65,41,"#8c9ba0");
    // دودکش‌ها و لبه‌های فلزی
    rect(x+29,ground-190,28,87,"#4a5961");rect(x+25,ground-194,36,7,"#34434b");
    rect(x+145,ground-218,32,115,"#4a5961");rect(x+141,ground-222,40,7,"#34434b");
    rect(x+34,ground-181,18,4,"#aab5b8");rect(x+150,ground-209,22,4,"#aab5b8");
    // وضعیت دودکش: چراغ سبز/کهربایی و خروجی تیره در خاموشی.
    ctx.fillStyle=isOn?"#f6a64b":"#71818a";
    ctx.beginPath();ctx.arc(x+43,ground-191,4,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.arc(x+161,ground-219,4,0,Math.PI*2);ctx.fill();
    // پنجره‌های زرد روشن
    for(const wx of [x+19,x+58,x+112,x+157]){
      rect(wx,ground-82,25,26,"#465861");rect(wx+3,ground-79,19,20,isOn?"#f2c66f":"#9caeb0");
      rect(wx+11,ground-79,3,20,"#d6e0d9");
    }
    // در بزرگ و نوار هشدار
    rect(x+77,ground-47,47,47,"#46545c");rect(x+82,ground-42,37,42,"#62747b");
    rect(x+12,ground-8,190,8,"#45545b");
    for(let k=0;k<6;k++)rect(x+12+k*12,ground-12,6,4,k%2?"#e7bd58":"#303c42");
    // تابلو وضعیت اختصاصی هر واحد صنعتی
    rect(x+130,ground-101,60,15,isOn?"#8b4e2e":"#276b4a");
    ctx.fillStyle="#fff";ctx.font="bold 8px Tahoma";ctx.textAlign="center";ctx.fillText(isOn?"فعال":"خاموش",x+160,ground-90);
    if(isOn){
      const pulse=city.elapsed*1.6+factoryIndex;
      for(const [cx,cy,phase] of [[x+43,ground-194,0],[x+161,ground-222,1.7]]){
        // plumeٔ پیوستهٔ سبک؛ ذرات مستقل نیز در حلقهٔ شبیه‌سازی تولید می‌شوند.
        for(let puff=0;puff<3;puff++){
          const t=(city.elapsed*18+puff*19+phase*9)%58;
          const rise=t*.72,drift=Math.sin(city.elapsed*1.8+puff+phase)*5+t*.12;
          const radius=4+t*.105;
          ctx.fillStyle=`rgba(105,119,126,${Math.max(.035,.22-t*.0028)})`;
          ctx.beginPath();ctx.arc(cx+drift,cy-7-rise,radius,0,Math.PI*2);ctx.fill();
        }
        ctx.fillStyle=`rgba(215,224,225,${.42+.18*Math.sin(pulse)})`;ctx.beginPath();ctx.arc(cx,cy-5,5,0,Math.PI*2);ctx.fill();
      }
    }
  }

  function drawStation(x, ground) {
    // ایستگاه واقعی کنار پیاده‌رو با تابلو، نیمکت و سایه‌بان
    ctx.fillStyle="#17252b55";ctx.beginPath();ctx.ellipse(x+65,ground+43,82,7,0,0,Math.PI*2);ctx.fill();
    rect(x+4,ground-73,118,5,"#344b59");rect(x+9,ground-68,5,70,"#526b78");rect(x+112,ground-68,5,70,"#526b78");
    rect(x+14,ground-64,98,47,"#9ed2df55");rect(x+18,ground-60,90,39,"#bce5e855");
    rect(x+2,ground-79,122,9,"#287a9b");rect(x+42,ground-101,42,22,"#f4f0d8");
    rect(x+47,ground-96,32,12,"#2f718d");
    rect(x+26,ground-24,72,5,"#4a5961");rect(x+31,ground-19,5,17,"#4a5961");rect(x+88,ground-19,5,17,"#4a5961");
    rect(x+54,ground-56,20,27,"#e9f3ee");rect(x+58,ground-52,12,10,"#397b91");
  }
  function drawBus(bus, ground) {
    const x=bus.x;
    ctx.fillStyle="#17252b66";ctx.beginPath();ctx.ellipse(x+67,ground+43,76,7,0,0,Math.PI*2);ctx.fill();
    rect(x+4,ground+3,126,38,"#d6a92f");rect(x,ground+9,134,30,"#f0c84c");
    rect(x+12,ground+8,28,18,"#9ed6e5");rect(x+45,ground+8,28,18,"#9ed6e5");rect(x+78,ground+8,28,18,"#9ed6e5");
    rect(x+111,ground+11,14,28,"#344b59");rect(x+116,ground+15,5,17,"#9ed6e5");
    rect(x+4,ground+31,126,6,"#d28a2d");
    for(const wx of [27,105]){ctx.fillStyle="#26323a";ctx.beginPath();ctx.arc(x+wx,ground+40,9,0,Math.PI*2);ctx.fill();ctx.fillStyle="#dce4e7";ctx.beginPath();ctx.arc(x+wx,ground+40,4,0,Math.PI*2);ctx.fill();}
    rect(x+8,ground+12,4,5,"#fff1a8");
  }

  function drawCitizen(x,ground,shirt,index=0) {
    const mood=city.citizenHealth<38||city.air<28?"بیمار":city.happiness>=72?"خوشحال":city.happiness>=42?"معمولی":"ناراحت";
    // شهروند روی پیاده‌رو می‌ایستد؛ قدم‌زدن ظریف و بدون ورود به خیابان
    const step=Math.sin(city.elapsed*4+index)*2.2;
    const base=ground+42;
    ctx.fillStyle="#17252b38";ctx.beginPath();ctx.ellipse(x,base+2,13,4,0,0,Math.PI*2);ctx.fill();
    // پاها و کفش
    rect(x-6,base-17+step,5,15,"#34465b");rect(x+2,base-17-step,5,15,"#34465b");
    rect(x-8,base-3+step,8,4,"#26333d");rect(x+1,base-3-step,8,4,"#26333d");
    // تنه، دست‌ها و گردن
    rect(x-9,base-43,18,25,shirt);
    rect(x-13,base-39+step,5,18,"#e6b98d");rect(x+8,base-39-step,5,18,"#e6b98d");
    rect(x-4,base-48,8,7,"#d99f78");
    // سر و مو
    rect(x-9,base-66,18,19,"#e8b88f");rect(x-10,base-68,20,8,index%2?"#3b302d":"#5b4032");
    rect(x-10,base-61,4,8,index%2?"#3b302d":"#5b4032");
    rect(x+3,base-59,2,2,"#26343b");rect(x+6,base-53,2,2,"#a96e58");
    const sick=mood==="بیمار",happy=mood==="خوشحال";
    ctx.fillStyle=sick?"#a9b8c5":happy?"#a7f078":city.happiness>=42?"#f4d36e":"#f28a83";
    ctx.beginPath();ctx.arc(x,base-84,10,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#17313b";ctx.font="bold 12px NotoGame,Tahoma";ctx.textAlign="center";
    ctx.fillText(sick?"＋":happy?"☺":city.happiness>=42?"•":"☹",x,base-80);
    if(sick){ctx.fillStyle="#eaf4ff";ctx.font="10px NotoGame,Tahoma";ctx.fillText("بیمار",x,base-99);}
    // یقه و جیب
    rect(x-3,base-42,6,4,"#f0d7b4");rect(x+3,base-33,4,6,"#ffffff55");
  }

  const learningQuestions = [
    {q:"اگر باد از سمت کارخانه به محلهٔ مسکونی بوزد، محتمل‌ترین پیامد چیست؟",a:["آلودگی به سمت محله جابه‌جا می‌شود","آلودگی کاملاً ناپدید می‌شود","تعداد خودروها خودبه‌خود کم می‌شود","کیفیت هوا همیشه ۱۰۰ می‌شود"],correct:0},
    {q:"در یک روز بدون بارندگی، کدام تصمیم اثر پایدارتری بر کاهش آلودگی دارد؟",a:["افزایش خودروهای شخصی","گسترش حمل‌ونقل عمومی و فضای سبز","روشن‌کردن همهٔ کارخانه‌ها","جمع‌کردن ابرها"],correct:1},
    {q:"چرا ممکن است سلامت شهروندان با کمی تأخیر پس از بهترشدن هوا افزایش یابد؟",a:["بدن برای بازیابی به زمان نیاز دارد","باد ساعت شهر را متوقف می‌کند","درخت‌ها فوراً همهٔ بیماری‌ها را درمان می‌کنند","ترافیک دیگر وجود ندارد"],correct:0},
    {q:"اگر باد شدید باشد اما از سمت منطقهٔ آلوده به شهر بوزد، چه اتفاقی ممکن است رخ دهد؟",a:["آلودگی به بخش‌های دیگر شهر منتقل شود","آلودگی به آب تبدیل شود","همهٔ شهروندان خوشحال شوند","کارخانه‌ها خودکار خاموش شوند"],correct:0},
    {q:"برای حل هم‌زمان آلودگی و ترافیک، کدام ترکیب منطقی‌تر است؟",a:["اتوبوس بیشتر، مسیر پیاده و دوچرخه، درخت‌کاری","خودروهای بیشتر و خیابان باریک‌تر","خاموش‌کردن چراغ‌های راهنمایی","افزایش مصرف سوخت"],correct:0},
    {q:"وقتی هوا برای مدت طولانی آلوده بماند، کدام تغییر در شهروندان منطقی‌تر است؟",a:["افزایش احتمال بیماری و افت نشاط","افزایش قطعی شادی","بی‌اثرماندن کامل آلودگی","افزایش سلامت همه"],correct:0}
  ];
  const quizProgress = Object.create(null);
  function renderQuiz(targetId) {
    const target=$(targetId); if(!target)return;
    const index=quizProgress[targetId]||0, q=learningQuestions[index];
    const previous=quizProgress[targetId+"Answers"]||{};
    target.innerHTML=`<div class="city-quiz-question"><strong>${fa(index+1)}. ${q.q}</strong>${q.a.map((a,j)=>`<label class="city-quiz-option"><input type="radio" name="${targetId}-current" value="${j}" ${Number(previous[index])===j?"checked":""}> <span>${a}</span></label>`).join("")}</div><div class="city-quiz-nav"><button type="button" data-quiz-prev ${index===0?"disabled":""}>قبلی</button><span class="city-quiz-progress">سؤال ${fa(index+1)} از ${fa(learningQuestions.length)}</span><button type="button" data-quiz-next>${index===learningQuestions.length-1?"پایان سؤال‌ها":"سؤال بعدی ←"}</button></div>`;
    target.querySelectorAll('input[name="'+targetId+'-current"]').forEach(input=>input.addEventListener("change",()=>{const answers=quizProgress[targetId+"Answers"]||(quizProgress[targetId+"Answers"]={});answers[index]=Number(input.value);}));
    target.querySelector("[data-quiz-prev]")?.addEventListener("click",()=>{quizProgress[targetId]=Math.max(0,index-1);renderQuiz(targetId);});
    target.querySelector("[data-quiz-next]")?.addEventListener("click",()=>{const picked=target.querySelector('input[name="'+targetId+'-current"]:checked');const answers=quizProgress[targetId+"Answers"]||(quizProgress[targetId+"Answers"]={});if(picked)answers[index]=Number(picked.value);if(answers[index]===undefined){const result=$(targetId.replace("-questions","-result"));if(result)result.textContent="اول یکی از گزینه‌ها را انتخاب کن.";return;}if(index<learningQuestions.length-1){quizProgress[targetId]=index+1;renderQuiz(targetId);}else{const submit=targetId.includes("pre")?$("city-pre-quiz-submit"):$("city-post-quiz-submit");if(submit)submit.click();}});
  }
  function gradeQuiz(targetId) {
    const answers=quizProgress[targetId+"Answers"]||{};let score=0,answered=0;
    learningQuestions.forEach((q,i)=>{if(answers[i]!==undefined){answered++;if(Number(answers[i])===q.correct)score++;}});
    return {score,answered,total:learningQuestions.length};
  }
  function snapshotCity() {
    return {air:city.air,health:city.citizenHealth,happiness:city.happiness,cars:city.cars.length,trees:city.plantedTrees,budget:city.budget,trash:city.trashCollected,earned:city.coinsEarned};
  }
  function showReport() {
    saveCity();
    const before=city.scenarioBaseline || {air:city.startAir,health:80,cars:city.startCars,trees:0,budget:100};
    const after=snapshotCity();
    const report=$("city-report");
    const set=(id,value)=>$(id).textContent=value;
    set("report-air-before",`${fa(before.air)} / ۱۰۰`);set("report-air",`${fa(after.air)} / ۱۰۰`);
    set("report-health-before",`${fa(before.health)} / ۱۰۰`);set("report-health",`${fa(after.health)} / ۱۰۰`);
    set("report-happy-before",`${fa(before.happiness??55)}٪`);set("report-happy",`${fa(after.happiness)}٪`);
    set("report-traffic-before",`${fa(before.cars)} خودرو`);set("report-traffic",`${fa(after.cars)} خودرو`);
    set("report-trees-before",`${fa(before.trees)} درخت`);set("report-trees",`${fa(after.trees)} درخت`);
    set("report-budget-before",`${fa(before.budget)} سکه`);set("report-budget",`${fa(after.budget)} سکه`);
    set("report-trash-before",`${fa(before.trash||0)} عدد`);set("report-trash",`${fa(after.trash)} عدد`);
    set("report-earned-before",`${fa(before.earned||0)} سکه`);set("report-earned",`${fa(after.earned)} سکه`);
    const airChange=Math.round(after.air-before.air),healthChange=Math.round(after.health-before.health),happyChange=Math.round(after.happiness-(before.happiness??55)),carChange=after.cars-before.cars;
    const effects=[];
    effects.push(city.eventStarted?`رویداد ترافیک اجرا شد؛ تعداد خودروهای فعال ${carChange>0?"افزایش":carChange<0?"کاهش":"بدون تغییر"} ${fa(Math.abs(carChange))} دستگاه داشت.`:"رویداد افزایش ترافیک هنوز اجرا نشده است.");
    effects.push(city.stationBuilt?"ایستگاه ساخته شد و اتوبوس در مسیر شهر حرکت می‌کند؛ حمل‌ونقل عمومی بخشی از سفرها را پوشش می‌دهد.":"ایستگاه ساخته نشد؛ خودروها از راه حمل‌ونقل عمومی کاهش نیافتند.");
    effects.push(after.trees>before.trees?`${fa(after.trees-before.trees)} درخت کاشته شد و فضای سبز افزایش یافت.`:"در این دور درخت تازه‌ای کاشته نشد.");
    effects.push(`${fa(after.trash-(before.trash||0))} زباله جمع‌آوری و در مجموع ${fa(after.earned-(before.earned||0))} سکه از مأموریت‌ها کسب شد.`);
    effects.push(airChange>0?`کیفیت هوا ${fa(airChange)} واحد بهتر شد.`:airChange<0?`کیفیت هوا ${fa(-airChange)} واحد کاهش یافت؛ آلودگی ناشی از ترافیک و کارخانه‌ها بر شهر اثر گذاشت.`:"کیفیت هوا نسبت به شروع تغییر نکرد.");
    effects.push(happyChange>0?`نشاط مردم ${fa(happyChange)} درصد افزایش یافت و چهرهٔ شهروندان شادتر شد.`:happyChange<0?`نشاط مردم ${fa(-happyChange)} درصد کاهش یافت و شهروندان ناراحت‌تر شدند.`:"نشاط مردم تقریباً ثابت ماند.");
    effects.push(healthChange>0?`سلامت شهروندان ${fa(healthChange)} واحد بهتر شد.`:healthChange<0?`سلامت شهروندان ${fa(-healthChange)} واحد کاهش یافت.`:"شاخص سلامت شهروندان تقریباً ثابت ماند.");
    effects.push(`آب‌وهوای پایان بازی ${city.weather} بود و باد با سرعت ${fa(Math.round(city.windSpeed))} در جهت ${city.windDirection>0?"شرق":"غرب"} می‌وزید.`);
    $("city-report-effects").textContent=effects.join(" ");
    const improved=airChange>0&&healthChange>=0;
    $("city-report-summary").textContent=improved?"شهر بهبود پیدا کرد؛ تصمیم‌هایت به بهترشدن کیفیت هوا و رضایت مردم کمک کردند.":airChange<0?"کیفیت هوا افت کرده است؛ برای کنترل آلودگی باید ترافیک و منابع آلاینده را بهتر مدیریت کنی.":"وضعیت شهر تغییر زیادی نکرده است؛ برای مشاهدهٔ نتیجهٔ بهتر، راهکارها را با توجه به بودجه انتخاب کن.";
    const advice=[];
    if(after.cars>before.cars)advice.push("ترافیک را با حمل‌ونقل عمومی مدیریت کن.");
    if(after.trees<3)advice.push("برای گسترش فضای سبز، درخت بیشتری بکار.");
    if(city.factoryOn)advice.push("خاموش‌کردن کارخانه‌ها می‌تواند از آلودگی بیشتر جلوگیری کند.");
    if(!advice.length)advice.push("تصمیم‌هایت را ادامه بده و شاخص‌های شهر را زیر نظر بگیر.");
    $("city-report-advice").textContent=advice.join(" ");
    quizProgress["city-post-quiz-questions"]=0;quizProgress["city-post-quiz-questionsAnswers"]={};
    renderQuiz("city-post-quiz-questions");
    $("city-post-quiz-result").textContent="";
    report.hidden=false;
  }

  function setupCars() {
    // بازی با خیابان خلوت شروع می‌شود؛ خودروها فقط وقتی هوا آلوده شود ظاهر می‌شوند.
    city.cars = [];
    city.ambientTrafficClock = 0;
  }

  function updateAirDrivenTraffic(dt) {
    city.ambientTrafficClock += dt;
    const target = city.air <= 20 ? 7 : city.air <= 35 ? 5 : city.air <= 50 ? 3 : city.air <= 60 ? 1 : 0;
    const active = city.cars.filter(car => car.ambient === true).length;
    const interval = city.air <= 20 ? 7 : city.air <= 35 ? 11 : city.air <= 50 ? 17 : 24;
    if (city.ambientTrafficClock < interval) return;
    city.ambientTrafficClock = 0;
    if (active > target) {
      // با بهترشدن هوا، خودروهای زمینه‌ای به‌تدریج از شهر خارج می‌شوند.
      const index = city.cars.findIndex(car => car.ambient === true);
      if (index >= 0) {
        city.cars.splice(index, 1);
        setMessage("کیفیت هوا بهتر شده؛ بخشی از ترافیک شهر کاهش یافت.");
      }
      return;
    }
    if (active >= target) return;
    const lane = city.cars.length % 2;
    const direction = lane === 0 ? 1 : -1;
    const edge = direction > 0 ? Math.max(100, city.camera - 100) : Math.min(8900, city.camera + city.width + 100);
    const colors = ["#d95f54", "#4b83b7", "#e0b34e", "#4f9b79", "#8b75b8"];
    city.cars.push({x:edge,speed:direction*82,direction,lane,color:colors[city.cars.length%colors.length],width:86,ambient:true});
    setMessage("کیفیت هوا کاهش یافته؛ خودروها کم‌کم وارد خیابان می‌شوند.");
  }

  const CITY_EVENTS = [
    {id:"dust",name:"طوفان گردوغبار",description:"گردوغبار کیفیت هوا را کاهش می‌دهد.",cost:35,apply(){city.air=clamp(city.air-12,0,100);city.weather="گردوغبار";}},
    {id:"traffic",name:"بحران ترافیک",description:"خودروهای بیشتری وارد خیابان شده‌اند.",cost:45,apply(){for(let i=0;i<3;i++)city.cars.push({x:900+i*210,direction:i%2?1:-1,lane:i%2,speed:0,color:["#d77b52","#4b8db0","#d6b95d"][i]});}},
    {id:"factory",name:"خرابی فیلتر کارخانه",description:"فیلتر یکی از واحدهای صنعتی خراب شده و دود بیشتری منتشر می‌کند.",cost:55,apply(){city.air=clamp(city.air-9,0,100);city.factoryFault=true;}},
    {id:"festival",name:"جشنواره محیط‌زیستی",description:"فرصتی برای افزایش رضایت مردم؛ برای برگزاری آن هزینه کن.",cost:25,apply(){city.happiness=clamp(city.happiness+4,0,100);}}
  ];
  function startCityEvent(){
    if(city.event){setMessage("ابتدا بحران فعلی را مدیریت کن.");return;}
    const pool=CITY_EVENTS.filter(e=>e.id!=="festival"||city.level>=2);
    const def=pool[Math.floor(Math.random()*pool.length)];
    def.apply();
    city.event={id:def.id,name:def.name,description:def.description,cost:def.cost,timeLeft:55};
    const status=$("city-event-status");if(status)status.textContent=`⚠️ ${def.name}: ${def.description} زمان باقی‌مانده: ۵۵ ثانیه · هزینهٔ حل: ${fa(def.cost)} سکه`;
    $("city-resolve-event-button").disabled=false;
    setMessage(`رویداد جدید: ${def.name}؛ برای جلوگیری از جریمه، بحران را مدیریت کن.`);
    saveCity();updateMetrics();render();
  }
  function resolveCityEvent(){
    if(!city.event)return;
    if(city.budget<city.event.cost){setMessage(`برای مدیریت بحران ${fa(city.event.cost)} سکه لازم است.`);return;}
    const resolved=city.event;
    city.budget-=resolved.cost;
    if(resolved.id==="dust"){city.air=clamp(city.air+9,0,100);city.weather="ابری";}
    if(resolved.id==="traffic"){city.cars=city.cars.slice(0,Math.max(2,city.cars.length-3));}
    if(resolved.id==="factory"){city.factoryFault=false;city.air=clamp(city.air+7,0,100);}
    if(resolved.id==="festival"){city.happiness=clamp(city.happiness+10,0,100);}
    city.event=null;city.specialCompleted=(city.specialCompleted||0)+1;$("city-resolve-event-button").disabled=true;
    $("city-event-status").textContent="بحران با موفقیت مدیریت شد.";
    cityAddXP(30,"مدیریت بحران شهری");setMessage(`بحران «${resolved.name}» با موفقیت حل شد.`);
    saveCity();updateMetrics();render();
  }

  const cityGuideSteps=[
    {title:"رویداد فوری: مدیریت ترافیک",text:"همین حالا سه خودروی جدید وارد خیابان شده‌اند. خودروها دود تولید می‌کنند و به‌تدریج کیفیت هوا را پایین می‌آورند. تو مدیر شهر هستی: با حمل‌ونقل عمومی، خاموش‌کردن کارخانه‌ها و کاشت درخت، ترافیک و آلودگی را کنترل کن.",image:"./guide/city-guide-1.svg",alt:"رویداد افزایش ترافیک در شهر بلوکی"},
    {title:"با پارکبان در شهر حرکت کن",text:"با A و D یا کلیدهای جهت‌دار حرکت کن. در موبایل، دکمه‌های چپ و راست سمت چپ صفحه را نگه دار و برای پرش از دکمهٔ پرش استفاده کن.",image:"./guide/city-guide-2.svg",alt:"شخصیت بلوکی پارکبان و کنترل حرکت"},
    {title:"زباله‌ها را جمع‌آوری و تفکیک کن",text:"به زباله نزدیک شو. در لپ‌تاپ از کلید E یا دکمهٔ جمع‌آوری و در موبایل از دکمهٔ لمسی استفاده کن؛ سپس سطل مناسب را انتخاب کن تا پاکیزگی شهر و تجربهٔ تو افزایش یابد.",image:"./guide/city-guide-3.svg",alt:"جمع‌آوری زباله و سطل‌های بازیافت بلوکی"},
    {title:"درخت بکار و شهر را سبز کن",text:"دکمهٔ کاشت درخت را بزن. بازی نزدیک‌ترین فضای خالی و امن را پیدا می‌کند و نهال را روی زمین قرار می‌دهد. هر درخت به بهبود تدریجی کیفیت هوا کمک می‌کند.",image:"./guide/city-guide-4.svg",alt:"کاشت درخت در زمین شهر بلوکی"},
    {title:"کارخانه‌ها و دود را مدیریت کن",text:"از پنل ابزارها کارخانه را انتخاب کن. عملیات خاموش‌سازی را کامل کن یا فیلتر دود را ارتقا بده. با خاموش‌شدن کارخانه، دود تازه تولید نمی‌شود و ذرات باقی‌مانده به‌تدریج پراکنده می‌شوند.",image:"./guide/city-guide-5.svg",alt:"کارخانه بلوکی با دودکش و دود"},
    {title:"رتبه بگیر و شهر را نجات بده",text:"مأموریت‌ها را کامل کن، XP بگیر و از رتبهٔ ۱ تا ۱۰ پیش برو. نوار تجربه، کیفیت هوا، آلودگی، بودجه و رضایت مردم را بررسی کن و برای ساخت شهری پاک‌تر تصمیم بگیر.",image:"./guide/city-guide-6.svg",alt:"شهر بلوکی سبز و نشان رتبه شهرداری"}
  ];
  let cityGuideIndex=0, guidePreviousPaused=false;
  function renderCityGuide(){const step=cityGuideSteps[cityGuideIndex];$("city-guide-count").textContent=`${fa(cityGuideIndex+1)} از ${fa(cityGuideSteps.length)}`;$("city-guide-title").textContent=step.title;$("city-guide-text").textContent=step.text;const image=$("city-guide-image");if(image){image.src=step.image;image.alt=step.alt;}const progress=$("city-guide-progress");if(progress)progress.style.width=`${((cityGuideIndex+1)/cityGuideSteps.length)*100}%`;$("city-guide-prev").disabled=cityGuideIndex===0;$("city-guide-next").textContent=cityGuideIndex===cityGuideSteps.length-1?"پایان آموزش":"بعدی";}
  function openCityGuide(){guidePreviousPaused=city.paused;city.paused=true;city.keys=Object.create(null);cityGuideIndex=0;renderCityGuide();$("city-guide-overlay").hidden=false;}
  function showContextGuide(title, text){showCityNotice(`📘 ${title}: ${text}`,"info");}
  function closeCityGuide(){$("city-guide-overlay").hidden=true;city.paused=guidePreviousPaused;try{localStorage.setItem("nfas-city-guide-seen-v1","1");}catch(e){}}

  function beginTrafficEvent() {
    if(city.preQuizDone){launchTrafficEvent();return;}
    quizProgress["city-pre-quiz-questions"]=0;quizProgress["city-pre-quiz-questionsAnswers"]={};
    renderQuiz("city-pre-quiz-questions");
    $("city-pre-quiz-result").textContent="";
    city.quizWasPaused=city.paused;
    city.paused=true;
    city.keys=Object.create(null);
    $("city-pre-quiz").hidden=false;
    requestAnimationFrame(()=>{const first=$("city-pre-quiz").querySelector("input");first?.focus({preventScroll:true});});
  }
  function launchTrafficEvent() {
    if(city.eventStarted){setMessage("رویداد ترافیک این دور قبلاً شروع شده است.");return;}
    if(city.trafficAdded>=18){setMessage("ظرفیت رویداد ترافیک تکمیل شده است.");return;}
    if(!city.scenarioBaseline)city.scenarioBaseline=snapshotCity();
    showContextGuide("راهنمای رویداد ترافیک","برای کاهش آلودگی، کارخانه را خاموش کن، درخت بکار و ایستگاه حمل‌ونقل بساز.");
    const colors=["#d95f54","#4b83b7","#e0b34e"];
    const newCars=city.stationBuilt?2:Math.min(3,18-city.trafficAdded);
    for(let i=0;i<newCars;i++){
      const lane=i%2, direction=lane===0?1:-1;
      const laneCars=city.cars.filter(c=>c.lane===lane);
      // خودرو در بیرون محدودهٔ شروع صف قرار می‌گیرد و با حفظ فاصله وارد خیابان می‌شود.
      const edge=lane===0
        ? Math.min(95, ...laneCars.map(c=>c.x))-145
        : Math.max(8905, ...laneCars.map(c=>c.x))+145;
      city.cars.push({x:edge,speed:direction*82,direction,lane,color:colors[i],width:86});
    }
    city.trafficAdded+=newCars;city.eventStarted=true;
    const firstTrafficMission=!city.missions.traffic;city.missions.traffic=true;
    setMessage(`🚨 رویداد فوری ترافیک: ${fa(newCars)} خودروی جدید وارد خیابان شدند؛ دود خودروها کیفیت هوا را کاهش می‌دهد. شهر را مدیریت کن.`);
    if(firstTrafficMission)cityAddXP(10,"شروع مأموریت مدیریت ترافیک");
    showCityNotice(`🚗 رویداد ترافیک آغاز شد: ${fa(newCars)} خودروی تازه وارد شهر شدند. آلودگی را کنترل کن.` ,"warning");
    saveCity();updateMetrics();
  }

  function drawPlayer(x, y) {
    // همان آدمک بلوکی شهر با چهره و تناسبات ثابت؛ فقط لباس به یونیفرم پارکبانی تغییر کرده است.
    const walk=city.onGround && Math.abs(city.vx)>0 ? Math.sin(city.elapsed*13)*3 : 0;
    ctx.fillStyle="#17252b55";ctx.beginPath();ctx.ellipse(x+18,y+64,15,4,0,0,Math.PI*2);ctx.fill();
    rect(x+8,y+49+walk,9,13,"#31543a");rect(x+19,y+49-walk,9,13,"#274832");
    rect(x+6,y+60+walk,12,4,"#26352c");rect(x+19,y+60-walk,12,4,"#26352c");
    rect(x+8,y+25,20,26,"#287448");
    rect(x+14,y+25,8,21,"#d9e8d2");
    rect(x+17,y+30,3,12,"#e3c85e");
    rect(x+10,y+34,4,6,"#d6e7c9");rect(x+23,y+34,3,6,"#d6e7c9");
    rect(x+23,y+43,3,4,"#e8d58a");rect(x+17,y+45,2,2,"#e8d58a");
    rect(x+3,y+28+walk,6,19,"#347e4b");rect(x+27,y+28-walk,6,19,"#347e4b");
    rect(x+3,y+46+walk,6,4,"#dcae88");rect(x+27,y+46-walk,6,4,"#dcae88");
    // چهره و مو بدون تغییر؛ کلاه سبز پارکبانی تنها افزودهٔ ظاهری است.
    rect(x+7,y+4,22,21,"#e7b88f");rect(x+5,y+5,25,5,"#49372e");rect(x+5,y+9,5,8,"#49372e");
    rect(x+23,y+12,3,3,"#24313a");rect(x+11,y+12,3,3,"#24313a");rect(x+15,y+19,7,2,"#a96e58");
    rect(x+5,y+1,25,4,"#267344");rect(x+9,y-3,17,5,"#398b50");rect(x+2,y+4,31,3,"#1b6038");
    rect(x+16,y-1,4,2,"#f0d56f");
  }

  function drawDistrictLandmark(x, ground, type) {
    ctx.save();
    if(type==="park"){
      rect(x-88,ground-7,176,7,"#4f9656");rect(x-70,ground-23,140,4,"#d8c99a");
      ctx.fillStyle="#6fc5dc";ctx.beginPath();ctx.ellipse(x+34,ground-24,34,11,0,0,Math.PI*2);ctx.fill();
      // فضای پارک در شروع خالی است تا بازیکن خودش درخت بکارد.
      ctx.fillStyle="#f5d477";ctx.beginPath();ctx.arc(x+34,ground-24,5,0,Math.PI*2);ctx.fill();
    } else if(type==="commercial"){
      rect(x-80,ground-150,66,150,"#bd8066");rect(x-6,ground-112,86,112,"#648ba8");
      for(let r=0;r<4;r++)for(let c=0;c<2;c++)rect(x-69+c*28,ground-132+r*29,13,17,"#d9edec");
      for(let r=0;r<3;r++)for(let c=0;c<2;c++)rect(x+7+c*31,ground-96+r*29,16,17,"#f4d88b");
      rect(x-12,ground-43,30,43,"#4b5964");
      ctx.fillStyle="#fff";ctx.font="bold 12px NotoGame,Tahoma";ctx.textAlign="center";ctx.fillText("بازار شهر",x,ground-160);
    } else if(type==="industrial"){
      rect(x-64,ground-105,128,105,"#727b80");rect(x-46,ground-142,25,142,"#59636a");rect(x+22,ground-165,28,165,"#4c565d");
      for(let i=0;i<4;i++){ctx.fillStyle="#d6dce0";ctx.globalAlpha=.12+.05*(i%2);ctx.beginPath();ctx.arc(x+34+i*9,ground-184-i*19,17+i*3,0,Math.PI*2);ctx.fill();}
      ctx.globalAlpha=1;rect(x-52,ground-82,35,30,"#e8c879");rect(x+8,ground-82,35,30,"#e8c879");
    } else if(type==="transport"){
      rect(x-82,ground-58,164,58,"#477d9b");rect(x-70,ground-47,140,22,"#b8e4ed");rect(x-55,ground-16,110,8,"#283e4d");
      rect(x-8,ground-90,16,32,"#4b5964");ctx.fillStyle="#ffe08a";ctx.beginPath();ctx.arc(x,ground-96,10,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#fff";ctx.font="bold 11px NotoGame,Tahoma";ctx.textAlign="center";ctx.fillText("پایانه",x,ground-66);
    } else if(type==="recycling"){
      rect(x-75,ground-88,150,88,"#4b9185");rect(x-61,ground-72,122,18,"#b8e2d5");
      ctx.fillStyle="#e7fff5";ctx.font="bold 25px NotoGame,Tahoma";ctx.textAlign="center";ctx.fillText("♻",x,ground-33);
      rect(x-88,ground-28,28,28,"#67828b");rect(x+60,ground-28,28,28,"#67828b");
    } else if(type==="energy"){
      rect(x-80,ground-15,160,15,"#5a6b55");
      for(let i=0;i<4;i++){const sx=x-65+i*42;ctx.save();ctx.translate(sx,ground-18);ctx.rotate(-.16);rect(-17,-34,34,28,"#245b83");rect(-17,-34,34,3,"#b8e5f5");rect(-1,-34,2,28,"#9cc8dc");ctx.restore();}
    } else if(type==="health"){
      rect(x-70,ground-120,140,120,"#e9e9df");rect(x-52,ground-103,104,28,"#9cc8d8");
      rect(x-8,ground-88,16,45,"#cf4d4d");rect(x-23,ground-73,46,15,"#cf4d4d");
      rect(x-17,ground-32,34,32,"#526574");
    } else if(type==="development"){
      rect(x-82,ground-12,164,12,"#777c80");rect(x-55,ground-85,110,73,"#c49b67");
      for(let i=0;i<3;i++){rect(x-43+i*37,ground-70,25,22,"#5c91a5");}
      rect(x-92,ground-5,184,5,"#e9c66c");
    } else if(type==="smart"){
      rect(x-74,ground-132,148,132,"#5b7f9b");rect(x-55,ground-112,110,35,"#a9d8e6");
      for(let i=0;i<3;i++){ctx.strokeStyle="#b6e4ef";ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,ground-70,18+i*13,Math.PI,Math.PI*2);ctx.stroke();}
      rect(x-10,ground-36,20,36,"#344b5a");
    } else if(type==="final"){
      rect(x-90,ground-150,180,150,"#4f7891");rect(x-65,ground-126,130,38,"#bde7ed");
      rect(x-13,ground-86,26,86,"#324b5a");ctx.fillStyle="#f5d477";ctx.beginPath();ctx.arc(x,ground-158,13,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle="#f5d477";ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,ground-158,28,Math.PI,Math.PI*2);ctx.stroke();
      ctx.fillStyle="#fff";ctx.font="bold 12px NotoGame,Tahoma";ctx.textAlign="center";ctx.fillText("مرکز شهر سبز",x,ground-172);
    }
    ctx.restore();
  }

  function drawStreetLamp(x, ground) {
    ctx.fillStyle="#17252b30";ctx.beginPath();ctx.ellipse(x+2,ground+2,13,4,0,0,Math.PI*2);ctx.fill();
    rect(x,ground-112,5,112,"#53616a");rect(x-2,ground-116,9,5,"#394b55");
    rect(x-1,ground-126,26,8,"#455963");rect(x+18,ground-130,9,15,"#455963");
    rect(x+1,ground-124,20,4,"#f7e3a2");
    ctx.fillStyle="#ffe9a766";ctx.beginPath();ctx.arc(x+12,ground-120,18,0,Math.PI*2);ctx.fill();
  }

  function dayPhase(minutes) {
    if (minutes < 300 || minutes >= 1200) return { key:"night", label:"شب", light:0.12 };
    if (minutes < 420) return { key:"dawn", label:"سپیده‌دم", light:0.48 };
    if (minutes < 1020) return { key:"day", label:"روز", light:1 };
    if (minutes < 1140) return { key:"sunset", label:"غروب", light:0.5 };
    return { key:"twilight", label:"شفق", light:0.25 };
  }
  function mixColor(a,b,t){return a.map((v,i)=>Math.round(v+(b[i]-v)*Math.max(0,Math.min(1,t))));}

  const CITY_LEVELS = [
    {name:"تازه‌کار محیط‌زیست",badge:"🌱",story:"با شناخت شهر و پاک‌سازی محله، مسیرت را آغاز کن.",reward:50, xp:100, district:"residential",quests:[["جمع‌آوری ۱۰ زباله","trash",10],["کاشت ۳ درخت","trees",3],["گشت‌وگذار در شهر","explore",1],["کیفیت هوا به ۶۰ برسد","air",60]]},
    {name:"کاوشگر طبیعت",badge:"🧭",story:"پارک محلی را به قلب سبز شهر تبدیل کن.",reward:80,xp:180,district:"park",quests:[["کاشت ۸ درخت","trees",8],["ساخت فضای سبز","park",1],["جمع‌آوری ۱۵ زباله","trash",15],["فضای سبز به ۲۰ درصد برسد","green",20]]},
    {name:"یاور سبز",badge:"🍃",story:"کارخانه را کنترل و محله صنعتی را پاک‌سازی کن.",reward:100,xp:260,district:"industrial",quests:[["خاموش کردن کارخانه","factory",1],["کیفیت هوا بالاتر از ۵۰","air",50],["پاک‌سازی ۲۰ زباله","trash",20],["سلامت شهروندان به ۷۰ برسد","health",70]]},
    {name:"نگهبان محیط‌زیست",badge:"🛡️",story:"رفت‌وآمد شهر را با حمل‌ونقل عمومی سامان بده.",reward:150,xp:340,district:"transport",quests:[["ساخت ایستگاه اتوبوس","station",1],["کاهش خودروهای فعال","cars",4],["عبور از تقاطع مرکزی","explore",2],["حل بحران ترافیک","traffic",1]]},
    {name:"پاسدار شهر",badge:"🏙️",story:"پسماند را از تهدید به منبعی ارزشمند تبدیل کن.",reward:200,xp:430,district:"recycling",quests:[["جمع‌آوری ۲۵ زباله","trash",25],["ساخت مرکز بازیافت","recycling",1],["بازیافت ۱۵ زباله","recycled",15],["زباله‌های محله را پاک کن","trash",30]]},
    {name:"متخصص محیط‌زیست",badge:"🔬",story:"خدمات ضروری و محیط سالم را در محله‌های شهر گسترش بده.",reward:250,xp:520,district:"health",quests:[["ساخت بیمارستان","hospital",1],["ساخت مدرسه","school",1],["خاموش کردن کارخانه","factory",1],["کیفیت هوا به ۷۵ برسد","air",75]]},
    {name:"راهبردپرداز سبز",badge:"🌳",story:"سلامت و رفاه مردم را در اولویت قرار بده.",reward:300,xp:620,district:"health",quests:[["سلامت شهروندان به ۸۰ برسد","health",80],["ساخت درمانگاه","clinic",1],["کیفیت هوا بالاتر از ۷۰","air",70],["نشاط مردم به ۷۰ برسد","happiness",70]]},
    {name:"مدیر شهر",badge:"🏛️",story:"زیرساخت‌های تازه بساز و منطقه جدیدی را توسعه بده.",reward:400,xp:730,district:"development",quests:[["ساخت ۳ ساختمان","buildings",3],["ساخت ایستگاه آتش‌نشانی","fire",1],["ساخت فضای سبز","park",2],["بودجه را به ۱۰۰ برسان","budget",100]]},
    {name:"رهبر محیط‌زیست",badge:"🌍",story:"شهر را پاک، سالم و کم‌ترافیک کن.",reward:500,xp:850,district:"smart",quests:[["کیفیت هوا به ۹۰ برسد","air",90],["سلامت شهروندان به ۹۰ برسد","health",90],["کاهش خودروها به ۳","cars",3],["ساخت ایستگاه پلیس","police",1]]},
    {name:"نگهبان افسانه‌ای زمین",badge:"🏆",story:"تمام شاخص‌ها را به استاندارد یک شهر آینده‌نگر برسان.",reward:1000,xp:1000,district:"final",quests:[["کیفیت هوا به ۹۵ برسد","air",95],["سلامت شهروندان به ۹۵ برسد","health",95],["ساخت ۵ زیرساخت","buildings",5],["تکمیل ۵ مأموریت ویژه","special",5]]}
  ];
  const CITY_BUILDINGS = [
    {id:"park",capacity:"۶۰ نفر",name:"پارک محلی",cost:55,level:1,emoji:"🌳",effect:"نشاط +۵ و بهبود تدریجی هوا"},
    {id:"station",capacity:"۴۰ مسافر",name:"ایستگاه اتوبوس",cost:40,level:1,emoji:"🚌",effect:"کاهش خودرو و ترافیک"},
    {id:"housing",name:"مجتمع مسکونی",cost:90,level:2,emoji:"🏘️",effect:"افزایش ظرفیت و رضایت مردم"},
    {id:"recycling",capacity:"۹۰ واحد پسماند",name:"مرکز بازیافت",cost:120,level:5,emoji:"♻️",effect:"تبدیل زباله به سکه و XP"},
    {id:"waste",name:"مرکز مدیریت پسماند",cost:145,level:5,emoji:"🚛",effect:"کاهش زبالهٔ انباشته و آلودگی"},
    {id:"clinic",capacity:"۴۰ بیمار",name:"درمانگاه",cost:180,level:7,emoji:"🏥",effect:"افزایش تدریجی سلامت مردم"},
    {id:"hospital",capacity:"۱۲۰ بیمار",name:"بیمارستان",cost:260,level:7,emoji:"🚑",effect:"بهبود بیشتر سلامت شهروندان"},
    {id:"admin",name:"ساختمان مدیریت شهری",cost:210,level:8,emoji:"🏢",effect:"افزایش بهره‌وری خدمات شهری"},
    {id:"service",name:"ایستگاه خدمات شهری",cost:230,level:8,emoji:"🚒",effect:"کاهش اثر بحران‌های شهری"},
    {id:"school",capacity:"۱۸۰ دانش‌آموز",name:"مدرسه",cost:150,level:3,emoji:"🏫",effect:"افزایش آموزش و رضایت شهروندان"},
    {id:"education",capacity:"۸۰ نفر",name:"مرکز آموزشی",cost:190,level:5,emoji:"📚",effect:"افزایش آگاهی محیط‌زیستی"},
    {id:"fire",capacity:"۲ خودرو",name:"ایستگاه آتش‌نشانی",cost:220,level:6,emoji:"🚒",effect:"کاهش خسارت حوادث و افزایش ایمنی"},
    {id:"police",capacity:"۳ گشت",name:"ایستگاه پلیس",cost:200,level:5,emoji:"🚓",effect:"افزایش امنیت و رضایت"},
    {id:"bin",capacity:"۳۰ واحد زباله",name:"سطل زباله هوشمند",cost:25,level:1,emoji:"🗑️",effect:"ظرفیت جمع‌آوری زباله در محله"},
    {id:"community",name:"مرکز سلامت محله",cost:135,level:4,emoji:"🩺",effect:"پیشگیری و درمان محدود شهروندان"}
  ];
  const cityLevelThreshold = level => CITY_LEVELS[Math.min(9,level-1)].xp;
  function cityObjectiveValue(type){
    const buildings=city.buildings||[];
    if(type==="trash")return city.trashCollected;
    if(type==="trees")return city.plantedTrees;
    if(type==="explore")return city.x>2500?3:city.x>1300?2:city.x>400?1:0;
    if(type==="air")return Math.round(city.air);
    if(type==="health")return Math.round(city.citizenHealth);
    if(type==="happiness")return Math.round(city.happiness);
    if(type==="factory")return city.factoryOn?0:1;
    if(type==="station")return city.stationBuilt||buildings.some(b=>b.id==="station")?1:0;
    if(type==="cars")return Math.max(0,6-city.cars.length);
    if(type==="traffic")return city.eventStarted?1:0;
    if(type==="park")return buildings.filter(b=>b.id==="park").length;
    if(type==="recycling")return buildings.filter(b=>b.id==="recycling").length;

    if(type==="clinic")return buildings.filter(b=>b.id==="clinic").length;
    if(type==="school")return buildings.filter(b=>b.id==="school").length;
    if(type==="fire")return buildings.filter(b=>b.id==="fire").length;
    if(type==="police")return buildings.filter(b=>b.id==="police").length;
    if(type==="education")return Math.round(city.education||0);
    if(type==="clean")return Math.round(city.cleanCity||0);
    if(type==="litter")return city.citizenLitterCount||0;
    if(type==="bins")return buildings.filter(b=>b.id==="bin").length;
    if(type==="community")return buildings.filter(b=>b.id==="community").length;
    if(type==="hospital")return buildings.filter(b=>b.id==="hospital").length;
    if(type==="admin")return buildings.filter(b=>b.id==="admin").length;
    if(type==="service")return buildings.filter(b=>b.id==="service").length;

    if(type==="buildings")return buildings.length;
    if(type==="green")return Math.min(100,Math.round((city.plantedTrees*2)+(buildings.filter(b=>b.id==="park").length*8)));
    if(type==="budget")return city.budget;
    if(type==="recycled")return city.recycled||0;
    if(type==="special")return city.specialCompleted||0;
    return 0;
  }
  function checkMissionRewards(){
    city.claimedMissions=city.claimedMissions||{};
    CITY_LEVELS.slice(0,city.level).forEach((level,li)=>level.quests.forEach((q,qi)=>{
      const key=`${li+1}-${qi+1}`;
      if(!city.claimedMissions[key]&&cityObjectiveValue(q[1])>=q[2]){
        city.claimedMissions[key]=true;
        const reward=12+(li+1)*2;city.budget+=reward;city.coinsEarned+=reward;
        cityAddXP(8,"تکمیل مأموریت");
        showCityNotice(`مأموریت «${q[0]}» کامل شد · +${fa(reward)} سکه و ۸ XP`,"good");
        saveCity();
      }
    }));
  }
  let rankUpTimer=null;
  function showCityRankUp(levelNumber){
    const rank=CITY_LEVELS[Math.max(0,Math.min(9,levelNumber-1))];
    const modal=$("city-rank-up");if(!modal||!rank)return;
    $("city-rank-up-badge").textContent=rank.badge;
    $("city-rank-up-title").textContent=levelNumber===10?"🏆 نگهبان افسانه‌ای زمین!":"رتبه جدید باز شد!";
    $("city-rank-up-copy").textContent=levelNumber===10?"به بالاترین رتبه رسیدی. از این پس هم می‌توانی XP بیشتری جمع کنی؛ رتبهٔ تو در ۱۰ ثابت می‌ماند.":`تبریک! رتبهٔ «${rank.name}» را باز کردی. مأموریت‌های تازه و منطقهٔ جدید شهر در دسترس تو قرار گرفت.`;
    modal.hidden=false;modal.classList.remove("show");void modal.offsetWidth;modal.classList.add("show");
    if(rankUpTimer)clearTimeout(rankUpTimer);
    rankUpTimer=setTimeout(()=>{modal.hidden=true;modal.classList.remove("show");},4200);
  }
  function cityAddXP(amount,reason){
    amount=Math.max(0,Math.floor(Number(amount)||0));if(!amount)return;
    city.xpTotal=(city.xpTotal||0)+amount;city.xp=(city.xp||0)+amount;
    const oldLevel=city.level;
    while(city.level<10&&city.xp>=cityLevelThreshold(city.level)){
      const gate=CITY_LEVELS[city.level-1].quests.every(q=>cityObjectiveValue(q[1])>=q[2]);
      if(!gate)break;
      city.xp-=cityLevelThreshold(city.level);city.level++;
      const d=CITY_LEVELS[city.level-1].district;if(!city.unlockedDistricts.includes(d))city.unlockedDistricts.push(d);
      city.budget+=25;showCityNotice(`🎉 سطح ${fa(city.level)} باز شد: ${CITY_LEVELS[city.level-1].name} · +۲۵ سکه`,'good');
    }
    renderProgression();saveCity();
    const bar=$('city-xp-bar');if(bar){bar.classList.remove('xp-pulse');void bar.offsetWidth;bar.classList.add('xp-pulse');}
    // پاداش XP کنار نوار تجربه ظاهر می‌شود و اعلان عمومی شهر را نمی‌پوشاند.
    let float=$('city-xp-float');if(!float){float=document.createElement('span');float.id='city-xp-float';float.className='city-xp-float';const track=$('city-xp-label');if(track){track.append(float);} }
    if(float){float.textContent=`+${fa(amount)} XP`;float.classList.remove('show');void float.offsetWidth;float.classList.add('show');}
    if(city.level>oldLevel){showCityRankUp(city.level);showCityNotice(`🎉 ارتقای رتبه ${fa(city.level)} · ${CITY_LEVELS[city.level-1].name}`,'good');}
    else if(reason&&/مأموریت/.test(reason))showCityNotice(`✓ ${reason} · +${fa(amount)} XP`,'good');
  }
  const MISSION_GUIDES = {
    "درخت":{title:"کاشت درخت",goal:"افزایش فضای سبز، جذب بخشی از آلاینده‌ها و بهترشدن رضایت مردم. با زدن دکمه، نزدیک‌ترین فضای خالی اطراف بازیکن به‌صورت خودکار پیدا می‌شود.",tools:"ابزار کاشت درخت در پنل امکانات شهر؛ بدون نیاز به کلیک روی زمین.",steps:["ابزار «کاشت درخت» را از پنل امکانات انتخاب کن.","سیستم اطراف بازیکن را برای یافتن نزدیک‌ترین فضای آزاد بررسی می‌کند.","اگر فضا پیدا شد، ۲۰ سکه پرداخت و نهال دقیقاً روی سطح زمین کاشته می‌شود.","درخت در نقشه ثبت می‌شود و شاخص فضای سبز و کیفیت هوا به‌مرور بهتر می‌شود."],result:"یک درخت جدید در فضای خالی شهر؛ افزایش فضای سبز و اثر تدریجی مثبت بر هوا و رضایت.",cost:"۲۰ سکه برای هر درخت",reward:"۱۵ XP؛ پاداش مأموریت‌های درخت نیز جداگانه پرداخت می‌شود."},
    "زباله":{title:"پاک‌سازی و تفکیک زباله",goal:"زباله را از سطح شهر جمع کن و آن را در سطل درست قرار بده تا پاکیزگی شهر افزایش پیدا کند.",tools:"لپ‌تاپ: کلید E یا دکمه جمع‌آوری. موبایل: دکمه لمسی جمع‌آوری در سمت راست کنترل‌ها. پنجره تفکیک زباله.",steps:["با کلیدهای جهت‌دار یا دکمه‌های لمسی به زباله نزدیک شو.","وقتی دکمه جمع‌آوری فعال شد، در لپ‌تاپ E یا در موبایل دکمه 🗑 جمع‌آوری را بزن.","نوع زباله و نماد آن را در پنجره ببین.","سطل هم‌نوع را انتخاب کن؛ در صورت انتخاب اشتباه می‌توانی دوباره تلاش کنی.","با انتخاب درست، زباله حذف و پاداش ثبت می‌شود."],result:"کاهش زباله‌های روی زمین، افزایش پاکیزگی و دریافت سکه و XP.",cost:"رایگان",reward:"سکه و ۵ XP برای هر زباله"},
    "هوا":{title:"کاهش آلودگی هوا",goal:"کاهش منابع آلاینده و رساندن کیفیت هوا به هدف مأموریت",steps:["وضعیت کارخانه‌ها را از پنل مدیریت بررسی کن.","کارخانه آلاینده را خاموش کن یا فیلتر آن را ارتقا بده.","با ساخت ایستگاه اتوبوس از تعداد خودروها کم کن.","درخت بکار و روند شاخص کیفیت هوا را دنبال کن."],cost:"بسته به اقدام؛ خاموش‌سازی رایگان",reward:"۱۵ سکه و XP"},
    "بیمار":{title:"درمان شهروندان بیمار",goal:"کاهش تعداد بیماران و افزایش سلامت عمومی",steps:["از منوی ساخت‌وساز، بیمارستان یا درمانگاه را انتخاب کن.","ساختمان را با پرداخت هزینه در شهر بساز.","خدمات درمانی به‌مرور شهروندان بیمار را درمان می‌کند.","کیفیت هوا را نیز بهبود بده تا بیماری تازه کمتر شود."],cost:"درمانگاه ۱۸۰ و بیمارستان ۲۶۰ سکه",reward:"۲۰ سکه و XP"},
    "مدرسه":{title:"آموزش شهروندان",goal:"افزایش آگاهی و کاهش رفتارهای آسیب‌زننده به محیط",steps:["منوی ساخت‌وساز را باز کن و مدرسه را انتخاب کن.","مدرسه را در یکی از محله‌های آزاد بساز.","با گذشت زمان شاخص آموزش بالا می‌رود و رهاسازی زباله کمتر می‌شود."],cost:"۱۵۰ سکه",reward:"۲۰ سکه و XP"},
    "پارک":{title:"توسعه فضای سبز",goal:"افزایش رضایت مردم و فضای سبز محله",steps:["از ساخت‌وساز، پارک شهری را انتخاب کن.","هزینه ساخت را پرداخت کن.","پارک در نقشه ظاهر می‌شود و رضایت شهروندان افزایش می‌یابد."],cost:"۵۵ سکه",reward:"۱۵ سکه و XP"},
    "بازیافت":{title:"بازیافت پسماند",goal:"تبدیل زباله‌های جمع‌آوری‌شده به منابع",steps:["مرکز بازیافت را از منوی ساخت‌وساز بساز.","زباله‌های پراکنده را جمع‌آوری کن.","دکمه بازیافت را از ابزارهای بیشتر انتخاب کن تا پسماند تحویل شود."],cost:"۱۲۰ سکه برای مرکز",reward:"۳ سکه برای هر زباله بازیافتی"},
    "اتوبوس":{title:"کاهش ترافیک",goal:"کاهش خودروهای شخصی و آلودگی ترافیکی",steps:["ایستگاه اتوبوس را از منوی ساخت‌وساز انتخاب کن.","۴۰ سکه هزینه ساخت را پرداخت کن.","ایستگاه در شهر ساخته می‌شود و بخشی از خودروها از ترافیک خارج می‌شوند."],cost:"۴۰ سکه",reward:"۲۰ سکه و XP"},
    "کارخانه":{title:"خاموش‌کردن و مدیریت کارخانه",goal:"کارخانه روشن دود و آلودگی تولید می‌کند. خاموش‌کردن آن، انتشار دود تازه و تولید آلودگی صنعتی را متوقف می‌کند؛ دود باقی‌مانده با باد پراکنده می‌شود.",tools:"پنل کارخانه‌ها، پنجره اطلاعات کارخانه و مینی‌چالش خاموش‌سازی؛ فیلتر دود در صورت نیاز.",steps:["به کارخانه نزدیک شو و روی آن کلیک یا لمس کن.","وضعیت روشن/خاموش و میزان آلایندگی را در پنجره بررسی کن.","گزینه شروع عملیات را بزن و مراحل قطع انرژی، تنظیم فشار و بستن شیرها را انجام بده.","پس از موفقیت، کارخانه خاموش می‌شود و تولید ذرات دود جدید متوقف خواهد شد.","شاخص کیفیت هوا را دنبال کن؛ بهبود آن تدریجی است و دودهای قبلی نیز محو می‌شوند."],result:"کاهش منبع آلودگی صنعتی، توقف دود تازه و بهترشدن تدریجی کیفیت هوا.",cost:"خاموش‌سازی با موفقیت در مینی‌چالش؛ فیلتر ۶۰ سکه",reward:"بهبود تدریجی هوا و XP مأموریت"},
    "آتش":{title:"افزایش ایمنی شهر",goal:"ساخت خدمات واکنش به حوادث",steps:["از منوی خدمات شهری، ایستگاه آتش‌نشانی را انتخاب کن.","۲۲۰ سکه پرداخت کن تا ساختمان در شهر ساخته شود.","ایستگاه شاخص ایمنی و تاب‌آوری شهر را افزایش می‌دهد."],cost:"۲۲۰ سکه",reward:"۲۰ سکه و XP"},
    "پلیس":{title:"افزایش امنیت محله",goal:"بهبود امنیت و رضایت شهروندان",steps:["ایستگاه پلیس را از خدمات شهری انتخاب کن.","۲۰۰ سکه پرداخت کن.","با فعالیت ایستگاه، امنیت شهر به‌مرور افزایش می‌یابد."],cost:"۲۰۰ سکه",reward:"۲۰ سکه و XP"},
    "کاوش":{title:"گشت‌وگذار و کشف محله‌ها",goal:"بازدید از بخش‌های تازه شهر و باز کردن مناطق جدید",steps:["با کلیدهای A و D یا فلش‌ها در خیابان حرکت کن.","به سمت راست نقشه برو تا محله‌های تازه را ببینی.","نوار نقشه و نشانگر دوربین، موقعیت فعلی را نشان می‌دهند."],cost:"رایگان",reward:"پاداش مرحله و XP"},
    "بودجه":{title:"مدیریت بودجه",goal:"حفظ موجودی کافی برای ساخت و نگهداری خدمات شهری",steps:["هزینه ساخت و نگهداری ساختمان‌ها را بررسی کن.","زباله‌ها را جمع و بازیافت کن تا درآمد داشته باشی.","از ساخت چند ساختمان پرهزینه به‌صورت هم‌زمان خودداری کن."],cost:"بدون هزینه مستقیم",reward:"پاداش مرحله و XP"},
    "زیرساخت":{title:"توسعه زیرساخت‌ها",goal:"افزایش امکانات و ظرفیت خدمات شهر",steps:["از منوی ساخت‌وساز یک ساختمان مناسب انتخاب کن.","هزینه و سطح موردنیاز را بررسی کن.","ساختمان را بساز یا ساختمان موجود را ارتقا بده."],cost:"بسته به ساختمان",reward:"پاداش مرحله و XP"},
    "فضای سبز":{title:"افزایش فضای سبز",goal:"افزایش پوشش سبز و رضایت مردم",steps:["درخت بکار یا پارک بساز.","فضای سبز در نقشه ظاهر می‌شود.","با رشد فضای سبز، کیفیت زندگی شهروندان بهتر می‌شود."],cost:"درخت ۲۰ و پارک ۵۵ سکه",reward:"پاداش مرحله و XP"},
    "بازیافت ویژه":{title:"بازیافت پسماند",goal:"تحویل زباله جمع‌آوری‌شده و دریافت درآمد",steps:["مرکز بازیافت را بساز.","زباله‌ها را در سطح شهر جمع‌آوری کن.","از ابزارهای بیشتر گزینه بازیافت را اجرا کن."],cost:"مرکز بازیافت ۱۲۰ سکه",reward:"۳ سکه برای هر زباله بازیافتی"}
  };
  function openMissionGuide(title){
    const quest=CITY_LEVELS.flatMap(level=>level.quests).find(q=>q[0]===title);
    const byType={explore:"کاوش",budget:"بودجه",buildings:"زیرساخت",green:"فضای سبز",recycled:"بازیافت ویژه",special:"زیرساخت",cars:"اتوبوس",traffic:"اتوبوس",health:"بیمار",clinic:"بیمار",hospital:"بیمار",school:"مدرسه",park:"پارک",recycling:"بازیافت",factory:"کارخانه",station:"اتوبوس",trash:"زباله",trees:"درخت",air:"هوا",happiness:"پارک",education:"مدرسه",fire:"آتش",police:"پلیس"};
    const key=Object.keys(MISSION_GUIDES).find(k=>title.includes(k))||(quest&&byType[quest[1]])||(title.includes("ترافیک")||title.includes("ایستگاه")||title.includes("خودرو")?"اتوبوس":title.includes("مدرسه")||title.includes("آموزش")?"مدرسه":title.includes("آتش")?"آتش":title.includes("پلیس")?"پلیس":title.includes("کارخانه")?"کارخانه":title.includes("سلامت")||title.includes("بیمار")?"بیمار":title.includes("رضایت")?"پارک":"هوا");
    const g=MISSION_GUIDES[key]||MISSION_GUIDES["هوا"],modal=$("city-mission-guide");if(!modal)return;
    const guideDetails={
      "هوا": ["پنل شاخص‌های شهر، ابزار خاموش‌کردن کارخانه، فیلتر دود و کاشت درخت.","کاهش منابع آلاینده باعث بهترشدن تدریجی کیفیت هوا و سلامت شهروندان می‌شود."],
      "بیمار": ["منوی ساخت‌وساز، درمانگاه یا بیمارستان و بودجه شهری.","خدمات درمانی به‌تدریج شمار بیماران را کم و سلامت شهروندان را بیشتر می‌کند."],
      "مدرسه": ["منوی ساخت‌وساز و گزینه مدرسه یا مرکز آموزشی.","آموزش شهروندان افزایش می‌یابد و احتمال رهاکردن زباله کمتر می‌شود."],
      "پارک": ["تب ساخت‌وساز و گزینه پارک شهری.","پارک به نقشه اضافه می‌شود و رضایت مردم و فضای سبز افزایش می‌یابد."],
      "بازیافت": ["مرکز بازیافت و دکمه بازیافت در ابزارهای شهر.","زباله‌های تحویل‌شده از چرخه پسماند خارج و برای هر مورد درآمد دریافت می‌شود."],
      "اتوبوس": ["دکمه ساخت ایستگاه حمل‌ونقل عمومی و حداقل ۴۰ سکه.","ایستگاه ساخته می‌شود و بخشی از خودروهای فعال از خیابان کم می‌شوند."],
      "آتش": ["منوی خدمات شهری و ایستگاه آتش‌نشانی؛ بودجه لازم ۲۲۰ سکه.","ایمنی و تاب‌آوری شهر در برابر حوادث افزایش پیدا می‌کند."],
      "پلیس": ["منوی خدمات شهری و ایستگاه پلیس؛ بودجه لازم ۲۰۰ سکه.","شاخص امنیت شهر به‌مرور افزایش پیدا می‌کند."],
      "کاوش": ["دکمه‌های چپ و راست یا کلیدهای A/D و فلش‌های صفحه‌کلید.","با رسیدن به نواحی تازه، پیشرفت کاوش و دسترسی به مناطق جدید ثبت می‌شود."],
      "بودجه": ["پنل بودجه، گزارش شهر، بازیافت زباله و ابزارهای ساخت‌وساز.","با کنترل هزینه‌ها و کسب درآمد، بودجه برای خدمات ضروری حفظ می‌شود."],
      "زیرساخت": ["تب ساخت‌وساز، فهرست ساختمان‌ها و بودجه شهری.","ساختمان در محل مجاز قرار می‌گیرد و ظرفیت خدمات شهر افزایش پیدا می‌کند."],
      "فضای سبز": ["دکمه کاشت خودکار درخت و گزینه پارک در ساخت‌وساز.","پوشش سبز، رضایت شهروندان و کیفیت محیط به‌تدریج بهتر می‌شود."],
      "بازیافت ویژه": ["مرکز بازیافت، کنترل جمع‌آوری زباله و ابزار بازیافت.","پسماندهای جمع‌شده تحویل داده می‌شوند و درآمد بازیافت به بودجه افزوده می‌شود."]
    };
    const detail=guideDetails[key]||["پنل امکانات شهر و ابزار مرتبط با این مأموریت.","شاخص مرتبط با مأموریت به‌روزرسانی می‌شود و نتیجه در گزارش شهر قابل مشاهده است."];
    g.tools=g.tools||detail[0];g.result=g.result||detail[1];
    const current=quest?cityObjectiveValue(quest[1]):0,target=quest?quest[2]:0;
    modal.querySelector(".city-guide-title").textContent=title||g.title;
    modal.querySelector(".city-guide-goal").textContent=g.goal;
    modal.querySelector(".city-guide-tools").textContent=g.tools||"ابزار موردنیاز: پنل امکانات شهر و دکمه مربوط به این مأموریت.";
    modal.querySelector(".city-guide-steps").innerHTML=g.steps.map((v,i)=>`<li>${v}</li>`).join("");
    modal.querySelector(".city-guide-result").textContent=g.result||"نتیجه: پیشرفت شاخص مربوط به مأموریت و بهبود وضعیت شهر.";
    modal.querySelector(".city-guide-cost").textContent=g.cost;
    modal.querySelector(".city-guide-reward").textContent=g.reward;
    modal.querySelector(".city-guide-progress").textContent=quest?`${fa(Math.min(current,target))} / ${fa(target)}`:"در انتظار شروع";
    modal.querySelector(".city-guide-condition").textContent=quest?`رسیدن به ${fa(target)} در شاخص مأموریت`:"اجرای تمام مراحل راهنما";
    modal.hidden=false;
  }
  const FACTORY_LOCATIONS=[2860,3160,3460,9250,10100];
  function openFactoryPanel(worldX){
    city.selectedFactory=worldX;const on=city.factoryStates?.[String(worldX)]!==false;
    const modal=$('city-building-inspector');modal.querySelector('.city-building-title').textContent=`🏭 کارخانه شماره ${fa(FACTORY_LOCATIONS.indexOf(worldX)+1)}`;
    modal.querySelector('.city-building-description').textContent=`وضعیت: ${on?'روشن':'خاموش'} · آلایندگی: ${on?'زیاد':'صفر'} · خطر آلودگی: ${on?'بالا':'پایین'} · دودکش‌ها: ${on?'در حال انتشار':'بدون تولید دود جدید'}`;
    modal.querySelector('.city-building-level').textContent=on?'فعال':'خاموش';modal.querySelector('.city-building-capacity').textContent=on?'تولید صنعتی':'غیرفعال';modal.querySelector('.city-building-upkeep').textContent='—';
    let action=modal.querySelector('#factory-inspector-action');if(!action){action=document.createElement('button');action.id='factory-inspector-action';action.type='button';action.style.cssText='width:100%;margin-top:12px;padding:12px;border:0;border-radius:9px;background:#347d54;color:white;font:bold 14px NotoGame,Tahoma';modal.querySelector('.city-guide-card').append(action);}
    action.textContent=on?'شروع عملیات خاموش‌سازی':'کارخانه خاموش است';action.disabled=!on;action.onclick=()=>{modal.hidden=true;startFactoryGame(worldX);};modal.hidden=false;
  }
  function startFactoryGame(worldX){
    if(city.factoryStates?.[String(worldX)]===false){showCityNotice('این کارخانه از قبل خاموش است.','info');return;}
    if(city.factoryMini?.timer)clearInterval(city.factoryMini.timer);
    if(city.factoryMini?.pressureFrame)cancelAnimationFrame(city.factoryMini.pressureFrame);
    const factoryIndex=Math.max(0,FACTORY_LOCATIONS.indexOf(worldX));
    const circuitSets=[[2,1,3],[3,1,2],[1,3,2],[2,3,1],[3,2,1]];
    const valveSets=[[2,3,1],[1,3,2],[3,2,1],[1,2,3],[2,1,3]];
    const circuitSequence=circuitSets[factoryIndex%circuitSets.length];
    const valveSequence=valveSets[factoryIndex%valveSets.length];
    const pressureMin=.34+(factoryIndex%3)*.025,pressureMax=pressureMin+.19;
    city.factoryMissions[String(worldX)]=city.factoryMissions[String(worldX)]||{attempts:0,completed:false,stage:0};city.factoryMissions[String(worldX)].attempts++;city.factoryMissions[String(worldX)].stage=0;city.factoryMini={worldX,stage:0,circuit:[],valves:[],circuitSequence,valveSequence,pressureMin,pressureMax,pressureStarted:0,pressureFrame:0,timeLeft:58-factoryIndex*3,timer:null};saveCity();
    document.querySelectorAll('.factory-circuit button,.factory-valves button').forEach(b=>b.classList.remove('done'));
    $('pressure-marker').style.left='0%';
    $('factory-stage-title').textContent='مرحله ۱: تشخیص مسیر انرژی';
    $('factory-stage-help').textContent=`اتصال‌ها را به ترتیب ${circuitSequence.map(fa).join(' ← ')} انتخاب کن.`;
    $('factory-circuit').hidden=false;$('factory-pressure-stage').hidden=true;$('factory-valve-stage').hidden=true;
    $('factory-game-feedback').textContent='برای شروع آماده‌ای؟ سه مرحله را در زمان مشخص کامل کن.';
    $('factory-game-timer').textContent=`زمان عملیات: ${fa(city.factoryMini.timeLeft)} ثانیه`;
    $('factory-game-start').hidden=false;$('factory-game-start').textContent='شروع عملیات';
    $('city-factory-game').hidden=false;
  }
  function beginFactorySequence(){
    const g=city.factoryMini;if(!g||g.stage!==0)return;
    g.stage=1;city.factoryMissions[String(g.worldX)].stage=1;saveCity();g.circuit=[];$('factory-game-start').hidden=true;
    $('factory-game-feedback').textContent='مسیر صحیح را به‌ترتیب دنبال کن.';
    g.timer=setInterval(()=>{if(!city.factoryMini)return;g.timeLeft--;const t=$('factory-game-timer');if(t)t.textContent=`زمان باقی‌مانده: ${fa(Math.max(0,g.timeLeft))} ثانیه`;if(g.timeLeft<=0){clearInterval(g.timer);g.timer=null;if(g.pressureFrame)cancelAnimationFrame(g.pressureFrame);g.stage=0;$('factory-game-feedback').textContent='زمان عملیات تمام شد؛ کارخانه روشن ماند. می‌توانی دوباره تلاش کنی.';$('factory-game-start').hidden=false;$('factory-game-start').textContent='تلاش دوباره';}},1000);
  }
  function circuitPick(n){const g=city.factoryMini;if(!g||g.stage!==1)return;g.circuit.push(n);const seq=g.circuitSequence;if(g.circuit[g.circuit.length-1]!==seq[g.circuit.length-1]){g.circuit=[];g.timeLeft=Math.max(0,g.timeLeft-4);document.querySelectorAll('.factory-circuit button').forEach(b=>b.classList.remove('done'));$('factory-game-feedback').textContent='اتصال اشتباه بود؛ ۴ ثانیه از زمان کم شد. دوباره تلاش کن.';return;}
    const btn=document.querySelector(`[data-circuit="${n}"]`);if(btn)btn.classList.add('done');if(g.circuit.length===3){g.stage=2;city.factoryMissions[String(g.worldX)].stage=2;saveCity();$('factory-circuit').hidden=true;$('factory-pressure-stage').hidden=false;$('factory-stage-title').textContent='مرحله ۲: تنظیم فشار دستگاه';$('factory-game-feedback').textContent='نشانگر را در محدوده سبز متوقف کن.';const a=Math.round(g.pressureMin*100),b=Math.round(g.pressureMax*100);document.querySelector('.pressure-track').style.background=`linear-gradient(90deg,#bd5353 0 ${a}%,#58bd70 ${a}% ${b}%,#bd5353 ${b}%)`;g.pressureStarted=performance.now();animatePressure();}}
  function animatePressure(){const marker=$('pressure-marker');if(!marker||!city.factoryMini||city.factoryMini.stage!==2)return;const t=((performance.now()-city.factoryMini.pressureStarted)%1650)/1650;marker.style.left=`${t*100}%`;city.factoryMini.pressureFrame=requestAnimationFrame(animatePressure);}
  function stopPressure(){const g=city.factoryMini;if(!g||g.stage!==2)return;const marker=$('pressure-marker'),track=marker.parentElement.getBoundingClientRect(),r=marker.getBoundingClientRect(),pos=(r.left+r.width/2-track.left)/track.width;cancelAnimationFrame(g.pressureFrame);if(pos<g.pressureMin||pos>g.pressureMax){g.timeLeft=Math.max(0,g.timeLeft-3);$('factory-game-timer').textContent=`زمان باقی‌مانده: ${fa(g.timeLeft)} ثانیه`;$('factory-game-feedback').textContent='فشار خارج از محدوده امن بود؛ ۳ ثانیه کم شد. دوباره تلاش کن.';g.pressureStarted=performance.now();animatePressure();return;}
    g.stage=3;city.factoryMissions[String(g.worldX)].stage=3;saveCity();$('factory-pressure-stage').hidden=true;$('factory-valve-stage').hidden=false;$('factory-stage-title').textContent='مرحله ۳: بستن شیرهای خروجی';$('factory-valve-help').textContent=`شیرها را به ترتیب ${g.valveSequence.map(fa).join(' ← ')} ببند.`;$('factory-game-feedback').textContent='ترتیب شیرها را درست انتخاب کن.';}
  function valvePick(n){const g=city.factoryMini;if(!g||g.stage!==3)return;g.valves.push(n);const seq=g.valveSequence;if(g.valves[g.valves.length-1]!==seq[g.valves.length-1]){g.valves=[];g.timeLeft=Math.max(0,g.timeLeft-4);document.querySelectorAll('.factory-valves button').forEach(b=>b.classList.remove('done'));$('factory-game-feedback').textContent='ترتیب اشتباه است؛ ۴ ثانیه کم شد. دوباره تلاش کن.';return;}
    document.querySelector(`[data-valve="${n}"]`)?.classList.add('done');if(g.valves.length===3)completeFactoryShutdown();}
  function completeFactoryShutdown(){const g=city.factoryMini;if(!g||g.stage!==3)return;if(g.timer)clearInterval(g.timer);if(g.pressureFrame)cancelAnimationFrame(g.pressureFrame);city.factoryStates[String(g.worldX)]=false;city.factoryMissions[String(g.worldX)]={attempts:city.factoryMissions[String(g.worldX)]?.attempts||1,completed:true,stage:3};
    // ذرات باقی‌ماندهٔ همین کارخانه به‌آرامی محو می‌شوند و منبع جدیدی از آن ساخته نمی‌شود.
    for(const particle of city.smokeParticles){if(particle.factoryX===g.worldX){particle.life=Math.min(particle.life,1.8);particle.max=Math.max(particle.max,1.8);particle.alpha=Math.min(particle.alpha||.2,.22);}}
    city.factoryOn=FACTORY_LOCATIONS.some(x=>city.factoryStates[String(x)]!==false);city.air=clamp(city.air+2,0,100);city.happiness=clamp(city.happiness+2,0,100);city.budget+=30;city.coinsEarned+=30;cityAddXP(25,'خاموش‌سازی موفق کارخانه');city.focusEffect={x:g.worldX,until:performance.now()+2500,label:'کارخانه با موفقیت خاموش شد'};showCityNotice('🏭 کارخانه خاموش شد؛ تولید دود تازه متوقف شد · +۳۰ سکه','good');$('factory-game-feedback').textContent='عملیات موفق بود! کارخانه خاموش شد و دود باقی‌مانده محو می‌شود.';$('factory-game-start').hidden=false;$('factory-game-start').textContent='پایان';saveCity();updateMetrics();render();}
  function inspectBuilding(worldX){
    const b=(city.buildings||[]).find(item=>Math.abs(item.x-worldX)<78);
    if(!b)return;
    const def=CITY_BUILDINGS.find(item=>item.id===b.id);if(!def)return;
    const modal=$("city-building-inspector");if(!modal)return;
    const upkeep=({hospital:5,clinic:2,community:2,school:2,education:2,fire:3,police:3,park:1,recycling:2,waste:3,station:2,bin:0}[b.id]||1)*(b.level||1);
    modal.querySelector(".city-building-title").textContent=`${def.emoji} ${def.name}`;
    modal.querySelector(".city-building-description").textContent=def.effect;
    modal.querySelector(".city-building-level").textContent=fa(b.level||1);
    modal.querySelector(".city-building-capacity").textContent=def.capacity||"شهری";
    modal.querySelector(".city-building-upkeep").textContent=`${fa(upkeep)} سکه`;
    modal.hidden=false;
  }
  function renderProgression(){
    const level=CITY_LEVELS[Math.min(9,city.level-1)],need=cityLevelThreshold(city.level),xp=city.level>=10?need:city.xp;
    const set=(id,v)=>{const el=$(id);if(el)el.textContent=v;};
    set("city-level-label",`رتبه ${fa(city.level)} از ۱۰`);set("city-level-title",level.name);set("city-level-badge",level.badge);set("city-xp-label",city.level>=10?"حداکثر رتبه · XP همچنان ذخیره می‌شود":`${fa(xp)} / ${fa(need)} XP تا رتبه بعد`);set("city-xp-total-label",`مجموع تجربه: ${fa(city.xpTotal||0)} XP`);
    const bar=$("city-xp-bar");if(bar)bar.style.width=`${city.level>=10?100:Math.min(100,xp/need*100)}%`;
    const view=$("city-missions-view");
    if(view){
      const completed=level.quests.filter(q=>cityObjectiveValue(q[1])>=q[2]).length;
      view.innerHTML=`<p>${level.story}</p><p><b>پیشرفت مرحله:</b> ${fa(completed)} از ۴ مأموریت</p>`+level.quests.map((q,i)=>{const val=cityObjectiveValue(q[1]),done=val>=q[2];return `<div class="city-quest ${done?"done":""}"><strong>${done?"✓":"◉"} ${q[0]} <button type="button" class="city-quest-help" data-mission-help="${q[0]}" aria-label="راهنمای ${q[0]}" title="برای دیدن راهنمای این مأموریت بزن">؟</button></strong><progress max="${q[2]}" value="${Math.min(q[2],val)}"></progress><small>${fa(Math.min(val,q[2]))} / ${fa(q[2])}</small></div>`;}).join("")+`<small>پاداش مرحله: ${fa(level.reward)} سکه و ${fa(level.xp)} XP · تکمیل همه مأموریت‌ها برای رفتن به مرحله بعد</small>`+`<div class="city-achievements"><b>🏅 دستاوردهای شهر</b><div>${[
        ["اولین درخت",city.plantedTrees>=1],["پاکبان حرفه‌ای",city.trashCollected>=20],["هوای پاک",city.air>=75],
        ["قهرمان حمل‌ونقل",city.stationBuilt],["خدمات شهری فعال",(city.buildings||[]).some(b=>["hospital","fire","police"].includes(b.id))],
        ["شهردار محبوب",city.happiness>=80],["شهر سبز",city.plantedTrees>=8],["شهردار افسانه‌ای",city.level>=10]
      ].map(a=>`<span class="${a[1]?"earned":""}">${a[1]?"🏅":"🔒"} ${a[0]}</span>`).join("")}</div></div>`;
      if(completed===4&&!city.claimedLevelRewards?.includes(city.level)){city.claimedLevelRewards=city.claimedLevelRewards||[];city.claimedLevelRewards.push(city.level);city.budget+=level.reward;city.coinsEarned+=level.reward;cityAddXP(level.xp,"پاداش تکمیل مرحله");setMessage(`مرحله ${fa(city.level)} کامل شد؛ ${fa(level.reward)} سکه دریافت کردی.`);}
    }
    const build=$("city-build-view");
    if(build){const groups=[["سلامت و درمان",["hospital","clinic","community"]],["آموزش",["school","education"]],["محیط‌زیست",["park","recycling","waste","bin"]],["حمل‌ونقل",["station"]],["خدمات شهری",["fire","police","admin","service"]],["صنعت",[]]];build.innerHTML=groups.map(([group,ids])=>`<section class="city-build-group"><h4>${group}</h4>${group==="صنعت"?`<div class="city-build-card"><span><b>🏭 مدیریت کارخانه‌های موجود</b><br><small>خاموش و روشن کردن کارخانه‌ها و کنترل دود</small></span><button type="button" id="city-factory-open-build">مدیریت</button></div>`:""}${CITY_BUILDINGS.filter(b=>ids.includes(b.id)).map(b=>{const owned=(city.buildings||[]).find(x=>x.id===b.id),unlocked=city.level>=b.level;return `<div class="city-build-card"><span><b>${b.emoji} ${b.name}</b><br><small>${fa(b.cost)} سکه · سطح ${fa(b.level)} · ${b.effect} · ظرفیت ${b.capacity||"شهری"}${owned?` · ارتقا ${fa(owned.level||1)}/۳`:""}</small></span><button data-city-build="${b.id}" ${(!unlocked||city.budget<b.cost||(owned&&(owned.level||1)>=3))?"disabled":""}>${owned?"ارتقا":"ساخت"}</button></div>`;}).join("")}</section>`).join("");}
    const map=$("city-map-view");
    if(map){map.innerHTML=`<div class="city-map-zoom"><span>نمای کلی شهر · دوربین همراه بازیکن</span></div><canvas class="city-minimap" id="city-minimap" width="520" height="88"></canvas><div class="city-district-list">${["residential","park","industrial","transport","recycling","health","development","smart","final"].map((d,i)=>`<span class="${city.unlockedDistricts.includes(d)?"":"locked"}">${city.unlockedDistricts.includes(d)?"🔓":"🔒"} ${["مسکونی","پارک","صنعتی","حمل‌ونقل","بازیافت","سلامت","توسعه","هوشمند","مرکزی"][i]}</span>`).join("")}</div>`;drawMiniMap();}
  }
  function drawMiniMap(){
    const c=$("city-minimap");if(!c)return;
    const x=c.getContext("2d");x.clearRect(0,0,c.width,c.height);
    const districts=[
      ["مسکونی","#82a96f"],["پارک","#5fba78"],["صنعتی","#8b9297"],["حمل‌ونقل","#7e9eb3"],
      ["بازیافت","#55a79a"],["سلامت","#d88f91"],["توسعه","#9d91bd"],
      ["هوشمند","#5b9eb6"],["مرکزی","#7f9bb9"]
    ];
    const ids=["residential","park","industrial","transport","recycling","health","development","smart","final"];
    const seg=c.width/districts.length;
    districts.forEach((d,i)=>{
      x.fillStyle=city.unlockedDistricts.includes(ids[i])?d[1]:"#39434a";
      x.fillRect(i*seg,0,seg+1,c.height);
      x.fillStyle="#ffffff20";x.fillRect(i*seg+3,8,seg-6,20);
      x.fillStyle="#f8fbff";x.font="10px NotoGame,Tahoma";x.textAlign="center";x.fillText(d[0],i*seg+seg/2,22);
      if(i>0){x.strokeStyle="#ffffff55";x.setLineDash([4,4]);x.beginPath();x.moveTo(i*seg,0);x.lineTo(i*seg,c.height);x.stroke();x.setLineDash([]);}
    });
    x.fillStyle="#4a535b";x.fillRect(0,42,c.width,25);
    x.strokeStyle="#f5e5a0";x.setLineDash([9,7]);x.beginPath();x.moveTo(0,54);x.lineTo(c.width,54);x.stroke();x.setLineDash([]);
    for(const b of city.buildings||[]){x.fillStyle="#ffe07c";x.fillRect(b.x/12000*c.width,35,7,7);}
    x.fillStyle="#fff";x.beginPath();x.arc(city.x/12000*c.width,54,5,0,Math.PI*2);x.fill();x.strokeStyle="#142a36";x.stroke();
    x.fillStyle="#102b3a";x.fillRect(clamp(city.camera/12000*c.width,0,c.width-8),72,Math.max(8,city.width/12000*c.width),5);
  }
  // شبکهٔ اشغال نقشه: جهان فعلی یک مسیر دوبعدیِ اسکرول‌شونده با نوار ساخت کنار پیاده‌رو است؛
  // هر footprint به سلول‌های ۷۰ واحدی تبدیل می‌شود تا برخوردها مستقل از فاصله‌گذاری تصادفی بررسی شوند.
  const WORLD_GRID={cell:70,minX:100,maxX:11900,rows:2};
  function footprintCells(x,width,depth=90,lane=1){
    const left=x-width/2,right=x+width/2,first=Math.floor(left/WORLD_GRID.cell),last=Math.floor((right-1)/WORLD_GRID.cell);
    const row=Math.max(0,Math.min(WORLD_GRID.rows-1,lane));const cells=[];
    for(let col=first;col<=last;col++)cells.push(`${col}:${row}`);
    return {cells,left,right,top:row*70,bottom:row*70+depth};
  }
  function worldObstacles(){
    const items=[];
    (city.buildings||[]).forEach(b=>items.push({x:b.x,width:b.width||112,depth:b.depth||92,lane:1,kind:'building'}));
    // خانه‌های ثابت نیز footprint دارند؛ ساختمان بازیکن و نهال نباید روی آن‌ها قرار بگیرد.
    Array.from({length:31},(_,i)=>100+i*390).forEach(x=>items.push({x,width:126,depth:100,lane:1,kind:'house'}));
    (city.plantedTreePositions||[]).forEach(x=>items.push({x,width:104,depth:112,lane:1,kind:'player-tree'}));
    FACTORY_LOCATIONS.forEach(x=>items.push({x,width:210,depth:160,lane:1,kind:'factory'}));
    // سازه‌های ثابت، ورودی محله‌ها و نوارهای عبور خودرو/پیاده‌رو رزرو هستند.
    Array.from({length:31},(_,i)=>100+i*390).forEach(x=>items.push({x,width:130,depth:70,lane:1,kind:'road'}));
    [900,1800,3900,4800,6600,7500,8400,11800].forEach(x=>items.push({x,width:210,depth:110,lane:1,kind:'landmark'}));
    // درختی از ابتدا در شهر وجود ندارد؛ جای کاشت برای بازیکن آزاد است.
    if(city.stationBuilt)items.push({x:city.stationX,width:160,depth:95,lane:1,kind:'station'});
    return items;
  }
  function canPlaceFootprint(x,width,depth=92,kind='building'){
    const f=footprintCells(x,width+12,depth,1);
    if(f.left<WORLD_GRID.minX||f.right>WORLD_GRID.maxX)return false;
    const occupied=new Set(f.cells);
    for(const o of worldObstacles()){
      const other=footprintCells(o.x,o.width+12,o.depth,o.lane);
      if(other.cells.some(cell=>occupied.has(cell)))return false;
    }
    return true;
  }
  function canPlaceBuildingAt(x,width=112){return canPlaceFootprint(x,width,92,'building');}
  function canPlantTreeAt(x){
    const f=footprintCells(x,82,108,1);
    if(f.left<WORLD_GRID.minX||f.right>WORLD_GRID.maxX)return false;
    // Only real structures, factories, roads and previously planted trees block planting.
    for(const o of worldObstacles()){
      if(!["building","house","player-tree","factory","road","landmark","station"].includes(o.kind))continue;
      const other=footprintCells(o.x,o.width+12,o.depth,o.lane);
      if(other.cells.some(cell=>f.cells.includes(cell)))return false;
    }
    return true;
  }
  function repairBuildingOverlaps(){
    const saved=[...(city.buildings||[])].sort((a,b)=>(a.x||0)-(b.x||0));
    city.buildings=[];
    for(const building of saved){
      const width=building.width||112;
      if(canPlaceBuildingAt(building.x,width)){city.buildings.push(building);continue;}
      let replacement=null;
      for(let offset=70;offset<=11800&&!replacement;offset+=70){
        for(const candidate of [building.x+offset,building.x-offset]){
          if(candidate>=WORLD_GRID.minX&&candidate<=WORLD_GRID.maxX&&canPlaceBuildingAt(candidate,width)){replacement=candidate;break;}
        }
      }
      if(replacement!==null){building.x=replacement;city.buildings.push(building);}else{city.buildings.push(building);}
    }
  }
  function buildCity(id){
    const def=CITY_BUILDINGS.find(b=>b.id===id);if(!def)return;
    const owned=(city.buildings||[]).find(b=>b.id===id);
    if(city.level<def.level){setMessage(`برای این ساختمان به سطح ${fa(def.level)} نیاز داری.`);return;}
    if(owned&&(owned.level||1)>=3){setMessage("این ساختمان به حداکثر سطح ارتقا رسیده است.");return;}
    if(city.budget<def.cost){setMessage("بودجه کافی نیست.");return;}
    city.budget-=def.cost;
    if(owned){owned.level=(owned.level||1)+1;}
    else{
      city.buildings=city.buildings||[];
      let x=null;const candidates=[];for(let d=0;d<=1800;d+=70){candidates.push(clamp(Math.round((city.x+d)/70)*70,120,11800));if(d)candidates.push(clamp(Math.round((city.x-d)/70)*70,120,11800));}
      x=candidates.find(pos=>canPlaceBuildingAt(pos,110));
      if(x===undefined||x===null){city.budget+=def.cost;setMessage('فضای خالی مناسبی برای ساخت این ساختمان وجود ندارد؛ دوربین را به محله دیگری ببر.');return;}
      city.buildingSequence=(city.buildingSequence||0)+1;city.buildings.push({id,x,width:112,depth:92,lane:1,level:1,instanceId:`B-${String(city.buildingSequence).padStart(4,'0')}`,builtAt:city.elapsed});
    }
    if(id==="station"){city.stationBuilt=true;city.stationX=city.buildings.find(b=>b.id==="station")?.x||clamp(city.x+100,180,11800);const removeCount=Math.min(4,Math.max(0,city.cars.length-2));for(let i=0;i<removeCount;i++)city.cars.pop();setupCars();}
    if(id==="park"){city.happiness=clamp(city.happiness+5,0,100);city.cleanCity=clamp(city.cleanCity+3,0,100);}
    if(id==="school"||id==="education")city.education=clamp(city.education+12,0,100);
    if(id==="police")city.security=clamp(city.security+15,0,100);
    if(id==="clinic"||id==="hospital"||id==="community")city.sickCitizens=Math.max(0,city.sickCitizens-(id==="hospital"?3:1));
    if(id==="clinic")city.citizenHealth=clamp(city.citizenHealth+8,0,100);
    if(id==="hospital")city.citizenHealth=clamp(city.citizenHealth+14,0,100);
    if(id==="admin")city.happiness=clamp(city.happiness+4,0,100);
    if(id==="service"||id==="fire")city.security=clamp(city.security+8,0,100);
    if(id==="recycling"){city.cleanCity=clamp(city.cleanCity+5,0,100);}
    if(id==="waste"){city.cleanCity=clamp(city.cleanCity+8,0,100);}
    if(id==="bin")city.binCapacity=(city.binCapacity||0)+30;
    cityAddXP(25,"ساخت یا ارتقای زیرساخت");saveCity();updateMetrics();renderProgression();render();
    showCityNotice(`${def.emoji} ${def.name} در شهر ساخته شد.`,"good");
  }
  function selectCityTab(tab){
    ["missions","build","map"].forEach(t=>{const el=$(`city-${t}-view`),btn=$(`city-${t}-tab`);if(el)el.hidden=t!==tab;if(btn)btn.classList.toggle("active",t===tab);});
    if(tab==="map")drawMiniMap();
  }

  function render() {
    if(!ctx || !city.width || !city.height)return;
    const w=city.width,h=city.height,g=city.ground,cam=city.camera;
    const totalMinutes=Math.floor((city.daySeconds/city.dayLength)*1440)%1440;
    const phaseInfo=dayPhase(totalMinutes);
    const skyStops=[
      {t:0,top:[9,17,43],bottom:[45,59,86]}, {t:300,top:[28,39,75],bottom:[120,91,112]},
      {t:360,top:[235,132,91],bottom:[255,205,151]}, {t:420,top:[85,169,220],bottom:[202,230,240]},
      {t:720,top:[55,151,224],bottom:[195,231,247]}, {t:1020,top:[242,133,91],bottom:[255,190,130]},
      {t:1140,top:[112,66,103],bottom:[65,59,92]}, {t:1200,top:[9,17,43],bottom:[45,59,86]},
      {t:1440,top:[9,17,43],bottom:[45,59,86]}
    ];
    let seg=0;while(seg<skyStops.length-1&&totalMinutes>skyStops[seg+1].t)seg++;
    const ka=skyStops[seg],kb=skyStops[Math.min(seg+1,skyStops.length-1)];
    const blend=(totalMinutes-ka.t)/Math.max(1,kb.t-ka.t);
    const airQuality=clamp(Number(city.air)||0,0,100);
    const pollution=1-airQuality/100;
    const topBase=mixColor(ka.top,kb.top,blend),bottomBase=mixColor(ka.bottom,kb.bottom,blend);
    const hazeTargetTop=phaseInfo.key==="night"?[30,37,48]:[112,119,122];
    const hazeTargetBottom=phaseInfo.key==="night"?[48,55,66]:[145,151,151];
    const top=mixColor(topBase,hazeTargetTop,pollution*.78);
    const bottom=mixColor(bottomBase,hazeTargetBottom,pollution*.72);
    const sky=ctx.createLinearGradient(0,0,0,g);
    sky.addColorStop(0,`rgb(${top.join(",")})`);sky.addColorStop(1,`rgb(${bottom.join(",")})`);
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    ctx.save();ctx.translate(w/2,g/2);ctx.scale(city.zoom||1,city.zoom||1);ctx.translate(-w/2,-g/2);
    // خورشید از سپیده‌دم تا غروب در آسمان حرکت می‌کند؛ شب ماه جای آن را می‌گیرد.
    if(totalMinutes>=330&&totalMinutes<1110){
      const pSun=(totalMinutes-330)/780,sx=w*(.08+.84*pSun),sy=g*(.40-.31*Math.sin(Math.PI*pSun));
      const glow=ctx.createRadialGradient(sx,sy,5,sx,sy,72);glow.addColorStop(0,"rgba(255,239,166,.55)");glow.addColorStop(1,"rgba(255,226,145,0)");
      ctx.fillStyle=glow;ctx.beginPath();ctx.arc(sx,sy,72,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#ffe79a";ctx.beginPath();ctx.arc(sx,sy,24,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#fff7d5";ctx.beginPath();ctx.arc(sx-7,sy-7,7,0,Math.PI*2);ctx.fill();
    }else{
      const moonMinutes=totalMinutes>=1200?totalMinutes-1200:totalMinutes+240;
      const pMoon=moonMinutes/540,mx=w*(.12+.76*pMoon),my=g*(.38-.24*Math.sin(Math.PI*pMoon));
      ctx.fillStyle="rgba(214,231,255,.13)";ctx.beginPath();ctx.arc(mx,my,42,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#eef3e2";ctx.beginPath();ctx.arc(mx,my,21,0,Math.PI*2);ctx.fill();
      ctx.fillStyle=`rgb(${top.join(",")})`;ctx.beginPath();ctx.arc(mx+9,my-7,18,0,Math.PI*2);ctx.fill();
    }
    if(phaseInfo.key!=="day"){
      const alpha=phaseInfo.key==="night"?.9:phaseInfo.key==="twilight"?.42:.18;
      for(let i=0;i<58;i++){const sx=(i*97+23)%Math.max(1,w),sy=15+(i*41)%Math.max(30,g*.55);ctx.fillStyle=`rgba(255,255,225,${alpha*(.65+.35*Math.sin(city.elapsed*2+i))})`;ctx.fillRect(sx,sy,i%7===0?2:1,i%7===0?2:1);}
    }
    // مه آلودگی: با افت کیفیت هوا، لایهٔ خاکستری به‌آرامی پررنگ‌تر می‌شود.
    // Haze is driven by the exact pollution value shown in the dashboard.
    if(pollution>.015){
      const hazeAlpha=Math.min(.48,Math.pow(pollution,1.15)*.48);
      ctx.fillStyle=`rgba(91,101,108,${hazeAlpha})`;ctx.fillRect(0,0,w,h);
      if(pollution>.48){
        const veil=ctx.createLinearGradient(0,0,0,g);
        veil.addColorStop(0,`rgba(76,84,91,${pollution*.18})`);
        veil.addColorStop(1,`rgba(126,130,128,${pollution*.27})`);
        ctx.fillStyle=veil;ctx.fillRect(0,0,w,g);
      }
    }
    if(city.weather==="گردوغبار"){ctx.fillStyle="#c69a5b25";ctx.fillRect(0,0,w,g);}
    if(city.weather==="مه‌آلود"){ctx.fillStyle="rgba(220,232,235,.22)";ctx.fillRect(0,0,w,h);}
    if(city.weather==="بارانی"||city.weather==="طوفانی"){
      ctx.strokeStyle="#b9d9ed88";ctx.lineWidth=1.2;
      for(let i=0;i<(city.weather==="طوفانی"?75:42);i++){const rx=(i*83+city.elapsed*city.windSpeed*city.windDirection*2)%(w+50);const ry=(i*47+city.elapsed*190)%(g+20);ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx-5,ry+(city.weather==="طوفانی"?18:12));ctx.stroke();}
    } else if(city.windSpeed>12){
      ctx.strokeStyle="#ffffff30";ctx.lineWidth=1;
      for(let i=0;i<7;i++){const wx=((i*137+city.elapsed*city.windSpeed*city.windDirection*2)%(w+100)+w+100)%(w+100)-50;const wy=35+i*27;ctx.beginPath();ctx.moveTo(wx,wy);ctx.lineTo(wx+city.windDirection*22,wy);ctx.stroke();}
    }
    // ابرها با باد حرکت می‌کنند و در شب و هوای ابری روشنایی متناسب دارند.
    const cloudAlpha=(city.weather==="ابری"?.92:.72)*(.45+phaseInfo.light*.55);
    for(let i=0;i<6;i++){const drift=city.elapsed*city.windSpeed*.22*city.windDirection;const x=((i*310+drift-cam*.22)%(w+220)+w+220)%(w+220)-90;const y=65+(i%3)*38;ctx.globalAlpha=cloudAlpha;ctx.fillStyle=city.weather==="ابری"?"#cbd8df":"#ffffff";ctx.beginPath();ctx.ellipse(x,y+8,31,12,0,0,Math.PI*2);ctx.ellipse(x-17,y+5,18,12,0,0,Math.PI*2);ctx.ellipse(x+13,y,22,17,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}
    // افق طبیعی چندلایه؛ آسمان آبی باز و دورنمای کوهستانی جای پس‌زمینهٔ خانه‌مانند را می‌گیرد.
    const horizonFade=ctx.createLinearGradient(0,g*.42,0,g);
    horizonFade.addColorStop(0,"rgba(255,255,255,0)");
    horizonFade.addColorStop(1,`rgba(218,239,244,${.12+pollution*.12})`);
    ctx.fillStyle=horizonFade;ctx.fillRect(0,g*.35,w,g*.65);
    for(let layer=0;layer<3;layer++){
      const drift=cam*[.08,.14,.22][layer],base=g-[18,10,2][layer];
      ctx.beginPath();ctx.moveTo(0,g);
      for(let x=-40;x<=w+60;x+=28){
        const wx=x+drift, ridge=base-Math.max(0,Math.sin(wx*.004+layer*1.7))*[52,78,105][layer]
          -Math.max(0,Math.sin(wx*.009+layer*2.4))*[12,20,26][layer];
        ctx.lineTo(x,ridge);
      }
      ctx.lineTo(w,g);ctx.closePath();
      ctx.fillStyle=["#789b91","#638b78","#4e795f"][layer];ctx.globalAlpha=[.62,.78,.92][layer];ctx.fill();ctx.globalAlpha=1;
    }
    // فضای سبز و پیاده‌رو
    rect(0,g,w,h-g,"#79b96b");rect(0,g,w,12,"#4d8b51");rect(0,g+12,w,32,"#d6d4c5");
    // خیابان دوطرفه
    rect(0,g+44,w,Math.max(80,h-g-44),"#454e57");rect(0,g+44,w,5,"#343b42");
    for(let x=-(cam%120);x<w;x+=120)rect(x,g+91,62,5,"#f5e7a4");
    for(let x=-(cam%72);x<w;x+=72)rect(x,g+79,34,3,"#cbd1d1");
    // خط‌کشی عابر پیاده و چراغ‌های خیابان برای خواناتر شدن فضای شهر
    for(let x=260;x<12000;x+=720){const sx=x-cam;if(sx>-40&&sx<w+40){for(let k=0;k<6;k++)rect(sx+k*13,g+50,7,28,"#f4f1df");}}
    for(let x=250;x<12000;x+=520){const sx=x-cam;if(sx>-50&&sx<w+50){drawStreetLamp(sx,g);if(phaseInfo.key==="night"||phaseInfo.key==="twilight"){ctx.fillStyle="#ffe49a33";ctx.beginPath();ctx.arc(sx+12,g-120,48,0,Math.PI*2);ctx.fill();}}}
    // چراغ‌های سه‌حالته در تقاطع‌ها؛ هر چراغ دقیقاً با منطق توقف خودروها هماهنگ است.
    for(const worldX of [1200,3000,4400]){const sx=worldX-cam;if(sx>-45&&sx<w+45)drawTrafficSignal(sx,g,worldX);}
    // عناصر ثابت در مختصات دنیای شهر
    const items=[];
    const fixedVisualStructures=[...FACTORY_LOCATIONS,900,1800,3900,4800,6600,7500,8400,11800];
    for(let i=0;i<31;i++){
      const x=100+i*390;
      // خانه‌ها از کارخانه‌ها و بناهای شاخص فاصله می‌گیرند تا نماها روی هم نیفتند.
      if(fixedVisualStructures.some(anchor=>Math.abs(anchor-x)<190))continue;
      items.push({x,draw:()=>drawHouse(x-cam,g,i)});
    }
    // هر بخش از نقشه هویت بصری جداگانه دارد؛ مسیر خیابان در تمام مناطق پیوسته می‌ماند.
    for(const fx of [2860,3160,3460,9250,10100])items.push({x:fx,draw:()=>drawFactory(fx-cam,g,fx)});
    const districtLandmarks=[
      [900,"park"],[1800,"commercial"],[3900,"transport"],[4800,"recycling"],
      [6600,"health"],[7500,"development"],[8400,"smart"],[11800,"final"]
    ];
    for(const [wx,type] of districtLandmarks)items.push({x:wx,draw:()=>drawDistrictLandmark(wx-cam,g,type)});
    if(city.stationBuilt)items.push({x:city.stationX,draw:()=>drawStation(city.stationX-cam,g)});
    // درخت‌ها فقط پس از کاشت بازیکن رسم می‌شوند.

    city.plantedTrees && Array.from({length:city.plantedTrees},(_,i)=>{const x=city.plantedTreePositions[i] ?? (220+i*215);const growth=city.treeGrowth[i]?.age ?? 5;const scale=.12+.98*clamp(growth/2,0,1);items.push({x,draw:()=>{
      // باغچهٔ کوچک، محل کاشت بازیکن را از درخت‌های تزئینی شهر متمایز می‌کند.
      rect(x-cam-34,g-5,68,8,"#8a7650");rect(x-cam-30,g-4,60,3,"#b5a16c");
      if(growth<2){ctx.strokeStyle="#d7f6a899";ctx.lineWidth=3;ctx.beginPath();ctx.arc(x-cam,g-24,18+growth*9,0,Math.PI*2);ctx.stroke();}
      drawTree(x-cam,g,scale);
    }});});
    items.sort((a,b)=>a.x-b.x);for(const item of items)if(item.x-cam>-220&&item.x-cam<w+220)item.draw();
    for(const b of city.buildings||[]){const sx=b.x-cam;if(sx>-150&&sx<w+150){const col={park:"#4d9b61",recycling:"#4e9e9a",waste:"#647d83",clinic:"#e8e8df",hospital:"#f4f0e9",station:"#4e91aa",housing:"#c98c6a",admin:"#778ca8",service:"#b56d52",school:"#e8bd58",education:"#77a9c8",fire:"#c95d4f",police:"#547b9e",bin:"#4b9b79",community:"#8f9bb7"}[b.id]||"#8c9ca3";rect(sx-38,g-82,76,82,col);rect(sx-30,g-72,60,18,"#d7e8e7");rect(sx-12,g-43,24,43,"#4a5a64");
      if(["hospital","clinic","community"].includes(b.id)){rect(sx-9,g-68,18,5,"#d84a4a");rect(sx-3,g-74,6,17,"#d84a4a");}
      if(b.id==="school"){for(let k=0;k<3;k++)rect(sx-27+k*19,g-61,12,12,"#9dd9ed");rect(sx-8,g-91,16,10,"#c94f43");}
      if(b.id==="fire"||b.id==="police"){ctx.fillStyle=b.id==="fire"?"#f6c14a":"#dbeaf3";ctx.font="bold 19px NotoGame,Tahoma";ctx.textAlign="center";ctx.fillText(b.id==="fire"?"✚":"★",sx,g-50);}
      if(b.id==="bin"){rect(sx-18,g-55,36,38,"#287a9d");rect(sx-21,g-59,42,6,"#a9d9e5");}
      if(b.id==="hospital"){rect(sx+35,g-27,48,18,"#f2f4f5");rect(sx+39,g-24,17,8,"#9bd0e0");rect(sx+58,g-24,17,8,"#9bd0e0");ctx.fillStyle="#d84a4a";ctx.fillRect(sx+55,g-30,5,15);ctx.fillRect(sx+50,g-25,15,5);ctx.fillStyle="#263b48";ctx.beginPath();ctx.arc(sx+45,g-8,5,0,Math.PI*2);ctx.arc(sx+73,g-8,5,0,Math.PI*2);ctx.fill();}
      if(b.id==="park"){rect(sx-29,g-17,58,4,"#815638");rect(sx-24,g-28,5,13,"#805a3e");rect(sx+20,g-28,5,13,"#805a3e");}
      }}
    // زباله‌های قابل جمع‌آوری در کنار خیابان
    city.trashPositions.forEach((tx,i)=>{if(city.trashCollectedFlags?.[i])return;const sx=tx-cam;if(sx>-45&&sx<w+45){
      ctx.fillStyle="#17252b55";ctx.beginPath();ctx.ellipse(sx,g+37,19,4,0,0,Math.PI*2);ctx.fill();
      const type=i%5;ctx.save();ctx.translate(sx,g+24);
      if(type===0){ctx.fillStyle="#56a8c5";ctx.fillRect(-5,-13,10,25);ctx.fillStyle="#d9f4ff";ctx.fillRect(-3,-17,6,5);ctx.fillStyle="#b8e7f3";ctx.fillRect(-4,-5,8,3);}
      else if(type===1){ctx.fillStyle="#c8d1d5";ctx.fillRect(-9,-9,18,18);ctx.fillStyle="#eaf0f2";ctx.fillRect(-7,-12,14,4);ctx.fillStyle="#e46f52";ctx.fillRect(-8,-2,16,5);}
      else if(type===2){ctx.rotate(-.16);ctx.fillStyle="#f3eee0";ctx.fillRect(-12,-8,24,16);ctx.strokeStyle="#c3bda9";ctx.strokeRect(-12,-8,24,16);ctx.beginPath();ctx.moveTo(-6,-4);ctx.lineTo(5,5);ctx.stroke();}
      else if(type===3){ctx.fillStyle="#e9d8b7";ctx.beginPath();ctx.moveTo(-10,-12);ctx.lineTo(8,-10);ctx.lineTo(13,8);ctx.lineTo(0,13);ctx.lineTo(-13,5);ctx.closePath();ctx.fill();ctx.strokeStyle="#b9a887";ctx.stroke();}
      else{ctx.fillStyle="#d6aa45";ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*2);ctx.fill();ctx.fillStyle="#f4d778";ctx.fillRect(-5,-3,10,4);}
      ctx.restore();if(!isCityTouchDevice()){ctx.fillStyle="#102333";ctx.font="bold 12px NotoGame,Tahoma";ctx.textAlign="center";ctx.fillText("E",sx,g+57);}
      if(Math.abs(city.x-tx)<150){const item=TRASH_TYPES[i%TRASH_TYPES.length];const label=`${item.icon} ${item.name}`;ctx.font="bold 11px NotoGame,Tahoma,Arial,sans-serif";ctx.textAlign="center";const labelWidth=ctx.measureText(label).width+18;ctx.fillStyle="#102d35e8";ctx.fillRect(sx-labelWidth/2,g+59,labelWidth,23);ctx.strokeStyle="#bcebd0a0";ctx.lineWidth=1;ctx.strokeRect(sx-labelWidth/2,g+59,labelWidth,23);ctx.fillStyle="#fff";ctx.fillText(label,sx,g+75);}
    }});
    if(city.litterEffect&&performance.now()<city.litterEffect.until){const lx=city.litterEffect.x-cam;const t=1-(city.litterEffect.until-performance.now())/900;ctx.fillStyle="#f4d36e";ctx.beginPath();ctx.arc(lx,g+8-Math.sin(t*Math.PI)*30,4,0,Math.PI*2);ctx.fill();}
    // شهروندان در لایهٔ جلویی پیاده‌رو رسم می‌شوند تا پشت درخت‌ها پنهان نشوند.
    for(let i=0;i<18;i++){const x=300+i*560+Math.sin(city.elapsed*.35+i)*22;const sx=x-cam;const moodColor=city.citizenHealth<35?"#777b83":city.happiness>75?["#4b9d72","#55a7b9","#7b9d52"][i%3]:["#4b83b7","#d17a55","#8a6bb0"][i%3];if(sx>-80&&sx<w+80)drawCitizen(sx,g,moodColor,i);}
    if(city.bus){const bx=city.bus.x-cam;if(bx>-160&&bx<w+160)drawBus({...city.bus,x:bx},g);}
    for(const car of city.cars){const sx=car.x-cam;if(sx>-110&&sx<w+110)drawCar({...car,x:sx},g);}
    // دودهای باقی‌مانده پس از خاموشی کارخانه در باد حرکت می‌کنند و به‌آرامی محو می‌شوند.
    for(const q of city.smokeParticles){
      const sx=q.x-cam;if(sx<-90||sx>w+90)continue;
      const fade=Math.max(0,Math.min(1,q.life/q.max));
      const alpha=Math.min(.78,(q.alpha||.48)*fade);
      const radius=Math.max(2,q.r);
      const grad=ctx.createRadialGradient(sx-radius*.18,q.y-radius*.22,1,sx,q.y,radius);
      const tone=q.tone||90;
      grad.addColorStop(0,`rgba(${tone+34},${tone+39},${tone+42},${alpha*.92})`);
      grad.addColorStop(.58,`rgba(${tone},${tone+7},${tone+10},${alpha*.76})`);
      grad.addColorStop(1,`rgba(${tone-8},${tone-2},${tone+2},0)`);
      ctx.fillStyle=grad;ctx.beginPath();ctx.arc(sx,q.y,radius,0,Math.PI*2);ctx.fill();
    }
    // اعلان تعاملی بالای نزدیک‌ترین زباله
    const trashNear=nearestTrashIndex();if(trashNear>=0){const tx=city.trashPositions[trashNear]-cam;if(tx>-30&&tx<w+30){ctx.fillStyle="#102333eF";ctx.fillRect(tx-76,g+64,152,24);ctx.fillStyle="#fff";ctx.font="bold 11px NotoGame,Tahoma";ctx.textAlign="center";ctx.fillText(isCityTouchDevice()?"دکمهٔ جمع‌آوری را بزن":"E · جمع‌آوری زباله",tx,g+81);}}
    // شخصیت بازیکن
    const px=city.x-cam,py=city.y;
    drawPlayer(px,py);
    // نشانگر نزدیک کارخانه
    if(Math.abs(city.x-1530)<210){ctx.fillStyle="#102333dd";ctx.fillRect(w/2-120,g-225,240,28);ctx.fillStyle="#fff";ctx.font="12px NotoGame,Tahoma";ctx.textAlign="center";ctx.fillText("کارخانه در نزدیکی توست؛ شاخص‌ها را مدیریت کن",w/2,g-206);}
    // لایهٔ نور شب پس از رسم شهر اعمال می‌شود تا تمام ساختمان‌ها و خیابان واقعاً تاریک شوند.
    if(phaseInfo.light<.98){ctx.fillStyle=`rgba(8,15,38,${(1-phaseInfo.light)*.36})`;ctx.fillRect(0,0,w,h);}
    if(phaseInfo.key==="night"||phaseInfo.key==="twilight"){
      for(let x=250;x<12000;x+=520){const sx=x-cam;if(sx>-50&&sx<w+50){ctx.fillStyle="rgba(255,218,132,.16)";ctx.beginPath();ctx.arc(sx+12,g-120,42,0,Math.PI*2);ctx.fill();ctx.fillStyle="rgba(255,231,170,.8)";ctx.fillRect(sx+7,g-126,12,4);}}
    }
    ctx.restore();
    if(city.focusEffect&&performance.now()<city.focusEffect.until){const sx=city.focusEffect.x-cam,sy=g+5;const pulse=1+Math.sin(city.elapsed*7)*.08;const grad=ctx.createRadialGradient(sx,sy,45,sx,sy,Math.max(w,h)*.72);grad.addColorStop(0,"rgba(0,0,0,0)");grad.addColorStop(.28,"rgba(0,0,0,.08)");grad.addColorStop(1,"rgba(0,0,0,.66)");ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);ctx.strokeStyle="#ffe27a";ctx.lineWidth=4;ctx.beginPath();ctx.arc(sx,sy-20,48*pulse,0,Math.PI*2);ctx.stroke();ctx.fillStyle="#102333";ctx.fillRect(Math.max(8,Math.min(w-220,sx-105)),Math.max(55,sy-105),210,30);ctx.fillStyle="#fff";ctx.font="bold 12px NotoGame,Tahoma";ctx.textAlign="center";ctx.fillText(city.focusEffect.label,Math.max(8,Math.min(w-220,sx-105))+105,sy-85);}
  }
  function update(dt) {
    city.elapsed+=dt;city.saveClock+=dt;
    updateAirDrivenTraffic(dt);
    city.litterClock=(city.litterClock||0)+dt;city.sicknessClock=(city.sicknessClock||0)+dt;
    city.buildingUpkeepClock=(city.buildingUpkeepClock||0)+dt;
    // شهروندان گاهی زباله تولید می‌کنند؛ مراکز آموزشی و سطل‌ها احتمال رهاسازی را کم می‌کنند.
    if(city.litterClock>18 && city.trashPositions.length<100){
      city.litterClock=0;
      const educationFactor=1-Math.min(.55,(city.education||0)/180);
      if(Math.random()<.62*educationFactor){
        const visibleCitizens=Array.from({length:18},(_,i)=>300+i*560+Math.sin(city.elapsed*.35+i)*22).filter(wx=>wx>=city.camera-50&&wx<=city.camera+city.width+50);
        const citizenX=visibleCitizens.length?visibleCitizens[Math.floor(Math.random()*visibleCitizens.length)]:city.x;
        const litterX=clamp(Math.round((citizenX+((Math.random()-.5)*90))/35)*35,100,11800);
        city.litterEffect={x:litterX,until:performance.now()+900};
        city.citizenLitterCount=(city.citizenLitterCount||0)+1;
        const binCanTake=(city.binCapacity||0)>(city.binFill||0);
        if(binCanTake&&Math.random()<.38){city.binFill++;city.cleanCity=clamp(city.cleanCity+.05,0,100);}
        else{
          city.trashPositions.push(litterX);city.trashCollectedFlags=city.trashCollectedFlags||[];
          city.trashCollectedFlags.push(false);city.cleanCity=clamp(city.cleanCity-.35,0,100);
        }
      }
    }
    if(city.sicknessClock>=35){city.sicknessClock=0;if(city.air<38)city.sickCitizens=Math.min(35,(city.sickCitizens||0)+1);}
    if(city.buildingUpkeepClock>=60){
      city.buildingUpkeepClock=0;
      const upkeep=(city.buildings||[]).reduce((sum,b)=>sum+(({hospital:5,clinic:2,community:2,school:2,education:2,fire:3,police:3,park:1,recycling:2,waste:3,station:2,bin:0}[b.id]||1)*(b.level||1)),0);
      if(upkeep>0){city.budget=Math.max(0,city.budget-upkeep);if(city.budget===0)city.happiness=clamp(city.happiness-1,0,100);}
    }
    city.daySeconds+=dt; if(city.daySeconds>=city.dayLength){city.daySeconds-=city.dayLength;city.dayNumber++;saveCity();}
    if(city.saveClock>=5){city.saveClock=0;saveCity();renderProgression();}
    const speed=220;city.vx=0;
    if(city.keys.ArrowLeft||city.keys.KeyA)city.vx=-speed;
    if(city.keys.ArrowRight||city.keys.KeyD)city.vx=speed;
    city.x=clamp(city.x+city.vx*dt,70,11920);
    if((city.keys.Space||city.keys.ArrowUp||city.keys.KeyW)&&city.onGround){city.vy=-470;city.onGround=false;}
    city.vy+=1300*dt;city.y+=city.vy*dt;
    const floor=city.ground+42-63;if(city.y>=floor){city.y=floor;city.vy=0;city.onGround=true;}
    city.camera=clamp(city.x-city.width/(2*(city.zoom||1)),0,12000-city.width/(city.zoom||1));
    const collectControl=$("city-collect-button");if(collectControl){const ready=nearestTrashIndex()>=0;collectControl.disabled=!ready;collectControl.textContent=ready?"🗑 جمع‌آوری":"نزدیک شو";collectControl.setAttribute("aria-label",ready?"جمع‌آوری زباله":"برای جمع‌آوری به زباله نزدیک شو");collectControl.classList.toggle("city-collect-ready",ready);}

    // حرکت خودروها در دو خط یک‌طرفه؛ چراغ قرمز و زرد توقف ایجاد می‌کنند.
    const roadStart=95,roadEnd=8905,minGap=140;
    for(const car of city.cars){
      const signals=[1200,3000,4400];
      let mustStop=false;
      for(const stopLine of signals){
        const state=trafficSignalState(stopLine);
        const distance=car.direction>0?stopLine-car.x:car.x-stopLine;
        // جلوی خودرو پیش از خط توقف می‌ایستد؛ زرد نیز برای جلوگیری از عبور ناایمن توقف می‌دهد.
        if((state==='red'||state==='yellow')&&distance>=0&&distance<=118){mustStop=true;break;}
      }
      car.targetSpeed=car.direction*82;
      const desired=mustStop?0:car.targetSpeed;
      const accel=260*dt;
      car.speed=typeof car.speed==='number'?car.speed:desired;
      car.speed+=Math.sign(desired-car.speed)*Math.min(Math.abs(desired-car.speed),accel);
      car.x+=car.speed*dt;
    }
    for(let lane=0;lane<2;lane++){
      const group=city.cars.filter(car=>car.lane===lane);
      if(lane===0){
        group.sort((a,b)=>b.x-a.x); // جلویی در سمت راست
        for(let i=0;i<group.length;i++){
          const car=group[i];
          if(i===0)car.x=Math.min(car.x,roadEnd);
          else car.x=Math.min(car.x,group[i-1].x-minGap);
        }
      }else{
        group.sort((a,b)=>a.x-b.x); // جلویی در سمت چپ
        for(let i=0;i<group.length;i++){
          const car=group[i];
          if(i===0)car.x=Math.max(car.x,roadStart);
          else car.x=Math.max(car.x,group[i-1].x+minGap);
        }
      }
      // سرعت خودروهای عقب با نزدیک‌شدن به جلویی کم می‌شود؛ برخورد رخ نمی‌دهد.
      for(let i=1;i<group.length;i++){
        const leader=group[i-1],follower=group[i];
        const gap=lane===0?leader.x-follower.x:follower.x-leader.x;
        if(gap<minGap+28)follower.speed=lane===0?Math.min(follower.speed,leader.speed):Math.max(follower.speed,leader.speed);
        else follower.speed=lane===0?Math.max(follower.speed,76):Math.min(follower.speed,-76);
      }
    }

    if(city.bus){
      city.bus.phase+=dt;
      if(city.bus.phase<5)city.bus.x=Math.min(city.stationX+55,city.bus.x+115*dt);
      else if(city.bus.phase<10)city.bus.x=city.stationX+55;
      else if(city.bus.phase<18)city.bus.x+=145*dt;
      else {city.bus.phase=0;city.bus.x=city.stationX-120;}
    }
    for(const tree of city.treeGrowth)tree.age=Math.min(5,tree.age+dt);
    // چرخهٔ آب‌وهوا: باد جهت پخش آلودگی را عوض می‌کند؛ باران هوا را می‌شوید و گردوغبار آن را بدتر می‌کند.
    city.weatherClock+=dt;
    if(city.weatherClock>=75){
      city.weatherClock=0;
      const cycle=["آفتابی","ابری","بارانی","طوفانی","مه‌آلود","گردوغبار"];
      city.weather=cycle[(cycle.indexOf(city.weather)+1)%cycle.length];
      city.windDirection=city.windDirection===1?-1:1;
      city.windSpeed=city.weather==="طوفانی"?28+Math.round(Math.random()*10):8+Math.round(Math.random()*22);
      setMessage(`آب‌وهوا تغییر کرد: ${city.weather} · باد ${city.windDirection>0?"به شرق":"به غرب"} می‌وزد.`);
    }
    city.windSpeed=clamp(city.windSpeed+Math.sin(city.elapsed*.17)*.025,5,38);
    // تولید ذرات دود فقط هنگام روشن بودن کارخانه؛ ذرات قبلی با باد جابه‌جا و محو می‌شوند.
    // دود واقعیِ ذره‌ای: هر دودکش منبع مستقل دارد؛ نرخ و تیرگی بر پایهٔ آلودگی است.
    const pollution=clamp(100-city.air,0,100)/100;
    const activeFactorySources=FACTORY_LOCATIONS.filter(x=>city.factoryStates?.[String(x)]!==false);
    const activeFactoryCount=activeFactorySources.length;
    const smokeRate=activeFactoryCount?activeFactoryCount/3*(.22+pollution*5.8)*(1-city.factoryFilterLevel*.24)*(city.factoryFault?1.55:1):0;
    city.smokeEmitClock=(city.smokeEmitClock||0)+dt*smokeRate;
    const chimneys=FACTORY_LOCATIONS.flatMap(fx=>[{x:fx+43,y:city.ground-194},{x:fx+160,y:city.ground-222}]);
    while(city.smokeEmitClock>=1 && activeFactoryCount>0){
      city.smokeEmitClock-=1;
      if(city.smokeParticles.length>190)city.smokeParticles.splice(0,city.smokeParticles.length-190);
      const sourcePool=chimneys.filter(ch=>activeFactorySources.some(fx=>Math.abs(ch.x-(fx+43))<10||Math.abs(ch.x-(fx+160))<10));const source=sourcePool[Math.floor(Math.random()*Math.max(1,sourcePool.length))]||chimneys[0];
      const dark=city.air<20?48:city.air<40?62:city.air<60?76:city.air<80?94:125;
      city.smokeParticles.push({factoryX:activeFactorySources.find(fx=>Math.abs(source.x-(fx+43))<10||Math.abs(source.x-(fx+160))<10),x:source.x+(Math.random()-.5)*7,y:source.y,vx:city.windDirection*(4+city.windSpeed*.42)+(Math.random()-.5)*7,vy:-(22+Math.random()*20),life:6+Math.random()*4,max:10,r:8+Math.random()*11,alpha:.20+pollution*.62,tone:dark});
    }
    for(let i=city.smokeParticles.length-1;i>=0;i--){const q=city.smokeParticles[i];q.x+=(q.vx+city.windDirection*city.windSpeed*.24)*dt;q.y+=q.vy*dt;q.life-=dt;q.r+=dt*(2.4+pollution*.018);q.alpha=Math.max(0,(q.alpha||.42)-dt*.018);if(q.life<=0||q.alpha<=.015)city.smokeParticles.splice(i,1);}
    const minutes=(city.daySeconds/city.dayLength)*1440;
    const sunlight=Math.max(0,Math.sin((minutes-360)/720*Math.PI));
    const cloudFactor=city.weather==="ابری"?.65:city.weather==="بارانی"?.48:city.weather==="طوفانی"?.35:city.weather==="مه‌آلود"?.58:1;
    // آلودگی کارخانه و ترافیک به‌صورت تدریجی بر کیفیت هوا اثر می‌گذارند.
    if(activeFactoryCount)city.air=clamp(city.air-(activeFactoryCount*.105)*(1-city.factoryFilterLevel*.24)*dt,0,100);
    else city.air=clamp(city.air+.015*dt,0,100);
    const trafficEmission=city.cars.reduce((sum,c)=>sum+(c.active===false?0:(Math.abs(c.speed||82)>5?1:.25)),0);
    const litterLoad=Math.max(0,city.trashPositions.length-city.trashCollected);city.air=clamp(city.air-Math.max(0,litterLoad-35)*.0018*dt,0,100);
    // هر خودروی فعال آلایندگی واقعی ایجاد می‌کند؛ ایستگاه حمل‌ونقل با کم‌کردن خودروها اثر مستقیم دارد.
    city.air=clamp(city.air-trafficEmission*((city.stationBuilt ? 0.018 : 0.028))*dt,0,100);
    if(city.plantedTrees>0)city.air=clamp(city.air+Math.min(.42,city.plantedTrees*.035)*dt,0,100);
    if(city.weather==="بارانی")city.air=clamp(city.air+.12*dt,0,100);
    if(city.weather==="طوفانی")city.air=clamp(city.air+.05*dt,0,100);
    if(city.weather==="گردوغبار")city.air=clamp(city.air-(.10+city.windSpeed*.002)*dt,0,100);
    // باد آلودگی را در امتداد شهر جابه‌جا می‌کند؛ باد قوی‌تر بخشی از آلودگی را پراکنده می‌کند.
    if(city.windSpeed>20)city.air=clamp(city.air+(city.windSpeed-20)*.006*dt,0,100);
    if(city.air>=75&&!city.missions.airTarget){city.missions.airTarget=true;earnCoins(15,"کیفیت هوا به ۷۵ رسید");}
    const airBand=city.air<20?0:city.air<40?1:city.air<60?2:city.air<80?3:4;
    if(city.noticeBand===null)city.noticeBand=airBand;
    if(airBand!==city.noticeBand){
      if(airBand<2)showCityNotice(city.air<20?"🚨 هشدار قرمز: آلودگی هوا بسیار شدید است!":"⚠️ هشدار: کیفیت هوا ناسالم شده است.","danger");
      else if(airBand>city.noticeBand)showCityNotice("🍃 خبر خوب: کیفیت هوا در حال بهبود است.","good");
      else showCityNotice("⚠️ کیفیت هوا رو به کاهش است؛ منابع آلودگی را کنترل کن.","warning");
      city.noticeBand=airBand;
    }
    // سطح ساختمان‌ها اثر پیوسته دارد؛ ارتقاها فقط تزئینی نیستند.
    for(const b of city.buildings||[]){
      const lv=b.level||1;
      if(b.id==="park"){city.air=clamp(city.air+.012*lv*dt,0,100);city.happiness=clamp(city.happiness+.009*lv*dt,0,100);}
      if(b.id==="recycling"||b.id==="waste")city.air=clamp(city.air+.018*lv*dt,0,100);
      if(b.id==="clinic"||b.id==="hospital"||b.id==="community")city.citizenHealth=clamp(city.citizenHealth+(b.id==="hospital"?.028:b.id==="clinic"?.014:.008)*lv*dt,0,100);
      if(b.id==="school"||b.id==="education")city.education=clamp(city.education+.012*lv*dt,0,100);
      if(b.id==="police")city.security=clamp(city.security+.01*lv*dt,0,100);
      if(b.id==="recycling"||b.id==="waste")city.cleanCity=clamp(city.cleanCity+.012*lv*dt,0,100);
      if(b.id==="fire")city.security=clamp(city.security+.008*lv*dt,0,100);
      if((b.id==="hospital"||b.id==="clinic"||b.id==="community")&&city.sickCitizens>0)city.sickCitizens=Math.max(0,city.sickCitizens-(b.id==="hospital"?.025:b.id==="clinic"?.012:.007)*lv*dt);
      if(b.id==="admin"||b.id==="service")city.happiness=clamp(city.happiness+.006*lv*dt,0,100);
    }
    const targetHealth=clamp(20+city.air*.72+city.plantedTrees*.45-(city.sickCitizens||0)*1.15,0,100);
    city.citizenHealth+=(targetHealth-city.citizenHealth)*Math.min(1,dt*.055);
    const targetMood=clamp(5+city.air*.55+city.citizenHealth*.2+(city.cleanCity||70)*.12+(city.security||30)*.05+(city.education||20)*.04+Math.min(12,city.plantedTrees)*1.2-(city.cars.length>12?12:0),0,100);
    city.happiness+=(targetMood-city.happiness)*Math.min(1,dt*.07);
    if(city.air>=88&&city.happiness>=82&&city.citizenHealth>=75){city.winTimer+=dt;}else city.winTimer=Math.max(0,city.winTimer-dt*.5);
    if(!city.gameEnded&&city.winTimer>=18){city.gameEnded=true;setMessage("🏆 پیروزی! هوای شهر پاک و مردم شاد شدند. گزارش نهایی را ببین.");showReport();}
    if(!city.gameEnded&&(city.air<=8||city.citizenHealth<=12)){city.gameEnded=true;city.paused=true;setMessage("💔 شهر در وضعیت بحرانی قرار گرفت؛ کیفیت هوا یا سلامت مردم بسیار پایین است. گزارش را بررسی کن.");showReport();}
    if(city.event){
      city.event.timeLeft-=dt;
      const status=$("city-event-status");
      if(status)status.textContent=`⚠️ ${city.event.name}: ${city.event.description} · ${Math.max(0,Math.ceil(city.event.timeLeft))} ثانیه · هزینهٔ حل ${fa(city.event.cost)} سکه`;
      if(city.event.timeLeft<=0){
        if(city.event.id==="dust")city.air=clamp(city.air-7,0,100);
        if(city.event.id==="traffic")city.air=clamp(city.air-5,0,100);
        if(city.event.id==="factory")city.air=clamp(city.air-8,0,100);
        city.event=null;$("city-resolve-event-button").disabled=true;
        if(status)status.textContent="زمان بحران تمام شد؛ شهر جریمه شد.";
        setMessage("⏰ زمان مدیریت بحران تمام شد؛ شاخص‌های شهر آسیب دیدند.");
      }
    }
    if(city.messageTime>0)city.messageTime-=dt;
    updateMetrics();
  }
  function loop(time) {
    if(!city.active)return;
    if(!city.last)city.last=time;
    const dt=Math.min((time-city.last)/1000,.04);city.last=time;
    if(!city.paused)update(dt);
    render();renderProgression();city.raf=requestAnimationFrame(loop);
  }
  function enterCity() {
    document.body.classList.add("city-mode");
    loadCity();
    repairBuildingOverlaps();
    // هر بار ورود، یک دور تازه با خط مبنای واقعی همین وضعیت ذخیره‌شده آغاز می‌شود.
    city.trafficAdded=0;city.eventStarted=false;city.gameEnded=false;city.paused=false;city.winTimer=0;city.preQuizDone=false;city.preQuizScore=null;city.postQuizScore=null;city.trashCollectedFlags=city.trashCollectedFlags||[];
    setupCars();
    if(!city.baselineSet){city.startAir=city.air;city.startCars=0;city.baselineSet=true;}
    city.scenarioBaseline=snapshotCity();
    city.active=true;city.paused=false;city.last=0;city.ground=Math.round(shell.clientHeight*.62);
    city.x=Math.max(220,Math.min(340,city.width*.27));city.y=city.ground+42-63;city.vy=0;city.camera=0;
    const gameCanvas=$("game-canvas");if(gameCanvas)gameCanvas.style.visibility="hidden";
    ["top-hud","quick-tools","hotbar","touch-controls","block-panel","inventory-panel","crafting-panel","furnace-panel"].forEach(id=>{const el=$(id);if(el)el.style.visibility="hidden";});
    canvas.style.display="block";panel.style.display="block";$("city-report").hidden=true;
    // منوی اصلی را باز نگه می‌داریم تا حلقهٔ بازی اصلی متوقف بماند؛ فقط آن را پنهان می‌کنیم.
    if(mainMenu){mainMenu.hidden=false;mainMenu.style.visibility="hidden";mainMenu.style.pointerEvents="none";}
    updateMetrics();resize();cancelAnimationFrame(city.raf);city.raf=requestAnimationFrame(loop);
    setMessage("شهر آماده است؛ رویداد مدیریت ترافیک همین حالا آغاز می‌شود.");
    launchTrafficEvent();
    openCityGuide();
  }
  function exitCity() {
    if(!city.active)return;
    document.body.classList.remove("city-mode");
    saveCity();city.active=false;cancelAnimationFrame(city.raf);city.keys=Object.create(null);
    canvas.style.display="none";panel.style.display="none";$("city-report").hidden=true;
    const gameCanvas=$("game-canvas");if(gameCanvas)gameCanvas.style.visibility="";
    ["top-hud","quick-tools","hotbar","touch-controls","block-panel","inventory-panel","crafting-panel","furnace-panel"].forEach(id=>{const el=$(id);if(el)el.style.visibility="";});
    if(mainMenu){mainMenu.style.visibility="";mainMenu.style.pointerEvents="";mainMenu.hidden=false;}
  }

  const cityMenuButton=$("menu-city-button");
  if(cityMenuButton)cityMenuButton.addEventListener("click",enterCity);
  $("city-menu-button").addEventListener("click",exitCity);
  $("city-guide-button").addEventListener("click",openCityGuide);
  $("city-guide-close").addEventListener("click",closeCityGuide);
  const rankUpClose=$("city-rank-up-close");if(rankUpClose)rankUpClose.addEventListener("click",()=>{const modal=$("city-rank-up");if(modal){modal.hidden=true;modal.classList.remove("show");}if(rankUpTimer)clearTimeout(rankUpTimer);});
  const rankUpOverlay=$("city-rank-up");if(rankUpOverlay)rankUpOverlay.addEventListener("click",e=>{if(e.target===rankUpOverlay)rankUpClose?.click();});
  $("city-guide-skip").addEventListener("click",closeCityGuide);
  $("city-guide-x").addEventListener("click",closeCityGuide);
  $("city-guide-prev").addEventListener("click",()=>{cityGuideIndex=Math.max(0,cityGuideIndex-1);renderCityGuide();});
  $("city-guide-next").addEventListener("click",()=>{if(cityGuideIndex>=cityGuideSteps.length-1){closeCityGuide();return;}cityGuideIndex++;renderCityGuide();});
  $("city-new-world-button").addEventListener("click",()=>{if(!confirm("جهان جدید نفس شهر ساخته شود؟ تمام پیشرفت ذخیره‌شدهٔ نفس شهر پاک می‌شود؛ ذخیرهٔ Minecraft2D دست‌نخورده می‌ماند."))return;localStorage.removeItem("minecraft2d-city-save-v2");localStorage.removeItem("minecraft2d-city-save-v1");localStorage.removeItem("nfas-city-guide-seen-v1");window.location.reload();});
  $("city-progression-toggle").addEventListener("click",()=>{const box=$("city-progression"),open=box.classList.toggle("city-progression-open");$("city-progression-toggle").setAttribute("aria-expanded",String(open));});
  $("city-save-button").addEventListener("click",()=>{saveCity();setMessage("بازی با موفقیت ذخیره شد.");});
  $("city-load-button").addEventListener("click",()=>{loadCity();repairBuildingOverlaps();setupCars();updateMetrics();render();setMessage("آخرین ذخیره بارگذاری شد.");});
  $("city-traffic-button").addEventListener("click",beginTrafficEvent);
  $("city-event-button").addEventListener("click",startCityEvent);
  $("city-resolve-event-button").addEventListener("click",resolveCityEvent);
  $("city-recycle-button").addEventListener("click",()=>{
    showContextGuide("راهنمای بازیافت","زباله‌ها را جمع کن و به مرکز بازیافت شهر تحویل بده تا سکه و XP بگیری.");
    if(!(city.buildings||[]).some(b=>b.id==="recycling")){setMessage("ابتدا مرکز بازیافت را بساز.");return;}
    const amount=Math.max(0,city.trashCollected-(city.recycled||0));
    if(!amount){setMessage("زبالهٔ تازه‌ای برای بازیافت وجود ندارد.");return;}
    city.recycled=(city.recycled||0)+amount;
    showCityNotice(`♻️ ${fa(amount)} زباله به مرکز بازیافت تحویل شد.`,"good");
    const reward=amount*3;city.budget+=reward;city.coinsEarned+=reward;
    cityAddXP(Math.min(60,amount*2),"بازیافت پسماند");
    setMessage(`${fa(amount)} زباله بازیافت شد و ${fa(reward)} سکه دریافت کردی.`);
    saveCity();updateMetrics();renderProgression();
  });
  // فعال‌سازی مطمئن دکمه‌های کارخانه در لمس؛ رویداد click بومی حفظ می‌شود و pointerup فقط در صورت نبود click اجرا نمی‌شود.
  ['city-factory-button','factory-game-start','factory-pressure-stop'].forEach(id=>{const el=$(id);if(!el)return;el.style.pointerEvents='auto';el.style.touchAction='manipulation';el.style.webkitTapHighlightColor='transparent';el.style.position=el.style.position||'relative';el.style.zIndex='30';});
  $('factory-game-start').addEventListener('click',()=>{const label=$('factory-game-start').textContent;if(label==='پایان'){$('city-factory-game').hidden=true;city.factoryMini=null;return;}if(label==='تلاش دوباره'){startFactoryGame(city.factoryMini?.worldX??city.selectedFactory);return;}beginFactorySequence();});
  $('city-factory-game').addEventListener('click',e=>{const c=e.target.closest('[data-circuit]');if(c)circuitPick(Number(c.dataset.circuit));const v=e.target.closest('[data-valve]');if(v)valvePick(Number(v.dataset.valve));if(e.target.closest('[data-skill-close]')){if(city.factoryMini?.pressureFrame)cancelAnimationFrame(city.factoryMini.pressureFrame);if(city.factoryMini?.timer)clearInterval(city.factoryMini.timer);$('city-factory-game').hidden=true;city.factoryMini=null;}});
  $('factory-pressure-stop').addEventListener('click',stopPressure);
  $('city-trash-game').addEventListener('click',e=>{const b=e.target.closest('[data-bin]');if(b&&city.trashMini)finishTrashSort(b.dataset.bin);if(e.target.closest('[data-trash-close]')){$('city-trash-game').hidden=true;city.trashMini=null;}});
  const actionsToggle=$("city-actions-toggle"), actionsPanel=$("city-actions");
  if(actionsPanel) actionsPanel.classList.add("city-actions-open");
  if(actionsToggle){actionsToggle.hidden=true;actionsToggle.setAttribute("aria-expanded","true");}
  $("city-collect-button").addEventListener("click",collectTrash);
  $("city-clean-air-button").addEventListener("click",()=>{
    showContextGuide("راهنمای پاک‌سازی هوا","با کنترل کارخانه، ترافیک و توسعهٔ فضای سبز، کیفیت هوا را بهبود بده.");
    if(!city.eventStarted){setMessage("ابتدا رویداد ترافیک را آغاز کن.");return;}
    if(city.missions.cleanAir){setMessage("پاداش پاک‌سازی هوا قبلاً دریافت شده است.");return;}
    city.missions.cleanAir=true;city.air=clamp(city.air+12,0,100);city.citizenHealth=clamp(city.citizenHealth+3,0,100);city.focusEffect={x:city.x,until:performance.now()+2400,label:"کیفیت هوا بهتر شد"};
    cityAddXP(15,"مأموریت پاک‌سازی هوا");earnCoins(15,"مأموریت پاک‌سازی هوا انجام شد");render();
  });
  $("city-filter-button").addEventListener("click",()=>{
    showContextGuide("راهنمای تصفیهٔ دود","فیلتر را تا سه سطح ارتقا بده تا دود و اثر آلودگی کارخانه کاهش یابد.");
    const cost=60+city.factoryFilterLevel*40;if(city.factoryFilterLevel>=3){setMessage("فیلتر کارخانه به بالاترین سطح رسیده است.");return;}if(city.budget<cost){setMessage("برای نصب یا ارتقای فیلتر دود سکهٔ کافی نداری.");return;}
    city.budget-=cost;city.factoryFilterLevel++;cityAddXP(12,"ارتقای فیلتر دود");
    showCityNotice(`♻️ فیلتر دود به سطح ${fa(city.factoryFilterLevel)} ارتقا یافت؛ آلایندگی کمتر شد.`,`good`);saveCity();updateMetrics();render();
  });
  $("city-factory-button").addEventListener("click",()=>{const nearest=FACTORY_LOCATIONS.slice().sort((a,b)=>Math.abs(a-city.x)-Math.abs(b-city.x))[0];openFactoryPanel(nearest);});
  $("city-pre-quiz-submit").addEventListener("click",()=>{
    const result=gradeQuiz("city-pre-quiz-questions");
    if(result.answered<result.total){$("city-pre-quiz-result").textContent="لطفاً به هر شش پرسش پاسخ بده.";return;}
    city.preQuizScore=result.score;city.preQuizDone=true;$("city-pre-quiz").hidden=true;city.keys=Object.create(null);city.paused=city.quizWasPaused;launchTrafficEvent();
  });
  $("city-post-quiz-submit").addEventListener("click",()=>{
    const result=gradeQuiz("city-post-quiz-questions");
    if(result.answered<result.total){$("city-post-quiz-result").textContent="لطفاً به هر شش پرسش پاسخ بده.";return;}
    city.postQuizScore=result.score;
    if(!city.missions.quiz){city.missions.quiz=true;cityAddXP(10,"مأموریت آموزشی");earnCoins(10,"مأموریت آموزشی تکمیل شد");}
    const before=city.preQuizScore===null?"ثبت نشده":`${fa(city.preQuizScore)} از ۶`;
    $("city-post-quiz-result").textContent=`نتیجهٔ آزمون قبل: ${before} · نتیجهٔ آزمون بعد: ${fa(result.score)} از ${fa(result.total)} · ${result.score>=(city.preQuizScore??0)?"آفرین؛ دانسته‌هایت را حفظ یا بهتر کردی.":"پیشنهاد می‌شود پیامدهای آلودگی و راهکارها را دوباره مرور کنی."}`;
  });
  $("city-report-button").addEventListener("click",showReport);
  $("city-report-close").addEventListener("click",()=>$("city-report").hidden=true);
  $("city-missions-tab").addEventListener("click",()=>selectCityTab("missions"));
  $("city-build-tab").addEventListener("click",()=>selectCityTab("build"));
  $("city-map-tab").addEventListener("click",()=>selectCityTab("map"));
  $("city-build-view").addEventListener("click",e=>{const btn=e.target.closest("[data-city-build]");if(btn)buildCity(btn.dataset.cityBuild);});
  $("city-build-view").addEventListener("click",e=>{if(e.target.closest("#city-factory-open-build"))$("city-factory-button").click();});
  $("city-map-view").addEventListener("click",e=>{const z=e.target.closest("[data-city-zoom]");if(z){city.zoom=1;render();drawMiniMap();}});
  $("city-station-button").addEventListener("click",()=>{
    if(!city.eventStarted){setMessage("اول رویداد افزایش ترافیک را شروع کن.");return;}
    if(city.stationBuilt){setMessage("ایستگاه حمل‌ونقل قبلاً ساخته شده است.");return;}
    if(city.budget<40){setMessage("بودجه کافی نیست؛ ساخت ایستگاه ۴۰ سکه هزینه دارد.");return;}
    city.budget-=40;city.stationBuilt=true;city.stationX=clamp(city.x+210,180,8750);city.bus={x:city.stationX-120,phase:0};city.focusEffect={x:city.stationX,until:performance.now()+2400,label:"ایستگاه اتوبوس ساخته شد"};cityAddXP(20,"ساخت ایستگاه حمل‌ونقل عمومی");
    // با راه‌اندازی حمل‌ونقل عمومی، بخشی از خودروهای فعال از خیابان خارج می‌شوند.
    const removeCount=Math.min(4,Math.max(0,city.cars.length-2));
    for(let i=0;i<removeCount;i++)city.cars.pop();
    setMessage(`ایستگاه ساخته شد؛ ${fa(removeCount)} خودرو از خیابان کم شد. اتوبوس به‌زودی وارد شهر می‌شود.`);
    saveCity();setupCars();updateMetrics();render();
  });
  function findNearestPlantingSpot(){
    const origin=clamp(Math.round(city.x/35)*35,WORLD_GRID.minX,WORLD_GRID.maxX);
    const candidates=[origin];
    for(let step=1;step<=36;step++){
      const delta=step*35;
      candidates.push(origin-delta,origin+delta);
    }
    return candidates.filter(x=>x>=WORLD_GRID.minX&&x<=WORLD_GRID.maxX&&canPlantTreeAt(x)&&!(city.plantedTreePositions||[]).some(old=>Math.abs(old-x)<110))
      .sort((a,b)=>Math.abs(a-city.x)-Math.abs(b-city.x))[0]??null;
  }
  function plantTreeAt(worldX,worldY){
    if(city.budget<20){city.plantingMode=false;setMessage("سکهٔ کافی برای کاشت درخت نداری؛ هزینه هر نهال ۲۰ سکه است.");showCityNotice("بودجه برای کاشت کافی نیست","warning");return true;}
    const spot=findNearestPlantingSpot();
    if(spot===null){city.plantingMode=false;setMessage("در اطراف بازیکن فضای خالی مناسبی پیدا نشد. کمی در مسیر شهر حرکت کن و دوباره امتحان کن.");showCityNotice("فضای مناسب برای کاشت پیدا نشد","warning");return true;}
    city.budget-=20;city.plantedTreePositions=city.plantedTreePositions||[];city.plantedTreePositions.push(spot);city.plantedTrees++;
    city.air=clamp(city.air+.7,0,100);
    city.treeGrowth=city.treeGrowth||[];city.treeGrowth.push({x:spot,age:0});city.focusEffect={x:spot,until:performance.now()+2200,label:"نهال در نزدیک‌ترین فضای خالی کاشته شد"};
    city.plantingMode=false;cityAddXP(15,"کاشت درخت");
    if(city.plantedTrees>=3&&!city.missions.trees3){city.missions.trees3=true;city.budget+=30;city.coinsEarned+=30;setMessage("مأموریت کاشت ۳ درخت کامل شد؛ ۳۰ سکه جایزه گرفتی.");}
    else if(!city.missions.firstTree){city.missions.firstTree=true;city.budget+=10;city.coinsEarned+=10;setMessage("اولین درخت کاشته شد؛ ۱۰ سکه پاداش گرفتی.");}
    else setMessage("🌳 درخت در نزدیک‌ترین فضای خالی کاشته شد؛ کیفیت هوا به‌تدریج بهتر می‌شود.");
    showCityNotice(`🌳 نهال در فاصله ${fa(Math.round(Math.abs(spot-city.x)))} واحدی کاشته شد` ,"good");
    saveCity();updateMetrics();render();return true;
  }
  $("city-tree-button").addEventListener("click",()=>{
    city.plantingMode=false;
    if(city.budget<20){setMessage("بودجه کافی نیست؛ کاشت هر درخت ۲۰ سکه هزینه دارد.");showCityNotice("۲۰ سکه برای کاشت نیاز داری","warning");return;}
    plantTreeAt(city.x,city.ground);
  });

  window.addEventListener("keydown",e=>{
    if(city.active && e.code==="Escape"){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  window.addEventListener("keydown",e=>{
    if(!city.active)return;
    if(["ArrowLeft","ArrowRight","ArrowUp","Space"].includes(e.code))e.preventDefault();
    if(e.code==="KeyE"&&!e.repeat&&!isCityTouchDevice()){collectTrash();return;}
    city.keys[e.code]=true;
  },{passive:false});
  window.addEventListener("keyup",e=>{if(city.active)city.keys[e.code]=false;});
  window.addEventListener("blur",()=>{city.keys=Object.create(null);});
  // کنترل‌های لمسی: هر pointer شناسه مستقل دارد و رهاکردن یک انگشت، انگشت دیگر را قطع نمی‌کند.
  const cityPointerKeys = new Map();
  const releaseCityPointer = pointerId => {
    const held=cityPointerKeys.get(pointerId);if(!held)return;
    cityPointerKeys.delete(pointerId);
    const stillHeld=Array.from(cityPointerKeys.values()).some(item=>item.key===held.key);
    if(!stillHeld)city.keys[held.key]=false;
    held.button.classList.remove("is-pressed");
  };
  panel.querySelectorAll("[data-city-key]").forEach(button=>{
    const key=button.dataset.cityKey;
    button.addEventListener("pointerdown",e=>{
      if(!city.active||city.paused)return;
      e.preventDefault();
      if(cityPointerKeys.has(e.pointerId))return;
      cityPointerKeys.set(e.pointerId,{key,button});city.keys[key]=true;
      button.classList.add("is-pressed");
      try{button.setPointerCapture(e.pointerId);}catch(_){/* window listeners are the fallback */}
    },{passive:false});
    ["pointerup","pointercancel","lostpointercapture"].forEach(type=>button.addEventListener(type,e=>releaseCityPointer(e.pointerId),{passive:true}));
    if(!window.PointerEvent){
      button.addEventListener("touchstart",e=>{e.preventDefault();city.keys[key]=true;button.classList.add("is-pressed");},{passive:false});
      ["touchend","touchcancel"].forEach(type=>button.addEventListener(type,()=>{city.keys[key]=false;button.classList.remove("is-pressed");},{passive:true}));
    }
  });
  window.addEventListener("pointerup",e=>releaseCityPointer(e.pointerId),{passive:true});
  window.addEventListener("pointercancel",e=>releaseCityPointer(e.pointerId),{passive:true});
  window.addEventListener("blur",()=>{cityPointerKeys.clear();city.keys=Object.create(null);panel.querySelectorAll("[data-city-key]").forEach(b=>b.classList.remove("is-pressed"));});
  // جوی‌استیک مجازی با پشتیبانی از لمس هم‌زمان و ماوس
  const joystick=$("city-joystick"), knob=$("city-joystick-knob");
  if(joystick&&knob){let joyPointer=null;const resetJoy=()=>{joyPointer=null;city.keys.ArrowLeft=false;city.keys.ArrowRight=false;knob.style.transform="translate(0,0)";};
    joystick.addEventListener("pointerdown",e=>{e.preventDefault();joyPointer=e.pointerId;joystick.setPointerCapture?.(e.pointerId);moveJoy(e);});
    joystick.addEventListener("pointermove",e=>{if(e.pointerId===joyPointer){e.preventDefault();moveJoy(e);}});
    function moveJoy(e){const r=joystick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=31,len=Math.hypot(dx,dy)||1;if(len>max){dx=dx/len*max;dy=dy/len*max;}knob.style.transform=`translate(${dx}px,${dy}px)`;city.keys.ArrowLeft=dx<-9;city.keys.ArrowRight=dx>9;}
    ["pointerup","pointercancel","lostpointercapture"].forEach(t=>joystick.addEventListener(t,resetJoy));}
  const collectBtn=$("city-collect-button");if(collectBtn){collectBtn.style.touchAction="none";}
  document.addEventListener("contextmenu",e=>{if(city.active)e.preventDefault();});
  // نقشه با موس کشیده یا با اسکرول زوم نمی‌شود؛ فقط لمس/کلیک برای تعامل با جهان است.
  canvas.addEventListener("pointerup",e=>{
    if(!city.active)return;
    const rect=canvas.getBoundingClientRect();
    const sx=(e.clientX-rect.left)*(city.width/rect.width),sy=(e.clientY-rect.top)*(city.height/rect.height);
    const zoom=city.zoom||1,worldY=(sy-city.height/2)/zoom+city.height/2,wx=city.camera+(sx-city.width/2)/zoom+city.width/2;
    if(city.plantingMode&&plantTreeAt(wx,worldY))return;
    const trashIdx=city.trashPositions.findIndex((tx,i)=>!city.trashCollectedFlags?.[i]&&Math.abs(tx-wx)<28&&worldY>city.ground-5);
    if(trashIdx>=0){city.x=city.trashPositions[trashIdx];collectTrash();return;}
    const factory=FACTORY_LOCATIONS.find(x=>Math.abs(x-wx)<125&&worldY<city.ground-15);
    if(factory!==undefined)openFactoryPanel(factory);else inspectBuilding(wx);
  });
  canvas.addEventListener("wheel",e=>{if(city.active)e.preventDefault();},{passive:false});
  window.addEventListener("resize",()=>{if(city.active)resize();});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)city.keys=Object.create(null);});
  // اصلاحات نهایی رابط: استایل‌ها بعد از استایل‌های قدیمی اعمال می‌شوند تا ترتیب لایه‌ها پایدار بماند.
  const cityPolishStyle=document.createElement("style");
  cityPolishStyle.textContent=`
    #city-interface .city-touch{z-index:2147482000!important;pointer-events:auto!important;touch-action:none!important}
    #city-interface #city-factory-game,#city-interface #city-building-inspector{pointer-events:auto!important;touch-action:pan-y!important}
    #city-interface #city-factory-game button,#city-interface #city-building-inspector button{pointer-events:auto!important;touch-action:manipulation!important;position:relative;z-index:5;-webkit-tap-highlight-color:transparent}
    #city-interface #factory-game-start,#city-interface #factory-pressure-stop,#city-interface #city-factory-button{min-height:44px;cursor:pointer}
    #city-interface .city-modal-backdrop{pointer-events:auto}
    #city-interface .city-touch button{touch-action:none!important;user-select:none!important;-webkit-user-select:none!important;-webkit-tap-highlight-color:transparent}
    #city-interface .city-quest-help{display:inline-grid;place-items:center;vertical-align:middle;box-shadow:0 2px 7px #0003;transition:transform .15s,background .15s}
    #city-interface .city-quest-help:hover{transform:scale(1.08);background:#d6f1dc}
    @media(min-width:701px){
      #city-interface .city-topbar{box-shadow:0 8px 24px #07131d55!important;border:1px solid #ffffff20!important}
      #city-interface .city-actions{z-index:50!important;max-width:min(760px,calc(100% - 24px))!important}
      #city-interface .city-actions button{box-shadow:0 3px 10px #0003!important;transition:filter .15s,transform .15s}
      #city-interface .city-actions button:hover{filter:brightness(1.15);transform:translateY(-1px)}
      #city-interface .city-report,#city-interface .city-mission-guide{z-index:200!important}
      #city-interface .city-advanced-tools{z-index:10000!important;isolation:isolate!important}
    }
    @media(hover:none) and (pointer:coarse){
      #city-interface .city-touch{left:8px!important;right:8px!important;bottom:max(8px,env(safe-area-inset-bottom))!important}
      #city-interface .city-touch button{min-height:46px}
    }
    /* Major update: a left-side city command dock keeps the central world unobstructed. */
    #city-interface .city-actions-toggle{display:block!important;position:absolute!important;left:12px!important;right:auto!important;top:112px!important;z-index:120!important;min-height:40px!important;padding:8px 12px!important;border:2px solid #a7d98a!important;border-radius:8px!important;background:linear-gradient(#315c42,#183b2c)!important;color:#f5ffe8!important;box-shadow:0 4px 0 #0b2419,0 8px 18px #0007!important;pointer-events:auto!important}
    #city-interface .city-actions{display:none!important;position:absolute!important;left:12px!important;right:auto!important;top:160px!important;bottom:94px!important;width:min(210px,20vw)!important;max-width:calc(100% - 24px)!important;max-height:none!important;overflow:auto!important;flex-direction:column!important;align-items:stretch!important;flex-wrap:nowrap!important;gap:7px!important;padding:9px!important;z-index:119!important;background:linear-gradient(160deg,#102d3ceF,#091d2beF)!important;border:2px solid #91c69b!important;border-radius:9px!important;box-shadow:0 10px 28px #0008!important;pointer-events:auto!important;overscroll-behavior:contain}
    #city-interface .city-actions.city-actions-open{display:flex!important}
    #city-interface .city-actions>button,#city-interface .city-actions .city-advanced-tools{width:100%!important;min-width:0!important;min-height:42px!important;flex:0 0 auto!important}
    #city-interface .city-actions span{max-width:none!important;width:auto!important;line-height:1.6!important}
    #city-interface .city-actions .city-advanced-tools{display:block!important}
    #city-interface .city-actions .city-advanced-tools summary{min-height:42px!important;display:flex!important;align-items:center!important;justify-content:center!important;cursor:pointer!important;touch-action:manipulation!important}
    #city-interface .city-actions .city-advanced-body{z-index:2147482000!important;pointer-events:auto!important}
    #city-interface .city-progression{right:12px!important;left:auto!important}
    #city-interface .city-touch{position:absolute!important;left:12px!important;right:auto!important;bottom:max(10px,env(safe-area-inset-bottom))!important;width:min(360px,calc(100% - 24px))!important;justify-content:flex-start!important;gap:9px!important;z-index:2147482500!important;pointer-events:none!important}
    #city-interface .city-touch .city-move-buttons,#city-interface .city-touch .city-touch-actions{pointer-events:auto!important}
    #city-interface .city-air-metric em{display:inline-block;margin-inline-start:5px;padding:2px 5px;border-radius:5px;background:#ffffff20;font-size:10px;font-style:normal;font-weight:900}
    #city-interface .city-pollution-meter{display:grid;grid-template-columns:auto minmax(36px,1fr) auto;align-items:center;gap:5px;margin-top:4px;color:#ffe4d5;font-size:9px}
    #city-interface .city-pollution-meter i{display:block;height:6px;overflow:hidden;border-radius:10px;background:#ffffff2a}
    #city-interface .city-pollution-meter i b{display:block;width:30%;height:100%;border-radius:10px;background:#e6a14e;transition:width .35s ease,background .35s ease}
    #city-interface .city-pollution-meter strong{font-size:9px;color:#fff}
    #city-interface .city-rank-heading{display:flex;align-items:center;gap:9px;margin:7px 0}
    #city-interface .city-level-badge{display:grid;place-items:center;flex:0 0 42px;width:42px;height:42px;border:2px solid #c5e8a4;border-radius:8px;background:linear-gradient(145deg,#345f48,#153b32);font-size:25px;box-shadow:0 3px 0 #081e19}
    #city-interface .city-level-title{margin:0!important}
    #city-interface .city-xp-total-label{display:block;color:#9ed6c2;margin-top:3px}
    #city-interface .city-guide-card{width:min(560px,94vw)!important;max-height:92dvh!important;overflow:auto!important;padding:clamp(14px,3vw,24px)!important;border:3px solid #91c87d!important;border-radius:8px!important;background:linear-gradient(155deg,#263f52,#101d2c 82%)!important;color:#f4f8fb!important;box-shadow:0 0 0 3px #0b1c29,0 22px 70px #000c!important;text-align:center!important}
    #city-interface .city-guide-head{color:#c7ef9e!important;font-weight:900!important}
    #city-interface .city-guide-card h2{color:#f3ffe5!important;font-size:clamp(18px,3vw,25px)!important}
    #city-interface .city-guide-art{height:clamp(140px,28vh,230px)!important;margin:12px 0!important;padding:0!important;border:2px solid #8eaf91!important;border-radius:6px!important;background:#152b3c!important;overflow:hidden!important}
    #city-interface .city-guide-art img{width:100%!important;height:100%!important;object-fit:contain!important;image-rendering:pixelated!important}
    #city-interface .city-guide-event{margin:8px 0;padding:9px 11px;border:2px solid #e6ad58;border-radius:6px;background:#583a21;color:#fff2cf;font-size:clamp(11px,1.5vw,14px);font-weight:900;line-height:1.8;text-align:right}
    #city-interface #city-guide-text{color:#e0eaf0!important;font-size:clamp(12px,1.7vw,15px)!important;line-height:2!important}
    #city-interface .city-guide-actions button,#city-interface .city-guide-footer button{border:2px solid #d3e8b6!important;border-radius:6px!important;box-shadow:0 3px 0 #0a2519!important;font-weight:900!important}
    #city-interface .city-guide-actions button{background:linear-gradient(#526d7c,#263f52)!important;color:#fff!important}
    #city-interface .city-guide-footer .city-guide-close{background:linear-gradient(#70b95a,#39723d)!important;color:#fff!important}
    #city-interface #city-guide-skip{background:#26394b!important;color:#d9f4c9!important}
    #city-interface .city-rank-up{position:absolute;inset:0;z-index:2147483500;display:grid;place-items:center;padding:16px;background:#071827b8;backdrop-filter:blur(5px);pointer-events:auto}
    #city-interface .city-rank-up[hidden]{display:none!important}
    #city-interface .city-rank-up-card{position:relative;width:min(390px,92vw);padding:24px;border:3px solid #c6e99a;border-radius:10px;background:linear-gradient(150deg,#244c43,#102b3c);color:#fff;text-align:center;box-shadow:0 0 0 4px #0a1c29,0 18px 70px #000c;transform:translateY(12px) scale(.92);opacity:0}
    #city-interface .city-rank-up.show .city-rank-up-card{animation:cityRankPop .55s cubic-bezier(.2,.8,.2,1) forwards}
    #city-interface .city-rank-up-spark{color:#ffe28b;font-size:25px;animation:citySpark 1.4s ease-in-out infinite}
    #city-interface .city-rank-up-kicker{color:#c7ef9e;font-weight:900}
    #city-interface .city-rank-up-badge{display:grid;place-items:center;width:78px;height:78px;margin:12px auto;border:3px solid #d7edaa;border-radius:12px;background:linear-gradient(145deg,#3b7351,#173b35);font-size:46px;box-shadow:0 5px 0 #071c19}
    #city-interface .city-rank-up-card h2{margin:8px 0;color:#f1ffdd}
    #city-interface .city-rank-up-card p{line-height:1.9;color:#d9e8e4}
    #city-interface .city-rank-up-card button{min-height:44px;padding:8px 20px;border:2px solid #d6edb1;border-radius:6px;background:#4b9957;color:white;font-weight:900}
    @keyframes cityRankPop{to{transform:translateY(0) scale(1);opacity:1}}
    @keyframes citySpark{50%{transform:scale(1.35) rotate(18deg);filter:drop-shadow(0 0 8px #ffe28b)}}
    @media(max-width:900px){
      #city-interface .city-actions-toggle{left:7px!important;top:104px!important;max-width:46vw!important;font-size:10px!important}
      #city-interface .city-actions{left:7px!important;right:auto!important;top:148px!important;bottom:104px!important;width:min(176px,38vw)!important;max-width:38vw!important;padding:6px!important;gap:5px!important}
      #city-interface .city-actions>button{min-height:38px!important;font-size:10px!important;padding:6px!important}
      #city-interface .city-topbar{left:6px!important;right:6px!important;top:5px!important}
      #city-interface .city-metrics{grid-template-columns:repeat(4,minmax(0,1fr))!important;overflow:visible!important}
      #city-interface .city-metric:nth-child(n){display:block!important}
      #city-interface .city-metric{min-width:0!important;padding:4px!important}
      #city-interface .city-metric span{font-size:8px!important}
      #city-interface .city-metric strong{font-size:10px!important}
      #city-interface .city-progression{right:7px!important;left:auto!important;top:108px!important;bottom:auto!important;width:min(260px,52vw)!important;max-height:44dvh!important}
      #city-interface .city-touch{left:7px!important;right:auto!important;bottom:max(7px,env(safe-area-inset-bottom))!important;width:min(340px,calc(100% - 14px))!important;gap:5px!important}
      #city-interface .city-touch .city-move-buttons button{min-width:46px!important;min-height:46px!important}
      #city-interface .city-touch-actions button{min-width:50px!important;min-height:46px!important;font-size:10px!important}
      #city-interface .city-guide-card{max-height:94dvh!important}
      #city-interface .city-guide-art{height:clamp(110px,22dvh,180px)!important}
    }
    @media(max-width:430px){
      #city-interface .city-metrics{grid-template-columns:repeat(3,minmax(0,1fr))!important}
      #city-interface .city-metric:nth-child(n){display:block!important}
      #city-interface .city-actions{width:min(185px,48vw)!important;max-width:48vw!important}
      #city-interface .city-progression{width:min(220px,54vw)!important}
      #city-interface .city-touch .city-move-buttons button{min-width:42px!important;min-height:44px!important}
      #city-interface .city-touch-actions button{min-width:44px!important;padding:4px!important}
    }
    @media(max-height:500px) and (orientation:landscape){
      #city-interface .city-topbar{max-height:78px!important;overflow:auto!important}
      #city-interface .city-actions-toggle{top:88px!important}
      #city-interface .city-actions{top:132px!important;bottom:72px!important}
      #city-interface .city-touch{bottom:5px!important}
      #city-interface .city-guide-art{height:95px!important}
    }
  `;
  document.head.appendChild(cityPolishStyle);

  // Final responsive pass: keep all city management controls in a dedicated LEFT rail on phones.
  const cityResponsiveStyle = document.createElement("style");
  cityResponsiveStyle.id = "city-responsive-final";
  cityResponsiveStyle.textContent = `
    #city-interface .city-actions-toggle{transition:transform .16s ease,filter .16s ease;touch-action:manipulation}
    #city-interface .city-actions-toggle:active{transform:scale(.96);filter:brightness(1.25)}
    #city-interface .city-actions button{transition:transform .14s ease,filter .14s ease,box-shadow .14s ease;touch-action:manipulation}
    #city-interface .city-actions button:active{transform:translateY(2px) scale(.98);filter:brightness(1.2)}
    #city-interface .city-air-metric{border:1px solid #a7df9a!important;box-shadow:0 0 0 1px #163c2b66,0 3px 12px #0005!important}
    #city-interface .city-air-metric #city-air-status{font-weight:1000;padding:1px 5px;border-radius:5px;background:#071b25aa}
    #city-interface .city-air-track,#city-interface .city-pollution-meter i{overflow:hidden;border-radius:20px}
    @media(max-width:900px){
      #city-interface .city-actions-toggle{
        display:block!important;position:absolute!important;left:max(8px,env(safe-area-inset-left))!important;right:auto!important;
        top:clamp(112px,17vh,154px)!important;z-index:2147482001!important;width:min(154px,34vw)!important;
        min-height:44px!important;padding:8px 9px!important;border:1px solid #c9edb0!important;border-radius:12px!important;
        background:linear-gradient(145deg,#285c43,#123629)!important;color:#f4ffe9!important;
        box-shadow:0 4px 0 #09251b,0 8px 20px #0007!important;font-size:clamp(10px,2.5vw,13px)!important;
      }
      #city-interface .city-actions{
        display:none!important;position:absolute!important;left:max(8px,env(safe-area-inset-left))!important;right:auto!important;
        top:calc(clamp(112px,17vh,154px) + 51px)!important;bottom:max(78px,env(safe-area-inset-bottom))!important;
        width:min(178px,39vw)!important;max-width:39vw!important;max-height:none!important;overflow-y:auto!important;
        overflow-x:hidden!important;z-index:2147482000!important;flex-direction:column!important;align-items:stretch!important;
        flex-wrap:nowrap!important;gap:7px!important;padding:8px!important;border:1px solid #a7d98a!important;
        border-radius:14px!important;background:linear-gradient(160deg,#102c34f5,#071a25f5)!important;
        box-shadow:0 10px 28px #0009!important;overscroll-behavior:contain!important;
      }
      #city-interface .city-actions.city-actions-open{display:flex!important}
      #city-interface .city-actions>button,#city-interface .city-actions .city-advanced-tools,
      #city-interface .city-actions>span{width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important}
      #city-interface .city-actions>button{min-height:46px!important;padding:7px 8px!important;font-size:clamp(10px,2.5vw,12px)!important;line-height:1.45!important;text-align:right!important;border:1px solid #ffffff45!important;border-radius:10px!important;box-shadow:0 3px 0 #071b20!important}
      #city-interface .city-actions .city-action-copy{min-width:0!important}
      #city-interface .city-actions .city-action-copy b{font-size:inherit!important;white-space:normal!important}
      #city-interface .city-actions>span{font-size:10px!important;line-height:1.7!important}
      #city-interface .city-topbar{left:auto!important;right:6px!important;width:min(66vw,520px)!important;max-width:66vw!important}
      #city-interface .city-metrics{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:4px!important}
      #city-interface .city-metric{min-width:0!important;padding:5px 6px!important}
      #city-interface .city-metric span{font-size:clamp(8px,1.9vw,10px)!important}
      #city-interface .city-metric strong{font-size:clamp(10px,2.2vw,12px)!important}
      #city-interface .city-air-metric{grid-column:1/-1!important}
      #city-interface .city-progression{right:7px!important;left:auto!important;z-index:2147482002!important}
    }
    @media(max-width:480px){
      #city-interface .city-topbar{width:min(64vw,330px)!important;max-width:64vw!important}
      #city-interface .city-metrics{grid-template-columns:repeat(2,minmax(0,1fr))!important}
      #city-interface .city-actions{width:min(166px,42vw)!important;max-width:42vw!important}
      #city-interface .city-actions-toggle{width:min(145px,38vw)!important}
      #city-interface .city-touch{left:auto!important;right:8px!important;width:auto!important;max-width:calc(100% - 180px)!important}
    }
    @media(max-height:520px) and (orientation:landscape) and (max-width:900px){
      #city-interface .city-actions-toggle{top:82px!important}
      #city-interface .city-actions{top:132px!important;bottom:60px!important}
      #city-interface .city-topbar{max-height:78px!important;overflow:auto!important}
    }
    @media(min-width:901px){
      #city-interface .city-actions{display:flex!important}
      #city-interface .city-actions-toggle{display:none!important}
      #city-interface .city-progression{z-index:2147482002!important}
    }
    #city-interface .city-guide-overlay,#city-interface .city-mission-guide,
    #city-interface .city-report,#city-interface .city-pre-quiz{z-index:2147483000!important}
  `;
  document.head.appendChild(cityResponsiveStyle);

  const cityDashboardFix=document.createElement("style");
  cityDashboardFix.id="city-dashboard-accessibility-fix";
  cityDashboardFix.textContent=`
    #city-interface .city-topbar{position:absolute!important;top:max(6px,env(safe-area-inset-top))!important;left:8px!important;right:8px!important;width:auto!important;max-width:none!important;display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:7px!important;max-height:none!important;overflow:visible!important;z-index:2147482003!important}
    #city-interface .city-metrics{display:grid!important;grid-template-columns:repeat(9,minmax(0,1fr))!important;flex:1 1 100%!important;min-width:0!important;overflow:visible!important;gap:5px!important}
    #city-interface .city-metric{display:flex!important;min-width:0!important;min-height:42px!important;padding:5px 6px!important;box-sizing:border-box!important}
    #city-interface .city-metric span{font-size:clamp(8px,.72vw,11px)!important;white-space:normal!important}
    #city-interface .city-metric strong{font-size:clamp(10px,.9vw,13px)!important;white-space:nowrap!important}
    #city-interface .city-save-controls{display:flex!important;flex-wrap:wrap!important;gap:5px!important;max-width:100%!important}
    #city-interface .city-actions{position:absolute!important;top:142px!important;left:10px!important;right:auto!important;bottom:72px!important;width:min(230px,23vw)!important;max-width:230px!important;max-height:none!important;overflow-y:auto!important;overflow-x:hidden!important;display:flex!important;flex-direction:column!important;flex-wrap:nowrap!important;align-items:stretch!important;gap:7px!important;padding:9px!important;z-index:2147482001!important;pointer-events:auto!important}
    #city-interface .city-actions>button{display:flex!important;align-items:center!important;justify-content:flex-start!important;width:100%!important;min-height:44px!important;flex:0 0 auto!important;box-sizing:border-box!important;text-align:right!important;white-space:normal!important}
    #city-interface .city-actions>span{display:block!important;width:100%!important;max-width:none!important;box-sizing:border-box!important;line-height:1.6!important}
    #city-interface .city-actions-toggle{display:none!important}
    #city-interface .city-advanced-tools{display:none!important}
    #city-interface .city-air-metric{grid-column:auto!important}
    #city-interface .city-progression{top:142px!important;right:10px!important;left:auto!important;max-height:calc(100% - 220px)!important;z-index:2147482002!important}
    #city-interface .city-help{display:none!important}
    #city-interface .city-actions button:focus-visible,#city-interface button:focus-visible{outline:3px solid #ffe28a!important;outline-offset:2px!important}
    #city-interface[data-air-band="clean"] .city-air-metric{border-color:#7be39b!important;box-shadow:0 0 0 1px #7be39b55,0 4px 14px #0005!important}
    #city-interface[data-air-band="moderate"] .city-air-metric{border-color:#e8c66a!important}
    #city-interface[data-air-band="heavy"] .city-air-metric{border-color:#f07870!important;box-shadow:0 0 0 1px #f0787055,0 4px 14px #0005!important}
    @media(max-width:900px){
      #city-interface .city-topbar{left:5px!important;right:5px!important;top:max(5px,env(safe-area-inset-top))!important;padding:5px!important;gap:5px!important}
      #city-interface .city-brand{display:none!important}
      #city-interface .city-metrics{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:4px!important}
      #city-interface .city-metric{min-height:36px!important;padding:4px 5px!important;border-radius:8px!important}
      #city-interface .city-metric span{font-size:clamp(8px,2vw,10px)!important;line-height:1.25!important}
      #city-interface .city-metric strong{font-size:clamp(10px,2.4vw,12px)!important}
      #city-interface .city-metric i{height:4px!important}
      #city-interface .city-save-controls{gap:3px!important;justify-content:center!important;width:100%!important}
      #city-interface .city-save-controls button{min-height:30px!important;padding:4px 6px!important;font-size:9px!important}
      #city-interface .city-actions{top:clamp(142px,23vh,178px)!important;left:max(5px,env(safe-area-inset-left))!important;right:auto!important;bottom:max(72px,env(safe-area-inset-bottom))!important;width:min(154px,40vw)!important;max-width:40vw!important;max-height:none!important;overflow-y:auto!important;gap:5px!important;padding:6px!important}
      #city-interface .city-actions>button{min-height:42px!important;padding:6px!important;font-size:clamp(9px,2.5vw,11px)!important;line-height:1.35!important;border-radius:9px!important}
      #city-interface .city-actions>span{font-size:9px!important;padding:5px!important}
      #city-interface .city-progression{top:clamp(142px,23vh,178px)!important;right:5px!important;left:auto!important;width:min(190px,49vw)!important;max-height:calc(100% - 245px)!important}
      #city-interface .city-touch{left:auto!important;right:7px!important;bottom:max(7px,env(safe-area-inset-bottom))!important;width:auto!important;max-width:calc(100% - 170px)!important;gap:5px!important}
      #city-interface .city-touch .city-move-buttons button{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important}
      #city-interface .city-touch-actions button{width:46px!important;height:46px!important;min-width:46px!important;min-height:46px!important;font-size:10px!important}
    }
    @media(max-width:390px){
      #city-interface .city-actions{width:min(142px,39vw)!important;max-width:39vw!important}
      #city-interface .city-actions>button{min-height:40px!important;font-size:9px!important}
      #city-interface .city-progression{width:min(174px,47vw)!important}
      #city-interface .city-touch{max-width:calc(100% - 154px)!important}
    }
    @media(orientation:landscape) and (max-height:520px) and (max-width:900px){
      #city-interface .city-topbar{left:5px!important;right:5px!important;padding:3px!important}
      #city-interface .city-metrics{grid-template-columns:repeat(5,minmax(0,1fr))!important}
      #city-interface .city-metric{min-height:29px!important;padding:2px 4px!important}
      #city-interface .city-save-controls button{min-height:25px!important}
      #city-interface .city-actions{top:112px!important;bottom:56px!important;width:138px!important}
      #city-interface .city-progression{top:112px!important;max-height:calc(100% - 170px)!important}
    }
    @media(min-width:901px){#city-interface .city-actions{display:flex!important;left:12px!important;right:auto!important;width:min(230px,21vw)!important}#city-interface .city-progression{right:12px!important}}
  `;
  document.head.appendChild(cityDashboardFix);

  /* NAFAS CITY final toolbar layout override — placed after legacy injected styles. */
  const nafasToolbarRestore = document.createElement("style");
  nafasToolbarRestore.id = "nafas-toolbar-restoration";
  nafasToolbarRestore.textContent = `
    #city-interface .city-topbar {
      position:fixed!important; top:max(8px,env(safe-area-inset-top))!important;
      left:8px!important; right:8px!important; z-index:2147481000!important;
      max-height:24vh!important; overflow:visible!important;
    }
    #city-interface .city-actions {
      position:fixed!important; top:auto!important; bottom:max(12px,env(safe-area-inset-bottom))!important;
      left:50%!important; right:auto!important; transform:translateX(-50%)!important;
      width:min(900px,calc(100vw - 28px))!important; max-width:min(900px,calc(100vw - 28px))!important;
      max-height:none!important; overflow:visible!important; display:flex!important;
      flex-flow:row wrap!important; align-items:center!important; justify-content:center!important;
      gap:7px!important; padding:8px!important; z-index:2147481500!important;
      pointer-events:auto!important;
    }
    #city-interface .city-actions button {
      flex:0 1 auto!important; min-height:38px!important; padding:7px 10px!important;
      font-size:11px!important; line-height:1.35!important; white-space:nowrap!important;
      touch-action:manipulation!important;
    }
    #city-interface .city-actions>span {
      flex:1 1 100%!important; text-align:center!important; max-width:100%!important;
      font-size:10px!important; line-height:1.5!important;
    }
    #city-interface .city-actions-toggle { display:none!important; }
    @media(max-width:760px),(pointer:coarse) {
      #city-interface .city-topbar {
        top:max(5px,env(safe-area-inset-top))!important; left:5px!important; right:5px!important;
        max-height:21vh!important; overflow:hidden!important;
      }
      #city-interface .city-actions {
        top:50%!important; bottom:auto!important; left:max(5px,env(safe-area-inset-left))!important;
        right:auto!important; transform:translateY(-35%)!important;
        width:min(154px,29vw)!important; max-width:min(154px,29vw)!important;
        max-height:62vh!important; overflow-y:auto!important; overflow-x:hidden!important;
        flex-flow:column nowrap!important; align-items:stretch!important; justify-content:flex-start!important;
        gap:6px!important; padding:7px!important; overscroll-behavior:contain!important;
      }
      #city-interface .city-actions button {
        width:100%!important; min-width:0!important; min-height:42px!important;
        white-space:normal!important; text-align:center!important;
        font-size:clamp(9px,2.6vw,11px)!important; padding:6px 5px!important;
      }
      #city-interface .city-actions>span { font-size:9px!important; overflow-wrap:anywhere!important; }
      #city-interface .city-touch {
        left:164px!important; right:7px!important; bottom:max(7px,env(safe-area-inset-bottom))!important;
        justify-content:flex-end!important;
      }
    }
    @media(max-width:390px) {
      #city-interface .city-actions { width:116px!important; max-width:116px!important; left:4px!important;
        padding:5px!important; gap:4px!important; max-height:58vh!important; }
      #city-interface .city-actions button { min-height:38px!important; font-size:9px!important; padding:5px 3px!important; }
      #city-interface .city-touch { left:124px!important; right:5px!important; }
      #city-interface .city-touch-actions { gap:4px!important; }
    }
    @media(orientation:landscape) and (max-height:480px) and (pointer:coarse) {
      #city-interface .city-topbar { max-height:26vh!important; }
      #city-interface .city-actions { top:30%!important; transform:translateY(-15%)!important; max-height:58vh!important; }
      #city-interface .city-touch { bottom:5px!important; }
    }
  `;
  document.head.appendChild(nafasToolbarRestore);

  // در شروع، شاخص‌ها و دکمهٔ منو به‌صورت امن آماده می‌شوند.
  renderProgression();
  updateMetrics();
})();

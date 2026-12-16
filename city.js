/* نفس شهر — محیط مستقل شهری برای Minecraft2D
   این فایل به متغیرها و جهان اصلی دست نمی‌زند؛ ذخیرهٔ شهر جداست. */
(() => {
  "use strict";
  const shell = document.getElementById("game-shell");
  const mainMenu = document.getElementById("main-menu-panel");
  if (!shell || !mainMenu) return;

  const $ = (id) => document.getElementById(id);
  const city = {
    active: false, paused: false, x: 150, y: 0, vx: 0, vy: 0,
    onGround: false, camera: 0, air: 70, citizenHealth: 80,
    budget: 100, factoryOn: true, plantedTrees: 0,
    keys: Object.create(null), last: 0, raf: 0, width: 0, height: 0,
    ground: 0, message: "به نفس شهر خوش آمدی؛ شهر را بگرد و برای بهبود آن تصمیم بگیر.",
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
        <div class="city-metric"><span>کیفیت هوا</span><strong id="city-air">۷۰ / ۱۰۰</strong><i><b id="city-air-bar"></b></i></div>
        <div class="city-metric"><span>سلامت شهروندان</span><strong id="city-health">۸۰ / ۱۰۰</strong><i><b id="city-health-bar"></b></i></div>
        <div class="city-metric"><span>بودجه</span><strong id="city-budget">۱۰۰ سکه</strong></div>
      </div>
      <button type="button" id="city-menu-button" class="city-ui-button">بازگشت به منو</button>
    </div>
    <div class="city-actions">
      <button type="button" id="city-factory-button">خاموش‌کردن کارخانه (۱۰ سکه)</button>
      <button type="button" id="city-tree-button">کاشت درخت (۱۵ سکه)</button>
      <span id="city-message" role="status">${city.message}</span>
    </div>
    <div class="city-touch" aria-label="کنترل حرکت شهر">
      <button type="button" data-city-key="ArrowLeft">◀</button>
      <button type="button" data-city-key="ArrowRight">▶</button>
      <button type="button" data-city-key="Space">پرش ▲</button>
    </div>
    <div class="city-help">حرکت: A / D یا ← / → · پرش: Space یا W · نزدیک کارخانه، دکمهٔ خاموش‌کردن را بزن</div>
  `;
  shell.append(canvas, panel);

  const style = document.createElement("style");
  style.textContent = `
    #city-canvas{position:absolute;inset:0;width:100%;height:100%;display:none;z-index:25;touch-action:none}
    #city-interface{display:none;position:absolute;inset:0;z-index:36;pointer-events:none;direction:rtl;font-family:Tahoma,Arial,sans-serif;color:#f8fafc}
    #city-interface button{pointer-events:auto;font-family:inherit;cursor:pointer}
    .city-topbar{position:absolute;top:max(9px,env(safe-area-inset-top));left:10px;right:10px;display:flex;align-items:center;gap:12px;padding:9px 12px;border:1px solid #ffffff30;border-radius:14px;background:#102333eF;box-shadow:0 8px 24px #06111c55}
    .city-brand{min-width:105px;display:flex;flex-direction:column;gap:3px}.city-brand strong{font-size:19px;color:#c9f5a8}.city-brand small{font-size:10px;color:#b7cbd4}
    .city-metrics{display:flex;align-items:center;gap:10px;flex:1}.city-metric{min-width:95px;display:flex;flex-direction:column;gap:4px}.city-metric span{font-size:10px;color:#c6d7df}.city-metric strong{font-size:14px;font-variant-numeric:tabular-nums}.city-metric i{height:5px;border-radius:8px;background:#ffffff25;overflow:hidden}.city-metric i b{display:block;height:100%;width:70%;background:#8ed66e;border-radius:8px}
    .city-ui-button,.city-actions button{border:1px solid #ffffff35;border-radius:9px;background:#31566a;color:#fff;padding:9px 11px;font-size:12px;font-weight:bold}.city-actions{position:absolute;top:92px;right:12px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;max-width:calc(100% - 24px)}.city-actions button{background:#285f4b}.city-actions button:disabled{opacity:.45;cursor:not-allowed}.city-actions span{padding:7px 10px;border-radius:8px;background:#102333d9;color:#eff8ee;font-size:11px;max-width:340px}
    .city-help{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);padding:7px 12px;border-radius:9px;background:#102333d9;font-size:11px;white-space:nowrap;text-align:center}
    .city-touch{display:none;position:absolute;bottom:15px;left:12px;gap:7px;pointer-events:auto;direction:ltr}.city-touch button{min-width:48px;min-height:48px;border:1px solid #ffffff50;border-radius:10px;background:#102333dd;color:#fff;font-weight:bold;font-size:17px;touch-action:none}
    @media(max-width:700px){.city-topbar{left:5px;right:5px;top:5px;padding:7px;gap:6px}.city-brand{min-width:72px}.city-brand strong{font-size:15px}.city-brand small{display:none}.city-metrics{gap:5px}.city-metric{min-width:0;flex:1}.city-metric span{font-size:9px}.city-metric strong{font-size:11px}.city-ui-button{font-size:10px;padding:7px}.city-actions{top:75px;right:6px;gap:5px}.city-actions button{font-size:10px;padding:7px}.city-actions span{font-size:10px;max-width:190px}.city-touch{display:flex}.city-help{bottom:8px;left:auto;right:8px;transform:none;max-width:calc(100% - 180px);white-space:normal;font-size:9px}}
    @media(max-height:430px) and (orientation:landscape){.city-topbar{padding:5px}.city-actions{top:64px}.city-help{bottom:5px}.city-touch{bottom:5px}.city-touch button{min-height:40px}}
  `;
  document.head.appendChild(style);

  const fa = (n) => new Intl.NumberFormat("fa-IR").format(Math.round(n));
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const setMessage = (message) => { city.message = message; city.messageTime = 4; $("city-message").textContent = message; };

  function loadCity() {
    try {
      const raw = localStorage.getItem("minecraft2d-city-save-v1");
      if (!raw) return;
      const s = JSON.parse(raw);
      if (!s || s.version !== 1) return;
      city.x = clamp(Number.isFinite(Number(s.x)) ? Number(s.x) : 150, 40, 2800);
      city.air = clamp(Number.isFinite(Number(s.air)) ? Number(s.air) : 70, 0, 100);
      city.citizenHealth = clamp(Number.isFinite(Number(s.citizenHealth)) ? Number(s.citizenHealth) : 80, 0, 100);
      city.budget = clamp(Number.isFinite(Number(s.budget)) ? Number(s.budget) : 100, 0, 999999);
      city.factoryOn = s.factoryOn !== false;
      city.plantedTrees = clamp(Number(s.plantedTrees) || 0, 0, 30);
    } catch (e) { console.warn("City save could not be loaded", e); }
  }
  function saveCity() {
    try { localStorage.setItem("minecraft2d-city-save-v1", JSON.stringify({version:1,x:city.x,air:city.air,citizenHealth:city.citizenHealth,budget:city.budget,factoryOn:city.factoryOn,plantedTrees:city.plantedTrees})); }
    catch (e) { setMessage("ذخیرهٔ شهر در این مرورگر ممکن نشد."); }
  }
  function updateMetrics() {
    $("city-air").textContent = `${fa(city.air)} / ۱۰۰`;
    $("city-health").textContent = `${fa(city.citizenHealth)} / ۱۰۰`;
    $("city-budget").textContent = `${fa(city.budget)} سکه`;
    $("city-air-bar").style.width = `${city.air}%`;
    $("city-health-bar").style.width = `${city.citizenHealth}%`;
    $("city-air-bar").style.background = city.air < 40 ? "#ef7770" : city.air < 65 ? "#e9bd65" : "#8ed66e";
    $("city-health-bar").style.background = city.citizenHealth < 40 ? "#ef7770" : "#8ed66e";
    $("city-factory-button").textContent = city.factoryOn ? "خاموش‌کردن کارخانه (۱۰ سکه)" : "روشن‌کردن کارخانه";
    $("city-tree-button").textContent = `کاشت درخت (۱۵ سکه) · ${fa(city.plantedTrees)} درخت کاشته‌شده`;
    $("city-factory-button").disabled = city.factoryOn && city.budget < 10;
    $("city-tree-button").disabled = city.budget < 15 || city.plantedTrees >= 30;
  }

  function resize() {
    const rect = shell.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    city.width = rect.width; city.height = rect.height;
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    city.ground = Math.round(city.height * .76);
    if (city.y === 0) city.y = city.ground - 62;
    render();
  }
  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
  function drawTree(x, base, scale=1) {
    rect(x-5*scale,base-38*scale,10*scale,38*scale,"#795235");
    ctx.fillStyle="#39834d";ctx.beginPath();ctx.arc(x,base-49*scale,22*scale,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#56a95e";ctx.beginPath();ctx.arc(x-9*scale,base-57*scale,12*scale,0,Math.PI*2);ctx.fill();
  }
  function drawHouse(x, ground, variant=0) {
    const w=112,h=86; const colors=["#e9d5b5","#d9e5e8","#e8c8a8"]; const wall=colors[variant%3];
    rect(x,ground-h,w,h,wall); rect(x-8,ground-h-17,w+16,19,"#a64f42");
    ctx.fillStyle="#a64f42";ctx.beginPath();ctx.moveTo(x-12,ground-h-14);ctx.lineTo(x+w/2,ground-h-57);ctx.lineTo(x+w+12,ground-h-14);ctx.closePath();ctx.fill();
    rect(x+15,ground-h+20,23,25,"#78b9d1");rect(x+74,ground-h+20,23,25,"#78b9d1");
    rect(x+46,ground-42,23,42,"#76503a");rect(x+54,ground-23,4,4,"#f6d27c");
  }
  function drawCar(x, ground, color, offset=0) {
    const y=ground-35+offset;rect(x,y+13,82,22,color);rect(x+13,y,49,22,color);
    rect(x+20,y+4,17,13,"#a9d9e8");rect(x+41,y+4,15,13,"#a9d9e8");
    ctx.fillStyle="#18232b";for(const wx of [x+17,x+60]){ctx.beginPath();ctx.arc(wx,y+34,9,0,Math.PI*2);ctx.fill();ctx.fillStyle="#cbd5d9";ctx.beginPath();ctx.arc(wx,y+34,4,0,Math.PI*2);ctx.fill();ctx.fillStyle="#18232b";}
  }
  function drawFactory(x, ground) {
    rect(x,ground-112,175,112,"#687985");rect(x+10,ground-100,155,100,"#87959c");
    rect(x+20,ground-150,28,50,"#53636d");rect(x+112,ground-182,30,82,"#53636d");
    rect(x+25,ground-84,28,24,"#f5ce7b");rect(x+70,ground-84,28,24,"#f5ce7b");rect(x+119,ground-84,28,24,"#f5ce7b");
    rect(x+7,ground-7,161,7,"#45545b");
    if(city.factoryOn){ctx.fillStyle="#b8c5c5aa";for(let i=0;i<3;i++){const sx=x+128+i*9,sy=ground-190-i*17;ctx.beginPath();ctx.arc(sx,sy,11+i*2,0,Math.PI*2);ctx.fill();}}
    rect(x+64,ground-32,30,32,"#46545c");
  }
  function drawCitizen(x,ground,shirt) {
    ctx.fillStyle="#e6b98d";ctx.beginPath();ctx.arc(x,ground-52,9,0,Math.PI*2);ctx.fill();
    rect(x-8,ground-42,16,25,shirt);rect(x-7,ground-17,5,17,"#34465b");rect(x+2,ground-17,5,17,"#34465b");
  }
  function render() {
    if(!ctx || !city.width || !city.height)return;
    const w=city.width,h=city.height,g=city.ground,cam=city.camera;
    const sky=ctx.createLinearGradient(0,0,0,g);sky.addColorStop(0,"#80c9e8");sky.addColorStop(1,"#d7eddf");ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    // خورشید و ابرها
    ctx.fillStyle="#ffe7a1";ctx.beginPath();ctx.arc(w*.82,h*.2,34,0,Math.PI*2);ctx.fill();
    for(let i=0;i<5;i++){const x=((i*370-cam*.22)%(w+180)+w+180)%(w+180)-70;ctx.fillStyle="#ffffffa8";ctx.beginPath();ctx.arc(x,90+(i%2)*34,22,0,Math.PI*2);ctx.arc(x+22,83+(i%2)*34,28,0,Math.PI*2);ctx.arc(x+48,94+(i%2)*34,19,0,Math.PI*2);ctx.fill();}
    // نمای دور شهر
    for(let i=0;i<12;i++){const x=((i*190-cam*.42)%(w+220)+w+220)%(w+220)-70;const bh=75+(i*37%100);rect(x,g-bh-22,75,bh,"#9aafb6");for(let r=0;r<3;r++)for(let c=0;c<3;c++)rect(x+12+c*19,g-bh+12+r*20,8,9,"#d9e8df");}
    // فضای سبز و پیاده‌رو
    rect(0,g,w,h-g,"#79b96b");rect(0,g,w,12,"#4d8b51");rect(0,g+12,w,32,"#d6d4c5");
    // خیابان دوطرفه
    rect(0,g+44,w,Math.max(80,h-g-44),"#454e57");rect(0,g+44,w,5,"#343b42");
    for(let x=-(cam%120);x<w;x+=120)rect(x,g+91,62,5,"#f5e7a4");
    // عناصر ثابت در مختصات دنیای شهر
    const items=[];
    for(let i=0;i<8;i++){const x=100+i*390;items.push({x,draw:()=>drawHouse(x-cam,g,i)});}
    items.push({x:1450,draw:()=>drawFactory(1450-cam,g)});
    for(let i=0;i<15;i++){const x=35+i*205;items.push({x,draw:()=>drawTree(x-cam,g,0.9+(i%3)*.12)});}
    for(let i=0;i<6;i++){const x=380+i*470;items.push({x,draw:()=>drawCar(x-cam,g,["#d95f54","#4b83b7","#e0b34e"][i%3],i%2*3)});}
    for(let i=0;i<7;i++){const x=250+i*430;items.push({x,draw:()=>drawCitizen(x-cam,g,["#4b83b7","#d17a55","#8a6bb0"][i%3])});}
    city.plantedTrees && Array.from({length:city.plantedTrees},(_,i)=>{const x=150+i*165;items.push({x,draw:()=>drawTree(x-cam,g,1.1)});});
    items.sort((a,b)=>a.x-b.x);for(const item of items)if(item.x-cam>-220&&item.x-cam<w+220)item.draw();
    // شخصیت بازیکن
    const px=city.x-cam,py=city.y;
    rect(px+7,py+23,22,34,"#2f6ea5");rect(px+7,py+53,8,10,"#26394b");rect(px+21,py+53,8,10,"#26394b");
    ctx.fillStyle="#e7b88d";ctx.fillRect(px+7,py+2,22,22);rect(px+5,py,25,7,"#49372e");rect(px+23,py+11,3,3,"#24313a");
    // نشانگر نزدیک کارخانه
    if(Math.abs(city.x-1530)<210){ctx.fillStyle="#102333dd";ctx.fillRect(w/2-120,g-225,240,28);ctx.fillStyle="#fff";ctx.font="12px Tahoma";ctx.textAlign="center";ctx.fillText("کارخانه در نزدیکی توست؛ شاخص‌ها را مدیریت کن",w/2,g-206);}
  }
  function update(dt) {
    const speed=220;city.vx=0;
    if(city.keys.ArrowLeft||city.keys.KeyA)city.vx=-speed;
    if(city.keys.ArrowRight||city.keys.KeyD)city.vx=speed;
    city.x=clamp(city.x+city.vx*dt,30,3000);
    if((city.keys.Space||city.keys.ArrowUp||city.keys.KeyW)&&city.onGround){city.vy=-470;city.onGround=false;}
    city.vy+=1300*dt;city.y+=city.vy*dt;
    const floor=city.ground-63;if(city.y>=floor){city.y=floor;city.vy=0;city.onGround=true;}
    city.camera=clamp(city.x-city.width*.43,0,3000-city.width);
    // اثر آموزشی ساده: روشن‌بودن کارخانه کیفیت هوا را کاهش می‌دهد.
    if(city.factoryOn)city.air=clamp(city.air-.22*dt,0,100);
    else city.air=clamp(city.air+.07*dt,0,100);
    const targetHealth=clamp(45+city.air*.45,0,100);
    city.citizenHealth+=(targetHealth-city.citizenHealth)*Math.min(1,dt*.08);
    if(city.messageTime>0)city.messageTime-=dt;
    updateMetrics();
  }
  function loop(time) {
    if(!city.active)return;
    if(!city.last)city.last=time;
    const dt=Math.min((time-city.last)/1000,.04);city.last=time;
    if(!city.paused)update(dt);
    render();city.raf=requestAnimationFrame(loop);
  }
  function enterCity() {
    loadCity();city.active=true;city.paused=false;city.last=0;city.ground=Math.round(shell.clientHeight*.76);
    city.y=city.ground-63;city.vy=0;city.camera=0;
    const gameCanvas=$("game-canvas");if(gameCanvas)gameCanvas.style.visibility="hidden";
    ["top-hud","quick-tools","hotbar","touch-controls","block-panel","inventory-panel","crafting-panel","furnace-panel"].forEach(id=>{const el=$(id);if(el)el.style.visibility="hidden";});
    canvas.style.display="block";panel.style.display="block";
    // منوی اصلی را باز نگه می‌داریم تا حلقهٔ بازی اصلی متوقف بماند؛ فقط آن را پنهان می‌کنیم.
    if(mainMenu){mainMenu.hidden=false;mainMenu.style.visibility="hidden";mainMenu.style.pointerEvents="none";}
    updateMetrics();resize();cancelAnimationFrame(city.raf);city.raf=requestAnimationFrame(loop);
    setMessage("شهر آماده است؛ با کلیدهای حرکت در خیابان‌ها بگرد.");
  }
  function exitCity() {
    if(!city.active)return;
    saveCity();city.active=false;cancelAnimationFrame(city.raf);city.keys=Object.create(null);
    canvas.style.display="none";panel.style.display="none";
    const gameCanvas=$("game-canvas");if(gameCanvas)gameCanvas.style.visibility="";
    ["top-hud","quick-tools","hotbar","touch-controls","block-panel","inventory-panel","crafting-panel","furnace-panel"].forEach(id=>{const el=$(id);if(el)el.style.visibility="";});
    if(mainMenu){mainMenu.style.visibility="";mainMenu.style.pointerEvents="";mainMenu.hidden=false;}
  }

  const cityMenuButton=$("menu-city-button");
  if(cityMenuButton)cityMenuButton.addEventListener("click",enterCity);
  $("city-menu-button").addEventListener("click",exitCity);
  $("city-factory-button").addEventListener("click",()=>{
    if(city.factoryOn){if(city.budget<10){setMessage("بودجه برای خاموش‌کردن کارخانه کافی نیست.");return;}city.budget-=10;city.factoryOn=false;city.air=clamp(city.air+8,0,100);setMessage("کارخانه خاموش شد؛ آلودگی کمتر می‌شود. ۱۰ سکه هزینه شد.");}
    else{city.factoryOn=true;setMessage("کارخانه دوباره روشن شد؛ کیفیت هوا به‌مرور کاهش می‌یابد.");}
    saveCity();updateMetrics();
  });
  $("city-tree-button").addEventListener("click",()=>{
    if(city.budget<15||city.plantedTrees>=30)return;
    city.budget-=15;city.plantedTrees++;city.air=clamp(city.air+5,0,100);
    setMessage("یک درخت در شهر کاشته شد؛ ۱۵ سکه هزینه و کیفیت هوا ۵ واحد بهتر شد.");saveCity();updateMetrics();render();
  });
  window.addEventListener("keydown",e=>{
    if(city.active && e.code==="Escape"){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  window.addEventListener("keydown",e=>{
    if(!city.active)return;
    if(["ArrowLeft","ArrowRight","ArrowUp","Space"].includes(e.code))e.preventDefault();
    city.keys[e.code]=true;
  },{passive:false});
  window.addEventListener("keyup",e=>{if(city.active)city.keys[e.code]=false;});
  window.addEventListener("blur",()=>{city.keys=Object.create(null);});
  panel.querySelectorAll("[data-city-key]").forEach(button=>{
    const key=button.dataset.cityKey;
    button.addEventListener("pointerdown",e=>{e.preventDefault();city.keys[key]=true;button.setPointerCapture?.(e.pointerId);});
    ["pointerup","pointercancel","lostpointercapture"].forEach(type=>button.addEventListener(type,()=>{city.keys[key]=false;}));
  });
  window.addEventListener("resize",()=>{if(city.active)resize();});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)city.keys=Object.create(null);});
  // در شروع، شاخص‌ها و دکمهٔ منو به‌صورت امن آماده می‌شوند.
  updateMetrics();
})();

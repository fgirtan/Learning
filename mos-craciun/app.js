/* Pe urmele lui Moș Crăciun — logica aplicației */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const rad = Math.PI / 180;
  const fmt = new Intl.NumberFormat("ro-RO");
  const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

  // ---------- Anul și orarul ----------
  const today = new Date();
  let year = +params.get("an") || (today.getMonth() === 0 && today.getDate() < 10 ? today.getFullYear() - 1 : today.getFullYear());
  const S = SantaRoute.buildSchedule(year);
  const P = S.pts;
  const firstStop = P[1], lastStop = P[P.length - 2];
  const TOTAL_GIFTS = 7_980_000_000;

  // Orașul de acasă (implicit București). Ex: ?acasa=Cluj-Napoca
  const homeQ = norm(params.get("acasa") || "București");
  const home = S.stops.find((s) => norm(s.name).startsWith(homeQ)) || S.stops.find((s) => s.name === "București");
  const HOME_COUNTRY = home.country;
  $("subtitle").textContent = `Ajunul Crăciunului ${year} · acasă: ${home.name}`;

  // ---------- Ceasul (live sau simulare) ----------
  const SPEEDS = [120, 600, 2400];
  const clock = { mode: "live", t0: 0, real0: 0, speed: 1, hold: 0, k: null };
  const PAUSE = 7000; // cât stă Moșul la fiecare oprire în simulare (ms reale)
  if (params.get("t")) setSim(Date.parse(params.get("t")), +params.get("viteza") || 1);
  function setSim(t, speed) { clock.mode = "sim"; clock.hold = 0; clock.k = null; clock.t0 = t; clock.real0 = performance.now(); clock.speed = speed; updateModeUI(); }
  function setLive() { clock.hold = 0; clock.k = null; clock.mode = "live"; updateModeUI(); }
  function now() {
    if (clock.mode !== "sim") return Date.now();
    return clock.hold ? clock.t0 : clock.t0 + (performance.now() - clock.real0) * clock.speed;
  }
  function cycleSim() {
    // în noaptea zborului, simularea pornește de unde e Moșul acum
    if (clock.mode !== "sim") { const n = Date.now(); return n > S.depart && n < S.back ? setSim(n, SPEEDS[0]) : setSim(S.depart - 3 * 60e3, SPEEDS[1]); }
    const t = now(); const i = SPEEDS.indexOf(clock.speed);
    setSim(t, SPEEDS[(i + 1) % SPEEDS.length]);
  }
  function updateModeUI() {
    const sim = clock.mode === "sim";
    $("modeTag").hidden = !sim;
    document.body.classList.toggle("sim", sim);
    $("modeTag").textContent = sim ? `SIMULARE ×${clock.speed}` : "";
    $("btnSim").textContent = sim ? `⏩ ×${SPEEDS[(SPEEDS.indexOf(clock.speed) + 1) % SPEEDS.length]}` : "▶ Simulare";
    $("btnLive").classList.toggle("on", !sim);
  }

  // ---------- Poziția Moșului la momentul t ----------
  function findLeg(t) {
    let lo = 0, hi = P.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m].t <= t) lo = m; else hi = m; }
    return lo;
  }
  function stateAt(t) {
    if (t < P[0].t) return { phase: "pre", lon: 0, lat: 90, k: 0, km: 0, speed: 0, next: P[1] };
    if (t >= P[P.length - 1].t) return { phase: "done", lon: 0, lat: 90, k: P.length - 1, km: S.totalKm, speed: 0 };
    const k = findLeg(t), a = P[k], b = P[k + 1], gap = b.t - a.t;
    const dwell = a.pole ? 0 : Math.min(gap * 0.35, 10e3);
    const legKm = b.cumKm - a.cumKm;
    if (t - a.t < dwell) return { phase: "visit", lon: a.lon, lat: a.lat, k, at: a, next: b, km: a.cumKm, speed: 0, f: 0 };
    const f = (t - a.t - dwell) / (gap - dwell);
    const ip = d3.geoInterpolate([a.lon, a.lat], [b.lon, b.lat]);
    const [lon, lat] = ip(f);
    const ahead = ip(Math.min(1, f + 0.03));
    return { phase: "fly", lon, lat, k, from: a, next: b, km: a.cumKm + legKm * f, speed: legKm / ((gap - dwell) / 36e5), f, ahead, ip };
  }

  // În simulare ceasul se oprește la fiecare oraș, fără să sară vreunul.
  function pauseAtStops(t, st) {
    if (clock.hold) {
      if (performance.now() < clock.hold) return [t, st];
      // pauza s-a terminat: pleacă direct spre următorul oraș
      const a = P[clock.k], gap = P[clock.k + 1].t - a.t;
      clock.hold = 0; clock.t0 = a.t + Math.min(gap * 0.35, 10e3); clock.real0 = performance.now();
    } else if (clock.k !== null && st.k > clock.k && !P[clock.k + 1].pole) {
      clock.k += 1; clock.t0 = P[clock.k].t; clock.hold = performance.now() + PAUSE;
    } else {
      clock.k = st.phase === "pre" ? 0 : st.k;
      return [t, st];
    }
    return [clock.t0, stateAt(clock.t0)];
  }

  // ---------- Soarele (pentru zi/noapte pe glob) ----------
  function sunAt(t) {
    const n = t / 864e5 + 2440587.5 - 2451545.0;
    const L = (280.46 + 0.9856474 * n) % 360, g = (357.528 + 0.9856003 * n) * rad;
    const lam = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
    const eps = (23.439 - 0.0000004 * n) * rad;
    const dec = Math.asin(Math.sin(eps) * Math.sin(lam));
    const ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam));
    const gmst = (280.46061837 + 360.98564736629 * n) % 360;
    let lon = ra / rad - gmst; lon = ((lon + 540) % 360) - 180;
    return [lon, dec / rad];
  }

  // ---------- Renii (generați în SVG) ----------
  function deer(x, y, delay, rudolph) {
    const d = `style="animation-delay:${delay}s"`;
    const legC = "#6e4420", legFar = "#4e2f16";
    const leg = (cls, dx, dy, path, col, w) =>
      `<g transform="translate(${dx},${dy})"><g class="leg ${cls}" ${d}><path d="${path}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
    return `<g transform="translate(${x},${y})"><g class="deerbob" ${d}>
      ${leg("f", 52, 60, "M0 0 L-9 17 L-17 29", legFar, 5.5)}
      ${leg("b", 90, 58, "M0 0 L9 15 L21 24", legFar, 5.5)}
      <ellipse cx="104" cy="44" rx="7" ry="5.5" fill="#f4ead8"/>
      <path d="M38 52 Q40 34 66 34 Q96 32 104 48 Q106 64 86 66 L52 66 Q38 64 38 52Z" fill="url(#fur)"/>
      <path d="M50 60 Q70 69 90 60 Q86 67 70 68 Q54 68 50 60Z" fill="#d4a46c"/>
      <path d="M44 50 Q68 58 96 50" stroke="#c8102e" stroke-width="5" fill="none"/>
      <circle cx="58" cy="54" r="2" fill="#ffd34d"/><circle cx="70" cy="56" r="2" fill="#ffd34d"/><circle cx="82" cy="55" r="2" fill="#ffd34d"/>
      <path d="M42 56 Q30 42 25 26 L39 21 Q44 38 58 44Z" fill="#94592a"/>
      <path d="M33 40 Q28 50 40 58 Q43 48 40 38Z" fill="#efdcbc"/>
      <g stroke="#5c3a1a" stroke-width="3.2" fill="none" stroke-linecap="round">
        <path d="M33 16 Q31 4 39 -4 Q43 -8 50 -8"/><path d="M35 5 L46 1"/><path d="M38 -2 L36 -12"/><path d="M44 -6 L46 -14"/>
        <path d="M28 16 Q21 6 23 -5"/><path d="M23 4 L14 -1"/><path d="M22 -1 L18 -10"/>
      </g>
      <path d="M35 18 Q46 10 50 17 Q43 22 35 21Z" fill="#7a4520"/>
      <path d="M40 17 Q32 9 20 13 Q7 17 5 24 Q5 31 14 31 Q28 31 40 26Z" fill="#a46a35"/>
      <circle cx="25" cy="18" r="2.3" fill="#1a0f08"/><circle cx="25.8" cy="17.3" r=".8" fill="#fff"/>
      ${rudolph
        ? `<circle class="nose" cx="7" cy="25" r="16" fill="url(#noseGlow)" ${d}/><circle cx="7" cy="25" r="5" fill="#ff1f1f"/><circle cx="5.5" cy="23.5" r="1.6" fill="#ffb3b3"/>`
        : `<circle cx="7" cy="25" r="4" fill="#2b1a10"/>`}
      <path d="M30 29 Q37 37 46 33" stroke="#c8102e" stroke-width="5" fill="none"/>
      <circle cx="38" cy="36" r="4" fill="url(#gold)"/>
      ${leg("f", 46, 62, "M0 0 L-9 18 L-17 31", legC, 6.5)}
      ${leg("b", 86, 61, "M0 0 L9 16 L22 26", legC, 6.5)}
    </g></g>`;
  }
  $("deerLayer").innerHTML =
    deer(234, 70, -0.25, false) + deer(124, 66, -0.12, false) + deer(14, 62, 0, true);

  // ---------- Canvas & glob ----------
  const starsC = $("stars"), globeC = $("globe");
  const sctx = starsC.getContext("2d"), ctx = globeC.getContext("2d");
  const layer = document.createElement("canvas"), lctx = layer.getContext("2d");
  const projection = d3.geoOrthographic().clipAngle(90).precision(0.35);
  const path = d3.geoPath(projection);
  let W = 0, H = 0, DPR = 1, cx = 0, cy = 0, baseR = 0, zoom = +(params.get("zoom") || 1);
  let land, borders, graticule = d3.geoGraticule10();
  let rot = [0, -62], layerKey = "", lastLayerT = 0;
  let snowOn = params.get("zapada") !== "0";
  const sleighEl = $("sleigh"), panel = $("panel");
  // camera de urmărire: aproape de sanie (implicit) sau tot globul
  let follow = params.get("urmarire") !== "0", camZoom = follow ? 2 : 1;

  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    for (const c of [starsC, globeC, layer]) { c.width = W * DPR; c.height = H * DPR; }
    const pr = panel.getBoundingClientRect();
    const portrait = W <= H;
    const availW = portrait ? W : pr.left;
    const availH = portrait ? pr.top : H * 0.9;
    cx = availW / 2; cy = portrait ? availH / 2 + H * 0.03 : H * 0.48;
    baseR = Math.min(availW, availH) * 0.44;
    drawStars(); layerKey = "";
  }

  function drawStars() {
    sctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    sctx.clearRect(0, 0, W, H);
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 420; i++) {
      const r = rnd() * 1.4 + 0.2; sctx.globalAlpha = 0.3 + rnd() * 0.7;
      sctx.fillStyle = rnd() > 0.9 ? "#ffe9b0" : "#ffffff";
      sctx.beginPath(); sctx.arc(rnd() * W, rnd() * H, r, 0, 7); sctx.fill();
    }
    sctx.globalAlpha = 1;
  }

  function renderLayer(t) {
    const g = lctx; g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H);
    const R = projection.scale();
    const p = d3.geoPath(projection, g);
    const satellite = HQ.earthReady;
    // atmosferă (doar în afara discului)
    const atm = g.createRadialGradient(cx, cy, R * 0.95, cx, cy, R * 1.18);
    atm.addColorStop(0, "rgba(120,180,255,0.55)"); atm.addColorStop(1, "rgba(120,180,255,0)");
    g.fillStyle = atm; g.beginPath(); g.arc(cx, cy, R * 1.18, 0, 7); g.moveTo(cx + R, cy); g.arc(cx, cy, R, 2 * Math.PI, 0, true); g.fill();
    if (!satellite) {
    // ocean
    const oc = g.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    oc.addColorStop(0, "#2a6fb8"); oc.addColorStop(0.6, "#154a8a"); oc.addColorStop(1, "#0a2652");
    g.fillStyle = oc; g.beginPath(); p({ type: "Sphere" }); g.fill();
    g.strokeStyle = "rgba(255,255,255,0.08)"; g.lineWidth = 1; g.beginPath(); p(graticule); g.stroke();
    // uscat
    g.fillStyle = "#3f8a5c"; g.beginPath(); p(land); g.fill();
    g.strokeStyle = "rgba(230,255,235,0.55)"; g.lineWidth = 0.8; g.stroke();
    // noaptea
    const [slon, slat] = sunAt(t);
    const anti = [slon + 180, -slat];
        g.fillStyle = "rgba(3,8,30,0.055)";
    for (let r = 90; r >= 64; r -= 2) { g.beginPath(); p(d3.geoCircle().center(anti).radius(r)()); g.fill(); }
    }
    g.strokeStyle = "rgba(255,255,255,0.28)"; g.lineWidth = 0.7; g.beginPath(); p(borders); g.stroke();
    // margine
    const rim = g.createRadialGradient(cx, cy, R * 0.75, cx, cy, R);
    rim.addColorStop(0, "rgba(0,0,0,0)"); rim.addColorStop(1, "rgba(0,0,20,0.45)");
    g.fillStyle = rim; g.beginPath(); p({ type: "Sphere" }); g.fill();
    g.strokeStyle = "rgba(160,210,255,0.6)"; g.lineWidth = 1.5; g.beginPath(); p({ type: "Sphere" }); g.stroke();
  }

  // ---------- Particule ----------
  const sparks = [];
  const flakes = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 2.2 + 0.6, s: Math.random() * 0.5 + 0.3, d: Math.random() * 6 }));

  // ---------- Interfață ----------
  const pad = (n) => String(n).padStart(2, "0");
  function dur(ms) {
    if (ms < 0) ms = 0;
    const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
    const hms = `${pad(h)}:${pad(m)}:${pad(s % 60)}`;
    return d > 0 ? `${d} ${d === 1 ? "zi" : "zile"} ${hms}` : hms;
  }
  const tf = new Intl.DateTimeFormat("ro-RO", { hour: "2-digit", minute: "2-digit" });
  const tfFull = new Intl.DateTimeFormat("ro-RO", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const setText = (id, txt) => { const el = $(id); if (el.textContent !== txt) el.textContent = txt; };

  let lastLogK = -1;
  function updatePanel(st, t) {
    if (st.phase === "pre") {
      setText("statusLabel", "Moș Crăciun este acum la");
      setText("city", "Polul Nord");
      setText("country", "Atelierul Moșului 🏠");
      setText("status", `🦌 Pregătește sania. Pleacă peste ${dur(P[0].t - t)}`);
      setText("next", `${firstStop.name}, ${firstStop.country}`);
      setText("nextEta", `la ora ${tf.format(firstStop.t)}`);
    } else if (st.phase === "done") {
      setText("statusLabel", "Moș Crăciun s-a întors la");
      setText("city", "Polul Nord");
      setText("country", "Crăciun fericit! 🎄");
      setText("status", "Toate cadourile au fost livrate. Acum se odihnește.");
      setText("next", "Ajunul de anul viitor 😊"); setText("nextEta", "");
    } else if (st.phase === "visit") {
      setText("statusLabel", "Moș Crăciun este acum în");
      setText("city", st.at.name); setText("country", st.at.country);
      setText("status", "🎁 Lasă cadouri sub brad…");
      setText("next", `${st.next.name}, ${st.next.country}`);
      setText("nextEta", st.next.pole ? `se întoarce acasă` : `ajunge la ${tf.format(st.next.t)}`);
    } else {
      const leaving = st.from.pole;
      setText("statusLabel", leaving ? "Moș Crăciun a plecat de la Polul Nord și zboară spre" : "Moș Crăciun zboară spre");
      setText("city", st.next.name); setText("country", st.next.country);
      setText("status", leaving ? "🛷 Prima oprire este aproape!" : `🛷 tocmai a fost în ${st.from.name}, ${st.from.country}`);
      setText("next", st.next.pole ? "Polul Nord" : `${st.next.name}, ${st.next.country}`);
      setText("nextEta", clock.mode === "sim" ? `programat la ${tf.format(st.next.t)}` : `ajunge acolo peste ${dur(st.next.t - t)}`);
    }
    // cadouri
    let gp = 0;
    if (t >= firstStop.t) gp = Math.min(1, (t - firstStop.t) / (lastStop.t - firstStop.t));
    setText("gifts", fmt.format(Math.floor(TOTAL_GIFTS * gp)));
    setText("km", `${fmt.format(Math.round(st.km))} km`);
    setText("speed", `${fmt.format(Math.round(st.speed))} km/h`);
    // acasă
    const hEl = $("home");
    // numărătoarea de acasă merge mereu după ora reală, și în simulare (doar ?t= o mută, pentru teste)
    const homeT = params.get("t") ? t : Date.now();
    const homeHtml = homeT < home.t
      ? `<span class="small">🏠 Ajunge la ${home.name} peste (timp real)</span><b>${dur(home.t - homeT)}</b><span class="small">la ora ${tf.format(home.t)} (${home.country})</span>`
      : `<span class="small">🏠 ${home.name}</span><b>A trecut pe la noi la ${tf.format(home.t)}! 🎁</span>`;
    if (hEl._h !== homeHtml) { hEl.innerHTML = homeHtml; hEl._h = homeHtml; }
    // ultimele opriri
    const doneK = st.phase === "pre" ? 0 : st.k;
    if (doneK !== lastLogK) {
      lastLogK = doneK;
      const items = [];
      for (let i = doneK; i >= 1 && items.length < 8; i--) {
        const s = P[i]; if (s.pole) continue;
        items.push(`<li class="${s.country === HOME_COUNTRY ? "ro" : ""}"><span>${tf.format(s.t)}</span>${s.name}, ${s.country}</li>`);
      }
      $("log").innerHTML = items.join("") || `<li>Încă nicio oprire</li>`;
    }
    // banner
    const here = st.phase === "visit" ? st.at : st.phase === "fly" && !st.next.pole ? st.next : null;
    const inHome = here && here.country === HOME_COUNTRY && (st.phase === "visit" || st.next.t - t < 5 * 60e3);
    const b = $("banner");
    if (inHome) { setText("banner", `✨ Moș Crăciun este în ${HOME_COUNTRY}! ✨`); b.hidden = false; } else b.hidden = true;
    // progres + ceas
    const prog = Math.max(0, Math.min(1, (t - P[0].t) / (P[P.length - 1].t - P[0].t)));
    $("progressFill").style.width = `${(prog * 100).toFixed(2)}%`;
    $("homeMark").style.left = `${((home.t - P[0].t) / (P[P.length - 1].t - P[0].t)) * 100}%`;
    setText("clock", `🕒 ${tfFull.format(t)}`);
  }

  // ---------- Cadouri ----------
  const gifts = [], GIFT_COLORS = [["#2f9e5b", "#ffd34d"], ["#2a6fdb", "#ff4d6d"], ["#a855f7", "#ffffff"], ["#e0243a", "#ffe58a"]];
  let giftK = -1, giftWait = 0;
  function dropGift(city, sw, shh, delay) {
    const [body, ribbon] = GIFT_COLORS[Math.floor(Math.random() * GIFT_COLORS.length)];
    const x = sleighPos[0] + sw * (facingRight ? 0.18 : 0.82), y = sleighPos[1] + shh * 0.7;
    const [px, py] = projection([city.lon, city.lat]);
    gifts.push({ ox: x - px, oy: y - py, city, age: delay, size: Math.max(14, sw * 0.06) * (0.8 + Math.random() * 0.5), jx: (Math.random() - 0.5) * 30, spin: (Math.random() - 0.5) * 6, body, ribbon });
    if (gifts.length > 60) gifts.shift();
  }
  function drawGifts(dt, visible) {
    for (let i = gifts.length - 1; i >= 0; i--) {
      const g = gifts[i]; g.age += dt;
      const u = g.age / 1.5;
      if (u < 0) continue;
      if (u >= 1.4 || !visible(g.city.lon, g.city.lat)) { gifts.splice(i, 1); continue; }
      const [tx, ty] = projection([g.city.lon, g.city.lat]);
      if (u >= 1) { // a ajuns: o mică steluță
        const v = (u - 1) / 0.4;
        ctx.strokeStyle = `rgba(255,235,150,${1 - v})`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(tx + g.jx * 0.3, ty, 3 + v * 14, 0, 7); ctx.stroke();
        continue;
      }
      const x = tx + g.ox + (g.jx * 0.3 - g.ox) * u, y = ty + g.oy * (1 - u * u) - Math.sin(Math.PI * u) * 25;
      const s = g.size * (1 - u * 0.25);
      ctx.save(); ctx.translate(x, y); ctx.rotate(g.spin * u);
      ctx.fillStyle = g.body; ctx.fillRect(-s / 2, -s / 2, s, s); ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.2; ctx.strokeRect(-s / 2, -s / 2, s, s);
      ctx.fillStyle = g.ribbon; ctx.fillRect(-s / 10, -s / 2, s / 5, s); ctx.fillRect(-s / 2, -s / 10, s, s / 5);
      ctx.restore();
    }
  }

  // ---------- Bucla de desenare ----------
  let lastFrame = performance.now(), facingRight = false, sleighPos = null;
  function frame(nowPerf) {
    const dt = Math.min(0.1, (nowPerf - lastFrame) / 1000); lastFrame = nowPerf;
    let t = now();
    let st = stateAt(t);
    if (clock.mode === "sim") [t, st] = pauseAtStops(t, st);

    // rotația globului urmărește sania
    // în urmărire, camera încadrează tot zborul, iar sania îl străbate
    const leg = follow && (st.phase === "fly" || st.phase === "visit") ? [[P[st.k].lon, P[st.k].lat], [st.next.lon, st.next.lat]] : null;
    const [flon, flat] = leg ? d3.geoInterpolate(leg[0], leg[1])(0.5) : [st.lon, st.lat];
    const maxS = follow ? -75 : -50, maxN = follow ? 75 : 62;
    const tl = -flon, tp = -Math.max(maxS, Math.min(maxN, flat));
    const kk = 1 - Math.exp(-dt * (follow ? 4 : 2.2));
    let dl = ((tl - rot[0] + 540) % 360) - 180;
    rot[0] += dl * kk; rot[1] += (tp - rot[1]) * kk;
    // zoom după lungimea zborului: aproape pentru salturi scurte, departe pentru cele lungi
    let camTarget = 1;
    if (leg) camTarget = Math.max(1, Math.min(6, 1.15 / Math.max(0.01, d3.geoDistance(leg[0], leg[1]))));
    else if (follow && st.phase === "pre") camTarget = 1.4;
    camZoom += (camTarget - camZoom) * (1 - Math.exp(-dt * 1.5));
    const scale = baseR * zoom * camZoom;
    projection.rotate([rot[0], rot[1]]).scale(scale).translate([cx, cy]);

    const key = `${rot[0].toFixed(2)}|${rot[1].toFixed(2)}|${scale.toFixed(0)}|${W}x${H}|${HQ.earthReady}`;
    if (key !== layerKey || Math.abs(t - lastLayerT) > 60e3) { renderLayer(t); layerKey = key; lastLayerT = t; }

    HQ.drawEarth({ W, H, DPR, cx, cy, R: scale, rot, sun: sunAt(t) });
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(layer, 0, 0, W, H);

    const center = [-rot[0], -rot[1]];
    const visible = (lon, lat) => d3.geoDistance([lon, lat], center) < Math.PI / 2 - 0.01;

    // traseul parcurs
    if (st.phase !== "pre") {
      const coords = [];
      const upto = st.phase === "done" ? P.length - 1 : st.k;
      for (let i = Math.max(0, upto - 40); i <= upto; i++) coords.push([P[i].lon, P[i].lat]);
      if (st.phase === "fly") coords.push([st.lon, st.lat]);
      const pth = d3.geoPath(projection, ctx);
      ctx.save();
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(255,215,100,0.25)"; ctx.lineWidth = 9; ctx.beginPath(); pth({ type: "LineString", coordinates: coords }); ctx.stroke();
      ctx.strokeStyle = "rgba(255,240,180,0.95)"; ctx.lineWidth = 2.5; ctx.setLineDash([2, 7]); ctx.beginPath(); pth({ type: "LineString", coordinates: coords }); ctx.stroke();
      ctx.restore();
    }

    // drumul rămas până la următorul oraș
    if (st.phase === "fly" || st.phase === "visit") {
      ctx.save(); ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 1.5; ctx.setLineDash([3, 6]);
      ctx.beginPath(); d3.geoPath(projection, ctx)({ type: "LineString", coordinates: [[st.lon, st.lat], [st.next.lon, st.next.lat]] }); ctx.stroke(); ctx.restore();
    }

    // orașele
    const doneIdx = st.phase === "pre" ? 0 : st.phase === "done" ? P.length : st.k + 1;
    for (const s of S.stops) {
      if (!visible(s.lon, s.lat)) continue;
      const [x, y] = projection([s.lon, s.lat]);
      const idx = s.i + 1;
      const visited = idx < doneIdx;
      if (visited) {
        ctx.fillStyle = "rgba(255,210,90,0.35)"; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill();
        ctx.fillStyle = "#ffd35a"; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill();
      } else {
        ctx.fillStyle = "rgba(220,235,255,0.75)"; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill();
      }
    }
    // etichete: casa + următoarea oprire
    const labels = [];
    const near = (s) => d3.geoDistance([s.lon, s.lat], center) < 1.35;
    if (near(home)) labels.push([home, "🏠 " + home.name, "#ffd76a"]);
    if (st.next && !st.next.pole && st.next !== home && near(st.next)) labels.push([st.next, st.next.name, "#ffffff"]);
    ctx.font = `700 ${Math.round(Math.max(14, baseR * zoom * 0.045))}px "Trebuchet MS", system-ui, sans-serif`;
    ctx.textBaseline = "middle";
    let prevY = null;
    for (const [s, txt, col] of labels) {
      let [x, y] = projection([s.lon, s.lat]);
      if (prevY !== null && Math.abs(y - prevY) < 26) y = prevY - 30;
      prevY = y;
      ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,10,40,0.85)"; ctx.strokeText(txt, x + 10, y + 14);
      ctx.fillStyle = col; ctx.fillText(txt, x + 10, y + 14);
    }

    // poziția Moșului
    const [sx, sy] = projection([st.lon, st.lat]);
    const pulse = 0.5 + 0.5 * Math.sin(nowPerf / 300);
    const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, 26 + pulse * 8);
    glow.addColorStop(0, "rgba(255,80,80,0.95)"); glow.addColorStop(0.4, "rgba(255,60,60,0.45)"); glow.addColorStop(1, "rgba(255,60,60,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy, 34, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(sx, sy, 4.5, 0, 7); ctx.fill();

    // direcția saniei
    if (st.phase === "fly" || st.phase === "visit") {
      const pp = projection([st.next.lon, st.next.lat]);
      if (pp) {
        const dx = pp[0] - sx;
        if (dx > 2) facingRight = true; else if (dx < -2) facingRight = false;
      }
    } else facingRight = false;

    // sania: deasupra punctului
    const sw = Math.max(150, Math.min(300, Math.min(W, H) * 0.24));
    const shh = sw * 240 / 640;
    const target = [sx - sw * (facingRight ? 0.22 : 0.78), sy - shh * 0.86];
    sleighPos = sleighPos ? [sleighPos[0] + (target[0] - sleighPos[0]) * Math.min(1, dt * 14), sleighPos[1] + (target[1] - sleighPos[1]) * Math.min(1, dt * 14)] : target;
    sleighEl.style.width = sw + "px";
    sleighEl.style.transform = `translate(${sleighPos[0]}px, ${sleighPos[1]}px)`;
    sleighEl.classList.toggle("right", facingRight);

    // scântei din spatele saniei
    if (st.phase === "fly" || st.phase === "visit") {
      const rearX = facingRight ? sleighPos[0] + sw * 0.06 : sleighPos[0] + sw * 0.94;
      const rearY = sleighPos[1] + shh * 0.8;
      for (let i = 0; i < 3; i++) sparks.push({ x: rearX, y: rearY, vx: (facingRight ? -1 : 1) * (20 + Math.random() * 60), vy: 10 + Math.random() * 40, life: 1, r: 1 + Math.random() * 2.5, c: Math.random() > 0.5 ? "255,230,140" : "255,255,255" });
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i]; p.life -= dt * 0.9; if (p.life <= 0) { sparks.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      ctx.fillStyle = `rgba(${p.c},${p.life})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life + 0.3, 0, 7); ctx.fill();
    }
    if (sparks.length > 400) sparks.splice(0, sparks.length - 400);

    // cadourile care cad din sanie în oraș
    if (st.phase === "visit" || (st.phase === "fly" && st.k !== giftK && !st.from.pole)) {
      const city = st.phase === "visit" ? st.at : st.from;
      if (st.k !== giftK) { giftK = st.k; for (let i = 0; i < 4; i++) dropGift(city, sw, shh, -i * 0.12); giftWait = 0.25; }
      else if ((giftWait -= dt) <= 0) { dropGift(city, sw, shh, 0); giftWait = 0.25; }
    }
    drawGifts(dt, visible);

    // zăpadă
    if (snowOn) {
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      for (const f of flakes) {
        f.y += f.s * dt * 0.05; f.x += Math.sin(nowPerf / 1500 + f.d) * dt * 0.006;
        if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
        ctx.beginPath(); ctx.arc(((f.x % 1) + 1) % 1 * W, f.y * H, f.r, 0, 7); ctx.fill();
      }
    }

    updatePanel(st, t);
    HQ.update(st, t, S.stops, nowPerf);
    requestAnimationFrame(frame);
  }

  // ---------- Controale ----------
  $("btnLive").onclick = setLive;
  $("btnSim").onclick = cycleSim;
  $("btnFollow").onclick = () => { follow = !follow; zoom = 1; $("btnFollow").classList.toggle("on", follow); };
  $("btnFollow").classList.toggle("on", follow);
  $("btnZoomIn").onclick = () => { zoom = Math.min(5, zoom * 1.35); };
  $("btnZoomOut").onclick = () => { zoom = Math.max(0.6, zoom / 1.35); };
  $("btnSnow").onclick = () => { snowOn = !snowOn; $("btnSnow").classList.toggle("on", snowOn); };
  $("btnSnow").classList.toggle("on", snowOn);
  $("btnFull").onclick = toggleFull;
  function toggleFull() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.();
    keepAwake();
  }
  addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (k === "f") toggleFull(); else if (k === "s") cycleSim(); else if (k === "l") setLive();
    else if (k === "+" || k === "=") $("btnZoomIn").onclick(); else if (k === "-") $("btnZoomOut").onclick();
    else if (k === "z") $("btnSnow").onclick();
    else if (k === "u") $("btnFollow").onclick();
  });
  // ascunde butoanele când mouse-ul stă
  let idleT;
  const wake = () => { document.body.classList.remove("idle"); clearTimeout(idleT); idleT = setTimeout(() => document.body.classList.add("idle"), 4000); };
  ["mousemove", "touchstart", "keydown"].forEach((ev) => addEventListener(ev, wake, { passive: true })); wake();

  // ecranul să nu se stingă
  let lock = null;
  async function keepAwake() { try { if ("wakeLock" in navigator && !lock) { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => (lock = null)); } } catch (_) {} }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") keepAwake(); });
  addEventListener("click", keepAwake, { once: true });

  addEventListener("resize", resize);
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("./sw.js").catch(() => {});

  // ---------- Pornire ----------
  fetch("data/countries-50m.json").then((r) => r.json()).then((world) => {
    land = topojson.feature(world, world.objects.land);
    borders = topojson.mesh(world, world.objects.countries, (a, b) => a !== b);
    $("loading").remove();
    updateModeUI(); resize(); keepAwake();
    const st0 = stateAt(now()); rot = [-st0.lon, -Math.max(-50, Math.min(62, st0.lat))];
    requestAnimationFrame(frame);
  }).catch((e) => { $("loading").textContent = "Nu am putut încărca harta: " + e.message; });

  // pentru teste
  window.__santa = { S, stateAt, setSim, setLive, home };
})();

/* Centrul de urmărire: Pământ din satelit (WebGL), radar, telemetrie și mesaje radio. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const rad = Math.PI / 180;
  const fmt = new Intl.NumberFormat("ro-RO");

  // ---------- Pământul texturat ----------
  const canvas = $("earth");
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
  let ready = false, U = null;

  const VS = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }";
  const FS = `
    precision highp float;
    uniform sampler2D day, night;
    uniform vec2 center, rot;   // rot = [lambda, phi] în radiani, ca în d3
    uniform float radius, height;
    uniform vec3 sun;
    void main(){
      vec2 q = (vec2(gl_FragCoord.x, height - gl_FragCoord.y) - center) / radius;
      q.y = -q.y;
      float r2 = dot(q, q);
      if (r2 > 1.0) discard;
      float fx = sqrt(1.0 - r2);
      float x = fx * cos(rot.y) + q.y * sin(rot.y);
      float z = q.y * cos(rot.y) - fx * sin(rot.y);
      float lon = atan(q.x, x) - rot.x;
      float lat = asin(clamp(z, -1.0, 1.0));
      vec2 uv = vec2(fract(lon / 6.2831853 + 0.5), 0.5 - lat / 3.1415927);
      vec3 n = vec3(cos(lat) * cos(lon), cos(lat) * sin(lon), sin(lat));
      float d = smoothstep(-0.12, 0.18, dot(n, sun));
      vec3 dc = texture2D(day, uv).rgb;
      vec3 nc = texture2D(night, uv).rgb * 1.5 + dc * 0.22;
      vec3 c = mix(nc, dc * 1.08, d);
      c = mix(c, vec3(0.25, 0.55, 1.0), pow(1.0 - fx, 3.0) * 0.55); // halou la margine
      gl_FragColor = vec4(c, 1.0);
    }`;

  async function texture(url, unit, maxSize) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(url);
    let img = await createImageBitmap(await res.blob());
    if (img.width > maxSize) img = await createImageBitmap(img, { resizeWidth: maxSize, resizeHeight: maxSize / 2, resizeQuality: "high" });
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  // Dacă WebGL sau imaginile lipsesc, rămâne globul desenat.
  async function initEarth() {
    if (!gl) return;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    U = {};
    for (const n of ["day", "night", "center", "rot", "radius", "height", "sun"]) U[n] = gl.getUniformLocation(prog, n);
    const max = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    await texture("data/earth-day.jpg", 0, Math.min(4096, max));
    await texture("data/earth-night.jpg", 1, Math.min(2048, max));
    gl.uniform1i(U.day, 0); gl.uniform1i(U.night, 1);
    ready = true;
  }
  initEarth().catch(() => {});

  function drawEarth({ W, H, DPR, cx, cy, R, rot, sun }) {
    if (!ready) return;
    const w = Math.round(W * DPR), h = Math.round(H * DPR);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.center, cx * DPR, cy * DPR);
    gl.uniform1f(U.radius, R * DPR);
    gl.uniform1f(U.height, h);
    gl.uniform2f(U.rot, rot[0] * rad, rot[1] * rad);
    const [lon, lat] = sun;
    gl.uniform3f(U.sun, Math.cos(lat * rad) * Math.cos(lon * rad), Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // ---------- Telemetrie ----------
  const set = (id, txt) => { const el = $(id); if (el.textContent !== txt) el.textContent = txt; };
  function bearing(a, b) {
    const dl = (b.lon - a.lon) * rad, p1 = a.lat * rad, p2 = b.lat * rad;
    const y = Math.sin(dl) * Math.cos(p2), x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
    return (Math.atan2(y, x) / rad + 360) % 360;
  }
  const DIRS = ["N", "NE", "E", "SE", "S", "SV", "V", "NV"];
  const coord = (v, pos, neg) => `${Math.abs(v).toFixed(2).replace(".", ",")}° ${v >= 0 ? pos : neg}`;

  function telemetry(st) {
    const fly = st.phase === "fly";
    set("alt", `${fmt.format(Math.round(fly ? 12 + Math.sin(Math.PI * st.f) * 9000 : st.phase === "visit" ? 12 : 0))} m`);
    if (fly || st.phase === "visit") {
      const h = bearing(st, st.next);
      set("heading", `${Math.round(h) % 360}° ${DIRS[Math.round(h / 45) % 8]}`);
    } else set("heading", "—");
    set("lat", coord(st.lat, "N", "S"));
    set("lon", coord(st.lon, "E", "V"));
  }

  // ---------- Radar ----------
  const radar = $("radar"), rctx = radar.getContext("2d");
  const RANGE = 2500; // km
  function drawRadar(st, stops, nowPerf) {
    const size = radar.clientWidth;
    if (!size) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (radar.width !== Math.round(size * dpr)) radar.width = radar.height = Math.round(size * dpr);
    const g = rctx, c = size / 2, R = c - 3;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, size, size);
    g.fillStyle = "rgba(2,24,16,0.85)"; g.beginPath(); g.arc(c, c, R, 0, 7); g.fill();
    g.strokeStyle = "rgba(80,255,170,0.35)"; g.lineWidth = 1;
    for (const k of [1, 0.66, 0.33]) { g.beginPath(); g.arc(c, c, R * k, 0, 7); g.stroke(); }
    g.beginPath(); g.moveTo(c - R, c); g.lineTo(c + R, c); g.moveTo(c, c - R); g.lineTo(c, c + R); g.stroke();
    const a = (nowPerf / 3000 * Math.PI * 2) % (Math.PI * 2);
    for (let i = 0; i < 24; i++) {
      g.fillStyle = `rgba(80,255,170,${0.22 * (1 - i / 24)})`;
      g.beginPath(); g.moveTo(c, c); g.arc(c, c, R, a - (i + 1) * 0.045, a - i * 0.045); g.fill();
    }
    g.font = "10px ui-monospace, Menlo, Consolas, monospace";
    const near = [];
    for (const s of stops) {
      const km = d3.geoDistance([st.lon, st.lat], [s.lon, s.lat]) * 6371;
      if (km < RANGE) near.push({ s, km, b: bearing(st, s) * rad });
    }
    near.sort((x, y) => x.km - y.km).forEach((n, i) => {
      const r = (n.km / RANGE) * R, x = c + Math.sin(n.b) * r, y = c - Math.cos(n.b) * r;
      g.fillStyle = "#7dffb0"; g.fillRect(x - 1.5, y - 1.5, 3, 3);
      if (i < 3 && n.km > 120) { g.fillStyle = "rgba(190,255,220,0.85)"; g.fillText(n.s.name.split(" (")[0], Math.min(x + 4, size - 60), y - 3); }
    });
    // ținta: Moșul, în centru
    g.fillStyle = "#ff4d4d"; g.beginPath(); g.arc(c, c, 4, 0, 7); g.fill();
    g.strokeStyle = "rgba(255,90,90,0.8)"; g.beginPath(); g.arc(c, c, 8 + (nowPerf / 90) % 8, 0, 7); g.stroke();
  }

  // ---------- Mesaje radio ----------
  let lastKey = "";
  function radio(st, t) {
    const key = `${st.phase}|${st.k}`;
    if (key === lastKey) return;
    lastKey = key;
    const msg = st.phase === "pre" ? "Atelier: renii sunt la start. Verificăm sacul."
      : st.phase === "done" ? "Atelier: sania a aterizat. Misiune încheiată!"
      : st.phase === "visit" ? `Radar: contact confirmat deasupra orașului ${st.at.name}.`
      : st.next.pole ? "Satelit: sania se întoarce spre Polul Nord."
      : `Satelit: sania a plecat din ${st.from.name}, direcția ${st.next.name}.`;
    const li = document.createElement("li");
    const time = document.createElement("span");
    time.textContent = new Intl.DateTimeFormat("ro-RO", { hour: "2-digit", minute: "2-digit" }).format(t);
    li.append(time, msg);
    $("radio").prepend(li);
    while ($("radio").children.length > 3) $("radio").lastChild.remove();
  }

  window.HQ = {
    get earthReady() { return ready; },
    drawEarth,
    update(st, t, stops, nowPerf) { telemetry(st); drawRadar(st, stops, nowPerf); radio(st, t); },
  };
})();

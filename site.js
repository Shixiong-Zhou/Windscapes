{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const pl = (n, one, many) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
const getJSON = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); });
const loadImg = src => new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = src; });
const pixels = img => {
  const c = document.createElement("canvas");
  c.width = img.width; c.height = img.height;
  const x = c.getContext("2d");
  x.drawImage(img, 0, 0);
  return x.getImageData(0, 0, img.width, img.height).data;
};
const probe = document.createElement("i");
probe.style.display = "none";
document.body.append(probe);
const resolve = v => { probe.style.color = `var(${v})`; return getComputedStyle(probe).color; };
const dark = () => {
  const t = document.documentElement.dataset.theme;
  return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
};
const onTheme = f => {
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", f);
  new MutationObserver(f).observe(document.documentElement, {attributes: true, attributeFilter: ["data-theme"]});
};
const copyText = async (btn, text) => {
  if (!text) return;
  const was = btn.textContent;
  try { await navigator.clipboard.writeText(text); btn.textContent = "Copied"; }
  catch { btn.textContent = "Select & copy"; }
  setTimeout(() => { btn.textContent = was; }, 1800);
};
const positionTip = (tip, wrap, px, py, pad = 14) => {
  tip.hidden = false;
  const rw = wrap.clientWidth, rh = wrap.clientHeight;
  const tw = tip.offsetWidth, th = tip.offsetHeight;
  let left = px + pad;
  if (left + tw > rw - 8) left = px - tw - pad;
  if (left < 8) left = Math.max(8, (rw - tw) / 2);
  let top = py - th / 2;
  if (top < 8) top = 8;
  if (top + th > rh - 8) top = Math.max(8, rh - th - 8);
  tip.style.left = `${Math.round(left)}px`;
  tip.style.top = `${Math.round(top)}px`;
};

const SPLITVAR = {train: "--train", val: "--val", test: "--test"};
const SPLITBADGE = {train: "--train", val: "--val-solid", test: "--accent-solid"};
const SPLITNAME = {train: "Training city", val: "Validation city", test: "Held-out test city"};
const CALIBRATION = new Set(["tokyo", "nyc", "amsterdam", "accra"]);
const COUNTRY = {
  AR: "Argentina", AT: "Austria", AU: "Australia", BD: "Bangladesh", BR: "Brazil", CA: "Canada",
  CH: "Switzerland", CL: "Chile", CO: "Colombia", DE: "Germany", DZ: "Algeria", EG: "Egypt",
  ES: "Spain", FR: "France", GH: "Ghana", HK: "Hong Kong", ID: "Indonesia", IN: "India",
  JP: "Japan", KE: "Kenya", KH: "Cambodia", LK: "Sri Lanka", MX: "Mexico", MY: "Malaysia",
  NG: "Nigeria", NL: "Netherlands", NZ: "New Zealand", PA: "Panama", PE: "Peru", PH: "Philippines",
  PK: "Pakistan", SD: "Sudan", SN: "Senegal", TH: "Thailand", TN: "Tunisia", TZ: "Tanzania",
  US: "United States", VN: "Vietnam", ZM: "Zambia"
};
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- theme toggle & nav scroll-spy ---------- */
{
  const btn = $("#themeToggle");
  const syncLabel = () => {
    const isDark = dark();
    btn.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
    btn.title = isDark ? "Switch to light theme" : "Switch to dark theme";
  };
  btn.addEventListener("click", () => {
    const next = dark() ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("ws-theme", next); } catch {}
    syncLabel();
  });
  onTheme(syncLabel);
  syncLabel();

  const ids = ["hero", "explore", "method", "data", "tasks", "results", "cite"];
  const navLinks = $$("#navLinks a, #mobLinks a");
  const setActive = id => {
    navLinks.forEach(a => {
      if (id !== "hero" && a.getAttribute("href") === `#${id}`) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
  };
  const spy = new IntersectionObserver(entries => {
    const hit = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (hit) setActive(hit.target.id);
  }, {rootMargin: "-18% 0px -62% 0px", threshold: [0.05, 0.25, 0.5]});
  ids.forEach(id => { const el = $(`#${id}`); if (el) spy.observe(el); });
}

/* ---------- modal dialog backdrop close ---------- */
$$("dialog.modal").forEach(dlg => {
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
});

/* ---------- comparison table ---------- */
{
  const Y = '<span class="y" aria-label="Supported">●</span>',
        P = '<span class="pa" aria-label="Partial">○</span>',
        N = '<span class="n" aria-label="Absent">✕</span>';
  const sections = [
    ["General & Engineering Fluid", [
      ["PDEBench", "1D–3D", "Idealized", "100", "21", N, P, P, P, Y],
      ["The Well", "2D–3D", "Idealized", "16 sets", "Varies", N, P, P, P, N],
      ["FlowBench", "2D–3D", "Parametric", ">10,000", "Varies", P, Y, Y, N, Y],
      ["TIDE", "3D", "Periodic box", "134", "Varies", N, N, Y, Y, Y],
      ["TurtLES", "3D", "Single cylinder", "400", "400", N, P, Y, Y, N],
      ["DrivAerNet++", "3D", "Road cars", "8,000", "1", Y, Y, P, N, Y]
    ]],
    ["Urban Airflow", [
      ["UrbanTALES", "3D", "Real & idealized", "538", "1", Y, P, N, N, N],
      ["U3DWind", "3D", "5 real cities", "720", "1", Y, Y, P, N, Y],
      ["WinDiNet", "2D", "Synthetic blocks", "10,000", "112", N, Y, P, N, N],
      ["UrbanWindFlow", "3D", "Urban layouts", "85", "100", Y, N, Y, P, N],
      ["Windscapes (Ours)", "3D", "60 real cities", "1,344", "601", Y, Y, Y, Y, Y]
    ]]
  ];
  $("#cmp").innerHTML = sections.map(([title, rows]) =>
    `<tr class="grp"><td colspan="10">${title}</td></tr>` +
    rows.map(r => `<tr${r[0].startsWith("Windscapes") ? ' class="us"' : ""}>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")
  ).join("");
}

/* ---------- hero: 3D neighborhood with animated wind ---------- */
function hero(meta, hm) {
  const canvas = $("#scene"), vh = $("#vidH"), vv = $("#vidV");
  const play = $("#play"), playLbl = play.querySelector(".play-lbl");
  const scrubber = $("#scrubber"), clock = $("#clock");
  const maxFrame = Math.max(1, (meta.frames || 300) - 1);
  scrubber.max = String(maxFrame);

  let renderer;
  try { renderer = window.THREE && new THREE.WebGLRenderer({canvas, antialias: true, powerPreference: "high-performance"}); } catch { renderer = null; }
  if (!renderer) {
    $("#hero").classList.add("nogl");
    vh.controls = true;
    vh.play().catch(() => {});
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(31, 1, 5, 10000);

  const applyCamera = w => {
    const cfg = w <= 900
      ? {pos: [1080, 415, 1020], tgt: [0, 56, 0], fov: 33}
      : {pos: [1170, 435, 1325], tgt: [-170, 72, 200], fov: 31};
    cam.fov = cfg.fov;
    cam.position.set(...cfg.pos);
    cam.lookAt(...cfg.tgt);
    cam.updateProjectionMatrix();
  };
  applyCamera(canvas.clientWidth || window.innerWidth);

  // Neutral studio lighting sculpted for low-angle skyline contrast
  const hemi = new THREE.HemisphereLight(0xffffff, 0x9aa4b2, 0.64);
  const sun = new THREE.DirectionalLight(0xffffff, 0.8);
  sun.position.set(-480, 920, 620);
  const fill = new THREE.DirectionalLight(0xdce6f2, 0.28);
  fill.position.set(720, 420, -350);
  scene.add(hemi, sun, fill);

  const N = 250, D = 4, H0 = 500;
  const bmat = new THREE.MeshLambertMaterial();
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  let count = 0;
  for (let k = 0; k < N * N; k++) if (hm[k * 4] > 0) count++;
  const bldg = new THREE.InstancedMesh(box, bmat, count);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  let j = 0;
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const h = hm[(r * N + c) * 4];
    if (!h) continue;
    p.set(-H0 + (c + 0.5) * D, 0, -H0 + (r + 0.5) * D);
    s.set(D, h, D);
    bldg.setMatrixAt(j++, m.compose(p, q, s));
  }
  scene.add(bldg);

  const gmat = new THREE.MeshLambertMaterial();
  const ground = new THREE.Mesh(new THREE.BoxGeometry(1000, 14, 1000).translate(0, -7.2, 0), gmat);
  scene.add(ground);

  // Subtle wind-direction arrows along west inflow edge
  const arrowMat = new THREE.MeshBasicMaterial();
  const windGroup = new THREE.Group();
  [-220, 0, 220].forEach(z => {
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(38, 3, 5.5), arrowMat);
    shaft.position.set(-542, 3, z);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(10, 22, 4), arrowMat);
    tip.rotation.z = -Math.PI / 2;
    tip.position.set(-514, 3, z);
    windGroup.add(shaft, tip);
  });
  scene.add(windGroup);

  const texH = new THREE.VideoTexture(vh), texV = new THREE.VideoTexture(vv);
  const planeH = new THREE.Mesh(new THREE.PlaneGeometry(1000, 1000).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({map: texH}));
  planeH.position.y = meta.plane_z_m;
  const zSlice = H0 - (meta.origin_m[1] - 640 + meta.grid_m * 125);
  const planeV = new THREE.Mesh(new THREE.PlaneGeometry(1000, 200), new THREE.MeshBasicMaterial({map: texV, side: THREE.DoubleSide}));
  planeV.position.set(0, 100, zSlice);
  scene.add(planeH, planeV);

  const paint = () => {
    scene.background = new THREE.Color(resolve("--sky"));
    bmat.color = new THREE.Color(resolve("--bldg"));
    gmat.color = new THREE.Color(resolve("--ground"));
    arrowMat.color = new THREE.Color(resolve("--warm"));
  };
  paint();
  onTheme(paint);

  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    applyCamera(w);
  };
  new ResizeObserver(size).observe(canvas);
  size();

  const vids = [vh, vv];
  let playing = false, scrubbing = false, lastScrubAt = 0;
  const syncPlayUI = on => {
    playing = on;
    play.classList.toggle("is-paused", !on);
    playLbl.textContent = on ? "Pause" : "Play";
    play.setAttribute("aria-label", on ? "Pause animation" : "Play animation");
  };
  const setPlaying = on => {
    syncPlayUI(on);
    vids.forEach(v => on ? v.play().catch(() => syncPlayUI(false)) : v.pause());
  };
  play.addEventListener("click", () => setPlaying(!playing));
  if (reduced) setPlaying(false); else setPlaying(true);

  const seekToSec = sec => {
    const clamped = Math.max(0, Math.min(maxFrame, Math.round(sec)));
    lastScrubAt = performance.now();
    scrubber.value = String(clamped);
    clock.textContent = `t = ${clamped} s`;
    const t = clamped / meta.video_fps;
    if (vh.readyState >= 1) vh.currentTime = t;
    if (vv.readyState >= 1) vv.currentTime = t;
  };
  scrubber.addEventListener("pointerdown", () => { scrubbing = true; });
  scrubber.addEventListener("input", () => seekToSec(+scrubber.value));
  scrubber.addEventListener("change", () => { scrubbing = false; seekToSec(+scrubber.value); });
  scrubber.addEventListener("pointerup", () => { scrubbing = false; });

  const toggle = (btn, obj) => btn.addEventListener("click", () => {
    obj.visible = !obj.visible;
    btn.setAttribute("aria-pressed", String(obj.visible));
  });
  toggle($("#lyrH"), planeH);
  toggle($("#lyrV"), planeV);
  toggle($("#lyrB"), bldg);

  let visible = true;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible) loop(); }).observe(canvas);
  let raf = 0;
  function loop() {
    cancelAnimationFrame(raf);
    if (!visible) return;
    if (!scrubbing && performance.now() - lastScrubAt > 350) {
      if (playing && Math.abs(vv.currentTime - vh.currentTime) > 0.16) vv.currentTime = vh.currentTime;
      if (playing) {
        const sec = Math.min(maxFrame, Math.floor(vh.currentTime * meta.video_fps));
        clock.textContent = `t = ${sec} s`;
        if (+scrubber.value !== sec) scrubber.value = String(sec);
      }
    }
    renderer.render(scene, cam);
    raf = requestAnimationFrame(loop);
  }
  loop();
}

/* ---------- explorer ---------- */
function explorer(tiles, cases, land, atlasH, atlasW, magma) {
  const byCity = new Map();
  for (const t of tiles) {
    if (!byCity.has(t.city)) byCity.set(t.city, {
      key: t.city, name: t.name, country: COUNTRY[t.country] || t.country, cc: t.country,
      region: t.region, split: t.split, cal: CALIBRATION.has(t.city), tiles: []
    });
    byCity.get(t.city).tiles.push(t);
  }
  const cities = [...byCity.values()].sort((a, b) => a.name.localeCompare(b.name));
  for (const c of cities) {
    c.lat = d3.mean(c.tiles, t => t.lat);
    c.lon = d3.mean(c.tiles, t => t.lon);
    c.meanH = d3.mean(c.tiles, t => t.h_mean);
    c.meanLp = d3.mean(c.tiles, t => t.lambda_p);
  }
  const tileByIdx = new Map(tiles.map(t => [t.i, t]));
  const runsByTile = new Map();
  for (const c of cases) {
    const parts = c.n.split("_");
    const k = `${parts[0]}_${parts[1]}_${parts[2]}`;
    if (!runsByTile.has(k)) runsByTile.set(k, []);
    runsByTile.get(k).push(c);
  }
  const runsOf = t => runsByTile.get(`${t.city}_${t.ix}_${t.iy}`) || [];

  let cur = byCity.get("munich"), mode = "h", splitFilter = "all", hoveredTile = null;
  const mapTip = $("#mapTip"), morphTip = $("#morphTip");
  const mapWrap = $("#map").parentElement, morphWrap = $("#morph").parentElement;

  const sel = $("#citysel");
  const regions = [...new Set(cities.map(c => c.region))].sort();
  sel.innerHTML = regions.map(r => `<optgroup label="${esc(r)}">${cities.filter(c => c.region === r)
    .map(c => `<option value="${esc(c.key)}">${esc(c.name)}</option>`).join("")}</optgroup>`).join("");
  sel.addEventListener("change", () => pick(sel.value));

  $("#splitFilter").addEventListener("click", e => {
    const b = e.target.closest("button[data-s]");
    if (!b) return;
    splitFilter = b.dataset.s;
    $$("#splitFilter button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    if (splitFilter !== "all" && cur.split !== splitFilter) {
      const next = cities.find(c => c.split === splitFilter);
      if (next) cur = next;
      sel.value = cur.key;
      drawPanel();
    }
    drawMap();
    drawMorph();
  });

  const landFeat = topojson.feature(land, land.objects.land);
  function drawMap() {
    const svg = d3.select("#map"), w = svg.node().clientWidth || 700, h = Math.round(w * 0.49);
    svg.attr("viewBox", `0 0 ${w} ${h}`).attr("height", h).selectAll("*").remove();
    const proj = d3.geoNaturalEarth1().fitExtent([[10, 10], [w - 10, h - 10]], {type: "Sphere"});
    const path = d3.geoPath(proj);
    svg.append("path").attr("class", "sphere").attr("d", path({type: "Sphere"}));
    svg.append("path").attr("class", "grat").attr("d", path(d3.geoGraticule10()));
    svg.append("path").attr("class", "land").attr("d", path(landFeat));

    const r = w < 500 ? 4.4 : 5.5;
    const match = c => splitFilter === "all" || c.split === splitFilter;
    const pts = cities.map(c => ({c, pos: proj([c.lon, c.lat])}));
    const order = [...pts].sort((a, b) => (match(a.c) - match(b.c)) || ((a.c === cur) - (b.c === cur)));

    const curPt = pts.find(p => p.c === cur);
    svg.append("circle").attr("class", "sel-halo")
      .attr("cx", curPt.pos[0]).attr("cy", curPt.pos[1]).attr("r", r + 6.5);

    svg.append("g").selectAll("circle").data(order).join("circle")
      .attr("class", d => `city-pt${d.c === cur ? " sel" : ""}${match(d.c) ? "" : " dim"}`)
      .attr("cx", d => d.pos[0]).attr("cy", d => d.pos[1])
      .attr("r", d => d.c === cur ? r + 2.5 : r)
      .style("fill", d => `var(${SPLITVAR[d.c.split]})`)
      .on("pointerenter", (e, d) => {
        const [px, py] = d.pos;
        const c = d.c;
        mapTip.innerHTML = `<strong>${esc(c.name)}</strong><div class="tip-sub">${esc(c.country)} · ${SPLITNAME[c.split]}${c.cal ? " (Calibration)" : ""}</div>` +
          `<div class="tip-row" style="margin-top:4px"><span style="color:var(--soft)">Density / height</span><span class="tip-val">${c.meanLp.toFixed(2)} · ${c.meanH.toFixed(1)} m</span></div>`;
        positionTip(mapTip, mapWrap, px, py);
      })
      .on("pointerleave", () => { mapTip.hidden = true; })
      .on("click", (e, d) => pick(d.c.key));

    const [cx, cy] = curPt.pos;
    const candidates = [
      {dx: 12, dy: 4, anchor: "start", lx: cx + 44, ly: cy},
      {dx: -12, dy: 4, anchor: "end", lx: cx - 44, ly: cy},
      {dx: 0, dy: -14, anchor: "middle", lx: cx, ly: cy - 16},
      {dx: 0, dy: 20, anchor: "middle", lx: cx, ly: cy + 18}
    ].filter(o => o.lx > 36 && o.lx < w - 36 && o.ly > 16 && o.ly < h - 12);
    let best = candidates[0] || {dx: 12, dy: 4, anchor: "start"};
    let bestScore = -1;
    for (const o of candidates) {
      let minD = Infinity;
      for (const other of pts) {
        if (other.c === cur) continue;
        const dist = Math.hypot(other.pos[0] - o.lx, other.pos[1] - o.ly);
        if (dist < minD) minD = dist;
      }
      if (minD > bestScore) { bestScore = minD; best = o; }
    }
    svg.append("text").attr("class", "city-lbl")
      .attr("x", cx + best.dx).attr("y", cy + best.dy)
      .attr("text-anchor", best.anchor).text(cur.name);
  }

  const lerp = d3.interpolateRgb;
  let lutH, lutW;
  const luts = () => {
    const lo = dark() ? "#2c4b75" : "#c7d8ee", hi = dark() ? "#dbeafe" : "#153766";
    const gnd = d3.rgb(dark() ? "#1b212b" : "#f1f3f6"), solid = d3.rgb(dark() ? "#384150" : "#cbd2dc");
    lutH = Array.from({length: 256}, (_, v) => v === 0 ? gnd : d3.rgb(lerp(lo, hi)(Math.min(1, Math.log1p(2 * v) / Math.log1p(160)))));
    lutW = Array.from({length: 256}, (_, v) => v === 0 ? solid : magma[Math.min(255, Math.round(v / 20 / 10 * 255))]);
  };
  luts();

  function drawTile(cv, i, drawMode = mode) {
    const S = 125, cols = 16, r0 = Math.floor(i / cols) * S, c0 = (i % cols) * S, W = cols * S;
    const src = drawMode === "h" ? atlasH : atlasW, lut = drawMode === "h" ? lutH : lutW;
    cv.width = S; cv.height = S;
    const x = cv.getContext("2d"), img = x.createImageData(S, S);
    for (let r = 0; r < S; r++) for (let c = 0; c < S; c++) {
      const col = lut[src[((r0 + r) * W + c0 + c) * 4]], o = (r * S + c) * 4;
      img.data[o] = col.r; img.data[o + 1] = col.g; img.data[o + 2] = col.b; img.data[o + 3] = 255;
    }
    x.putImageData(img, 0, 0);
  }

  function openTileModal(t) {
    const dlg = $("#tileModal");
    const cityObj = byCity.get(t.city);
    const num = cityObj.tiles.indexOf(t) + 1;
    const runs = runsOf(t);
    const simDesc = t.split === "test"
      ? `Includes ${runs.length} simulations: four orthogonal urban winds (0°, 90°, 180°, 270°), four oblique urban winds (45°, 135°, 225°, 315°), and four orthogonal suburban-inflow runs.`
      : `Includes ${runs.length} simulations: four orthogonal urban-inflow wind directions (0°, 90°, 180°, 270°).`;

    dlg.innerHTML = `
      <div class="m-head">
        <div>
          <h3 id="tmTitle" style="font-size:23px">${esc(t.name)} · District ${num}</h3>
          <div class="note">${esc(COUNTRY[t.country] || t.country)}, ${esc(t.region)} · ${t.lat.toFixed(3)}°, ${t.lon.toFixed(3)}° · ${SPLITNAME[t.split]}</div>
        </div>
        <button class="m-close" type="button" aria-label="Close">×</button>
      </div>
      <div class="m-body">
        <div class="m-pair">
          <div>
            <canvas id="tmH" aria-label="Building heights for ${esc(t.name)} district ${num}"></canvas>
            <div class="m-cap"><span>Building heights</span><span class="mini-cbar">0<i class="ramp-h"></i>80+ m</span></div>
          </div>
          <div>
            <canvas id="tmW" aria-label="Mean 12 m wind speed for ${esc(t.name)} district ${num}"></canvas>
            <div class="m-cap"><span>12 m wind (W → E)</span><span class="mini-cbar">0<img src="data/cbar.png" alt="">10 m/s</span></div>
          </div>
        </div>
        <dl class="m-stats">
          <div><dt>Plan area density (λp)</dt><dd>${t.lambda_p.toFixed(3)}</dd></div>
          <div><dt>Frontal density (λf)</dt><dd>${t.lambda_f.toFixed(3)}</dd></div>
          <div><dt>Mean height</dt><dd>${t.h_mean.toFixed(1)} m</dd></div>
          <div><dt>Tallest building</dt><dd>${t.h_max.toFixed(1)} m</dd></div>
          <div><dt>Height CV / Alignment</dt><dd>${t.h_cv.toFixed(2)} / ${t.orient_entropy.toFixed(2)}</dd></div>
          <div><dt>Buildings (incl. fetch)</dt><dd>${t.n_bldg.toLocaleString("en-US")}</dd></div>
        </dl>
        <p class="m-summary">${simDesc} Reference coordinates: UTM cell ${t.ix}_${t.iy} (north up).</p>
      </div>`;
    drawTile($("#tmH"), t.i, "h");
    drawTile($("#tmW"), t.i, "w");
    dlg.querySelector(".m-close").addEventListener("click", () => dlg.close());
    dlg.showModal();
  }

  function stepCity(dir) {
    const pool = splitFilter === "all" ? cities : cities.filter(c => c.split === splitFilter);
    const idx = pool.findIndex(c => c.key === cur.key);
    const next = pool[(idx + dir + pool.length) % pool.length];
    if (next) pick(next.key);
  }

  function drawPanel() {
    const c = cur, nRuns = d3.sum(c.tiles, t => runsOf(t).length);
    const regimes = c.split === "test"
      ? "Each district has 12 simulations: orthogonal urban winds, 45° oblique urban winds, and orthogonal suburban inflow."
      : "Each district has 4 simulations across four orthogonal wind directions under urban inflow.";
    const cbar = mode === "h"
      ? `<span class="mini-cbar"><span>0 m</span><i class="ramp-h"></i><span>80+ m · North up</span></span>`
      : `<span class="mini-cbar"><span>0</span><img src="data/cbar.png" alt=""><span>10 m/s · West wind</span></span>`;

    $("#panel").innerHTML = `
      <div class="top">
        <div>
          <div class="panel-title-row">
            <h3 style="font-size:28px;margin:0">${esc(c.name)}</h3>
            <span class="badge" style="background:var(${SPLITBADGE[c.split]})">${SPLITNAME[c.split]}</span>
            ${c.cal ? '<span class="badge cal">Calibration city</span>' : ""}
          </div>
          <div class="note" style="margin-top:4px">${esc(c.country)} · ${esc(c.region)} · ${pl(nRuns, "simulation", "simulations")}</div>
        </div>
        <div class="panel-nav">
          <button class="nav-step" id="prevCity" type="button" title="Previous city" aria-label="Previous city">←</button>
          <button class="nav-step" id="nextCity" type="button" title="Next city" aria-label="Next city">→</button>
        </div>
      </div>
      <div class="mode-bar">
        <div class="seg" id="tmode" role="group" aria-label="Map layer">
          <button id="m-h" type="button" aria-pressed="${mode === "h"}">Buildings</button>
          <button id="m-w" type="button" aria-pressed="${mode === "w"}">Mean wind (12 m)</button>
        </div>
        ${cbar}
      </div>
      <div class="tiles">${c.tiles.map((t, k) => `
        <div class="tile${hoveredTile === t.i ? " active" : ""}" data-i="${t.i}" tabindex="0" role="button" aria-label="Inspect ${esc(c.name)} district ${k + 1}">
          <div class="tile-img-wrap">
            <canvas data-i="${t.i}"></canvas>
            <span class="tile-zoom">Inspect</span>
          </div>
          <div class="id">District ${k + 1}<span>${t.ix}_${t.iy}</span></div>
          <dl>
            <dt>Density λp / λf</dt><dd>${t.lambda_p.toFixed(2)} / ${t.lambda_f.toFixed(2)}</dd>
            <dt>Mean / max height</dt><dd>${t.h_mean.toFixed(1)} / ${t.h_max.toFixed(0)} m</dd>
            <dt>Buildings</dt><dd>${t.n_bldg.toLocaleString("en-US")}</dd>
          </dl>
        </div>`).join("")}
      </div>
      <p class="runs">${regimes} Select any district to compare building heights and mean wind side by side.</p>`;

    $("#panel").querySelectorAll("canvas").forEach(cv => drawTile(cv, +cv.dataset.i));
    $("#prevCity").addEventListener("click", () => stepCity(-1));
    $("#nextCity").addEventListener("click", () => stepCity(1));
    $("#tmode").addEventListener("click", e => {
      const b = e.target.closest("button");
      if (b) { mode = b.id.slice(2); drawPanel(); }
    });
    $("#panel").querySelectorAll(".tile").forEach(el => {
      const idx = +el.dataset.i;
      el.addEventListener("pointerenter", () => { hoveredTile = idx; drawMorph(); });
      el.addEventListener("pointerleave", () => { hoveredTile = null; drawMorph(); });
      el.addEventListener("click", () => openTileModal(tileByIdx.get(idx)));
      el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openTileModal(tileByIdx.get(idx)); } });
    });
  }

  function drawMorph() {
    const svg = d3.select("#morph");
    const w = morphWrap.clientWidth || 700;
    const h = Math.max(240, morphWrap.clientHeight || 280);
    const mg = {l: 46, r: 14, t: 22, b: 38};
    svg.attr("viewBox", `0 0 ${w} ${h}`).selectAll("*").remove();
    const x = d3.scaleLinear().domain([0.08, d3.max(tiles, t => t.lambda_p) * 1.04]).range([mg.l, w - mg.r]);
    const y = d3.scaleLog().domain([0.3, 100]).range([h - mg.b, mg.t]).clamp(true);
    const yTicks = [0.5, 1, 3, 10, 30, 100];

    yTicks.forEach(v => svg.append("line").attr("class", "grid").attr("x1", mg.l).attr("x2", w - mg.r).attr("y1", y(v)).attr("y2", y(v)));
    svg.append("g").attr("transform", `translate(0,${h - mg.b})`).call(d3.axisBottom(x).ticks(w < 500 ? 4 : 7).tickSizeOuter(0))
      .call(g => g.selectAll("line,path").attr("class", "ax"));
    svg.append("g").attr("transform", `translate(${mg.l},0)`).call(d3.axisLeft(y).tickValues(yTicks).tickFormat(d3.format("~g")).tickSizeOuter(0))
      .call(g => g.selectAll("line,path").attr("class", "ax"));
    svg.append("text").attr("x", w - mg.r).attr("y", h - 5).attr("text-anchor", "end").text("Building footprint density λp");
    svg.append("text").attr("x", 4).attr("y", 12).text("Mean height (m)");

    const match = t => splitFilter === "all" || t.split === splitFilter;
    const pts = [...tiles].sort((a, b) =>
      (match(a) - match(b)) || ((a.city === cur.key) - (b.city === cur.key)) || ((a.i === hoveredTile) - (b.i === hoveredTile))
    );
    svg.append("g").selectAll("circle").data(pts).join("circle")
      .attr("cx", t => x(t.lambda_p)).attr("cy", t => y(t.h_mean))
      .attr("r", t => t.i === hoveredTile ? 8.5 : t.city === cur.key ? 6.5 : 4)
      .style("fill", t => `var(${SPLITVAR[t.split]})`)
      .style("fill-opacity", t => t.i === hoveredTile || t.city === cur.key ? 1 : match(t) ? 0.56 : 0.14)
      .style("stroke", t => t.i === hoveredTile ? "var(--warm)" : t.city === cur.key ? "var(--ink)" : "none")
      .style("stroke-width", t => t.i === hoveredTile ? 2.8 : 1.8)
      .on("pointerenter", (e, t) => {
        const px = x(t.lambda_p), py = y(t.h_mean);
        const num = byCity.get(t.city).tiles.indexOf(t) + 1;
        morphTip.innerHTML = `<strong>${esc(t.name)} · District ${num}</strong>` +
          `<div class="tip-sub">${SPLITNAME[t.split]}</div>` +
          `<div class="tip-row" style="margin-top:4px"><span style="color:var(--soft)">Density λp / λf</span><span class="tip-val">${t.lambda_p.toFixed(2)} / ${t.lambda_f.toFixed(2)}</span></div>` +
          `<div class="tip-row"><span style="color:var(--soft)">Mean / max height</span><span class="tip-val">${t.h_mean.toFixed(1)} / ${t.h_max.toFixed(0)} m</span></div>`;
        positionTip(morphTip, morphWrap, px, py);
        const card = $(`#panel .tile[data-i="${t.i}"]`);
        if (card) card.classList.add("active");
      })
      .on("pointerleave", (e, t) => {
        morphTip.hidden = true;
        const card = $(`#panel .tile[data-i="${t.i}"]`);
        if (card) card.classList.remove("active");
      })
      .on("click", (e, t) => {
        if (t.city === cur.key) openTileModal(t);
        else pick(t.city);
      });
  }

  function pick(key) {
    cur = byCity.get(key);
    if (!cur) return;
    sel.value = key;
    hoveredTile = null;
    drawMap(); drawPanel(); drawMorph();
  }
  new ResizeObserver(() => { drawMap(); }).observe($("#map"));
  new ResizeObserver(() => { drawMorph(); }).observe(morphWrap);
  onTheme(() => { luts(); drawPanel(); });
  pick(cur.key);
}

/* ---------- data selector ---------- */
function selector(tiles, cases) {
  const cityOf = new Map(tiles.map(t => [t.city, t]));
  const rows = cases.map(c => {
    const city = c.n.split("_")[0], t = cityOf.get(city);
    const regime = c.s === "test" ? {main: "A", oblique: "B", suburban: "C"}[c.p] : c.s;
    return {...c, city, name: t.name, region: t.region, regime, geom: c.n.replace(/_(urb|sub)_s\d+$/, "")};
  });
  const TIERS = [
    {k: "seq8", label: "8 m velocity trajectories", d: "601 three-dimensional wind frames per run (1 s interval)", gb: 1.41, unit: "run", col: "#1d4e89"},
    {k: "seq4", label: "4 m native trajectories", d: "Full-resolution three-dimensional wind frames", gb: 11.3, unit: "run", col: "#4c7ec0"},
    {k: "stats8", label: "8 m summary statistics", d: "Time-averaged wind velocity and Reynolds stresses", gb: 0.007, unit: "run", col: "#c2410c"},
    {k: "stats4", label: "4 m summary statistics", d: "High-resolution time-averaged wind and Reynolds stresses", gb: 0.056, unit: "run", col: "#d97706"},
    {k: "geom", label: "Building geometry & masks", d: "2 m building heights and air-volume fractions", gb: 0.006, unit: "mesh", col: "#64748b"}
  ];
  const fmt = gb => gb >= 1000 ? `${(gb / 1000).toFixed(2)} TB` : gb >= 1 ? `${gb.toFixed(1)} GB` : `${Math.round(gb * 1000)} MB`;
  const SHORT_REGION = {"Middle East and North Africa": "MENA"};
  const groups = {
    fSplit: [["train", "Training"], ["val", "Validation"], ["A", "Test A"], ["B", "Test B"], ["C", "Test C"]],
    fRegion: [...new Set(rows.map(r => r.region))].sort().map(r => [r, SHORT_REGION[r] || r, r]),
    fAngle: [0, 45, 90, 135, 180, 225, 270, 315].map(a => [String(a), `${a}°`]),
    fInflow: [["urb", "Urban"], ["sub", "Suburban"]]
  };
  const on = {};
  const clearPresetHighlight = () => $$("#presets button").forEach(b => b.setAttribute("aria-pressed", "false"));

  const syncToggleLbl = id => {
    const btn = $(`[data-toggle="${id}"]`);
    if (btn) btn.textContent = on[id].size === groups[id].length ? "Clear" : "Select all";
  };
  const syncChips = id => {
    $$(`#${id} button`).forEach(b => b.setAttribute("aria-pressed", String(on[id].has(b.dataset.v))));
    syncToggleLbl(id);
  };
  for (const [id, opts] of Object.entries(groups)) {
    on[id] = new Set(opts.map(o => o[0]));
    $(`#${id}`).innerHTML = opts.map(([v, l, full]) =>
      `<button class="chip" type="button" data-v="${esc(v)}" aria-pressed="true"${full && full !== l ? ` title="${esc(full)}"` : ""}>${esc(l)}</button>`
    ).join("");
    $(`#${id}`).addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      const v = b.dataset.v, s = on[id];
      s.has(v) ? s.delete(v) : s.add(v);
      b.setAttribute("aria-pressed", String(s.has(v)));
      syncToggleLbl(id);
      clearPresetHighlight();
      update();
    });
  }
  $$("[data-toggle]").forEach(btn => btn.addEventListener("click", () => {
    const id = btn.dataset.toggle;
    if (on[id].size === groups[id].length) on[id].clear();
    else on[id] = new Set(groups[id].map(o => o[0]));
    syncChips(id); clearPresetHighlight(); update();
  }));

  const names = [...new Set(rows.map(r => r.name))].sort((a, b) => a.localeCompare(b));
  $("#fCity").innerHTML = `<option value="">All 60 cities</option>` + names.map(n => `<option>${esc(n)}</option>`).join("");
  $("#fCity").addEventListener("change", () => { clearPresetHighlight(); update(); });

  const want = new Set(["seq8", "geom"]);
  $("#tiers").innerHTML = TIERS.map(t => `<label class="tier"><input type="checkbox" id="tier-${t.k}" ${want.has(t.k) ? "checked" : ""}>
    <span><span class="tier-title">${t.label}</span><span class="tier-code">${t.k}</span><small>${t.d}</small></span><b id="sz-${t.k}"></b></label>`).join("");
  TIERS.forEach(t => $(`#tier-${t.k}`).addEventListener("change", e => {
    e.target.checked ? want.add(t.k) : want.delete(t.k);
    clearPresetHighlight();
    update();
  }));

  const applyPreset = key => {
    for (const [id, opts] of Object.entries(groups)) on[id] = new Set(opts.map(o => o[0]));
    $("#fCity").value = "";
    want.clear();
    if (key === "bench") ["seq8", "geom"].forEach(k => want.add(k));
    else if (key === "test") {
      on.fSplit = new Set(["A", "B", "C"]);
      ["seq8", "geom"].forEach(k => want.add(k));
    } else if (key === "stats") {
      ["stats8", "geom"].forEach(k => want.add(k));
    } else if (key === "munich") {
      $("#fCity").value = "Munich";
      ["stats8", "geom"].forEach(k => want.add(k));
    } else if (key === "full") {
      TIERS.forEach(t => want.add(t.k));
    }
    Object.keys(groups).forEach(syncChips);
    TIERS.forEach(t => { $(`#tier-${t.k}`).checked = want.has(t.k); });
    $$("#presets button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.preset === key)));
    update();
  };
  $("#presets").addEventListener("click", e => {
    const b = e.target.closest("button[data-preset]");
    if (b) applyPreset(b.dataset.preset);
  });
  $("#resetFilters").addEventListener("click", () => applyPreset("bench"));

  let listing = "";
  function update() {
    const city = $("#fCity").value;
    const pickd = rows.filter(r => on.fSplit.has(r.regime) && on.fRegion.has(r.region) && on.fAngle.has(String(r.a))
      && on.fInflow.has(r.f) && (!city || r.name === city));
    const geoms = [...new Set(pickd.map(r => r.geom))];
    let total = 0;
    const lines = [], parts = [];
    for (const t of TIERS) {
      const n = t.unit === "mesh" ? geoms.length : pickd.length, gb = n * t.gb;
      $(`#sz-${t.k}`).textContent = fmt(gb);
      if (!want.has(t.k)) continue;
      total += gb;
      if (gb > 0) parts.push({k: t.label, gb, col: t.col});
      if (t.k === "geom") geoms.forEach(g => lines.push(`geom/${g}.h5`));
      else pickd.forEach(r => lines.push(`${t.k}/${r.n}.h5`));
    }
    const nt = new Set(pickd.map(r => r.geom.replace(/_a\d+$/, ""))).size;
    const nc = new Set(pickd.map(r => r.city)).size;
    $("#tSize").textContent = fmt(total);
    $("#tCount").textContent = `${pl(pickd.length, "simulation", "simulations")} · ${pl(nt, "district", "districts")} · ${pl(nc, "city", "cities")} · ${pl(lines.length, "file", "files")}`;
    $("#fileListMeta").textContent = lines.length ? `Selected files (${lines.length.toLocaleString("en-US")})` : "No matching files";
    listing = lines.join("\n");
    const empty = lines.length === 0;
    $("#copyFiles").disabled = empty;
    $("#dlFiles").disabled = empty;
    const shown = lines.slice(0, 200).join("\n");
    $("#fileList").textContent = lines.length > 200
      ? `${shown}\n… ${(lines.length - 200).toLocaleString("en-US")} additional files (use Copy paths or Save list for all)`
      : (shown || "No simulations match the selected filters.");
  }
  $("#copyFiles").addEventListener("click", e => copyText(e.currentTarget, listing));
  $("#dlFiles").addEventListener("click", () => {
    if (!listing) return;
    const blob = new Blob([listing + "\n"], {type: "text/plain;charset=utf-8"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "windscapes_files.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  update();
}

/* ---------- results: models & interactive VRMSE curve ---------- */
const MODELS = [
  {k: "persistence", n: "Persistence", c: "#9A9A9A", base: 1},
  {k: "advection", n: "Advection", c: "#545454", base: 1},
  {k: "unet", n: "3D U-Net", c: "#5B8FD0"},
  {k: "dilresnet", n: "Dil-ResNet", c: "#3F9A8F"},
  {k: "fno", n: "FNO", c: "#B64342"},
  {k: "ffno", n: "F-FNO", c: "#E9958F"},
  {k: "transolver", n: "Transolver", c: "#7A3F8E"},
  {k: "factformer", n: "FactFormer", c: "#C58CC7"},
  {k: "fm_unet", n: "FM U-Net", c: "#0F4D92"},
  {k: "pr_unet", n: "PDE-Refiner", c: "#9DBBE3"}
];
const MODEL_BY_K = new Map(MODELS.map(m => [m.k, m]));

function results(res) {
  let task = "t1", grp = "all", hot = null;
  const shown = new Set(MODELS.map(m => m.k));
  const chips = $("#mchips"), tip = $("#curveTip"), wrap = $(".curve-wrap");

  const drawChips = () => {
    const avail = Object.keys(res[task].models);
    chips.innerHTML = MODELS.filter(m => avail.includes(m.k)).map(m =>
      `<button class="mchip" type="button" data-k="${m.k}" aria-pressed="${shown.has(m.k)}"><i style="background:${m.c}"></i>${m.n}</button>`).join("");
  };
  chips.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    const k = b.dataset.k;
    if (shown.has(k)) {
      shown.delete(k);
      if (hot === k) hot = null;
    } else {
      shown.add(k);
    }
    b.setAttribute("aria-pressed", String(shown.has(k)));
    draw();
  });
  chips.addEventListener("pointerover", e => {
    const b = e.target.closest("button");
    hot = b && shown.has(b.dataset.k) ? b.dataset.k : null;
    draw();
  });
  chips.addEventListener("pointerleave", () => { hot = null; draw(); });

  $("#mAll").addEventListener("click", () => {
    MODELS.forEach(m => shown.add(m.k));
    hot = null; drawChips(); draw();
  });
  $("#mTop").addEventListener("click", () => {
    shown.clear();
    ["advection", "fm_unet", "unet", "pr_unet", "transolver"].forEach(k => shown.add(k));
    hot = null; drawChips(); draw();
  });

  const seg = (id, f) => $(id).addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    $(id).querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    f(b.id.slice(2));
    drawChips(); draw();
  });
  seg("#task", k => {
    task = k;
    if (task === "t2") grp = "all";
    $("#regimeHint").hidden = task !== "t2";
    $("#regime").querySelectorAll("button").forEach(x => {
      x.disabled = task === "t2" && x.id !== "g-all";
      x.setAttribute("aria-pressed", String(x.id === `g-${grp}`));
    });
  });
  seg("#regime", g => { grp = g; });

  const fmtV = v => v == null ? "diverged" : v > 100 ? ">100" : v.toFixed(v < 10 ? 3 : 2);
  const REGIME_LBL = {all: "All regimes", A: "Cities (A)", B: "45° wind (B)", C: "Suburban (C)"};

  function draw() {
    tip.hidden = true;
    const svg = d3.select("#curve"), w = svg.node().clientWidth || 800, h = w < 600 ? 300 : 390;
    const mg = {l: 48, r: 18, t: 26, b: 40};
    svg.attr("viewBox", `0 0 ${w} ${h}`).attr("height", h).selectAll("*").remove();

    const L = res[task].leads, xmax = L[L.length - 1];
    const x = d3.scaleLog().domain([1, xmax]).range([mg.l, w - mg.r]);
    const y = d3.scaleLog().domain([0.04, 100]).range([h - mg.b, mg.t]);

    svg.append("rect").attr("x", mg.l).attr("width", w - mg.l - mg.r).attr("y", y(100)).attr("height", y(1) - y(100))
      .style("fill", "var(--zone)");
    svg.append("line").attr("x1", mg.l).attr("x2", w - mg.r).attr("y1", y(1)).attr("y2", y(1))
      .style("stroke", "var(--line-strong)").style("stroke-dasharray", "4 4");
    svg.append("text").attr("x", w - mg.r - 6).attr("y", y(100) + 16).attr("text-anchor", "end")
      .text(w < 540 ? "VRMSE > 1 (exceeds field std.)" : "Above 1, error exceeds the field's standard deviation");

    const xt = task === "t1" ? [1, 5, 10, 30, 60, 120] : [1, 10, 60, 120, 300, 597];
    const yt = [0.05, 0.1, 0.3, 1, 3, 10, 100];
    yt.forEach(v => svg.append("line").attr("class", "g").attr("x1", mg.l).attr("x2", w - mg.r).attr("y1", y(v)).attr("y2", y(v)).style("stroke-opacity", 0.55));
    xt.forEach(v => svg.append("line").attr("class", "g").attr("x1", x(v)).attr("x2", x(v)).attr("y1", mg.t).attr("y2", h - mg.b).style("stroke-dasharray", "2 4"));

    svg.append("g").attr("transform", `translate(0,${h - mg.b})`).call(d3.axisBottom(x).tickValues(xt).tickFormat(d3.format("~g")).tickSizeOuter(0))
      .call(g => g.selectAll("line,path").attr("class", "ax"));
    svg.append("g").attr("transform", `translate(${mg.l},0)`).call(d3.axisLeft(y).tickValues(yt).tickFormat(d3.format("~g")).tickSizeOuter(0))
      .call(g => g.selectAll("line,path").attr("class", "ax"));
    svg.append("text").attr("x", w - mg.r).attr("y", h - 5).attr("text-anchor", "end").text("Lead time (s)");
    svg.append("text").attr("x", 4).attr("y", 13).text("VRMSE");

    const line = d3.line().x(d => x(d[0])).y(d => y(d[1]));
    const activeSeries = [];
    for (const m of MODELS) {
      const cur = res[task].models[m.k];
      if (!cur || !shown.has(m.k)) continue;
      const v = cur[grp] || cur.all, pts = [];
      for (let i = 0; i < L.length; i++) {
        const val = v[i];
        if (val == null) break;
        if (val > 100) {
          if (pts.length) {
            const [x0, y0] = pts[pts.length - 1], f = Math.log(100 / y0) / Math.log(val / y0);
            pts.push([Math.exp(Math.log(x0) + f * (Math.log(L[i]) - Math.log(x0))), 100]);
          }
          break;
        }
        pts.push([L[i], Math.max(val, 0.04)]);
      }
      activeSeries.push({m, v, pts});
      const em = hot === m.k || (!hot && m.k === "fm_unet");
      svg.append("path").attr("d", line(pts)).style("fill", "none").style("stroke", m.c)
        .style("stroke-width", em ? 2.8 : 1.7).style("stroke-dasharray", m.base ? "6 4" : null)
        .style("opacity", hot && !em ? 0.2 : 1);
      if (hot === m.k && pts.length) {
        const [lx, ly] = pts[pts.length - 1];
        svg.append("text").attr("class", "lbl").attr("x", Math.min(x(lx), w - mg.r) - 6).attr("y", Math.max(mg.t + 16, y(ly) - 8))
          .attr("text-anchor", "end").style("fill", m.c).text(m.n);
      }
    }

    const hoverLayer = svg.append("g").style("display", "none");
    const xhair = hoverLayer.append("line").attr("class", "xhair").attr("y1", mg.t).attr("y2", h - mg.b);
    const dotsG = hoverLayer.append("g");

    const showAt = mx => {
      const clampedX = Math.max(mg.l, Math.min(w - mg.r, mx));
      const tVal = x.invert(clampedX);
      let bestI = 0, bestD = Infinity;
      for (let i = 0; i < L.length; i++) {
        const d = Math.abs(Math.log(L[i]) - Math.log(tVal));
        if (d < bestD) { bestD = d; bestI = i; }
      }
      const lead = L[bestI], px = x(lead);
      hoverLayer.style("display", null);
      xhair.attr("x1", px).attr("x2", px);
      dotsG.selectAll("*").remove();

      const entries = activeSeries.map(({m, v}) => ({m, val: v[bestI]}))
        .sort((a, b) => (a.val ?? Infinity) - (b.val ?? Infinity));
      entries.forEach(({m, val}) => {
        if (val != null && val <= 100) {
          dotsG.append("circle").attr("cx", px).attr("cy", y(Math.max(val, 0.04))).attr("r", 3.8)
            .style("fill", m.c).style("stroke", "var(--card)").style("stroke-width", 1.7);
        }
      });

      const rLbl = task === "t2" ? "All 576 runs" : REGIME_LBL[grp];
      tip.innerHTML = `<div class="tip-hd"><span>t = ${lead} s</span><span style="color:var(--soft);font-weight:400">${rLbl}</span></div>` +
        entries.map(({m, val}) => `<div class="tip-row"><span class="tip-name"><i class="tip-dot" style="background:${m.c}"></i>${m.n}</span><span class="tip-val" style="${val == null || val > 100 ? "color:var(--muted)" : ""}">${fmtV(val)}</span></div>`).join("");
      positionTip(tip, wrap, px, mg.t + (h - mg.t - mg.b) * 0.38, 16);
    };

    svg.append("rect").attr("x", mg.l).attr("y", mg.t).attr("width", w - mg.l - mg.r).attr("height", h - mg.t - mg.b)
      .style("fill", "transparent").style("cursor", "crosshair")
      .on("pointermove", e => { const [mx] = d3.pointer(e); showAt(mx); })
      .on("pointerdown", e => { const [mx] = d3.pointer(e); showAt(mx); })
      .on("pointerleave", () => { hoverLayer.style("display", "none"); tip.hidden = true; });

    $("#curveNote").textContent = task === "t1"
      ? "Move across the chart to inspect exact values at any lead time. Dashed lines are non-learned references; curves end where VRMSE passes 100."
      : "Mean VRMSE across all 576 held-out simulations when true upwind velocities are observed every second.";
  }

  new ResizeObserver(draw).observe($("#curve"));
  drawChips();
  draw();
}

/* ---------- 3-tab interactive leaderboard ---------- */
{
  const INF = Infinity;
  const divBar = v => {
    if (v == null) return "–";
    const lbl = v === 100 ? "100%" : `${v.toFixed(1)}%`;
    if (v === 0) return `<span class="div-cell"><i class="mbar-zero"></i>${lbl}</span>`;
    return `<span class="div-cell"><span class="mbar"><i style="width:${Math.min(100, v)}%"></i></span>${lbl}</span>`;
  };
  const asymBar = v => `<span class="div-cell"><span class="mbar warm"><i style="width:${Math.min(100, v / 1.5 * 100)}%"></i></span>${v.toFixed(3)}</span>`;
  const fmtSci = v => {
    if (v == null) return "–";
    if (v === INF) return "diverged";
    if (v >= 1000) {
      const exp = Math.floor(Math.log10(v));
      const mant = (v / Math.pow(10, exp)).toFixed(1);
      const sup = String(exp).replace(/3/g, "³").replace(/4/g, "⁴");
      return `${mant}×10${sup}`;
    }
    return v.toFixed(v < 10 ? 3 : v < 100 ? 2 : 1);
  };

  const T12_COLS = [
    ["1 s", 1], ["5 s", 2], ["10 s", 3], ["60 s", 4], ["CRPS", 5],
    ["Cities (A)", 6], ["45° (B)", 7], ["Suburb (C)", 8], ["Div.", 9],
    ["10 s", 10, 1], ["60 s", 11], ["597 s", 12], ["Div.", 13]
  ];
  const T12_D = [
    ["persistence", .313, .670, .787, .951, .1024, .806, .805, .751, 0, null, null, null, null],
    ["advection", .189, .577, .727, .915, .0944, .744, .744, .692, 0, .712, .887, .892, 0],
    ["unet", .092, .258, .448, 1.577, .0494, .203, .202, .940, 34.3, .638, 1.960, 3.652, 37.2],
    ["dilresnet", .244, .634, 1.082, 15.29, .1374, .272, .272, 2.701, 33.4, 1.255, 6.305, INF, 42.4],
    ["fno", .256, .395, .819, 265.6, .0860, .845, .844, .769, 100, .926, 155.4, INF, 100],
    ["ffno", .566, 1.588, 3.150, 2500, .3356, .309, .308, 8.834, 34.8, 1.430, 34.80, INF, 38.4],
    ["transolver", .203, .494, .774, 17.57, .0931, .324, .324, 1.673, 36.1, .557, 1.542, 1.825, 0],
    ["factformer", .229, .559, .875, 8.409, .1099, .400, .399, 1.826, 35.0, 4.154, 20.95, 1300, 100],
    ["fm_unet", .068, .191, .360, 1.306, .0321, .242, .241, .596, 36.0, .202, .791, 2.890, 99.8],
    ["pr_unet", .112, .321, .550, 2.685, .0612, .230, .230, 1.191, 60.1, .333, .992, 67.06, 56.8]
  ];

  const T3_COLS = [
    ["Div.", 1], ["Mean err.", 2], ["TKE err.", 3], ["D± (28 m)", 4], ["D± (60 m)", 5],
    ["Asym. (28 m)", 6], ["W1 (28 m)", 7], ["Spec. (28 m)", 8], ["Corr. (28 m)", 9], ["Gust (12 m)", 10]
  ];
  const T3_CTRL = [
    {n: "Half-window", c: "#B89328", tag: "Floor", v: [null, null, null, .248, .239, .007, .016, .024, .025, .135], cls: {}},
    {n: "Repeated seed", c: "#846818", tag: "Floor", v: [0, .058, .175, .184, .171, .007, .016, .019, .030, .131], cls: {}},
    {n: "Time-reversed", c: "#C75A36", tag: "Control", v: [0, 0, 0, 2.188, 4.702, 1.433, .342, 0, .228, 0],
      cls: {2: "blind", 3: "blind", 4: "detect", 5: "detect", 6: "detect", 7: "detect", 8: "blind", 9: "detect", 10: "blind"}},
    {n: "Frame-shuffled", c: "#8E2C2C", tag: "Control", v: [0, 0, 0, 5.106, 11.59, .717, .734, 0, .500, .151],
      cls: {2: "blind", 3: "blind", 4: "detect", 5: "detect", 6: "detect", 7: "detect", 8: "blind", 9: "detect"}}
  ];
  const T3_D = [
    ["advection", 0, .190, .995, 1.371, 1.907, .713, .199, .233, .179, .421],
    ["unet", 49.5, 2.034, 575.8, 4100, 18000, .348, 5.107, 1.274, .238, 6.988],
    ["dilresnet", 38.7, 2.823, 2300, 4300, 12000, .508, 1.076, 1.555, .217, 7.908],
    ["fno", 100, 10.38, 4800, 8400, 21000, .736, 1.286, 3.444, .223, 19.90],
    ["ffno", 38.2, 5.403, 820.8, 1900, 2700, .226, .765, 1.984, .218, 7.938],
    ["transolver", 97.6, 9.588, 1800, 811.0, 1700, .705, .782, 2.139, .422, 18.50],
    ["factformer", 49.3, 3.459, 1600, 1000, 2500, .602, .978, 1.587, .367, 8.516],
    ["fm_unet", 100, .242, 23.89, 72.03, 103.9, .565, .309, .528, .358, 1.087],
    ["pr_unet", 99.8, 4.093, 443.1, 8900, 19000, .714, 13.43, 2.461, .313, 9.810]
  ];

  const REG_D = [
    ["Auckland", "FM U-Net", 52.57, "Advection", .975, .975, 51.59],
    ["Delhi", "FM U-Net", 42.19, "Advection", .989, .989, 41.20],
    ["Hanoi", "FM U-Net", 23.46, "Advection", .693, .693, 22.77],
    ["Kano", "FM U-Net", 72.91, "Advection", 1.161, 1.161, 71.75],
    ["Munich", "FM U-Net", 53.34, "Advection", .970, .970, 52.37],
    ["Nagoya", "FM U-Net", 34.45, "Advection", .836, .836, 33.61],
    ["Oran", "FM U-Net", 51.96, "Advection", 1.072, 1.072, 50.88],
    ["Panama City", "FM U-Net", 19.84, "Advection", .688, .688, 19.15],
    ["Philadelphia", "FM U-Net", 30.65, "Advection", .769, .769, 29.89],
    ["Santiago", "FM U-Net", 46.46, "Advection", .986, .986, 45.47],
    ["Surabaya", "FM U-Net", 48.57, "Advection", .953, .953, 47.61],
    ["Zürich", "FM U-Net", 53.21, "Advection", .993, .993, 52.22]
  ];

  const ranks = (data, cols) => cols.map(([, j]) => {
    const vals = [...new Set(data.map(r => r[j]).filter(v => v != null && Number.isFinite(v)))].sort((a, b) => a - b);
    return {best: vals[0], second: vals[1]};
  });
  const t12Ranks = ranks(T12_D, T12_COLS);
  const t3Ranks = ranks(T3_D, T3_COLS);

  let tab = "t12", sortBy = {t12: 3, t3: 4, regret: 6}, sortAsc = {t12: true, t3: true, regret: false};
  const cellCls = (val, rk) => val == null ? "" : val === rk.best ? " best" : val === rk.second ? " second" : "";
  const sortRows = (rows, col, asc) => [...rows].sort((a, b) => {
    const va = a[col] == null ? INF : a[col], vb = b[col] == null ? INF : b[col];
    if (va === vb) return 0;
    return asc ? va - vb : vb - va;
  });

  function renderLB() {
    const lb = $("#lb"), desc = $("#lbDesc"), leg = $("#lbLegend");
    const col = sortBy[tab], asc = sortAsc[tab];
    const ariaSort = j => j === col ? ` aria-sort="${asc ? "ascending" : "descending"}"` : "";

    if (tab === "t12") {
      leg.hidden = true;
      desc.textContent = "VRMSE across all 576 held-out simulations (lower is better). Columns A, B, and C show 10 s error by test regime. Shaded cells mark best in column; underlined mark second best. Click column headers to sort.";
      const rows = sortRows(T12_D, col, asc);
      lb.innerHTML = `<thead>
        <tr>
          <th rowspan="2" style="vertical-align:bottom">Model</th>
          <th class="grp-hd" colspan="9">Task 1 · Open-Domain Forecasting</th>
          <th class="grp-hd" colspan="4">Task 2 · Boundary-Driven</th>
        </tr>
        <tr>${T12_COLS.map(([n, j, sep]) => `<th class="sortable${sep ? " sep" : ""}" data-j="${j}"${ariaSort(j)}>${n}</th>`).join("")}</tr>
      </thead>
      <tbody>${rows.map(r => {
        const m = MODEL_BY_K.get(r[0]);
        return `<tr>
          <td><span class="mname"><i class="dot" style="background:${m.c}"></i>${m.n}${m.base ? '<span class="mtag">Ref</span>' : ""}</span></td>
          ${T12_COLS.map(([, j, sep], i) => {
            const v = r[j];
            const out = (j === 9 || j === 13) ? divBar(v) : j === 5 ? (v == null ? "–" : v.toFixed(4)) : fmtSci(v);
            return `<td class="num${sep ? " sep" : ""}${cellCls(v, t12Ranks[i])}">${out}</td>`;
          }).join("")}
        </tr>`;
      }).join("")}</tbody>`;
    } else if (tab === "t3") {
      leg.hidden = false;
      desc.textContent = "Ten-minute free-rollout turbulence statistics across 576 simulations (lower is better), compared against natural sampling noise and temporal-coherence controls. Click headers to sort models.";
      const rows = sortRows(T3_D, col, asc);
      const fmtT3 = (v, j) => j === 1 ? divBar(v) : j === 6 ? (v == null ? "–" : asymBar(v)) : fmtSci(v);
      lb.innerHTML = `<thead>
        <tr><th>Model or control</th>${T3_COLS.map(([n, j]) => `<th class="sortable" data-j="${j}"${ariaSort(j)}>${n}</th>`).join("")}</tr>
      </thead>
      <tbody>
        <tr class="grp"><td colspan="11">Natural sampling floors &amp; temporal-coherence controls</td></tr>
        ${T3_CTRL.map(c => `<tr>
          <td><span class="mname"><i class="dot" style="background:${c.c}"></i>${c.n}<span class="mtag ctrl">${c.tag}</span></span></td>
          ${T3_COLS.map(([, j]) => `<td class="num${c.cls[j] ? " " + c.cls[j] : ""}">${fmtT3(c.v[j - 1], j)}</td>`).join("")}
        </tr>`).join("")}
        <tr class="grp"><td colspan="11">Evaluated models (597 s free rollout — sortable)</td></tr>
        ${rows.map(r => {
          const m = MODEL_BY_K.get(r[0]);
          return `<tr>
            <td><span class="mname"><i class="dot" style="background:${m.c}"></i>${m.n}${m.base ? '<span class="mtag">Ref</span>' : ""}</span></td>
            ${T3_COLS.map(([, j], i) => `<td class="num${cellCls(r[j], t3Ranks[i])}">${fmtT3(r[j], j)}</td>`).join("")}
          </tr>`;
        }).join("")}
      </tbody>`;
    } else {
      leg.hidden = true;
      desc.textContent = "Leave-one-city-out model selection across the 12 test cities. Selecting by 1–10 s forecast error picks FM U-Net everywhere and incurs positive regret in every city, whereas directional statistics pick the optimal model with zero regret.";
      const rows = sortRows(REG_D, col, asc);
      const maxReg = 75;
      lb.innerHTML = `<thead>
        <tr>
          <th>Held-out city</th>
          <th>Short-horizon pick</th>
          <th class="sortable" data-j="2"${ariaSort(2)}>Long-term error</th>
          <th>Statistics pick</th>
          <th class="sortable" data-j="4"${ariaSort(4)}>Long-term error</th>
          <th class="sortable" data-j="5"${ariaSort(5)}>Best possible</th>
          <th class="sortable" data-j="6"${ariaSort(6)}>Selection regret</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map(r => `<tr>
          <td><strong>${esc(r[0])}</strong></td>
          <td><span class="mname"><i class="dot" style="background:${MODEL_BY_K.get("fm_unet").c}"></i>${r[1]}</span></td>
          <td class="num">${r[2].toFixed(2)}</td>
          <td><span class="mname"><i class="dot" style="background:${MODEL_BY_K.get("advection").c}"></i>${r[3]}</span></td>
          <td class="num best">${r[4].toFixed(3)}</td>
          <td class="num">${r[5].toFixed(3)}</td>
          <td class="num"><span class="div-cell"><span class="mbar warm"><i style="width:${(r[6] / maxReg * 100).toFixed(1)}%"></i></span>+${r[6].toFixed(2)}</span></td>
        </tr>`).join("")}
        <tr class="sum-row">
          <td>Mean across 12 cities</td>
          <td>FM U-Net (12 / 12)</td>
          <td class="num">44.13</td>
          <td>Advection (12 / 12)</td>
          <td class="num">0.924</td>
          <td class="num">0.924</td>
          <td class="num">+43.21 (vs. 0.000)</td>
        </tr>
      </tbody>`;
    }
  }

  $("#lbTab").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    tab = b.id.slice(4);
    $$("#lbTab button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    renderLB();
  });
  $("#lb").addEventListener("click", e => {
    const th = e.target.closest("th[data-j]");
    if (!th) return;
    const j = +th.dataset.j;
    if (sortBy[tab] === j) sortAsc[tab] = !sortAsc[tab];
    else { sortBy[tab] = j; sortAsc[tab] = tab !== "regret"; }
    renderLB();
  });
  renderLB();
}

/* ---------- rollout strip + interactive comparison modal ---------- */
{
  const S = [
    {k: "les", n: "LES reference", s: "Ground truth", cls: "ok", note: "Reference large-eddy simulation averaged onto the 8 m grid."},
    {k: "fm_unet", n: "FM U-Net", s: "Sharp at 120 s; diverges at 274 s", cls: "bad", note: "Retains crisp gusts and building wakes at 120 s before losing energy stability and diverging at 274 s."},
    {k: "unet", n: "3D U-Net", s: "Stable to 10 min; blurs wakes", cls: "ok", note: "Remains bounded through the full 597 s rollout on this neighborhood, but smooths away fine-scale gusts."},
    {k: "transolver", n: "Transolver", s: "Grid artifacts; diverges at 150 s", cls: "bad", note: "Develops grid-scale oscillations by 120 s and diverges at 150 s when running freely without boundary forcing."},
    {k: "advection", n: "Damped advection", s: "Stable non-learned baseline", cls: "", note: "Simple physical baseline; remains stable across all 576 simulations and leads long-term turbulence statistics."}
  ];

  const openRollout = selKey => {
    const dlg = $("#rolloutModal");
    const active = S.find(x => x.k === selKey) || S[1];
    const compareWith = active.k === "les" ? S[1] : active;
    const render = cur => {
      dlg.innerHTML = `
        <div class="m-head">
          <div>
            <h3 id="rmTitle" style="font-size:22px">Munich neighborhood · 12 m wind speed at 120 s</h3>
            <div class="note">Direct comparison against the reference simulation (0–10 m/s).</div>
          </div>
          <button class="m-close" type="button" aria-label="Close">×</button>
        </div>
        <div class="m-body">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px">
            <div class="seg" id="rmPick">${S.slice(1).map(x => `<button type="button" data-k="${x.k}" aria-pressed="${x.k === cur.k}">${x.n}</button>`).join("")}</div>
            <span class="mini-cbar">0<img src="data/cbar.png" alt="">10 m/s</span>
          </div>
          <div class="m-pair">
            <div>
              <img src="img/munich_les_120s.png" alt="Reference LES wind speed at 120 s">
              <div class="m-cap"><span>LES reference</span><span class="st-note ok">Ground truth</span></div>
            </div>
            <div>
              <img src="img/munich_${cur.k}_120s.png" alt="${cur.n} wind speed at 120 s">
              <div class="m-cap"><span>${cur.n}</span><span class="st-note ${cur.cls}">${cur.s}</span></div>
            </div>
          </div>
          <p class="note" style="margin:14px 0 0">${cur.note}</p>
        </div>`;
      dlg.querySelector(".m-close").addEventListener("click", () => dlg.close());
      $("#rmPick").addEventListener("click", e => {
        const b = e.target.closest("button[data-k]");
        if (b) render(S.find(x => x.k === b.dataset.k));
      });
    };
    render(compareWith);
    dlg.showModal();
  };

  $("#strip").innerHTML = S.map(x => `<figure data-k="${x.k}" tabindex="0" role="button" aria-label="Compare ${x.n} against reference simulation">
    <img src="img/munich_${x.k}_120s.png" alt="${x.n} wind speed at 120 s" loading="lazy">
    <figcaption>${x.n}<span class="st-note ${x.cls}">${x.s}</span></figcaption>
  </figure>`).join("");
  $("#strip").addEventListener("click", e => {
    const f = e.target.closest("figure[data-k]");
    if (f) openRollout(f.dataset.k);
  });
  $("#strip").addEventListener("keydown", e => {
    const f = e.target.closest("figure[data-k]");
    if (f && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openRollout(f.dataset.k); }
  });
  $("#copyBib").addEventListener("click", e => copyText(e.currentTarget, $("#bib").textContent));
}

/* ---------- load data ---------- */
Promise.all([getJSON("data/hero.json"), loadImg("data/hero_hm.png")])
  .then(([meta, img]) => hero(meta, pixels(img)))
  .catch(() => $("#hero").classList.add("nogl"));
Promise.all([getJSON("data/tiles.json"), getJSON("data/cases.json"), getJSON("data/land-110m.json"),
  loadImg("data/atlas_h.png"), loadImg("data/atlas_w.png"), loadImg("data/cbar.png")])
  .then(([tiles, cases, land, ah, aw, cb]) => {
    const cbp = pixels(cb), magma = Array.from({length: 256}, (_, i) => d3.rgb(cbp[i * 4], cbp[i * 4 + 1], cbp[i * 4 + 2]));
    explorer(tiles, cases, land, pixels(ah), pixels(aw), magma);
    selector(tiles, cases);
  })
  .catch(err => { $("#panel").textContent = `The city data could not be loaded (${err.message}).`; });
getJSON("data/results.json").then(results).catch(() => { $("#curveNote").textContent = "The benchmark curves could not be loaded."; });
}

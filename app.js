// Pull Apart: click a muscle, it comes off the body.
// Model: BodyParts3D, (c) The Database Center for Life Science, CC BY 4.0 (changes listed in README).
import * as T from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { loadBody } from './body3d.js';
import { GROUPS, GEAR, GLOW, DAYS } from './data.js';
const $ = q => document.querySelector(q), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), io = x => x * x * (3 - 2 * x), out = x => 1 - (1 - x) ** 3;
const pop = x => x <= 0 ? 0 : x >= 2 ? 1 : 1 - Math.exp(-5.2 * x) * Math.cos(6.2 * x);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOME = [6, 8.1, 50];

const canvas = $('#c'), r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.setClearColor(0, 0);
const s = new T.Scene(); s.environment = new T.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .8; s.add(new T.HemisphereLight('#ffffff', '#b9a7a0', .7));
const k = new T.DirectionalLight('#fff3e6', 3.4), rim = new T.DirectionalLight('#d8e8ff', .8); s.add(k, k.target, rim, rim.target);
k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -.0005; k.shadow.normalBias = .02; k.shadow.radius = 4;
const cam = new T.PerspectiveCamera(22, 1, .5, 200);

let got = 0;
async function chunk(i, total) {
  const x = await fetch(`model/body.${i}.bin`); if (!x.ok) throw Error(`model/body.${i}.bin ${x.status}`);
  const rd = x.body.getReader(), c = [];
  for (;;) { const { done, value } = await rd.read(); if (done) return new Blob(c); c.push(value); got += value.length; $('#load').textContent = `Loading the body, ${Math.min(100, Math.round(got / total * 100))}%`; }
}
const [meta, buf] = await (async () => { const m = await (await fetch('model/body.json')).json(); return [m, await new Blob(await Promise.all(Array.from({ length: m.chunks }, (_, i) => chunk(i, m.bytes)))).arrayBuffer()]; })()
  .catch(e => { $('#load').textContent = 'The body did not load. Serve this folder over http, then reload.'; throw e; });
const { root, parts } = loadBody({ muscle: ['#3d0a08', '#a3271c'], tendon: '#dcc9ae', hot: '#ff3a1c', dim: '#8d6a64', bone: ['#b3a284', '#e9dec6'], skin: ['#565d60', '#666e71'], brief: ['#565d60', '#666e71'] }, meta, buf); s.add(root);
const by = Object.fromEntries(parts.map(p => [p.userData.n, p]));
for (const x of [-32, 32]) { const e = new T.Mesh(new T.SphereGeometry(16, 32, 24), new T.MeshStandardMaterial({ color: '#4b5255', roughness: .5 })); e.position.set(x, -141, 1518); by.head.add(e); }
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
for (const p of parts) {
  const u = p.userData, c = u.c; p.matrixAutoUpdate = false; const a = Math.atan2(c[1] + 80, c[0]) + (rnd() - .5) * 1.1, R = 150 + 430 * rnd() ** .7;
  p.D = { off: [Math.cos(a) * R * .82 + c[0] * .55, Math.sin(a) * R, (c[2] - 800) * .28 + (rnd() - .5) * 260], ax: new T.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), sp: (rnd() - .5) * 2.6, dl: rnd(), hot: 0, glow: Object.keys(GLOW).find(g => GLOW[g].includes(u.g)), arm: ['biceps', 'triceps', 'forearms', 'hand'].includes(u.g) || (u.g === 'bone' && Math.abs(c[0]) > 175 && c[2] < 1330) };
}

// ---- state
let cur = null, gear = 0, week = false, t0 = performance.now(), hover = null, drag = null, spin = 0;
let plan = (() => { try { const p = JSON.parse(localStorage.getItem('pull-apart-week')); if (Array.isArray(p) && p.length === 7) return p.map(d => (Array.isArray(d) ? d : []).filter(g => GROUPS[g])); } catch { } return DAYS.map(() => []); })();
const save = () => { try { localStorage.setItem('pull-apart-week', JSON.stringify(plan)); } catch { } };
const act = Object.fromEntries(Object.keys(GROUPS).map(g => [g, { on: false, at: -9, from: 0, w: 0 }]));
const v = { az: HOME[0], y: HOME[1], d: HOME[2] }, goal = { ...v };
let burstAt = calm ? -99 : 0, burstDir = -1; // -1 = closing, 1 = opening then closing
const now = () => (performance.now() - t0) / 1000;

const near = (a, b) => b + Math.round((a - b) / 360) * 360;
function aim(c) { goal.az = near(v.az, c[0]); goal.y = c[1]; goal.d = c[2]; }
function open(g) {
  week = false; cur = g; const t = now();
  for (const [n, a] of Object.entries(act)) { const on = n === g; if (on !== a.on) { a.from = a.w; a.on = on; a.at = t; } }
  aim(g ? GROUPS[g].cam : HOME); draw(); if (g) history.replaceState(null, '', '#' + g); else history.replaceState(null, '', location.pathname + location.search);
}
function showWeek() { open(null); week = true; draw(); }
function burst() { open(null); if (!calm) { burstAt = now(); burstDir = 1; } }

// ---- panels
function draw() {
  document.querySelectorAll('#nav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === cur)); $('#mw').setAttribute('aria-pressed', week);
  const P = $('#panel'), G = GROUPS[cur];
  if (week) {
    const n = plan.filter(d => d.length).length;
    P.innerHTML = `<h1 class="cond">My week</h1><p class="job">${n ? `${n} training ${n === 1 ? 'day' : 'days'}. Click a muscle in the plan to remove it.` : 'Nothing here yet. Open a muscle and add it to a day.'}</p><div class="wk">` + DAYS.map((d, i) => `<div class="day ${plan[i].length ? 'lit' : ''}"><em>${d}</em><span>${plan[i].length ? plan[i].map(g => `<button data-rm="${i}:${g}" aria-label="Remove ${GROUPS[g].h} from ${d}">${GROUPS[g].h}</button>`).join('') : 'Rest'}</span></div>`).join('') + '</div>';
  } else if (G) {
    const e = G.ex[gear];
    P.innerHTML = `<h1 class="cond">${G.h}</h1><p class="job">${G.job}</p><div class="gear" role="group" aria-label="Equipment">${GEAR.map((x, i) => `<button data-gear="${i}" aria-pressed="${i === gear}">${x}</button>`).join('')}</div><div class="ex"><div class="open"><div class="row">${e[0][0]}<b>${e[0][1]}</b></div><p>${G.how[gear]}</p></div>${e.slice(1).map(x => `<div class="row">${x[0]}<b>${x[1]}</b></div>`).join('')}</div><div class="add">Add to<div>${DAYS.map((d, i) => `<button data-day="${i}" aria-pressed="${plan[i].includes(cur)}">${d}</button>`).join('')}</div></div>`;
  } else P.innerHTML = `<h1 class="cond">Pick a<br>muscle</h1><p class="job">It comes off the body and shows how to train it. Drag to turn the body.</p>`;
  const h = P.querySelector('h1'); h.style.fontSize = ''; h.style.display = 'inline-block'; const w = h.getBoundingClientRect().width, m = P.clientWidth; if (w > m) h.style.fontSize = parseFloat(getComputedStyle(h).fontSize) * m / w + 'px'; h.style.display = '';
  $('#labs').innerHTML = ''; labs = G ? G.parts.filter(p => p[2]).map(p => { const d = document.createElement('div'); d.className = 'lab'; d.innerHTML = `<strong>${p[2]}</strong><span>${p[3]}</span>`; $('#labs').append(d); return { d, p: by[p[0]], y: null }; }) : [];
}
let labs = [];
$('#panel').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
  if (D.gear) gear = +D.gear; if (D.day) { const l = plan[+D.day], i = l.indexOf(cur); i < 0 ? l.push(cur) : l.splice(i, 1); save(); }
  if (D.rm) { const [i, g] = D.rm.split(':'); plan[+i] = plan[+i].filter(x => x !== g); save(); }
  draw(); const f = D.gear ? `[data-gear="${D.gear}"]` : D.day ? `[data-day="${D.day}"]` : null; if (f) $('#panel ' + f).focus({ preventScroll: true });
});
$('#nav').innerHTML = Object.entries(GROUPS).map(([g, G]) => `<button data-g="${g}">${G.h}</button>`).join('');
$('#nav').addEventListener('click', e => { const g = e.target.dataset.g; if (g) open(g === cur ? null : g); });
$('#mw').addEventListener('click', () => week ? open(null) : showWeek()); $('#brand').addEventListener('click', burst);
addEventListener('keydown', e => { if (e.key === 'Escape') open(null); });

// ---- pointer: drag turns, wheel zooms, click picks
const ray = new T.Raycaster(), pt = new T.Vector2();
function pick(e) { const b = canvas.getBoundingClientRect(); pt.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(pt, cam); const h = ray.intersectObjects(parts, false)[0]; return h ? h.object.D.glow || null : null; }
canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, m: 0 }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => { if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.m += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; if (drag.m > 5) { goal.az -= dx * .35; goal.y = cl(goal.y + dy * goal.d * .00036, 0, 16); } } else if (e.pointerType === 'mouse') want = e; });
canvas.addEventListener('pointerup', e => { if (drag && drag.m <= 5) { const g = pick(e); if (g) open(g === cur ? null : g); } drag = null; }); canvas.addEventListener('pointercancel', () => drag = null); canvas.addEventListener('pointerleave', () => { want = null; hover = null; });
canvas.addEventListener('wheel', e => { e.preventDefault(); goal.d = cl(goal.d * Math.exp(e.deltaY * .001), 9, 62); }, { passive: false });
let want = null;

let W = 0, H = 0, narrow = false, sharp = 1, slow = 0, tier = 0;
function lighter() { // weak GPU: first cheaper shadows, then fewer pixels
  tier++; if (tier === 1) { k.shadow.mapSize.set(1024, 1024); k.shadow.map?.dispose(); k.shadow.map = null; for (const p of parts) if (p.userData.kind === "bone" || p.userData.g === "back") p.castShadow = false; } else { sharp = tier === 2 ? .8 : .65; size(); }
}
function size() { const b = $('#stage').getBoundingClientRect(); W = b.width; H = b.height; narrow = innerWidth < 900; r.setPixelRatio(Math.min(devicePixelRatio, 2) * sharp); r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
addEventListener('resize', () => { size(); draw(); }); size();

const M = new T.Matrix4(), M2 = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), O = new T.Vector3(1, 1, 1); let last = performance.now(), frames = 0;
function tick() {
  const t = now(), n = performance.now(), dt = Math.min(.05, (n - last) / 1000); last = n;
  const e = calm ? 1 : 1 - Math.exp(-dt * 4.2); if (!drag && !cur && !calm) goal.az += dt * (week ? 26 : 5); for (const q of ['az', 'y', 'd']) v[q] += (goal[q] - v[q]) * e;
  const a = v.az * Math.PI / 180, dist = v.d * (narrow ? Math.max(1, .62 / cam.aspect) : 1); cam.position.set(Math.sin(a) * dist, v.y + 1.2 * dist / 23, Math.cos(a) * dist + .8); cam.lookAt(0, v.y, .8); cam.setViewOffset(W, H, narrow ? 0 : W * .176, 0, W, H); cam.updateMatrixWorld();
  const b = a - .75, sr = cl(v.d * .3, 6.5, 13); k.position.set(Math.sin(b) * 20, v.y + 13, Math.cos(b) * 20); k.target.position.set(0, v.y, .8); rim.position.set(Math.sin(a + 2.5) * 20, v.y + 5, Math.cos(a + 2.5) * 20); rim.target.position.set(0, v.y, .8); Object.assign(k.shadow.camera, { left: -sr, right: sr, top: sr, bottom: -sr, near: 1, far: 60 }); k.shadow.camera.updateProjectionMatrix();
  for (const A of Object.values(act)) { const x = t - A.at; A.w = A.on ? A.from + (1 - A.from) * (calm ? 1 : pop((x - .2) / .95)) : A.from * (1 - io(cl(x / .42))); }
  const arms = Math.max(0, ...Object.entries(GROUPS).filter(g => g[1].noArms).map(g => cl(act[g[0]].w)));
  if (want) { hover = pick(want); canvas.style.cursor = hover ? 'pointer' : 'grab'; want = null; }
  const day = week ? plan.flat() : [];
  for (const p of parts) {
    const D = p.D, u = p.userData, x = t - burstAt; let c = 0;
    if (burstDir < 0) c = 1 - out(cl((x - .15 - D.dl * .45) / 1.1)); else c = out(cl((x - D.dl * .12) / .9)) * (1 - out(cl((x - 1.3 - D.dl * .4) / 1.1)));
    D.o = [D.off[0] * c, D.off[1] * c, D.off[2] * c + (D.arm ? arms * 800 : 0)]; D.e = c; D.lift = Math.max(c * .55, u.n === 'left femur' ? .85 * cl(act.quads.w) : 0);
    D.want = day.includes(D.glow) ? .9 : hover && hover === D.glow && hover !== cur && u.kind === 'muscle' ? .3 : 0;
  }
  for (const [g, G] of Object.entries(GROUPS)) { const A = act[g]; if (Math.abs(A.w) < .001 && !A.on) continue; G.parts.forEach((q, i) => { const D = by[q[0]].D, w = A.w, bob = calm ? 0 : Math.sin(t * 2.1 + i * 1.7) * 5 * cl(w); q[1].forEach((f, j) => D.o[j] += f * w + (j === 2 ? bob : 0)); if (A.on) D.want = .85; D.lift = Math.max(D.lift, .7 * cl(w)); }); }
  root.updateMatrixWorld();
  for (const p of parts) { const D = p.D, u = p.userData, c = u.c; D.hot += (D.want - D.hot) * (calm ? 1 : 1 - Math.exp(-dt * 9)); u.U.hot.value = D.hot; u.U.lift.value = D.lift; Q.setFromAxisAngle(D.ax, D.sp * D.e); M.compose(V.set(c[0] + D.o[0], c[1] + D.o[1], c[2] + D.o[2]), Q, O); p.matrix.copy(M).multiply(M2.makeTranslation(-c[0], -c[1], -c[2])); p.matrixWorldNeedsUpdate = true; }
  root.updateMatrixWorld(true);
  // labels sit in one column, sorted by height so the lines never cross
  let svg = ''; if (cur && labs.length && !narrow) {
    const A = act[cur], q = io(cl((t - A.at - .6) / .4)), x0 = W * .56; for (const l of labs) { const c = l.p.userData.c; V.set(...c).applyMatrix4(l.p.matrixWorld).project(cam); l.x = (V.x + 1) / 2 * W; l.sy = (1 - V.y) / 2 * H; }
    const S = [...labs].sort((a, b) => a.sy - b.sy), top = 110, bot = H - 110, gap = Math.min(150, (bot - top) / S.length); S.forEach((l, i) => l.g = cl(l.sy - 14, top + i * gap, bot - (S.length - 1 - i) * gap)); for (let i = 1; i < S.length; i++) S[i].g = Math.max(S[i].g, S[i - 1].g + gap);
    for (const l of S) { l.y = l.y === null ? l.g : l.y + (l.g - l.y) * (calm ? 1 : 1 - Math.exp(-dt * 7)); l.d.style.transform = `translate(${x0}px,${l.y}px)`; l.d.style.opacity = cl(q * 2 - 1); const y = l.y + 14, mx = x0 - 44, L = Math.hypot(mx - l.x, y - l.sy) + 34; svg += `<path d="M${l.x} ${l.sy}L${mx} ${y}H${x0 - 10}" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - q)}"/><circle cx="${l.x}" cy="${l.sy}" r="${6 * q}"/>`; }
  }
  $('#ov').innerHTML = svg; r.render(s, cam); if (++frames === 2) { $('#load').remove(); document.body.classList.add('ready'); }
  if (frames > 30 && tier < 3 && !document.hidden) { slow = slow * .95 + (dt > .03 ? .05 : 0); if (slow > .6) { slow = 0; lighter(); } }
  requestAnimationFrame(tick);
}
const start = location.hash.slice(1); t0 = performance.now(); draw(); if (GROUPS[start]) { burstAt = -99; open(start); } tick();
window.PA = { open, showWeek, v, goal, by, get cur() { return cur; }, get week() { return week; }, pick };

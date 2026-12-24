import { Pour, pour, loops, tidy, SHAPES } from './batter.js';
import { syrup } from './syrup.js';
const $ = (id) => document.getElementById(id), pan = $('pan'), still = matchMedia('(prefers-reduced-motion: reduce)'), hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), PAPER = hex(getComputedStyle(document.documentElement).getPropertyValue('--paper').trim()), THICK = 0.36, RATE = 17, FRY = 45, LONGEST = 5200;
const tube = syrup(pan); if (!tube) $('sorry').hidden = false;
let path = SHAPES.jalebi(), pts = [], speed = 0.32, live = null, shown = 0, whole = true, dirty = true, last = 0, view = [0, 0, 20], hand = null, mine = false, told = 0;
const plural = (n, w) => `${n.toLocaleString('en')} ${w}${n === 1 ? '' : 's'}`;
function tell() { const q = loops(pts), n = q.left + q.right; $('count').textContent = n === 0 ? (speed >= 1 ? 'No loops. The batter lies straight.' : 'No loops, only waves.') : q.left && q.right ? `${plural(n, 'loop')}, on both sides.` : `${plural(n, 'loop')}, all on one side.`; }
function again(animate) { live = null; hand = null; const len = path.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0), 0), v = Math.max(speed, len / LONGEST); pts = pour(path, v); tube?.load(pts); whole = !animate || still.matches; shown = whole ? pts.length / 4 : 0; clearTimeout(told); told = setTimeout(tell, animate && whole === false ? 0 : 200); dirty = true; }
function label() { $('sv').textContent = `${Math.round(speed * 100)}%`; $('speed').setAttribute('aria-valuetext', `${Math.round(speed * 100)} percent of the batter's speed`); }
$('speed').oninput = () => { speed = +$('speed').value; label(); again(false); };
for (const b of document.querySelectorAll('[data-shape]')) b.onclick = () => { path = SHAPES[b.dataset.shape](); mine = false; press(b); again(true); };
function press(b) { for (const q of document.querySelectorAll('[data-shape]')) q.setAttribute('aria-pressed', q === b); }
$('again').onclick = () => again(true);
$('save').onclick = () => { paint(); pan.toBlob((b) => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'jalebi.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }); };

/* your hand */
const spot = (e) => { const r = pan.getBoundingClientRect(), d = pan.width / r.width; return [((e.clientX - r.left) * d - pan.width / 2) / view[2] + view[0], ((e.clientY - r.top) * d - pan.height / 2) / view[2] + view[1]]; };
pan.addEventListener('pointerdown', (e) => { if (!tube || !e.isPrimary || e.button) return; pan.setPointerCapture(e.pointerId); const p = spot(e); live = new Pour(p[0], p[1]); live.path = [p]; hand = p; soft = [...p]; pts = live.out; tube.load(pts); mine = true; press(null); $('hint').hidden = true; $('count').textContent = ''; last = performance.now(); dirty = true; });
pan.addEventListener('pointermove', (e) => { if (live && e.isPrimary) hand = spot(e); });
const lift = (e) => { if (!live || !e.isPrimary) return; const p = live.path; live = null; hand = null; const t = tidy(p); if (t.length > 4) { path = t; speed = Math.min(1.1, Math.max(0.06, (t.length - 1) * 0.4 / Math.max(0.1, pts.at(-1)))); $('speed').value = speed; label(); $('sv').textContent = `about ${$('sv').textContent}`; tell(); $('hint').textContent = 'Now move the slider. Same drawing, steadier hand.'; } else { path = [p[0], [p[0][0] + 0.5, p[0][1]]]; $('count').textContent = 'You stood still, so it coiled in one place.'; } $('hint').hidden = false; shown = pts.length / 4; whole = true; dirty = true; };
pan.addEventListener('pointerup', lift); pan.addEventListener('pointercancel', lift);

function paint(now = null) { const n = pts.length / 4, end = n ? pts[4 * n - 1] : 0; tube?.draw({ view, thick: THICK, now: now ?? 1e9, fry: FRY, paper: PAPER, upto: shown }); return end; }
let heat = 0, soft = [0, 0];
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(0.05, (t - last) / 1000); last = t;
  if (live && hand) { const from = pts.length / 4; if (live.s < LONGEST) { const e = 1 - Math.exp(-dt / 0.07); soft = [soft[0] + (hand[0] - soft[0]) * e, soft[1] + (hand[1] - soft[1]) * e]; live.move(soft[0], soft[1], RATE * dt + 1e-6); const q = live.path.at(-1); if (Math.hypot(hand[0] - q[0], hand[1] - q[1]) > 0.15) live.path.push(hand); } tube.load(pts, from); shown = pts.length / 4; heat = live.s; dirty = true; }
  else if (!whole) { const n = pts.length / 4; shown = Math.min(n, shown + Math.max(2, Math.ceil(n * dt / 5))); heat = pts[4 * shown - 1]; if (shown === n) { whole = true; } dirty = true; }
  else if (heat < (pts.at(-1) || 0) + FRY) { heat += dt * 30; dirty = true; }
  if (!dirty) return; dirty = false; if (still.matches && !live) heat = 1e9; paint(heat);
}
function size() { const r = pan.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); pan.width = Math.max(1, Math.round(r.width * d)); pan.height = Math.max(1, Math.round(r.height * d)); view[2] = Math.min(pan.width, pan.height) / 31; dirty = true; }
new ResizeObserver(size).observe(pan); size(); pan.addEventListener('gone', () => { $('sorry').hidden = false; $('sorry').textContent = 'The graphics card let go of the picture. It should come back by itself. If not, reload the page.'; }); pan.addEventListener('back', () => { $('sorry').hidden = true; tube.load(pts); dirty = true; });

/* the ladder of speeds */
function ladder() { for (const c of document.querySelectorAll('canvas[data-v]')) { const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) continue; c.width = r.width * d; c.height = r.height * d; const k = c.height / 5, long = c.width / k, v = +c.dataset.v, out = pour([[-300, 0], [long + 4, 0]], v), g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; const P = []; for (let i = 0; i < out.length; i += 4) if (out[i] > -4) P.push([out[i] * k, c.height / 2 + out[i + 1] * k]); for (let i = 0; i + 1 < P.length; i += 6) for (const [col, w] of [['#8d0a45', 0.86], ['#ff8a0a', 0.62], ['#ffc65c', 0.16]]) { g.strokeStyle = col; g.lineWidth = w * k; g.lineCap = w > 0.8 ? 'butt' : 'round'; g.beginPath(); const lag = w < 0.2 ? 4 : 0; for (let j = Math.max(0, i - lag); j <= Math.min(P.length - 1, i + 7 - lag); j++) g.lineTo(...P[j]); g.stroke(); } } }
let slow = 0; new ResizeObserver(() => { clearTimeout(slow); slow = setTimeout(ladder, 150); }).observe($('ladder'));
$('speed').value = speed; label(); again(true); requestAnimationFrame(frame);

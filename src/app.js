import { Pour, pour, loops, tidy, SHAPES } from './batter.js';
import { syrup } from './syrup.js';
const $ = (id) => document.getElementById(id), pan = $('pan'), still = matchMedia('(prefers-reduced-motion: reduce)'), hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), PAPER = hex(getComputedStyle(document.documentElement).getPropertyValue('--paper').trim()), THICK = 0.36, PACE = 460, FRY = 45, LONGEST = 5200;
const tube = syrup(pan); if (!tube) $('sorry').hidden = false;
let name = 'Spiral', path = SHAPES.jalebi(), pts = [], speed = 0.32, live = null, shown = 0, whole = true, dirty = true, last = 0, view = [0, 0, 20], scale = 20, slow = 0, hand = null, told = 0, down = null, fast = false;
const plural = (n, w) => `${n.toLocaleString('en')} ${w}${n === 1 ? '' : 's'}`;
function tell() { const q = loops(pts), n = q.left + q.right, t = n === 0 ? 'No loops. The thread follows the hand.' : q.left && q.right ? `${plural(n, 'loop')}, on both sides.` : `${plural(n, 'loop')}, all on one side.`; $('count').textContent = tube ? t : ''; pan.setAttribute('aria-label', `${name}, poured at ${$('sv').textContent} of the batter's speed. ${t}`); }
function again(animate) { live = null; hand = null; down = null; label(); hint(''); const len = path.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0), 0), v = Math.max(speed, len / LONGEST); pts = pour(path, v); tube?.load(pts); whole = !animate || still.matches; shown = whole ? pts.length / 4 : 0; clearTimeout(told); told = setTimeout(tell, animate && whole === false ? 0 : 200); heat = whole ? 1e9 : 0; dirty = true; }
function hint(t) { if ($('hint').textContent !== t) $('hint').textContent = t; }
function label() { $('sv').textContent = `${Math.round(speed * 100)}%`; $('speed').setAttribute('aria-valuetext', `${Math.round(speed * 100)} percent of the batter's speed`); }
$('speed').oninput = () => { speed = +$('speed').value; label(); again(false); };
for (const b of document.querySelectorAll('[data-shape]')) b.onclick = () => { path = SHAPES[b.dataset.shape](); name = b.textContent; press(b); again(true); };
function press(b) { for (const q of document.querySelectorAll('[data-shape]')) q.setAttribute('aria-pressed', q === b); }
$('again').onclick = () => again(true);
$('save').onclick = () => { paint(heat); pan.toBlob((b) => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'jalebi.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }); };

/* your hand */
const spot = (e) => { const r = pan.getBoundingClientRect(), d = pan.width / r.width; return [((e.clientX - r.left) * d - pan.width / 2) / view[2] + view[0], ((e.clientY - r.top) * d - pan.height / 2) / view[2] + view[1]]; };
/** Nothing is poured until the hand has moved a little or waited a little, so a stray tap does not wipe the plate. */
pan.addEventListener('pointerdown', (e) => { if (!tube || !e.isPrimary || e.button) return; pan.setPointerCapture(e.pointerId); down = { at: [e.clientX, e.clientY], p: spot(e), t: performance.now() }; });
pan.addEventListener('pointermove', (e) => { if (!e.isPrimary) return; if (live) hand = spot(e); else if (down) { down.last = spot(e); if (Math.hypot(e.clientX - down.at[0], e.clientY - down.at[1]) > 8) begin(); } });
function begin() { const p = down.p; live = new Pour(p[0], p[1]); live.path = [p]; live.fed = 0; live.old = { path, pts, name, shown }; hand = down.last ?? p; soft = [...p]; down = null; pts = live.out; tube.load(pts); whole = true; press(null); hint(''); $('count').textContent = ''; fast = false; dirty = true; }
const lift = (e) => { if (!e.isPrimary) return; down = null; if (!live) return; const l = live, t = tidy(l.path); live = null; hand = null; shown = pts.length / 4; whole = true; dirty = true;
  if (t.length > 4) { path = t; name = 'Your drawing'; const v = (t.length - 1) * 0.4 / Math.max(0.1, l.fed); speed = Math.min(1.1, Math.max(0.06, v)); $('speed').value = speed; label(); $('sv').textContent = v > 1.1 ? 'over 110%' : `about ${$('sv').textContent}`; tell(); hint(v > 0.95 ? 'Your hand was as fast as the batter, or faster. Go at half that speed to get loops.' : 'Now move the slider. Same drawing, steadier hand.'); }
  else if (l.s > 7) { path = l.old.path; name = 'A still hand'; $('sv').textContent = '0%'; tell(); hint('You held still, so it coiled in one place. Pour again brings the last shape back.'); name = l.old.name; }
  else { ({ path, pts, name, shown } = l.old); tube.load(pts); label(); tell(); heat = 1e9; } };
pan.addEventListener('pointerup', lift); pan.addEventListener('pointercancel', lift); pan.addEventListener('lostpointercapture', lift);

function paint(now = null) { const n = pts.length / 4, end = n ? pts[4 * n - 1] : 0; tube?.draw({ view, thick: THICK, now: now ?? 1e9, fry: FRY, paper: PAPER, upto: shown, pts }); return end; }
let heat = 0, soft = [0, 0];
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(0.05, Math.max(0, t - last) / 1000); last = t;
  if (down && t - down.t > 450) begin();
  if (live && live.s >= LONGEST) hint('The pan is full. Lift your hand.'); else if (live && hand) { const RATE = PACE / scale; live.fed += RATE * dt; const from = pts.length / 4; if (live.s < LONGEST) { const e = 1 - Math.exp(-dt / 0.07); soft = [soft[0] + (hand[0] - soft[0]) * e, soft[1] + (hand[1] - soft[1]) * e]; const step = Math.hypot(soft[0] - live.hx, soft[1] - live.hy) / (RATE * dt + 1e-6); live.v = (live.v ?? step) + (step - (live.v ?? step)) * (1 - Math.exp(-dt / 0.15)); $('sv').textContent = live.v > 1.1 ? 'over 110%' : `${Math.round(live.v * 100)}%`; $('speed').value = live.v; live.move(soft[0], soft[1], RATE * dt + 1e-6); const q = live.path.at(-1); if (Math.hypot(hand[0] - q[0], hand[1] - q[1]) > 0.15) live.path.push(hand); } tube.load(pts, from); shown = pts.length / 4; heat = live.s; dirty = true; }
  else if (!whole) { const n = pts.length / 4; shown = Math.min(n, shown + Math.max(2, Math.ceil(n * dt / 5))); heat = pts[4 * shown - 1]; if (shown === n) { whole = true; } dirty = true; }
  else if (heat < (pts.at(-1) || 0) + FRY) { heat += dt * 30; dirty = true; }
  if (!dirty) return; dirty = false; if (still.matches && !live) heat = 1e9; paint(heat);
}
function size() { const r = pan.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); pan.width = Math.max(1, Math.round(r.width * d)); pan.height = Math.max(1, Math.round(r.height * d)); view[2] = Math.min(pan.width, pan.height) / 31; scale = view[2] * r.width / pan.width; dirty = true; }
new ResizeObserver(size).observe(pan); size(); pan.addEventListener('gone', () => { $('sorry').hidden = false; $('sorry').textContent = 'The graphics card let go of the picture. It should come back by itself. If not, reload the page.'; }); pan.addEventListener('back', () => { $('sorry').hidden = true; tube.load(pts); dirty = true; });

/* the ladder of speeds */
const spare = document.createElement('canvas'), second = tube && syrup(spare), DARK = hex(getComputedStyle(document.documentElement).getPropertyValue('--dark').trim());
function ladder() { if (!second) return; for (const c of document.querySelectorAll('canvas[data-v]')) { const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) continue; c.width = spare.width = Math.round(r.width * d); c.height = spare.height = Math.round(r.height * d); const k = c.height / 5, half = c.width / k / 2, all = pour([[-300, 0], [half + 4, 0]], +c.dataset.v), out = []; for (let i = 0; i < all.length; i += 4) if (all[i] > -half - 4) out.push(all[i], all[i + 1], all[i + 2], all[i + 3]); second.load(out); second.draw({ view: [0, 0, k], thick: THICK, now: 1e9, fry: FRY, paper: DARK, pts: out }); c.getContext('2d').drawImage(spare, 0, 0); } }
new ResizeObserver(() => { clearTimeout(slow); slow = setTimeout(ladder, 150); }).observe($('ladder'));
$('speed').value = speed; if (!tube) $('save').disabled = true; label(); again(true); requestAnimationFrame(frame);

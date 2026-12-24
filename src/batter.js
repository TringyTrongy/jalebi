/**
 * A thread of batter falling from a moving hand.
 * The geometric model of Brun, Audoly, Ribe, Eaves and Lister (arXiv:1410.5382), with the hand moving instead of the belt.
 * Lengths are in coil radii, and the batter comes out at speed 1.
 */
export const B = 0.715, TRAIL = 0.6;
/** How sharply the thread bends where it lands: r is how far that is from under the hand, f the angle it lands at. */
export function bend(r, f) { const c = Math.cos(f); return Math.sqrt(r) * (1 + B * B * c / (1 - B * c) * r) * Math.sin(f); }
export class Pour {
  /** Starts under a hand at (x, y). `lean` breaks the tie between left and right. */
  constructor(x, y, lean = 1) { this.hx = x; this.hy = y; this.x = x + 0.4; this.y = y + 0.2 * lean; this.a = 1.2 * lean; this.s = 0; this.out = []; this.gap = 0; this.w = 1; this.put(1); }
  put(w) { this.out.push(this.x, this.y, w, this.s); }
  /** Move the hand in a straight line to (x, y) while `len` of batter would come out at rest. A hand faster than the batter stretches it thin, and a stretched thread pulls itself towards the hand (that part is mine, not the paper's). */
  move(x, y, len) {
    const dx = x - this.hx, dy = y - this.hy, d = Math.hypot(dx, dy), v = d / Math.max(len, 1e-9);
    if (v > 1 && d > 0.6) { const n = Math.ceil(d / 0.4), x1 = this.hx, y1 = this.hy; for (let i = 1; i <= n; i++) this.move(x1 + dx * i / n, y1 + dy * i / n, len / n); return; }
    // stretched just enough to stay about TRAIL behind the hand
    const pull = v > 1 ? Math.max(1, v * (1 + 0.3 * Math.max(-1, Math.min(1, Math.hypot(this.x - this.hx, this.y - this.hy) - TRAIL)))) : 1, total = len * pull, w = 1 / Math.sqrt(pull), tight = Math.min(3, Math.max(0, v - 1) * 40), x0 = this.hx, y0 = this.hy; let g = 0;
    while (g < total - 1e-9) {
      const r = Math.hypot(this.x - this.hx, this.y - this.hy), h = Math.min(total - g, 0.05, Math.max(0.003, 0.25 / (Math.sqrt(r) * (1 + 1.8 * r) + 1e-6))), at = (q) => [x0 + dx * q / total, y0 + dy * q / total];
      if (r > 4) this.a += 0.01; // a thread that runs away dead straight is balanced on a knife edge: tip it over
      const k = (px, py, a, q) => { const [ox, oy] = at(q), rx = px - ox, ry = py - oy; const f = a - Math.atan2(ry, rx); return bend(Math.hypot(rx, ry), f) + tight * Math.sin(f); };
      const m = this.a + k(this.x, this.y, this.a, g) * h / 2, mx = this.x + Math.cos(this.a) * h / 2, my = this.y + Math.sin(this.a) * h / 2;
      this.a += k(mx, my, m, g + h / 2) * h; this.x += Math.cos(m) * h; this.y += Math.sin(m) * h; g += h; this.s += h; this.gap += h; [this.hx, this.hy] = at(g);
      if (this.gap >= 0.12) { this.gap = 0; this.w += (w - this.w) * 0.4; this.put(this.w); }
    }
    this.hx = x; this.hy = y;
  }
}
/** Pours along a path of [x, y] points with the hand at a steady share `v` of the batter's speed. */
export function pour(path, v, lean = 1) { const p = new Pour(path[0][0], path[0][1], lean); for (let i = 1; i < path.length; i++) { const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); if (d > 0) p.move(path[i][0], path[i][1], d / v); } return p.out; }
/** Counts the loops on each side: places where the thread crosses itself within one turn of the coil. */
export function loops(out) {
  const n = out.length / 4; let left = 0, right = 0;
  for (let i = 0; i + 1 < n; i++) { const ax = out[4 * i], ay = out[4 * i + 1], bx = out[4 * i + 4] - ax, by = out[4 * i + 5] - ay;
    for (let j = i + 3; j + 1 < n && out[4 * j + 3] - out[4 * i + 3] < 6.35; j++) { const cx = out[4 * j] - ax, cy = out[4 * j + 1] - ay; if (cx * cx + cy * cy > 0.15) continue; const dx = out[4 * j + 4] - out[4 * j], dy = out[4 * j + 5] - out[4 * j + 1], D = bx * dy - by * dx; if (!D) continue; const t = (cx * dy - cy * dx) / D, u = (cx * by - cy * bx) / D; if (t >= 0 && t < 1 && u >= 0 && u < 1) { D > 0 ? left++ : right++; break; } } }
  return { left, right };
}
const T = Math.PI * 2;
/** Three shapes to start from. */
export const SHAPES = {
  jalebi: () => { const p = []; for (let a = 0; a <= T * 3.15; a += 0.05) { const r = 1.5 + a * 0.56; p.push([r * Math.cos(a), r * Math.sin(a)]); } return p; },
  ring: () => { const p = []; for (let a = 0; a <= T + 0.12; a += 0.04) p.push([9 * Math.cos(a - 1.6), 9 * Math.sin(a - 1.6)]); return p; },
  flower: () => { const p = []; for (let a = 0; a <= T + 0.05; a += 0.012) { const r = 8.2 + 3.6 * Math.cos(5 * a); p.push([r * Math.cos(a - 1.57), r * Math.sin(a - 1.57)]); } return p; },
};
/** Evens out a drawn line: small shakes go, points end up about `gap` apart. */
export function tidy(path, gap = 0.4) { if (path.length < 2) return path; let p = path; for (let k = 0; k < 2; k++) p = p.map((q, i) => (i && i < p.length - 1 ? [(p[i - 1][0] + 2 * q[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * q[1] + p[i + 1][1]) / 4] : q)); const out = [p[0]]; let need = gap; for (let i = 1; i < p.length; i++) { let [ax, ay] = p[i - 1]; const [bx, by] = p[i]; let d = Math.hypot(bx - ax, by - ay); while (d >= need) { const t = need / d; ax += (bx - ax) * t; ay += (by - ay) * t; out.push([ax, ay]); d -= need; need = gap; } need -= d; } return out; }

/** Draws the thread as one glossy tube, in the order it was poured, so later loops lie on top of earlier ones. */
const VS = `#version 300 es
in vec4 a; in vec4 b; uniform vec3 view; uniform vec2 size, push; uniform float thick; out float u, s; out vec2 n; out float w;
void main(){ n=a.zw; u=b.x*1.7; s=b.z; w=b.y; vec2 p=a.xy+n*u*thick*b.y+push*thick; vec2 q=(p-view.xy)*view.z/size*2.; gl_Position=vec4(q.x,-q.y,0,1); }`;
const FS = `#version 300 es
precision highp float; float easeDown(float a, float b, float x){ return 1. - smoothstep(b, a, x); } in float u, s, w; in vec2 n; uniform float now, fry; uniform int pass; uniform vec3 paper; out vec4 o;
void main(){ float e=abs(u);
 if(pass==0){ float k=easeDown(1.7,.3,e)*.62; o=vec4(mix(paper,paper*vec3(.42,.2,.42),k),1); return; }
 float aa=max(fwidth(u),.001); float body=1.-smoothstep(1.-aa,1.+aa,e); vec2 L2=normalize(vec2(-.5,-.75));
 if(e>1.+aa){ float side=dot(n*sign(u),L2); float k=easeDown(1.7,.9,e)*(.52-.3*side); o=vec4(vec3(.38,.07,.03)*k*0.,k); o.rgb=vec3(.42,.06,.02)*k; return; }
 float c=clamp(u,-1.,1.), h=sqrt(max(0.,1.-c*c)); vec3 N=vec3(n*c,h), L=normalize(vec3(-.5,-.75,.95)); float age=fry>0.?clamp((now-s)/fry,0.,1.):1.;
 float grain=.5+.5*sin(s*1.7+sin(s*.61)*2.); vec3 raw=vec3(1.,.87,.6), gold=vec3(1.,.64,.1), done=mix(vec3(1.,.47,.015),vec3(.97,.38,.0),grain*.7);
 vec3 col=age<.45?mix(raw,gold,age/.45):mix(gold,done,(age-.45)/.55); float d=max(dot(N,L),0.); vec3 deep=col*vec3(.72,.4,.3);
 vec3 lit=mix(deep,col*1.06,smoothstep(.0,.85,d)); lit+=vec3(1.,.55,.1)*.16*pow(h,3.)*age; vec3 H=normalize(L+vec3(0,0,1)); float g=pow(max(dot(N,H),0.),90.); float g2=pow(max(dot(N,normalize(vec3(.55,.6,1.))),0.),40.);
 lit+=vec3(1.,.96,.85)*(g*(.35+.65*age)+g2*.16*age); o=vec4(lit*body,body); if(body<1.) o=vec4(lit*body+vec3(.42,.06,.02)*.5*(1.-body),body+.5*(1.-body)); }`;
export function syrup(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false }); if (!gl) return null; let P, U, buf, ends, count = 0, room = 0, sent = 0;
  const setup = () => { P = gl.createProgram(); for (const [t, c] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const q = gl.createShader(t); gl.shaderSource(q, c); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(q)); gl.attachShader(P, q); } gl.bindAttribLocation(P, 0, 'a'); gl.bindAttribLocation(P, 1, 'b'); gl.linkProgram(P); U = {}; for (const k of ['view', 'size', 'push', 'thick', 'now', 'fry', 'pass', 'paper']) U[k] = gl.getUniformLocation(P, k); buf = gl.createBuffer(); ends = gl.createBuffer(); room = 0; count = 0; sent = 0; };
  setup(); canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); canvas.dispatchEvent(new Event('gone')); }); canvas.addEventListener('webglcontextrestored', () => { setup(); canvas.dispatchEvent(new Event('back')); });
  /** Points are x, y, width, length along the thread. `from` is the first point that changed. */
  const load = (pts, from = 0) => { const n = pts.length / 4; gl.bindBuffer(gl.ARRAY_BUFFER, buf); if (n > room || from === 0) { room = Math.max(n, 4096) * (from ? 2 : 1); gl.bufferData(gl.ARRAY_BUFFER, room * 64, gl.DYNAMIC_DRAW); from = 0; } from = Math.max(0, Math.min(from, sent) - 8); if (n > from) { const f = new Float32Array((n - from) * 16); for (let i = from; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); let dx = pts[4 * b] - pts[4 * a], dy = pts[4 * b + 1] - pts[4 * a + 1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const s = pts[4 * i + 3], w = pts[4 * i + 2]; for (let k = 0; k < 2; k++) f.set([pts[4 * i], pts[4 * i + 1], -dy, dx, k ? 1 : -1, w, s, 0], (i - from) * 16 + k * 8); } gl.bufferSubData(gl.ARRAY_BUFFER, from * 64, f); } count = n; sent = n; };
  /** A round end: a few slices of a half circle, beyond point i in the direction the thread points there. */
  const cap = (pts, i, j, thick) => { let dx = pts[4 * i] - pts[4 * j], dy = pts[4 * i + 1] - pts[4 * j + 1]; const l = Math.hypot(dx, dy) || 1, f = [], flip = i < j; dx /= l; dy /= l; for (let k = 0; k <= 10; k++) { const q = (flip ? 10 - k : k) / 10 * Math.PI / 2, w = pts[4 * i + 2], out = Math.sin(q) * thick * w, nx = flip ? dy : -dy, ny = flip ? -dx : dx; for (const u of [-1, 1]) f.push(pts[4 * i] + dx * out, pts[4 * i + 1] + dy * out, nx, ny, u, w * Math.max(0.02, Math.cos(q)), pts[4 * i + 3], 0); } return f; };
  const draw = ({ view, thick, now, fry, paper, upto, pts }) => { const W = canvas.width, H = canvas.height; gl.viewport(0, 0, W, H); gl.clearColor(...paper, 1); gl.clear(gl.COLOR_BUFFER_BIT); if (count < 2) return; gl.useProgram(P); gl.uniform3f(U.view, ...view); gl.uniform2f(U.size, W, H); gl.uniform1f(U.thick, thick); gl.uniform1f(U.now, now); gl.uniform1f(U.fry, fry); gl.uniform3f(U.paper, ...paper); gl.enable(gl.BLEND);
    const n = Math.max(2, Math.min(count, upto ?? count)); gl.bindBuffer(gl.ARRAY_BUFFER, ends); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([...cap(pts, 0, 1, thick), ...cap(pts, n - 1, n - 2, thick)]), gl.DYNAMIC_DRAW);
    const strip = (b, from, many) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); for (const q of [0, 1]) { gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 4, gl.FLOAT, false, 32, q * 16); } gl.drawArrays(gl.TRIANGLE_STRIP, from, many); }, all = () => { strip(ends, 0, 22); strip(buf, 0, 2 * n); strip(ends, 22, 22); };
    gl.uniform1i(U.pass, 0); gl.uniform2f(U.push, 0.55, 0.8); gl.blendEquation(gl.MIN); all(); gl.uniform1i(U.pass, 1); gl.uniform2f(U.push, 0, 0); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); all(); };
  return { load, draw };
}

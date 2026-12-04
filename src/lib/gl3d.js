// Dependency-free WebGL renderer + procedural tractor (schematic, model-agnostic). Units ~ metres. x = forward, y = up, z = lateral.
export const PART_IDS = ['engine', 'cooling', 'fuel', 'clutch', 'trans', 'final', 'pto', 'hitch', 'drawbar', 'hyd', 'steer', 'cab']
export const ANCHOR = { engine: [1.15, 1.95, 0], cooling: [2.14, 1.12, 0], fuel: [0.28, 1.88, 0], clutch: [0.38, 1.0, 0.38], trans: [-0.4, 1.02, 0.34], final: [-0.65, 0.9, 1.34], pto: [-1.78, 0.92, 0], hitch: [-1.95, 0.6, 0.5], drawbar: [-2.12, 0.38, 0], hyd: [-1.2, 1.6, 0], steer: [1.5, 0.55, 0.96], cab: [-0.47, 3.0, 0] }
const INTERNAL = new Set(['engine', 'clutch']), TAU = Math.PI * 2
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
const cp = (w, e) => Math.sign(Math.cos(w)) * Math.abs(Math.cos(w)) ** e, sp = (w, e) => Math.sign(Math.sin(w)) * Math.abs(Math.sin(w)) ** e

class Mesh { constructor() { this.v = []; this.t = [] } vert(p, n, c, id, m) { this.v.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], id, m) } }
let solid, shell, glass, ground, T, IDS = PART_IDS
const fresh = () => { solid = new Mesh(); shell = new Mesh(); glass = new Mesh(); ground = new Mesh(); T = solid }
const pid = id => IDS.indexOf(id) + 1

function grid(fn, nu, nv, id, col, mat, nfn) {
  const base = T.v.length / 11, I = pid(id)
  for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
    const u = a / nu, v = b / nv; let n
    if (nfn) n = nfn(u, v); else { const e = 1e-3; n = norm(cross(sub(fn(Math.min(1, u + e), v), fn(Math.max(0, u - e), v)), sub(fn(u, Math.min(1, v + e)), fn(u, Math.max(0, v - e))))) }
    T.vert(fn(u, v), n, col, I, mat)
  }
  for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const i = base + a * (nv + 1) + b; T.t.push(i, i + nv + 1, i + 1, i + 1, i + nv + 1, i + nv + 2) }
}
// rounded box / ellipsoid (superellipsoid); e=1 ellipsoid, e~0.25 soft box. tf deforms local points.
const sq = (id, c, h, e, col, mat, tf) => grid((u, v) => { const t = (u - .5) * Math.PI, f = (v - .5) * TAU; let p = [h[0] * cp(t, e) * cp(f, e), h[1] * sp(t, e), h[2] * cp(t, e) * sp(f, e)]; if (tf) p = tf(p); return add(c, p) }, 26, 40, id, col, mat,
  (u, v) => { const t = (u - .5) * Math.PI, f = (v - .5) * TAU; return norm([cp(t, 2 - e) * cp(f, 2 - e) / h[0], sp(t, 2 - e) / h[1], cp(t, 2 - e) * sp(f, 2 - e) / h[2]]) })
function box(id, c, h, col, mat) {
  const I = pid(id)
  for (const [ax, sg] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) {
    const u = (ax + 1) % 3, w = (ax + 2) % 3, base = T.v.length / 11
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = [0, 0, 0], n = [0, 0, 0]; p[ax] = sg * h[ax]; p[u] = a * h[u]; p[w] = b * h[w]; n[ax] = sg; T.vert(add(c, p), n, col, I, mat) }
    T.t.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }
}
// surface of revolution around axis A->B; prof = [[distance along axis, radius], ...]; crease angle > ~45deg stays sharp.
function lathe(id, A, B, prof, col, mat, n = 32) {
  const ax = norm(sub(B, A)), e1 = norm(cross(ax, Math.abs(ax[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), e2 = cross(ax, e1), I = pid(id), S = []
  for (let k = 0; k < prof.length - 1; k++) { const dt = prof[k + 1][0] - prof[k][0], dr = prof[k + 1][1] - prof[k][1], m = Math.hypot(dt, dr); if (m > 1e-6) S.push({ a: prof[k], b: prof[k + 1], n: [dr / m, -dt / m] }) }
  const sm = (p, q) => { if (p[0] * q[0] + p[1] * q[1] < .7) return null; const s = [p[0] + q[0], p[1] + q[1]], l = Math.hypot(...s); return [s[0] / l, s[1] / l] }
  S.forEach((s, k) => {
    const n0 = (k > 0 && sm(S[k - 1].n, s.n)) || s.n, n1 = (k < S.length - 1 && sm(s.n, S[k + 1].n)) || s.n, base = T.v.length / 11
    for (const [pt, nn] of [[s.a, n0], [s.b, n1]]) for (let j = 0; j <= n; j++) {
      const a = j / n * TAU, c = Math.cos(a), si = Math.sin(a), rd = [c * e1[0] + si * e2[0], c * e1[1] + si * e2[1], c * e1[2] + si * e2[2]]
      T.vert(add(add(A, mul(ax, pt[0])), mul(rd, pt[1])), add(mul(ax, nn[0]), mul(rd, nn[1])), col, I, mat)
    }
    for (let j = 0; j < n; j++) { const i = base + j; T.t.push(i, i + n + 1, i + 1, i + 1, i + n + 1, i + n + 2) }
  })
}
const rod = (id, A, B, r, col, mat, n = 18) => { const L = Math.hypot(...sub(B, A)); lathe(id, A, B, [[0, 0], [0, r], [L, r], [L, 0]], col, mat, n) }
function torus(id, C, ax, R, r, col, mat) {
  const a = norm(ax), e1 = norm(cross(a, Math.abs(a[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), e2 = cross(a, e1)
  grid((u, v) => { const A = u * TAU, B = v * TAU, rr = R + r * Math.cos(B); return add(C, add(add(mul(e1, rr * Math.cos(A)), mul(e2, rr * Math.sin(A))), mul(a, r * Math.sin(B)))) }, 36, 12, id, col, mat)
}
function fender(id, cx, cy, cz, R, hw, col) { grid((u, v) => { const th = .35 + u * 2.7, t = (v - .5) * 2, rr = R * 1.11 - .12 * t ** 4; return [cx + rr * Math.cos(th), cy + rr * Math.sin(th), cz + t * hw] }, 36, 14, id, col, 1) }

const K = { paint: hex('#B3261E'), roof: hex('#E8EDF1'), dark: hex('#1d252c'), steel: hex('#A9B5BF'), rubber: hex('#14181c'), rim: hex('#E3A800'), lamp: hex('#FFF1C4'), amber: hex('#FFA31A'),
  engine: hex('#F0B323'), head: hex('#C98F00'), cooling: hex('#7B8B99'), fuel: hex('#E0592A'), clutch: hex('#9AA7B2'), trans: hex('#5E6C78'), final: hex('#3B4650'), pto: hex('#EEF2F5'), hitch: hex('#1E5A8A'), drawbar: hex('#8FA5B8'), hyd: hex('#2E8B57'), cabf: hex('#16222d') }

function wheel(id, cx, cy, cz, R, w, nl, lr, side) {
  const A = [cx, cy, cz - w / 2], B = [cx, cy, cz + w / 2], half = [[0, .58], [.03, .66], [.02, .82], [.1, .94], [.28, .99], [.5, 1]]
  const tp = [...half, ...half.slice(0, -1).reverse().map(([t, r]) => [1 - t, r])].map(([t, r]) => [t * w, r * R])
  lathe(id, A, B, tp, K.rubber, 0, 44)
  lathe(id, A, B, [[0, 0], [0, .5 * R], [.1 * w, .575 * R], [.9 * w, .575 * R], [w, .5 * R], [w, 0]], K.rim, 2, 40)
  rod(id, [cx, cy, cz - w / 2 - .05], [cx, cy, cz + w / 2 + .05], .17 * R, K.steel, 2, 24)
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, y = cy + .3 * R * Math.sin(a), x = cx + .3 * R * Math.cos(a), z0 = cz + side * (w / 2 + .01); rod(id, [x, y, z0], [x, y, z0 + side * .045], .02 * R + .004, K.dark, 2, 8) }
  for (let i = 0; i < nl; i++) { const th = i / nl * TAU, p = (t, rr, z) => [cx + rr * Math.cos(t), cy + rr * Math.sin(t), z]; for (const s of [-1, 1]) rod(id, p(th, R * .995, cz), p(th - .17, R * .975, cz + s * w * .43), lr, K.rubber, 0, 6) }
}
function buildTractor() {
  T = solid
  // drivetrain, visible chassis
  sq('trans', [-0.4, 1.02, 0], [.62, .36, .33], .3, K.trans, 2); lathe('clutch', [.12, 1.02, 0], [.7, 1.02, 0], [[0, 0], [0, .3], [.08, .37], [.5, .37], [.58, .32], [.58, 0]], K.clutch, 2, 36)
  sq('engine', [1.2, 1, 0], [.52, .34, .3], .3, K.engine, 2); sq('engine', [1.2, 1.42, 0], [.48, .1, .26], .2, K.head, 2)
  box('cooling', [1.9, 1.05, 0], [.07, .4, .34], K.cooling, 2); lathe('cooling', [1.72, 1.05, 0], [1.9, 1.05, 0], [[0, .4], [0, .43], [.12, .43], [.12, .4]], K.dark, 0, 36)
  sq('fuel', [.28, 1.5, 0], [.22, .28, .34], .3, K.fuel, 1)
  rod('final', [-.65, .9, -.93], [-.65, .9, .93], .15, K.final, 2); for (const s of [-1, 1]) rod('final', [-.65, .9, s * .6], [-.65, .9, s * .84], .24, K.final, 2)
  wheel('final', -.65, .9, 1.05, .9, .44, 26, .028, 1); wheel('final', -.65, .9, -1.05, .9, .44, 26, .028, -1)
  fender('final', -.65, .9, 1.05, .9, .34, K.paint); fender('final', -.65, .9, -1.05, .9, .34, K.paint)
  rod('steer', [1.5, .55, -.7], [1.5, .55, .7], .07, K.dark, 2); sq('steer', [1.5, .62, 0], [.18, .12, .2], .3, K.dark, 2); box('steer', [2.1, .62, 0], [.1, .12, .36], K.dark, 0)
  for (const s of [-1, 1]) { wheel('steer', 1.5, .55, s * .78, .55, .3, 18, .02, s); rod('steer', [1.38, .5, s * .2], [1.38, .5, s * .62], .03, K.steel, 2) }
  // grille + lamps + exhaust
  box('cooling', [2.04, 1.12, 0], [.035, .36, .3], K.dark, 0); for (let i = 0; i < 7; i++) box('cooling', [2.075, .85 + i * .085, 0], [.012, .02, .28], K.steel, 2)
  for (const s of [-1, 1]) sq('cooling', [2.03, 1.42, s * .27], [.04, .07, .07], 1, K.lamp, 3)
  rod('engine', [1.45, 1.55, .2], [1.45, 2.35, .2], .045, K.dark, 2); rod('engine', [1.45, 2.35, .2], [1.45, 2.4, .2], .06, K.dark, 2)
  // PTO, hydraulics, three-point hitch, drawbar
  rod('pto', [-1, .92, 0], [-1.75, .92, 0], .04, K.pto, 2); lathe('pto', [-.98, .92, 0], [-1.2, .92, 0], [[0, 0], [0, .11], [.22, .07], [.22, 0]], K.pto, 1, 24)
  sq('hyd', [-1.2, 1.32, 0], [.28, .2, .4], .3, K.hyd, 1)
  for (const s of [-1, 1]) { rod('hitch', [-1.3, 1.42, s * .46], [-1.75, 1.2, s * .46], .04, K.hitch, 2); rod('hitch', [-1.75, 1.2, s * .46], [-1.6, .6, s * .5], .025, K.steel, 2); rod('hitch', [-.95, .6, s * .3], [-1.95, .58, s * .55], .035, K.hitch, 2); sq('hitch', [-1.95, .58, s * .55], [.05, .05, .05], 1, K.steel, 2) }
  rod('hitch', [-1.25, 1.45, 0], [-1.95, 1, 0], .035, K.hitch, 2); box('drawbar', [-1.55, .38, 0], [.55, .03, .07], K.drawbar, 2)
  // operator station: ROPS frame, roof, seat, wheel, mirrors, beacon
  box('cab', [-.45, 1.42, 0], [.55, .03, .52], K.cabf, 0)
  for (const s of [-1, 1]) { rod('cab', [.08, 1.45, s * .52], [0, 2.72, s * .5], .035, K.cabf, 2, 10); rod('cab', [-.95, 1.45, s * .52], [-.97, 2.72, s * .52], .035, K.cabf, 2, 10); rod('cab', [.2, 2.3, s * .55], [.2, 2.3, s * .85], .018, K.dark, 2, 8); box('cab', [.2, 2.3, s * .88], [.02, .14, .06], K.dark, 2); box('cab', [.12, 2.78, s * .35], [.03, .025, .07], K.lamp, 3) }
  sq('cab', [-.47, 2.76, 0], [.62, .05, .56], .2, K.roof, 1); sq('cab', [-.47, 2.86, 0], [.05, .05, .05], 1, K.amber, 3)
  sq('cab', [-.55, 1.58, 0], [.2, .06, .2], .35, K.dark, 0); sq('cab', [-.72, 1.82, 0], [.05, .24, .2], .35, K.dark, 0)
  rod('cab', [-.05, 1.5, 0], [-.2, 1.9, 0], .03, K.dark, 2, 10); torus('cab', [-.2, 1.9, 0], [-.15, .4, 0], .15, .02, K.dark, 0)
  // glass
  T = glass; box('cab', [.04, 2.1, 0], [.008, .62, .5], K.steel, 2); box('cab', [-.96, 2.1, 0], [.008, .62, .5], K.steel, 2); for (const s of [-1, 1]) box('cab', [-.46, 2.1, s * .52], [.5, .62, .008], K.steel, 2)
  // hood: shell that fades in X-ray mode
  T = shell; sq('engine', [1.25, 1.25, 0], [.8, .5, .4], .28, K.paint, 1, p => { p[2] *= 1 - .14 * Math.max(0, p[1] / .5); p[1] -= .12 * Math.max(0, p[0] / .8 - .2); return p })
}

// ---- Extra workshop models (procedural, teaching-scale; not specific brands) ----
const K2 = { chrome: hex('#E6ECF1'), steel2: hex('#C9D2DA'), brass: hex('#D9A441'), oil: hex('#E8A317'), blue: hex('#1E5A8A'), red: hex('#B3261E'), dark: hex('#1d252c'), steel: hex('#9AA7B2'), white: hex('#FFF8E0') }
function bPlough() {
  rod('beam', [-.95, .95, 0], [.85, .95, 0], .05, K2.dark, 2); rod('beam', [.75, .95, -.15], [1, .95, 0], .03, K2.dark, 2); rod('beam', [-.95, .95, 0], [-1.15, 1.3, .15], .025, K2.dark, 2); rod('beam', [.1, .95, 0], [.1, .2, .02], .04, K2.dark, 2)
  sq('share', [.2, .07, .07], [.32, .025, .15], .4, K2.steel, 2); box('landside', [.1, .2, -.05], [.4, .2, .012], K2.dark, 0)
  grid((u, v) => [-.05 + u * .75, .1 + v * .5, .04 + (.06 + .3 * v ** 1.3) * (.35 + .65 * u)], 22, 16, 'moldboard', K2.steel2, 2)
  rod('coulter', [.6, .95, 0], [.6, .4, 0], .03, K2.dark, 2); lathe('coulter', [.6, .4, -.015], [.6, .4, .015], [[0, 0], [0, .22], [.03, .22], [.03, 0]], K2.steel2, 2, 40)
  rod('wheel', [-.75, .95, -.05], [-.75, .2, -.42], .03, K2.dark, 2); wheel('wheel', -.75, .2, -.42, .2, .1, 0, .01, -1)
}
function bHarrow() {
  for (const x of [.5, -.25]) rod('frame', [x, .75, -1.15], [x, .75, 1.15], .05, K2.dark, 2)
  for (const s of [-1, 1]) {
    rod('frame', [.5, .75, s * 1.1], [-.25, .75, s * 1.1], .04, K2.dark, 2); rod('hitch', [.5, .75, s * .7], [1.3, .8, 0], .035, K2.blue, 2)
    const A = [.38, .36, s * .05], B = [-.25, .36, s * 1.1], d = norm(sub(B, A)), L = Math.hypot(...sub(B, A)); rod('gang', A, B, .03, K2.dark, 2)
    for (const t of [.1, .95]) { const Q = add(A, mul(d, t * L)); rod('gang', Q, [t < .5 ? .5 : -.25, .75, Q[2]], .02, K2.dark, 2) }
    for (let i = 0; i < 6; i++) { const P = add(A, mul(d, .1 + i * .19)), R = .3, pr = []; for (let k = 0; k <= 8; k++) pr.push([.06 * (k / 8) ** 2, R * k / 8]); for (let k = 8; k >= 0; k--) pr.push([.06 * (k / 8) ** 2 + .012, R * k / 8]); lathe('discs', P, add(P, d), pr, K2.steel, 2, 36) }
  }
  sq('hitch', [1.3, .8, 0], [.05, .05, .05], 1, K2.dark, 2)
}
function bCylinder() {
  const y = .8; lathe('piston', [.1, y, 0], [.26, y, 0], [[0, 0], [0, .13], [.16, .13], [.16, 0]], K2.steel, 2, 36); for (const x of [.12, .22]) lathe('piston', [x, y, 0], [x + .015, y, 0], [[0, 0], [0, .14], [.015, .14], [.015, 0]], K2.dark, 0, 36)
  rod('rod', [.26, y, 0], [1.38, y, 0], .05, K2.chrome, 2, 28); torus('rod', [1.45, y, 0], [0, 0, 1], .07, .025, K2.dark, 2)
  for (const x of [-.66, .54]) lathe('cap', [x, y, 0], [x + .12, y, 0], [[0, 0], [0, .17], [.12, .17], [.12, 0]], K2.dark, 2, 36); torus('cap', [-.78, y, 0], [0, 0, 1], .07, .025, K2.dark, 2)
  for (const x of [-.45, .45]) { rod('port', [x, y + .14, 0], [x, y + .3, 0], .03, K2.brass, 2); lathe('port', [x, y + .3, 0], [x, y + .36, 0], [[0, 0], [0, .05], [.06, .05], [.06, 0]], K2.brass, 2, 6) }
  lathe('fluid', [-.54, y, 0], [.1, y, 0], [[0, 0], [0, .125], [.64, .125], [.64, 0]], K2.oil, 1, 36)
  T = glass; lathe('barrel', [-.54, y, 0], [.54, y, 0], [[0, .14], [1.08, .14]], K2.steel, 2, 44)
}
function bBearing() {
  const y = .6; lathe('outer', [0, y, 0], [0, y, .2], [[0, .46], [0, .52], [.2, .52], [.2, .46], [.15, .435], [.05, .435], [0, .46]], K2.steel2, 2, 56)
  lathe('inner', [0, y, 0], [0, y, .2], [[0, .18], [0, .29], [.05, .265], [.15, .265], [.2, .29], [.2, .18], [0, .18]], K2.chrome, 2, 48)
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; sq('balls', [.355 * Math.cos(a), y + .355 * Math.sin(a), .1], [.09, .09, .09], 1, K2.chrome, 2) }
  for (const z of [.04, .16]) torus('cage', [0, y, z], [0, 0, 1], .355, .018, K2.brass, 2)
}
function bCaliper() {
  box('scale', [0, .5, 0], [.85, .055, .008], K2.steel2, 2); for (let i = 0; i <= 40; i++) box('scale', [-.8 + i * .04, .54, .0095], [.002, i % 5 ? .012 : .022, .001], K2.dark, 0)
  box('jaw', [-.82, .3, 0], [.03, .25, .008], K2.steel2, 2); box('jaw', [-.82, .62, 0], [.025, .07, .008], K2.steel2, 2)
  box('slider', [-.3, .5, 0], [.2, .09, .02], K2.steel, 2); box('slider', [-.48, .3, 0], [.03, .25, .008], K2.steel, 2); box('slider', [-.47, .64, 0], [.025, .07, .008], K2.steel, 2)
  for (let i = 0; i < 11; i++) box('vernier', [-.46 + i * .036, .53, .0215], [.0015, i % 5 ? .012 : .02, .001], K2.dark, 0)
  lathe('lock', [-.3, .59, 0], [-.3, .68, 0], [[0, 0], [0, .04], [.09, .04], [.09, 0]], K2.dark, 2, 20); box('depth', [.34, .5, -.012], [.64, .012, .004], K2.dark, 2)
}
function bTorque() {
  const y = .5; lathe('grip', [.3, y, 0], [1.05, y, 0], [[0, 0], [0, .055], [.75, .064], [.75, 0]], K2.red, 0, 32); lathe('dial', [1.05, y, 0], [1.12, y, 0], [[0, 0], [0, .065], [.07, .05], [.07, 0]], K2.dark, 2, 24)
  lathe('body', [-.8, y, 0], [.3, y, 0], [[0, 0], [0, .04], [1.1, .04], [1.1, 0]], K2.chrome, 2, 28); box('dial', [-.2, y + .045, 0], [.25, .006, .03], K2.dark, 0); for (let i = 0; i < 11; i++) box('dial', [-.4 + i * .04, y + .052, 0], [.002, .001, .02], K2.white, 3)
  rod('head', [-.8, y, 0], [-.9, y, 0], .05, K2.chrome, 2); lathe('head', [-.95, y, -.07], [-.95, y, .07], [[0, 0], [0, .14], [.14, .14], [.14, 0]], K2.chrome, 2, 36); box('drive', [-.95, y, .1], [.045, .045, .03], K2.steel, 2)
}
function bHitch() {
  box('body', [-.45, .85, 0], [.45, .5, .6], K2.dark, 0); lathe('body', [-.05, .62, 0], [.2, .62, 0], [[0, 0], [0, .06], [.25, .06], [.25, 0]], K2.chrome, 2, 16)
  for (const s of [-1, 1]) {
    rod('lower', [0, .45, s * .45], [1.4, .45, s * .55], .05, K2.steel, 2, 16); torus('lower', [1.4, .45, s * .55], [0, 0, 1], .07, .022, K2.dark, 2)
    rod('lift', [-.1, 1.3, s * .55], [.4, 1.25, s * .55], .045, K2.brass, 2, 12); rod('lift', [.4, 1.25, s * .55], [.6, .47, s * .5], .03, K2.chrome, 2, 10)
    rod('chain', [.8, .45, s * .52], [.15, .2, s * .8], .018, K2.dark, 2, 6)
  }
  rod('top', [-.1, 1.7, 0], [1.3, 1.3, 0], .04, K2.red, 2, 14); box('top', [-.12, 1.55, 0], [.05, .2, .05], K2.dark, 2)
  box('frame', [1.5, .85, 0], [.05, .5, .65], K2.blue, 2); rod('frame', [1.5, 1.3, -.5], [1.5, 1.3, .5], .03, K2.blue, 2, 10)
}
// Spur-gear pair: 8-tooth pinion (input) drives 16-tooth gear (output) => 2:1 reduction (teaching geometry, teeth are simplified).
function bGears() {
  const g = (id, cx, n, r, c, ph) => { lathe(id, [cx, .8, -.07], [cx, .8, .07], [[0, 0], [0, r], [.14, r], [.14, 0]], c, 2, 44); for (let i = 0; i < n; i++) { const a = 2 * Math.PI * (i + ph) / n, x = cx + r * Math.cos(a), y = .8 + r * Math.sin(a); rod(id, [x, y, -.07], [x, y, .07], .03, c, 2, 6) } }
  g('gear', -.5, 16, .48, K2.steel2, 0); g('pinion', .22, 8, .24, K2.brass, .5)
  rod('shin', [.22, .8, -.35], [.22, .8, .35], .045, K2.chrome, 2, 14); rod('shout', [-.5, .8, -.35], [-.5, .8, .35], .06, K2.chrome, 2, 14)
}
function bSprayer() {
  box('frame', [0, .55, 0], [.65, .04, .3], K2.dark, 2); for (const s of [-1, 1]) torus('frame', [-.3, .32, s * .45], [0, 0, 1], .28, .08, K2.dark, 0)
  lathe('tank', [-.5, .98, 0], [.5, .98, 0], [[0, 0], [0, .38], [1, .38], [1, 0]], K2.blue, 2, 40); rod('tank', [0, 1.36, 0], [0, 1.5, 0], .04, K2.dark, 2, 10)
  lathe('pump', [.15, .68, .15], [.4, .68, .15], [[0, 0], [0, .09], [.25, .09], [.25, 0]], K2.brass, 2, 20); rod('pump', [.28, .68, .15], [.28, .85, .15], .02, K2.dark, 2, 8)
  rod('boom', [-.8, .8, -1.9], [-.8, .8, 1.9], .028, K2.steel, 2, 10); rod('boom', [-.2, .85, 0], [-.8, .8, 0], .04, K2.steel, 2, 10)
  for (let i = -4; i <= 4; i++) { const z = i * .42; rod('nozzle', [-.8, .8, z], [-.8, .64, z], .014, K2.brass, 2, 6) }
  T = glass; for (let i = -4; i <= 4; i++) { const z = i * .42; lathe('nozzle', [-.8, .64, z], [-.8, .12, z], [[0, 0], [.52, .22]], K2.blue, 1, 12) }
}
const MODELS = {
  tractor: { ids: PART_IDS, anchors: ANCHOR, target: [0, 1.1, 0], dist: 7.4, sh: [2.7, 1.55], build: buildTractor },
  plough: { ids: ['beam', 'share', 'moldboard', 'landside', 'coulter', 'wheel'], anchors: { beam: [-.3, 1.05, 0], share: [.4, .1, .17], moldboard: [.4, .35, .3], landside: [.1, .22, -.1], coulter: [.6, .6, 0], wheel: [-.75, .45, -.5] }, target: [0, .5, .05], dist: 2.4, sh: [1.1, .7], build: bPlough },
  harrow: { ids: ['frame', 'discs', 'gang', 'hitch'], anchors: { frame: [.5, .85, .9], discs: [.08, .68, .55], gang: [-.28, .3, 1.12], hitch: [1.3, .92, 0] }, target: [.2, .4, 0], dist: 3.3, sh: [1.6, 1.3], build: bHarrow },
  cylinder: { ids: ['barrel', 'piston', 'rod', 'cap', 'port', 'fluid'], anchors: { barrel: [-.1, .98, 0], piston: [.18, .8, .15], rod: [1, .88, 0], cap: [-.6, .6, 0], port: [-.45, 1.2, 0], fluid: [-.3, .72, .13] }, target: [.35, .8, 0], dist: 3.0, sh: [1.6, .5], build: bCylinder },
  bearing: { ids: ['outer', 'inner', 'balls', 'cage'], anchors: { outer: [0, 1.14, .1], inner: [0, .86, .2], balls: [.355, .6, .2], cage: [-.355, .6, .17] }, target: [0, .6, .1], dist: 1.8, sh: [.7, .7], build: bBearing },
  hitch: { ids: ['body', 'lift', 'lower', 'top', 'chain', 'frame'], anchors: { body: [-.45, 1.45, .3], lift: [.2, 1.45, .6], lower: [.9, .55, .6], top: [.65, 1.6, 0], chain: [.45, .38, .75], frame: [1.5, 1.5, .3] }, target: [.6, .85, 0], dist: 3.6, sh: [1.8, 1.1], build: bHitch },
  gears: { ids: ['pinion', 'gear', 'shin', 'shout'], anchors: { pinion: [.22, 1.12, .1], gear: [-.5, 1.35, .1], shin: [.22, .8, .38], shout: [-.5, .8, .38] }, target: [-.15, .8, 0], dist: 2.6, sh: [1.4, .9], build: bGears },
  sprayer: { ids: ['tank', 'pump', 'boom', 'nozzle', 'frame'], anchors: { tank: [0, 1.52, .1], pump: [.28, .9, .15], boom: [-.8, .95, 1.3], nozzle: [-.8, .4, .84], frame: [.3, .45, .5] }, target: [-.2, .75, 0], dist: 5, sh: [2.3, 1.7], build: bSprayer },
  caliper: { ids: ['jaw', 'slider', 'scale', 'vernier', 'depth', 'lock'], anchors: { jaw: [-.82, .1, .02], slider: [-.3, .4, .03], scale: [.4, .6, .02], vernier: [-.3, .56, .03], depth: [.97, .5, 0], lock: [-.3, .72, 0] }, target: [.05, .45, 0], dist: 2.3, sh: [1.1, .35], build: bCaliper },
  torque: { ids: ['grip', 'body', 'head', 'drive', 'dial'], anchors: { grip: [.65, .58, 0], body: [-.45, .56, 0], head: [-.95, .68, 0], drive: [-.95, .56, .12], dial: [-.2, .58, 0] }, target: [.05, .5, 0], dist: 2.5, sh: [1.2, .3], build: bTorque },
}
export const MODEL_KEYS = Object.keys(MODELS)
const cache = {}
function addGround() { T = ground; for (const [x, z] of [[-9, -9], [9, -9], [9, 9], [-9, 9]]) ground.vert([x, -.002, z], [0, 1, 0], [1, 1, 1], 0, 5); ground.t.push(0, 2, 1, 0, 3, 2) }
function make(key) {
  if (cache[key]) return cache[key]
  fresh(); IDS = MODELS[key].ids; T = solid; MODELS[key].build(); addGround()
  return (cache[key] = { ...MODELS[key], key, m: { solid, shell, glass, ground } })
}

const VS = `attribute vec3 aP,aN,aC;attribute vec2 aI;uniform mat4 uVP;varying vec3 vP,vN,vC;varying vec2 vI;void main(){vP=aP;vN=aN;vC=aC;vI=aI;gl_Position=uVP*vec4(aP,1.);}`
const FS = `precision highp float;varying vec3 vP,vN,vC;varying vec2 vI;uniform vec3 uCam,uSky,uGnd,uKey,uHi,uGB;uniform vec3 uSh;uniform float uSel,uAlpha,uT,uGlass;
void main(){vec3 V=normalize(uCam-vP);float m=vI.y;
if(m>4.5){float s=uSh.z,r=length(vP.xz)/s;float sh=1.-.6*smoothstep(1.,.1,length(vec2(vP.x/uSh.x,vP.z/uSh.y)));float ring=smoothstep(.025,0.,abs(r-3.7))*.5+smoothstep(.015,0.,abs(r-5.2))*.2;float a=1.-smoothstep(5.4,8.8,r);vec3 c=uGB*sh+uHi*ring;gl_FragColor=vec4(c*a,a);return;}
vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;vec3 Lk=normalize(vec3(-.45,.85,.55)),Lf=normalize(vec3(.6,.35,-.7));
vec3 amb=mix(uGnd,uSky,N.y*.5+.5);float dk=max(dot(N,Lk),0.),df=max(dot(N,Lf),0.);
float shin=m<.5?6.:(m<1.5?90.:40.),ks=m<.5?.04:(m<1.5?.65:.55);float sp=pow(max(dot(N,normalize(Lk+V)),0.),shin)*ks;
float fr=pow(1.-max(dot(N,V),0.),3.);float ao=mix(.5,1.,smoothstep(0.,.55,vP.y));
float sel=abs(vI.x-uSel)<.5?1.:0.;vec3 b=vC;if(uSel>.5&&sel<.5){float l=dot(b,vec3(.3,.59,.11));b=mix(b,vec3(l),.5)*.8;}
vec3 col=b*(amb*.95+uKey*dk*.9+vec3(.35,.45,.62)*df*.4)*ao+sp*uKey+fr*uSky*.22;
if(m>2.5)col=b*1.5+sp;
col+=uHi*sel*(.2+.1*sin(uT*3.))+uHi*fr*sel*.6;col=col/(1.+.12*col);col=pow(col,vec3(.92));
float a=uAlpha;if(uGlass>.5){col=uSky*.85+sp*uKey*1.5+vec3(.1,.25,.35)*fr;a=uAlpha*(.3+fr*.55);}
gl_FragColor=vec4(col*a,a);}`

const mat4 = {
  persp: (f, a, n, r) => { const t = 1 / Math.tan(f / 2), q = 1 / (n - r); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (n + r) * q, -1, 0, 0, 2 * n * r * q, 0] },
  look: (e, c) => { const f = norm(sub(c, e)), s = norm(cross(f, [0, 1, 0])), u = cross(s, f); return [s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dot(s, e), -dot(u, e), dot(f, e), 1] },
  mul: (a, b) => { const o = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3]; return o },
}
const VIEWS = { persp: [.8, .28, 7.4], side: [Math.PI / 2, .04, 7.6], front: [0, .06, 7.6], rear: [Math.PI, .06, 7.6], top: [.8, 1.2, 8] }
const FOV = 36 * Math.PI / 180

export function createStage(cv, hooks = {}) {
  const gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true }); if (!gl) return null
  const big = gl.getExtension('OES_element_index_uint'), sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o }
  const pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg); gl.useProgram(pg)
  const U = k => gl.getUniformLocation(pg, k), A = k => gl.getAttribLocation(pg, k), IT = big ? Uint32Array : Uint16Array, IE = big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT
  const up = m => { const vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new IT(m.t), gl.STATIC_DRAW); return { vb, ib, n: m.t.length } }
  let M, B = {}
  const bind = b => { gl.bindBuffer(gl.ARRAY_BUFFER, b.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ib); for (const [k, n, o] of [['aP', 3, 0], ['aN', 3, 12], ['aC', 3, 24], ['aI', 2, 36]]) { const l = A(k); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 44, o) } }
  const S = { yaw: VIEWS.persp[0], pitch: VIEWS.persp[1], dist: VIEWS.persp[2], to: null, sel: null, xray: false, auto: false, shell: 1, vel: 0, markers: [], VP: null, eye: null, w: 1, h: 1 }
  const load = key => { M = make(key); for (const b of Object.values(B)) { gl.deleteBuffer(b.vb); gl.deleteBuffer(b.ib) } B = { ground: up(M.m.ground), solid: up(M.m.solid), shell: up(M.m.shell), glass: up(M.m.glass) }; S.tgt = M.target; S.k = M.dist / 7.4; S.sel = null; S.shell = 1; S.to = null; S.yaw = VIEWS.persp[0]; S.pitch = VIEWS.persp[1]; S.dist = VIEWS.persp[2] * S.k }
  load(hooks.model || 'tractor')
  const dark = () => document.documentElement.dataset.theme === 'dark'
  const fit = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, hooks.maxDpr || 2); cv.width = Math.max(2, Math.round(r.width * d)); cv.height = Math.max(2, Math.round(r.height * d)); S.w = r.width; S.h = r.height }
  const draw = (t) => {
    const aspect = cv.width / cv.height, cy = Math.cos(S.pitch), eye = add(S.tgt, mul([cy * Math.cos(S.yaw), Math.sin(S.pitch), cy * Math.sin(S.yaw)], S.dist))
    S.eye = eye; S.VP = mat4.mul(mat4.persp(FOV, aspect, .5, 40), mat4.look(eye, S.tgt))
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    const d = dark(), f3 = (k, v) => gl.uniform3fv(U(k), v)
    gl.uniformMatrix4fv(U('uVP'), false, S.VP); f3('uCam', eye); f3('uSky', d ? [.3, .42, .58] : [.86, .91, .96]); f3('uGnd', d ? [.06, .09, .13] : [.46, .5, .55]); f3('uKey', d ? [.9, .85, .8] : [1, .96, .9]); f3('uHi', [1, .78, .22]); f3('uGB', d ? [.07, .12, .18] : [.8, .84, .88])
    gl.uniform1f(U('uSel'), S.sel ? M.ids.indexOf(S.sel) + 1 : 0); gl.uniform3fv(U('uSh'), [M.sh[0], M.sh[1], S.k]); gl.uniform1f(U('uT'), t / 1000)
    const pass = (b, a, g, depth) => { gl.uniform1f(U('uAlpha'), a); gl.uniform1f(U('uGlass'), g); gl.depthMask(depth); bind(b); gl.drawElements(gl.TRIANGLES, b.n, IE, 0) }
    pass(B.ground, 1, 0, false); pass(B.solid, 1, 0, true); pass(B.shell, S.shell, 0, S.shell > .98); pass(B.glass, 1, 1, false)
    S.markers.forEach(({ id, el }) => { const p = M.anchors[id]; if (!el || !p) return; const c = S.VP, w = c[3] * p[0] + c[7] * p[1] + c[11] * p[2] + c[15], x = (c[0] * p[0] + c[4] * p[1] + c[8] * p[2] + c[12]) / w, y = (c[1] * p[0] + c[5] * p[1] + c[9] * p[2] + c[13]) / w
      el.style.transform = `translate(${((x * .5 + .5) * S.w).toFixed(1)}px,${((.5 - y * .5) * S.h).toFixed(1)}px) translate(-50%,-50%)`; const back = Math.hypot(...sub(eye, p)) > S.dist + .9 * S.k; el.style.opacity = back ? .35 : 1 })
  }
  let raf, last = performance.now(), drag = null; const ptrs = new Map(); let pinch = 0
  const loop = t => {
    const dt = Math.min(50, t - last) / 16.7; last = t
    if (S.to) { let dy = S.to[0] - S.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); S.yaw += dy * .12 * dt; S.pitch += (S.to[1] - S.pitch) * .12 * dt; S.dist += (S.to[2] - S.dist) * .12 * dt; if (Math.abs(dy) + Math.abs(S.to[1] - S.pitch) + Math.abs(S.to[2] - S.dist) < .003) S.to = null }
    else if (S.auto && !drag) S.yaw += .004 * dt; else if (!drag && Math.abs(S.vel) > 1e-4) { S.yaw += S.vel * dt; S.vel *= .93 }
    const want = (M.key === 'tractor' && (S.xray || INTERNAL.has(S.sel))) ? .13 : 1; S.shell += (want - S.shell) * .18 * dt
    draw(t); raf = requestAnimationFrame(loop)
  }
  const pick = (cx, cy) => {
    const r = cv.getBoundingClientRect(), nx = (cx - r.left) / r.width * 2 - 1, ny = 1 - (cy - r.top) / r.height * 2, f = norm(sub(S.tgt, S.eye)), s = norm(cross(f, [0, 1, 0])), u = cross(s, f), th = Math.tan(FOV / 2)
    const dir = norm(add(add(f, mul(s, nx * th * r.width / r.height)), mul(u, ny * th))), O = S.eye; let best = 1e9, hit = null
    for (const m of [M.m.solid, M.m.glass, ...(S.shell > .5 ? [M.m.shell] : [])]) for (let i = 0; i < m.t.length; i += 3) {
      const a = m.t[i] * 11, b = m.t[i + 1] * 11, c = m.t[i + 2] * 11, v = m.v, e1 = [v[b] - v[a], v[b + 1] - v[a + 1], v[b + 2] - v[a + 2]], e2 = [v[c] - v[a], v[c + 1] - v[a + 1], v[c + 2] - v[a + 2]]
      const p = cross(dir, e2), det = dot(e1, p); if (Math.abs(det) < 1e-9) continue; const tv = [O[0] - v[a], O[1] - v[a + 1], O[2] - v[a + 2]], uu = dot(tv, p) / det; if (uu < 0 || uu > 1) continue
      const q = cross(tv, e1), vv = dot(dir, q) / det; if (vv < 0 || uu + vv > 1) continue; const tt = dot(e2, q) / det; if (tt > 0 && tt < best) { best = tt; hit = M.ids[v[a + 9] - 1] }
    }
    return hit
  }
  const dn = e => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, e); if (ptrs.size === 1) drag = { x: e.clientX, y: e.clientY, moved: 0 }; else { drag = null; pinch = 0 } }
  const mv = e => {
    if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, e)
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pinch) S.dist = Math.max(4.5 * S.k, Math.min(13 * S.k, S.dist * pinch / d)); pinch = d; S.to = null; hooks.onUser?.(); return }
    if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY
    if (drag.moved > 6) { S.to = null; S.yaw -= dx * .008; S.vel = -dx * .0008; S.pitch = Math.max(.02, Math.min(1.3, S.pitch + dy * .006)); hooks.onUser?.() }
  }
  const upf = e => { if (drag && drag.moved < 6) { const h = pick(e.clientX, e.clientY); if (h) hooks.onPick?.(h) } ptrs.delete(e.pointerId); drag = null; pinch = 0 }
  const wh = e => { e.preventDefault(); S.to = null; S.dist = Math.max(4.5 * S.k, Math.min(13 * S.k, S.dist * (e.deltaY < 0 ? .92 : 1.08))) }
  fit(); const ro = new ResizeObserver(fit); ro.observe(cv)
  cv.addEventListener('pointerdown', dn); cv.addEventListener('pointermove', mv); cv.addEventListener('pointerup', upf); cv.addEventListener('pointercancel', upf); cv.addEventListener('wheel', wh, { passive: false })
  raf = requestAnimationFrame(loop)
  return {
    set: o => Object.assign(S, o),
    setMarkers: m => { S.markers = m },
    view: k => { S.to = [VIEWS[k][0], VIEWS[k][1], VIEWS[k][2] * S.k]; S.auto = false },
    setModel: k => load(k),
    zoom: k => { S.to = null; S.dist = Math.max(4.5 * S.k, Math.min(13 * S.k, S.dist / k)) },
    destroy: () => { cancelAnimationFrame(raf); ro.disconnect(); cv.removeEventListener('pointerdown', dn); cv.removeEventListener('pointermove', mv); cv.removeEventListener('pointerup', upf); cv.removeEventListener('pointercancel', upf); cv.removeEventListener('wheel', wh) },
    _pick: pick, _S: S,
  }
}
export const stats = () => { const m = make('tractor').m; return { solid: m.solid.t.length / 3, shell: m.shell.t.length / 3, glass: m.glass.t.length / 3 } }

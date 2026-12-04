import React, { useEffect, useRef, useState } from 'react'
import { parts } from './data/tractor.js'

// Self-contained 3D renderer (no dependencies): low-poly tractor, perspective projection, painter's algorithm, flat shading.
// Schematic geometry for teaching - NOT a specific model. Units ~ metres. x = forward, y = up, z = lateral.
const COL = { engine: '#F5B800', cooling: '#7B8B99', fuel: '#C0392B', clutch: '#9AA7B2', trans: '#5E6C78', final: '#3B4650', pto: '#E3E9EE', hitch: '#1E5A8A', drawbar: '#8FA5B8', hyd: '#2E8B57', steer: '#3B4650', cab: '#17405F' }
const TIRE = '#1c2630', HUB = '#B8C4CE'
const box = (id, [cx, cy, cz], [sx, sy, sz], col) => {
  const V = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) V.push([cx + x * sx / 2, cy + y * sy / 2, cz + z * sz / 2])
  return [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]].map(f => ({ id, col: col || COL[id], v: f.map(i => V[i]), o: [cx, cy, cz] }))
}
const cyl = (id, [cx, cy, cz], ax, r, len, col, n = 20) => {
  const P = (a, t) => { const u = r * Math.cos(a), w = r * Math.sin(a); return ax === 'z' ? [cx + u, cy + w, cz + t] : ax === 'x' ? [cx + t, cy + u, cz + w] : [cx + u, cy + t, cz + w] }
  const out = [], h = len / 2, A = i => i / n * Math.PI * 2
  for (let i = 0; i < n; i++) out.push({ id, col, v: [P(A(i), -h), P(A(i + 1), -h), P(A(i + 1), h), P(A(i), h)], o: [cx, cy, cz] })
  out.push({ id, col, v: Array.from({ length: n }, (_, i) => P(A(i), h)), o: [cx, cy, cz] }, { id, col, v: Array.from({ length: n }, (_, i) => P(A(i), -h)), o: [cx, cy, cz] })
  return out
}
const wheel = (id, c, ax, r, len) => [...cyl(id, c, ax, r, len, TIRE), ...cyl(id, c, ax, r * 0.5, len + 0.04, HUB)]
const MESH = [
  ...box('trans', [-0.45, 1.05, 0], [1.2, 0.8, 0.8]), ...box('clutch', [0.4, 1.05, 0], [0.5, 0.7, 0.62]),
  ...box('engine', [1.2, 1.05, 0], [1.0, 0.75, 0.7]), ...box('engine', [1.2, 1.55, 0], [1.0, 0.25, 0.62]), ...box('cooling', [1.78, 1.15, 0], [0.1, 0.7, 0.62]),
  ...box('fuel', [0.4, 1.65, 0], [0.55, 0.3, 0.5]),
  ...box('cab', [-0.95, 2.05, 0.42], [0.07, 1.2, 0.07]), ...box('cab', [-0.95, 2.05, -0.42], [0.07, 1.2, 0.07]), ...box('cab', [-0.1, 2.05, 0.42], [0.07, 1.2, 0.07]), ...box('cab', [-0.1, 2.05, -0.42], [0.07, 1.2, 0.07]),
  ...box('cab', [-0.525, 2.68, 0], [1.0, 0.07, 1.0], '#1E5A8A'), ...box('cab', [-0.5, 1.6, 0], [0.35, 0.15, 0.35], '#0F2233'),
  ...box('hyd', [-1.1, 1.55, 0], [0.45, 0.25, 0.5]),
  ...box('final', [-0.65, 0.9, 0], [0.2, 0.2, 1.9]), ...wheel('final', [-0.65, 0.9, 1.12], 'z', 0.9, 0.42), ...wheel('final', [-0.65, 0.9, -1.12], 'z', 0.9, 0.42),
  ...box('steer', [1.5, 0.55, 0], [0.18, 0.18, 1.15]), ...wheel('steer', [1.5, 0.55, 0.72], 'z', 0.55, 0.28), ...wheel('steer', [1.5, 0.55, -0.72], 'z', 0.55, 0.28),
  ...cyl('pto', [-1.25, 0.95, 0], 'x', 0.07, 0.4, '#E3E9EE', 14),
  ...box('hitch', [-1.45, 0.62, 0.42], [0.8, 0.05, 0.05]), ...box('hitch', [-1.45, 0.62, -0.42], [0.8, 0.05, 0.05]), ...box('hitch', [-1.45, 1.28, 0], [0.8, 0.05, 0.05]),
  ...box('hitch', [-1.2, 1.1, 0.4], [0.05, 0.9, 0.05]), ...box('hitch', [-1.2, 1.1, -0.4], [0.05, 0.9, 0.05]),
  ...box('drawbar', [-1.45, 0.4, 0], [0.9, 0.05, 0.12]),
]
const ANCHOR = { engine: [1.2, 1.78, 0], cooling: [1.88, 1.15, 0], fuel: [0.4, 1.95, 0], clutch: [0.4, 1.05, 0.34], trans: [-0.45, 1.05, 0.42], final: [-0.65, 0.9, 1.36], pto: [-1.55, 0.95, 0], hitch: [-1.9, 0.62, 0.42], drawbar: [-1.95, 0.4, 0], hyd: [-1.1, 1.8, 0], steer: [1.5, 0.55, 0.88], cab: [-0.5, 2.85, 0] }
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const L = (() => { const v = [-0.4, 0.8, 0.6], m = Math.hypot(...v); return v.map(x => x / m) })(), D = 7

export default function Tractor3DLite({ sel, onPick }) {
  const cv = useRef(null)
  const S = useRef({ yaw: -0.7, pitch: 0.32, zoom: 1, auto: false, dirty: true, hits: [], marks: [] })
  const [auto, setAuto] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  S.current.sel = sel; S.current.onPick = onPick; S.current.auto = auto; S.current.dirty = true

  useEffect(() => {
    const c = cv.current, s = S.current; let raf, drag = null
    const fit = () => { const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); s.dirty = true }
    const draw = () => {
      const ctx = c.getContext('2d'), W = c.width, H = c.height, cs = getComputedStyle(c), css = k => cs.getPropertyValue(k).trim() || '#888'
      const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw), cp = Math.cos(s.pitch), sp = Math.sin(s.pitch), f = H * 1.5 * s.zoom, dpr = W / c.getBoundingClientRect().width
      const rot = p => { const x = p[0] - 0.1, y = p[1] - 1.2, z = p[2], x1 = x * cy - z * sy, z1 = x * sy + z * cy; return [x1, y * cp - z1 * sp, y * sp + z1 * cp] }
      const pr = p => { const k = f / (D - p[2]); return [W / 2 + p[0] * k, H * 0.56 - p[1] * k] }
      ctx.clearRect(0, 0, W, H)
      ctx.strokeStyle = css('--ln'); ctx.lineWidth = dpr; ctx.globalAlpha = 0.8
      for (let g = -3; g <= 3; g += 0.5) for (const [a, b] of [[[g, 0, -2.5], [g, 0, 2.5]], [[-3, 0, g * 0.8], [3, 0, g * 0.8]]]) { const A = pr(rot(a)), B = pr(rot(b)); ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.stroke() }
      ctx.globalAlpha = 1
      const faces = []
      for (const m of MESH) {
        const v = m.v.map(rot), o = rot(m.o), fc = v.reduce((a, p) => [a[0] + p[0] / v.length, a[1] + p[1] / v.length, a[2] + p[2] / v.length], [0, 0, 0])
        let n = cross(sub(v[1], v[0]), sub(v[2], v[0])); if (dot(n, sub(fc, o)) < 0) n = n.map(x => -x)
        if (dot(n, sub([0, 0, D], fc)) <= 0) continue
        const mag = Math.hypot(...n) || 1, sh = 0.42 + 0.58 * Math.max(0, dot(n, L) / mag)
        faces.push({ id: m.id, col: m.col, pts: v.map(pr), z: fc[2], sh })
      }
      faces.sort((a, b) => a.z - b.z); s.hits = []
      for (const fa of faces) {
        const on = s.sel === fa.id, base = rgb(fa.col).map(x => Math.min(255, Math.round(x * fa.sh + (on ? 70 : 0))))
        const path = new Path2D(); fa.pts.forEach((p, i) => i ? path.lineTo(...p) : path.moveTo(...p)); path.closePath()
        ctx.fillStyle = `rgb(${base})`; ctx.fill(path); ctx.strokeStyle = on ? css('--y') : 'rgba(15,34,51,.45)'; ctx.lineWidth = (on ? 2.5 : 1) * dpr; ctx.stroke(path); s.hits.push({ id: fa.id, path })
      }
      s.marks = []; ctx.font = `700 ${13 * dpr}px Cairo, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      parts.forEach((q, i) => {
        const [x, y] = pr(rot(ANCHOR[q.id])), r = 13 * dpr, on = s.sel === q.id; s.marks.push({ id: q.id, x, y, r })
        ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = on ? css('--y') : css('--sf'); ctx.fill(); ctx.lineWidth = 2.5 * dpr; ctx.strokeStyle = css('--y'); ctx.stroke()
        ctx.fillStyle = on ? '#1A1400' : css('--ink'); ctx.fillText(String(i + 1), x, y + dpr)
      })
      c.dataset.m = JSON.stringify(s.marks.map(m => ({ id: m.id, x: Math.round(m.x / dpr), y: Math.round(m.y / dpr) })))
    }
    const loop = () => { if (s.auto && !drag) { s.yaw += 0.004; s.dirty = true } if (s.dirty) { s.dirty = false; draw() } raf = requestAnimationFrame(loop) }
    const pt = e => { const r = c.getBoundingClientRect(), d = c.width / r.width; return [(e.clientX - r.left) * d, (e.clientY - r.top) * d] }
    const down = e => { c.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, moved: 0 } }
    const move = e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; s.yaw += dx * 0.01; s.pitch = Math.max(-0.2, Math.min(1.2, s.pitch + dy * 0.008)); s.dirty = true; if (drag.moved > 6) setAuto(false) }
    const up = e => { if (drag && drag.moved < 6) { const [x, y] = pt(e), ctx = c.getContext('2d'); const mk = [...s.marks].reverse().find(m => Math.hypot(m.x - x, m.y - y) <= m.r * 1.3); const h = mk || [...s.hits].reverse().find(h => ctx.isPointInPath(h.path, x, y)); if (h) s.onPick(h.id) } drag = null }
    const wheel = e => { e.preventDefault(); s.zoom = Math.max(0.6, Math.min(2.2, s.zoom * (e.deltaY < 0 ? 1.1 : 0.9))); s.dirty = true }
    fit(); const ro = new ResizeObserver(fit); ro.observe(c)
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('wheel', wheel, { passive: false })
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); c.removeEventListener('wheel', wheel) }
  }, [])
  const zoom = k => { S.current.zoom = Math.max(0.6, Math.min(2.2, S.current.zoom * k)); S.current.dirty = true }
  const view = (yaw, pitch) => { Object.assign(S.current, { yaw, pitch, dirty: true }); setAuto(false) }
  return <div className="t3d"><canvas ref={cv} className="t3d-cv" role="img" aria-label="نموذج ثلاثي الأبعاد مبسّط لجرار زراعي — اسحب للدوران" />
    <div className="row"><button className="chip" onClick={() => view(-0.7, 0.32)}>منظور</button><button className="chip" onClick={() => view(Math.PI / 2, 0.05)}>جانبي</button><button className="chip" onClick={() => view(0, 0.05)}>أمامي</button><button className="chip" onClick={() => view(-0.7, 1.15)}>علوي</button>
      <button className="chip" onClick={() => zoom(1.2)}>تكبير +</button><button className="chip" onClick={() => zoom(0.83)}>تصغير −</button><button className={'chip ' + (auto ? 'on' : '')} onClick={() => setAuto(!auto)}>دوران تلقائي</button></div></div>
}

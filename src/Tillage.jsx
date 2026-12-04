import React, { useState } from 'react'
import { save, setBest } from './lib/progress.js'
import { draft, power, capacity, genQ, KINDS } from './lib/tillage.js'

const r2 = v => Math.round(v * 100) / 100
function Calc5() {
  const [p, setP] = useState({ ks: 50, W: 1.5, d: 20, S: 7.2, eff: 80, A: 10 }), set = k => e => setP({ ...p, [k]: Math.max(0, +e.target.value) })
  const D = draft(p.ks, p.W, p.d), P = power(D, p.S), C = capacity(p.W, p.S, p.eff)
  return <div className="card"><h3>حاسبة الحرث (Level 3 — الحساب)</h3><div className="grid">
    {[['ks', 'قوة الشد النوعية ks (kN/m²)'], ['W', 'عرض العمل W (m)'], ['d', 'العمق d (cm)'], ['S', 'السرعة S (km/h)'], ['eff', 'الكفاءة الحقلية (%)'], ['A', 'مساحة الحقل (ha)']].map(([k, t]) => <label key={k}>{t}<input type="number" min="0" step="any" value={p[k]} onChange={set(k)} /></label>)}</div>
    <p className="mono">D = {p.ks} × {p.W} × {p.d / 100} = <b>{r2(D)} kN</b><br />P = {r2(D)} × {p.S} ÷ 3.6 = <b>{r2(P)} kW</b><br />C = {p.W} × {p.S} × {p.eff / 100} ÷ 10 = <b>{r2(C)} ha/h</b>{C > 0 && <> → زمن حقل {p.A} ha ≈ <b>{r2(p.A / C)} h</b></>}</p>
    <small>الافتراضات: ks قيمة مُدخلة (تتغير بالتربة والرطوبة والمعدّة) وليست قياسًا؛ النموذج مبسّط يتجاهل تأثير السرعة والانزلاق. القدرة هنا قدرة سحب وليست قدرة المحرك.</small></div>
}
function Challenge({ st, setSt, uid }) {
  const [s, setS] = useState(() => ({ n: 0, ok: 0, done: false, q: genQ(KINDS[0]) })), [fb, setFb] = useState('')
  const ans = j => { const good = j === s.q.a, ok = s.ok + good, n = s.n + 1; setFb(good ? '✅ صح' : `❌ لا — ${s.q.why}`)
    if (n === KINDS.length) { const pct = Math.round(ok / n * 100), b = setBest(st, uid, 'sim', pct); setSt(b); save(b); setS({ ...s, n, ok, done: true }) } else setS({ n, ok, done: false, q: genQ(KINDS[n]) }) }
  return <div className="card"><h3>تحدّي الحرث (يُحتسب كدرجة المحاكاة 25%)</h3>{s.done ? <><p><b>{s.ok}/{KINDS.length}</b> {fb}</p><button className="btn" onClick={() => { setS({ n: 0, ok: 0, done: false, q: genQ(KINDS[0]) }); setFb('') }}>حاول مجددًا</button></> :
    <><p>({s.n + 1}/{KINDS.length}) {s.q.q} {fb}</p><div className="row">{s.q.o.map((t, j) => <button key={j} className="chip" onClick={() => ans(j)}>{t}</button>)}</div></>}<small>أفضل نتيجة تُحفظ.</small></div>
}
export default function TillageLab({ st, setSt, uid }) { return <><Calc5 /><Challenge st={st} setSt={setSt} uid={uid} /></> }

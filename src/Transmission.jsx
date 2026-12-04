import React, { useEffect, useRef, useState } from 'react'
import { save, setBest } from './lib/progress.js'
import { ratio, nOut, tOut, ptoTorque, ptoRatio, PTO_SPEEDS, genQ, KINDS } from './lib/trans.js'

const r1 = v => Math.round(v * 10) / 10
function Gears({ p, setP }) {
  const [play, setPlay] = useState(false), [a, setA] = useState(0), raf = useRef(0)
  useEffect(() => { if (!play) return; let l = performance.now(); const f = t => { setA(x => (x + (t - l) * .06) % 36000); l = t; raf.current = requestAnimationFrame(f) }; raf.current = requestAnimationFrame(f); return () => cancelAnimationFrame(raf.current) }, [play])
  const set = k => e => setP({ ...p, [k]: Math.max(1, +e.target.value) }), i = ratio(p.z1, p.z2), eta = p.eta / 100
  const R1 = 20 + p.z1 * 1.2, R2 = 20 + p.z2 * 1.2, c1 = 20 + R1, c2 = c1 + R1 + R2 + 2, W = c2 + R2 + 20, H = 2 * Math.max(R1, R2) + 40, cy = H / 2
  const tooth = (z, R, ang) => <circle cx="0" cy="0" r={R} fill="none" stroke="var(--y)" strokeWidth="6" strokeDasharray={`${(2 * Math.PI * R) / (z * 2)} ${(2 * Math.PI * R) / (z * 2)}`} transform={`rotate(${ang})`} />
  return <div className="card"><h3>قطار التروس — غيّر الأسنان وشاهد السرعة والعزم</h3>
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxWidth: 560, direction: 'ltr', background: 'color-mix(in srgb,var(--blue) 8%,transparent)', borderRadius: 14 }} role="img" aria-label="ترسان متعشّقان">
      <g transform={`translate(${c1} ${cy})`}><circle r={R1 - 4} fill="var(--sf)" stroke="var(--ink)" strokeWidth="2" />{tooth(p.z1, R1, a)}<line x1="0" y1="0" x2={R1 - 8} y2="0" stroke="var(--ink)" strokeWidth="3" transform={`rotate(${a})`} /><text y={R1 + 16} textAnchor="middle" fontSize="11" fill="var(--mu)">دافع {p.z1}</text></g>
      <g transform={`translate(${c2} ${cy})`}><circle r={R2 - 4} fill="var(--sf)" stroke="var(--ink)" strokeWidth="2" />{tooth(p.z2, R2, -a / i)}<line x1="0" y1="0" x2={R2 - 8} y2="0" stroke="var(--ink)" strokeWidth="3" transform={`rotate(${-a / i})`} /><text y={R2 + 16} textAnchor="middle" fontSize="11" fill="var(--mu)">مدفوع {p.z2}</text></g></svg>
    <div className="row"><button className="btn" onClick={() => setPlay(!play)}>{play ? 'إيقاف' : 'تشغيل'}</button><small>اتجاها الدوران متعاكسان، والترس الأكبر يدور أبطأ.</small></div>
    <div className="grid">{[['z1', 'أسنان الدافع'], ['z2', 'أسنان المدفوع'], ['n', 'سرعة الدخول (rpm)'], ['T', 'عزم الدخول (N·m)'], ['eta', 'الكفاءة η (%)']].map(([k, t]) => <label key={k}>{t}<input type="number" min="1" max={k === 'eta' ? 100 : undefined} value={p[k]} onChange={set(k)} /></label>)}</div>
    <p className="mono">i = {p.z2}/{p.z1} = <b>{r1(i)}</b><br />n<sub>out</sub> = {p.n} ÷ {r1(i)} = <b>{r1(nOut(p.n, p.z1, p.z2))} rpm</b><br />T<sub>out</sub> = {p.T} × {r1(i)} × {r1(eta)} = <b>{r1(tOut(p.T, p.z1, p.z2, eta))} N·m</b></p>
    <small>الافتراضات: ترسان مستقيمان، كفاءة مُدخلة افتراضية (ليست قياسًا لموديل). في الحالة المثالية (η = 100%) تبقى القدرة ثابتة.</small></div>
}
function Pto() {
  const [P, setP] = useState(50), [n, setN] = useState(540), [e, setE] = useState(2200), T = ptoTorque(P, n)
  return <div className="card"><h3>حاسبة الـ PTO</h3>
    <div className="chips">{PTO_SPEEDS.map(s => <button key={s} className={'chip ' + (n === s ? 'on' : '')} onClick={() => setN(s)}>{s} rpm</button>)}</div>
    <div className="grid"><label>قدرة الـ PTO (kW)<input type="number" min="1" value={P} onChange={x => setP(Math.max(1, +x.target.value))} /></label><label>سرعة المحرك (rpm)<input type="number" min="1" value={e} onChange={x => setE(Math.max(1, +x.target.value))} /></label></div>
    <p className="mono">T = 9549.3 × {P} ÷ {n} = <b>{r1(T)} N·m</b><br />نسبة المحرك إلى الـ PTO = {e} ÷ {n} = <b>{r1(ptoRatio(e, n))} : 1</b></p>
    <small>الافتراضات: عزم العمود عند الـ PTO بلا فواقد إضافية. اختيار عمود/تحميل حقيقي يلزمه كتيّب المعدة ومعامل أمان (TODO: verify). ⚠️ لا تقترب من عمود دوّار بلا غطاء واقٍ.</small></div>
}
function Challenge({ st, setSt, uid }) {
  const mk = () => genQ(KINDS[0]), [s, setS] = useState(() => ({ n: 0, ok: 0, done: false, q: mk() })), [fb, setFb] = useState('')
  const ans = j => { const good = j === s.q.a, ok = s.ok + good, n = s.n + 1; setFb(good ? '✅ صح' : `❌ لا — ${s.q.why}`)
    if (n === KINDS.length) { const pct = Math.round(ok / n * 100), b = setBest(st, uid, 'sim', pct); setSt(b); save(b); setS({ ...s, n, ok, done: true }) } else setS({ n, ok, done: false, q: genQ(KINDS[n]) }) }
  return <div className="card"><h3>تحدّي التروس (يُحتسب كدرجة المحاكاة 25%)</h3>{s.done ? <><p><b>{s.ok}/{KINDS.length}</b> {fb}</p><button className="btn" onClick={() => { setS({ n: 0, ok: 0, done: false, q: mk() }); setFb('') }}>حاول مجددًا</button></> :
    <><p>({s.n + 1}/{KINDS.length}) {s.q.q} {fb}</p><div className="row">{s.q.o.map((t, j) => <button key={j} className="chip" onClick={() => ans(j)}>{t}</button>)}</div></>}<small>أفضل نتيجة تُحفظ.</small></div>
}
export default function TransmissionLab({ st, setSt, uid }) {
  const [p, setP] = useState({ z1: 20, z2: 60, n: 1800, T: 100, eta: 95 })
  return <><Gears p={p} setP={setP} /><Pto /><Challenge st={st} setSt={setSt} uid={uid} /></>
}

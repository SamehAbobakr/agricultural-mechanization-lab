import React, { useEffect, useRef, useState } from 'react'
import { save, setBest } from './lib/progress.js'

// Teaching model: ideal slider-crank geometry + standard 4-stroke phases (diesel: air-only intake, ignition by compression heat).
const PH = ['الشفط (Intake)', 'الانضغاط (Compression)', 'القدرة (Power)', 'العادم (Exhaust)']
const NOTE = ['صمام السحب مفتوح؛ المكبس ينزل ويدخل هواء فقط (بلا وقود).', 'الصمامان مغلقان؛ المكبس يضغط الهواء فترتفع حرارته، ويُحقن الوقود قرب نهاية الشوط.', 'الوقود يشتعل بحرارة الانضغاط؛ الضغط يدفع المكبس لأسفل — هذا الشوط الوحيد الذي يعطي شغلًا.', 'صمام العادم مفتوح؛ المكبس يصعد ويدفع الغازات المحترقة للخارج.']
const R = 40, Lr = 110, pos = d => { const a = d * Math.PI / 180; return R * Math.cos(a) + Math.sqrt(Lr * Lr - (R * Math.sin(a)) ** 2) }
export const strokeOf = d => Math.floor(((d % 720) + 720) % 720 / 180)

function Cycle({ deg, setDeg }) {
  const [play, setPlay] = useState(false), raf = useRef(0)
  useEffect(() => { if (!play) return; let l = performance.now(); const f = t => { setDeg(d => (d + (t - l) * .12) % 720); l = t; raf.current = requestAnimationFrame(f) }; raf.current = requestAnimationFrame(f); return () => cancelAnimationFrame(raf.current) }, [play])
  const a = deg * Math.PI / 180, cx = 150, cy = 250, px = cx + R * Math.sin(a), py = cy - R * Math.cos(a), top = cy - pos(deg), s = strokeOf(deg), hot = s === 2 ? '#FF7A3D' : s === 1 ? '#F5B800' : s === 3 ? '#8FA5B8' : '#7DBDEB'
  return <div className="card"><h3>دورة الأربع أشواط — شاهدها تتحرك</h3>
    <div className="ws"><svg viewBox="0 0 300 300" style={{ width: '100%', maxWidth: 340, direction: 'ltr', background: 'color-mix(in srgb,var(--blue) 8%,transparent)', borderRadius: 14 }} role="img" aria-label="رسم متحرك لمكبس وعمود مرفقي">
      <rect x="110" y="30" width="80" height="150" fill="none" stroke="var(--mu)" strokeWidth="4" /><rect x="112" y="32" width="76" height={Math.max(0, top - 32 - 14)} fill={hot} opacity=".55" />
      <rect x="112" y={top - 14} width="76" height="14" rx="3" fill="var(--ink)" /><line x1="150" y1={top} x2={px} y2={py} stroke="var(--blue)" strokeWidth="7" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--mu)" strokeDasharray="4 4" /><line x1={cx} y1={cy} x2={px} y2={py} stroke="var(--y)" strokeWidth="7" strokeLinecap="round" /><circle cx={px} cy={py} r="7" fill="var(--y)" />
      <rect x="116" y="22" width="24" height="8" fill={s === 0 ? 'var(--ok)' : 'var(--mu)'} /><rect x="160" y="22" width="24" height="8" fill={s === 3 ? 'var(--bad)' : 'var(--mu)'} />
      <text x="128" y="16" fontSize="10" textAnchor="middle" fill="var(--mu)">سحب</text><text x="172" y="16" fontSize="10" textAnchor="middle" fill="var(--mu)">عادم</text></svg>
      <div><h3>{PH[s]} — {Math.round(deg % 720)}°</h3><p>{NOTE[s]}</p><input type="range" min="0" max="719" value={Math.round(deg)} onChange={e => { setPlay(false); setDeg(+e.target.value) }} aria-label="زاوية العمود المرفقي" />
        <div className="row"><button className="btn" onClick={() => setPlay(!play)}>{play ? 'إيقاف' : 'تشغيل'}</button><small>دورتان للعمود المرفقي = شوط قدرة واحد لكل أسطوانة.</small></div></div></div></div>
}
function Calc2() {
  const [p, setP] = useState({ D: 100, L: 120, n: 4, T: 400, rpm: 2000, Vc: 50 }), set = k => e => setP({ ...p, [k]: +e.target.value })
  const Vd = Math.PI / 4 * (p.D / 10) ** 2 * (p.L / 10) / 1000, V = Vd * p.n, P = p.T * p.rpm / 9549.3, cr = (Vd * 1000 + p.Vc) / p.Vc
  return <div className="card"><h3>حاسبة المحرك (Level 3 — الحساب)</h3><div className="grid">
    {[['D', 'القطر Bore (mm)'], ['L', 'الشوط Stroke (mm)'], ['n', 'عدد الأسطوانات'], ['T', 'العزم (N·m)'], ['rpm', 'السرعة (rpm)'], ['Vc', 'حجم حيّز الاحتراق للأسطوانة (cm³)']].map(([k, t]) => <label key={k}>{t}<input type="number" min="1" value={p[k]} onChange={set(k)} /></label>)}</div>
    <p className="mono">V<sub>d</sub> = π/4·D²·L = {(Vd * 1000).toFixed(0)} cm³/أسطوانة → الإجمالي <b>{V.toFixed(2)} L</b><br />P = T·rpm/9549.3 = <b>{P.toFixed(1)} kW</b> ({(P * 1.341).toFixed(0)} hp)<br />CR = (V<sub>d</sub>+V<sub>c</sub>)/V<sub>c</sub> = <b>{cr.toFixed(1)} : 1</b></p>
    <small>الافتراضات: العزم المُدخل هو عزم عمود المرفق عند تلك السرعة (من منحنى المحرك)؛ الأرقام تعليمية وليست مواصفة موديل. نسب الانضغاط للديزل تقع عادةً في حدود 14–22 : 1 (تذكر المراجع حدًّا أعلى بين 22 و25 حسب التصميم؛ راجع مرجع مقرّرك).</small></div>
}
function Challenge({ st, setSt, uid }) {
  const [q, setQ] = useState(() => ({ d: Math.floor(Math.random() * 720), n: 0, ok: 0, done: false })), [fb, setFb] = useState('')
  const ans = i => { const good = i === strokeOf(q.d), ok = q.ok + good, n = q.n + 1; setFb(good ? '✅ صح' : `❌ لا — الصحيح: ${PH[strokeOf(q.d)]}`)
    if (n === 6) { const pct = Math.round(ok / 6 * 100), s = setBest(st, uid, 'sim', pct); setSt(s); save(s); setQ({ ...q, n, ok, done: true }) } else setQ({ d: Math.floor(Math.random() * 720), n, ok, done: false }) }
  const a = q.d * Math.PI / 180
  return <div className="card"><h3>تحدّي الأشواط (يُحتسب كدرجة المحاكاة 25%)</h3>{q.done ? <><p><b>{q.ok}/6</b> {fb}</p><button className="btn" onClick={() => { setQ({ d: Math.floor(Math.random() * 720), n: 0, ok: 0, done: false }); setFb('') }}>حاول مجددًا</button></> :
    <><p>زاوية العمود المرفقي <b>{Math.round(q.d)}°</b> من أصل 720° ({q.n + 1}/6) — في أي شوط نحن؟ (كل شوط 180°، ويبدأ الشفط عند 0°) {fb}</p>
      <div className="row">{PH.map((t, i) => <button key={t} className="chip" onClick={() => ans(i)}>{t}</button>)}</div></>}<small>أفضل نتيجة تُحفظ.</small></div>
}
export default function EngineLab({ st, setSt, uid }) {
  const [deg, setDeg] = useState(20)
  return <><Cycle deg={deg} setDeg={setDeg} /><Calc2 /><Challenge st={st} setSt={setSt} uid={uid} /></>
}

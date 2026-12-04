import React, { useState } from 'react'
import { sim } from './lib/sim.js'

const GEARS = [5.0, 3.6, 2.6, 1.9, 1.4, 1.0] // EXAMPLE gearbox ratios for teaching - not a real model
const F = [['rpm', 'سرعة المحرك n (rpm)', 800, 2600, 50], ['torque', 'عزم المحرك T (N·m)', 100, 800, 10], ['final', 'التخفيض النهائي (نسبة)', 10, 30, 1], ['r', 'نصف قطر العجلة r (m)', 0.4, 1, 0.05],
  ['mass', 'كتلة الجرار m (kg)', 2000, 9000, 100], ['eta', 'كفاءة نقل الحركة η', 0.7, 0.95, 0.01], ['slip', 'الانزلاق s (%)', 0, 30, 1], ['cr', 'معامل مقاومة الحركة c_r', 0.05, 0.3, 0.01], ['mu', 'معامل الجر μ', 0.3, 0.9, 0.05], ['fdrive', 'نسبة الوزن على العجلات الدافعة', 0.5, 1, 0.05], ['draft', 'الحمل المطلوب (kN)', 0, 40, 1]]
const D0 = { gear: 3.6, rpm: 2000, torque: 400, final: 20, r: 0.7, mass: 5000, eta: 0.85, slip: 10, cr: 0.1, mu: 0.6, fdrive: 0.7, draft: 15 }
const n = (x, d = 1) => Number(x).toFixed(d)
export default function Simulator() {
  const [p, setP] = useState(D0), o = sim(p), set = (k, v) => setP({ ...p, [k]: +v })
  const ok = o.Fdb >= p.draft
  return <><h1>Engineering Simulator <small>المحاكي الهندسي</small></h1>
    <p>نموذج حالة مستقرة لنقل الحركة: اختر الترس وغيّر الإعدادات وشاهد السرعة والقوة والقدرة. كل القيم <b>افتراضات تعليمية</b> وليست جرارًا حقيقيًا.</p>
    <div className="card"><h3>الترس (Gear)</h3><div className="chips">{GEARS.map((g, k) => <button key={g} className={'chip ' + (p.gear === g ? 'on' : '')} onClick={() => set('gear', g)}>ترس {k + 1} (نسبة {g})</button>)}</div>
      <div className="grid">{F.map(([k, l, a, b, s]) => <label key={k}>{l}: <b className="mono">{p[k]}</b><input type="range" min={a} max={b} step={s} value={p[k]} onChange={e => set(k, e.target.value)} /></label>)}</div></div>
    <div className="grid"><div className="card stat"><b>{n(o.vKmh)} km/h</b><span>السرعة الفعلية</span></div><div className="card stat"><b>{n(o.Ft)} kN</b><span>قوة الدفع عند العجلة F_t</span></div>
      <div className="card stat"><b>{n(o.Fdb)} kN</b><span>قوة الشد المتاحة (Drawbar pull)</span></div><div className="card stat"><b>{n(o.Pdb)} kW</b><span>قدرة السحب P_db</span></div>
      <div className="card stat"><b>{n(o.Pe)} kW</b><span>قدرة المحرك P_e</span></div><div className="card stat"><b>{n(o.Pdb / o.Pe * 100, 0)}%</b><span>P_db ÷ P_e</span></div></div>
    <div className="card"><h3>التشخيص</h3>
      <p className={ok ? '' : 'warn'}>{ok ? `✅ القوة المتاحة (${n(o.Fdb)} kN) تغطي الحمل (${p.draft} kN).` : `❌ القوة المتاحة (${n(o.Fdb)} kN) أقل من الحمل (${p.draft} kN): جرّب ترسًا أبطأ أو قلّل الحمل.`}</p>
      {o.spin && <p className="warn">⚠️ قوة العجلة ({n(o.Ft)} kN) أكبر من حد الجر ({n(o.Flim)} kN): العجلات ستنزلق — زِد الوزن/μ أو قلّل نسبة الترس.</p>}
      <p><small>مقاومة الحركة R_r = {n(o.Rr)} kN · حد الجر = {n(o.Flim)} kN · نسبة النقل الكلية = {n(o.i, 1)} · سرعة العجلة = {n(o.nW, 1)} rpm</small></p></div>
    <div className="card"><h3>كل التروس بنفس الإعدادات</h3><table><thead><tr><th>الترس</th><th>km/h</th><th>F_t (kN)</th><th>Drawbar (kN)</th><th>P_db (kW)</th></tr></thead><tbody>
      {GEARS.map((g, k) => { const x = sim({ ...p, gear: g }); return <tr key={g}><td>{k + 1}</td><td>{n(x.vKmh)}</td><td>{n(x.Ft)}</td><td>{n(x.Fdb)}</td><td>{n(x.Pdb)}</td></tr> })}</tbody></table></div>
    <div className="card"><h3>المعادلات والافتراضات</h3><p className="mono">i = gear × final · v = 2πr(n/i)/60 × (1−s) · F_t = T·i·η / r · F_db = min(F_t, μ·m·g·f) − c_r·m·g · P = F·v</p>
      <small>الحدود: حالة مستقرة؛ بدون منحنى عزم حقيقي أو منظّم سرعة أو تشوّه إطار أو ميل أرض؛ الانزلاق مُدخل يدويًا وليس ناتجًا عن الجر؛ نسب التروس أمثلة. القيم الحقيقية تأتي من كتيّب الموديل وقياسات الحقل. المراجع: ميكانيكا الجرارات من كتاب الميكنة المقرّر (TODO: verify).</small></div></>
}

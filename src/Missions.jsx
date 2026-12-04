import React, { useMemo, useState } from 'react'
import { tractors, drafts, speeds, reqKW, best, reasons, GEARS, gearTask } from './data/missions.js'
import { sim } from './lib/sim.js'
import { save, setBest } from './lib/progress.js'

const pick = a => a[Math.floor(Math.random() * a.length)]
const commit = (st, setSt, k, v) => { const n = setBest(st, 'u1', k, v); setSt(n); save(n) }
function M1({ st, setSt }) {
  const [t, setT] = useState(() => ({ F: pick(drafts), v: pick(speeds) })), [p, setP] = useState(''), [tr, setTr] = useState(null), [rs, setRs] = useState(null), [res, setRes] = useState(null)
  const P = reqKW(t.F, t.v), ans = best(P)
  const submit = () => { const c = Math.abs(+p - P) <= 0.5 ? 40 : 0, s = tr === ans.id ? 40 : 0, r = reasons[rs][1] ? 20 : 0; setRes({ c, s, r, tot: c + s + r }); commit(st, setSt, 'mission', c + s + r) }
  const again = () => { setT({ F: pick(drafts), v: pick(speeds) }); setP(''); setTr(null); setRs(null); setRes(null) }
  return <div className="card"><h3>المهمة 1 — اختيار الجرار المناسب (Mission)</h3>
    <p>معدة حرث تحتاج قوة شد <b>{t.F} kN</b> بسرعة عمل <b>{t.v} km/h</b>. احسب قدرة السحب المطلوبة (kW) ثم اختر أصغر جرار كافٍ.</p>
    <label>P المطلوبة (kW)<input type="number" step="0.1" value={p} disabled={!!res} onChange={e => setP(e.target.value)} /></label>
    <div className="chips">{tractors.map(x => <button key={x.id} disabled={!!res} className={'chip ' + (tr === x.id ? 'on' : '')} onClick={() => setTr(x.id)}>{x.ar}: قدرة سحب {x.pdb} kW</button>)}</div>
    <h4>مبرّر الاختيار (التقرير الفني)</h4>{reasons.map((r, i) => <label key={i}><input type="radio" disabled={!!res} checked={rs === i} onChange={() => setRs(i)} /> {r[0]}</label>)}
    {!res ? <button className="btn" disabled={p === '' || !tr || rs === null} onClick={submit}>تسليم</button> : <>
      <p><b>النتيجة {res.tot}/100</b> — الحساب {res.c}/40 · الاختيار {res.s}/40 · المبرّر {res.r}/20</p>
      <p>الحل: P = {t.F} × ({t.v}/3.6) = <b>{P.toFixed(1)} kW</b> ← الجرار الأصغر الكافي: <b>{ans.ar}</b>. (قيم الجرارات افتراضية للتعليم.)</p><button className="btn" onClick={again}>مهمة جديدة</button></>}</div>
}
function M2({ st, setSt }) {
  const [g, setG] = useState(null), [res, setRes] = useState(null)
  const rows = useMemo(() => GEARS.map(x => ({ x, o: sim({ ...gearTask.p, gear: x }) })), [])
  const check = o => o.spin ? 'العجلات تنزلق (قوة الدفع أكبر من حد الجر)' : o.Fdb < gearTask.D ? 'قوة الشد المتاحة أقل من الحمل' : o.vKmh < gearTask.vmin ? 'السرعة أقل من المطلوبة' : null
  const submit = () => { const o = rows.find(r => r.x === g).o, why = check(o), sc = why ? 0 : 100; setRes({ sc, why, o }); commit(st, setSt, 'sim', sc) }
  return <div className="card"><h3>المهمة 2 — اختيار الترس بالمحاكاة (Simulation)</h3>
    <p>اسحب حملًا قدره <b>{gearTask.D} kN</b> بسرعة لا تقل عن <b>{gearTask.vmin} km/h</b> بدون انزلاق، بإعدادات المحاكي الافتراضية (قيم تعليمية). اختر الترس المناسب، وجرّب في صفحة <a href="#/simulator">المحاكي</a>.</p>
    <div className="chips">{GEARS.map(x => <button key={x} disabled={!!res} className={'chip ' + (g === x ? 'on' : '')} onClick={() => setG(x)}>ترس {GEARS.indexOf(x) + 1} (نسبة {x})</button>)}</div>
    {!res ? <button className="btn" disabled={g === null} onClick={submit}>تسليم</button> : <><p><b>{res.sc ? '✅ 100/100 — اختيار صحيح' : '❌ 0/100 — ' + res.why}</b></p>
      <p><small>عند هذا الترس: {res.o.vKmh.toFixed(1)} km/h · قوة الدفع {res.o.Ft.toFixed(1)} kN · حد الجر {res.o.Flim.toFixed(1)} kN · الشد المتاح {res.o.Fdb.toFixed(1)} kN</small></p><button className="btn" onClick={() => { setRes(null); setG(null) }}>حاول مرة أخرى</button></>}</div>
}
export default function Missions({ st, setSt }) {
  const u = st.units.u1 || {}
  return <><h1>Field Missions <small>المهام الميدانية</small></h1><p>سيناريوهات مثل شغل المهندس: احسب، اختر، برّر. أفضل نتيجة تُحفظ وتظهر في Progress.</p>
    <div className="card stat"><b>{u.mission ?? '—'} / {u.sim ?? '—'}</b><span>أفضل نتيجة: المهمة 1 / المهمة 2</span></div><M1 st={st} setSt={setSt} /><M2 st={st} setSt={setSt} /></>
}

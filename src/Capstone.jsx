import React, { useState } from 'react'
import { engines, engP, reqEng, bestEng, engReasons, diag, shafts, ptoJobs, ptoT, bestShaft, ptoReasons, tillJobs, tillP, tillReasons, tractors, best } from './data/missions.js'
import { parts } from './data/tractor.js'
import { save, setBest } from './lib/progress.js'

const pick = a => a[Math.floor(Math.random() * a.length)], commit = (st, setSt, uid, v) => { const n = setBest(st, uid, 'mission', v); setSt(n); save(n) }
function EngineMission({ st, setSt }) {
  const [req, setReq] = useState(() => pick(reqEng)), [p, setP] = useState(''), [e, setE] = useState(null), [rs, setRs] = useState(null), [res, setRes] = useState(null)
  const sel = engines.find(x => x.id === e), submit = () => { const c = Math.abs(+p - engP(sel)) <= .5 ? 40 : 0, s = e === bestEng(req).id ? 40 : 0, r = engReasons[rs][1] ? 20 : 0; setRes({ c, s, r, tot: c + s + r }); commit(st, setSt, 'u2', c + s + r) }
  return <div className="card"><h3>المهمة الميدانية — اختيار المحرك المناسب</h3>
    <p>جرار يحتاج قدرة محرك لا تقل عن <b>{req} kW</b>. اختر أصغر محرك كافٍ، ثم احسب قدرة المحرك الذي اخترته بالعلاقة P = T·n/9549.3.</p>
    <div className="chips">{engines.map(x => <button key={x.id} disabled={!!res} className={'chip ' + (e === x.id ? 'on' : '')} onClick={() => setE(x.id)}>{x.ar}: {x.T} N·m عند {x.n} rpm</button>)}</div>
    <label>قدرة المحرك المختار (kW)<input type="number" step="0.1" value={p} disabled={!!res} onChange={x => setP(x.target.value)} /></label>
    <h4>مبرّر الاختيار</h4>{engReasons.map((r, i) => <label key={i}><input type="radio" disabled={!!res} checked={rs === i} onChange={() => setRs(i)} /> {r[0]}</label>)}
    {!res ? <button className="btn" disabled={p === '' || !e || rs === null} onClick={submit}>تسليم</button> : <><p><b>النتيجة {res.tot}/100</b> — الحساب {res.c}/40 · الاختيار {res.s}/40 · المبرّر {res.r}/20</p>
      <p>قدرة المحرك المختار = <b>{engP(sel).toFixed(1)} kW</b>؛ الأصغر الكافي: <b>{bestEng(req).ar}</b> ({engP(bestEng(req)).toFixed(1)} kW). (المحركات افتراضية للتعليم.)</p><button className="btn" onClick={() => { setReq(pick(reqEng)); setP(''); setE(null); setRs(null); setRes(null) }}>مهمة جديدة</button></>}</div>
}
const label = id => parts.find(x => x.id === id).ar
function DiagMission({ st, setSt }) {
  const [a, setA] = useState({}), [res, setRes] = useState(null), ids = ['engine', 'cooling', 'fuel', 'clutch', 'trans', 'final', 'pto', 'hitch', 'drawbar', 'hyd', 'steer', 'cab']
  const submit = () => { const tot = diag.reduce((t, d, i) => t + (a[i]?.p === d.part ? 15 : 0) + (a[i]?.s === d.a ? 10 : 0), 0); setRes(tot); commit(st, setSt, 'u3', tot) }
  return <div className="card"><h3>المهمة الميدانية — شخّص العطل بأمان</h3><p>لكل عرَض: حدّد أول جزء تفحصه، ثم اختر الإجراء الآمن.</p>
    {diag.map((d, i) => <div className="q" key={i}><p><b>{i + 1}.</b> {d.s}</p><select disabled={res !== null} value={a[i]?.p || ''} onChange={e => setA({ ...a, [i]: { ...a[i], p: e.target.value } })} aria-label="الجزء"><option value="">— الجزء —</option>{ids.map(x => <option key={x} value={x}>{label(x)}</option>)}</select>
      {d.safe.map((t, j) => <label key={j} className={res !== null ? (j === d.a ? 'ok' : a[i]?.s === j ? 'bad' : '') : ''}><input type="radio" disabled={res !== null} checked={a[i]?.s === j} onChange={() => setA({ ...a, [i]: { ...a[i], s: j } })} /> {t}</label>)}
      {res !== null && <small>الجزء الصحيح: {label(d.part)} — {parts.find(x => x.id === d.part).safe}</small>}</div>)}
    {res === null ? <button className="btn" disabled={diag.some((d, i) => !a[i] || !a[i].p || a[i].s === undefined)} onClick={submit}>تسليم</button> : <><p><b>النتيجة {res}/100</b> (جزء 15 + إجراء آمن 10 لكل عرض).</p><button className="btn" onClick={() => { setA({}); setRes(null) }}>حاول مجددًا</button></>}</div>
}
function PtoMission({ st, setSt }) {
  const [j, setJ] = useState(() => pick(ptoJobs)), [t, setT] = useState(''), [sh, setSh] = useState(null), [rs, setRs] = useState(null), [res, setRes] = useState(null)
  const submit = () => { const c = Math.abs(+t - ptoT(j)) <= 5 ? 40 : 0, s = sh === bestShaft(j).id ? 40 : 0, r = ptoReasons[rs][1] ? 20 : 0; setRes({ c, s, r, tot: c + s + r }); commit(st, setSt, 'u4', c + s + r) }
  return <div className="card"><h3>المهمة الميدانية — اختيار عمود الإدارة المناسب</h3>
    <p>معدّة تحتاج <b>{j.P} kW</b> عند <b>{j.n} rpm</b> على الـ PTO. احسب العزم T = 9549.3·P/n ثم اختر أصغر عمود يتحمّل هذا العزم.</p>
    <label>العزم المحسوب (N·m)<input type="number" step="1" value={t} disabled={!!res} onChange={x => setT(x.target.value)} /></label>
    <div className="chips">{shafts.map(x => <button key={x.id} disabled={!!res} className={'chip ' + (sh === x.id ? 'on' : '')} onClick={() => setSh(x.id)}>{x.ar}: حتى {x.T} N·m</button>)}</div>
    <h4>مبرّر الاختيار</h4>{ptoReasons.map((r, i) => <label key={i}><input type="radio" disabled={!!res} checked={rs === i} onChange={() => setRs(i)} /> {r[0]}</label>)}
    {!res ? <button className="btn" disabled={t === '' || !sh || rs === null} onClick={submit}>تسليم</button> : <><p><b>النتيجة {res.tot}/100</b> — الحساب {res.c}/40 · الاختيار {res.s}/40 · المبرّر {res.r}/20</p>
      <p>العزم المطلوب = <b>{ptoT(j).toFixed(0)} N·m</b>؛ الأصغر الكافي: <b>{bestShaft(j).ar}</b>. (الأعمدة افتراضية للتعليم؛ في الواقع أضف معامل أمان من كتيّب المعدة.)</p><button className="btn" onClick={() => { setJ(pick(ptoJobs)); setT(''); setSh(null); setRs(null); setRes(null) }}>مهمة جديدة</button></>}</div>
}
function TillMission({ st, setSt }) {
  const [j, setJ] = useState(() => pick(tillJobs)), [p, setP] = useState(''), [t, setT] = useState(null), [rs, setRs] = useState(null), [res, setRes] = useState(null), need = tillP(j)
  const submit = () => { const c = Math.abs(+p - need) <= .5 ? 40 : 0, s = t === best(need).id ? 40 : 0, r = tillReasons[rs][1] ? 20 : 0; setRes({ c, s, r, tot: c + s + r }); commit(st, setSt, 'u5', c + s + r) }
  return <div className="card"><h3>المهمة الميدانية — اختيار جرار لعملية حرث</h3>
    <p>حرث بعرض <b>{j.W} m</b> وعمق <b>{j.d} cm</b> وسرعة <b>{j.S} km/h</b> في تربة قوة شدّها النوعية <b>{j.ks} kN/m²</b>. احسب قدرة السحب المطلوبة ثم اختر أصغر جرار كافٍ.</p>
    <label>قدرة السحب المطلوبة (kW)<input type="number" step="0.1" value={p} disabled={!!res} onChange={x => setP(x.target.value)} /></label>
    <div className="chips">{tractors.map(x => <button key={x.id} disabled={!!res} className={'chip ' + (t === x.id ? 'on' : '')} onClick={() => setT(x.id)}>{x.ar}: {x.pdb} kW سحب</button>)}</div>
    <h4>مبرّر الاختيار</h4>{tillReasons.map((r, i) => <label key={i}><input type="radio" disabled={!!res} checked={rs === i} onChange={() => setRs(i)} /> {r[0]}</label>)}
    {!res ? <button className="btn" disabled={p === '' || !t || rs === null} onClick={submit}>تسليم</button> : <><p><b>النتيجة {res.tot}/100</b> — الحساب {res.c}/40 · الاختيار {res.s}/40 · المبرّر {res.r}/20</p>
      <p>القدرة المطلوبة = <b>{need.toFixed(1)} kW</b>؛ الأصغر الكافي: <b>{best(need).ar}</b>. (الجرارات وقيم ks افتراضية للتعليم؛ في الواقع أضف هامش أمان.)</p><button className="btn" onClick={() => { setJ(pick(tillJobs)); setP(''); setT(null); setRs(null); setRes(null) }}>مهمة جديدة</button></>}</div>
}
export default function Capstone({ uid, st, setSt }) { return uid === 'u5' ? <TillMission st={st} setSt={setSt} /> : uid === 'u2' ? <EngineMission st={st} setSt={setSt} /> : uid === 'u4' ? <PtoMission st={st} setSt={setSt} /> : <DiagMission st={st} setSt={setSt} /> }

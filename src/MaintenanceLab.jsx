import React, { useState } from 'react'
import { cases, pmList } from './data/faults.js'
import { labScore } from './lib/lab.js'
import { save } from './lib/progress.js'

function Case({ cs, onDone, back }) {
  const [used, setUsed] = useState([]), [diag, setDiag] = useState(null), [act, setAct] = useState(null), [fin, setFin] = useState(false)
  const toggle = id => !fin && !used.includes(id) && setUsed([...used, id])
  const r = labScore(cs, used, diag, act)
  const finish = () => { setFin(true); onDone(cs.id, r.total) }
  return <><button className="chip" onClick={back}>← الحالات</button><h2>{cs.ar}</h2>
    <div className="card"><h3>العَرَض (Symptom)</h3><p>{cs.sym}</p><p className="warn">⚠️ أوقف المحرك ودعه يبرد وأفرِغ أي ضغط قبل أي فحص، واتبع كتيّب الموديل.</p></div>
    <div className="card"><h3>1) اختر خطوات الفحص (فحص غير مفيد يخصم نقاطًا)</h3><div className="chips">{cs.checks.map(k => <button key={k.id} disabled={used.includes(k.id) || fin} className={'chip ' + (used.includes(k.id) ? 'on' : '')} onClick={() => toggle(k.id)}>{k.ar}</button>)}</div>
      {used.map(id => { const k = cs.checks.find(x => x.id === id); return <p key={id}>🔎 <b>{k.ar}:</b> {k.res}</p> })}</div>
    {used.length >= 2 && <div className="card"><h3>2) ما السبب الجذري؟</h3>{cs.hyp.map(([id, t]) => <label key={id}><input type="radio" disabled={fin} checked={diag === id} onChange={() => setDiag(id)} /> {t}</label>)}</div>}
    {diag && <div className="card"><h3>3) ما الإجراء التصحيحي؟</h3>{cs.acts.map((a, i) => <label key={i} className={fin ? (a[1] ? 'ok' : act === i ? 'bad' : '') : ''}><input type="radio" disabled={fin} checked={act === i} onChange={() => setAct(i)} /> {a[0]}{fin && (a[1] || act === i) && <small> — {a[2]}</small>}</label>)}
      {!fin && act !== null && <button className="btn" onClick={finish}>تسليم</button>}</div>}
    {fin && <div className="card"><h3>النتيجة: {r.total}/100</h3><p>الفحص {r.checks}/30 · التشخيص {r.d}/40 · الإجراء {r.a}/30</p>
      <p>{diag === cs.root ? '✅ تشخيص صحيح.' : `❌ السبب الجذري: ${cs.hyp.find(h => h[0] === cs.root)[1]}.`}</p><p><b>صيانة وقائية:</b> {cs.pm}</p></div>}</>
}
export default function MaintenanceLab({ st, setSt }) {
  const [cur, setCur] = useState(null)
  const done = (id, t) => { const n = { ...st, lab: { ...(st.lab || {}), [id]: Math.max(t, st.lab?.[id] ?? 0) } }; setSt(n); save(n) }
  const cs = cases.find(x => x.id === cur)
  return <><h1>Maintenance Lab <small>معمل الصيانة</small></h1>
    {cs ? <Case key={cs.id} cs={cs} onDone={done} back={() => setCur(null)} /> : <>
      <p>تدرّب على المنهج: عَرَض ← احتمالات ← فحوصات ← سبب جذري ← إجراء. السيناريوهات نوعية (مبادئ عامة) بدون أرقام موديل.</p>
      <div className="grid">{cases.map(k => <button key={k.id} className="card unit" onClick={() => setCur(k.id)}><b>{k.ar}</b><small>{k.sym.slice(0, 70)}…</small><span>{st.lab?.[k.id] != null ? `أفضل نتيجة ${st.lab[k.id]}/100` : 'لم تُحَل'}</span></button>)}</div>
      <div className="card"><h3>الصيانة الوقائية (Preventive Maintenance)</h3><ul>{pmList.map(x => <li key={x}>{x}</li>)}</ul></div></>}</>
}

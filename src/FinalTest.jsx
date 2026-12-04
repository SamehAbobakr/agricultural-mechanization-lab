import React, { useState } from 'react'
import { finalQ } from './data/missions.js'
import { save, setBest } from './lib/progress.js'
export default function FinalTest({ st, setSt, uid = 'u1', qs = finalQ, n = 1, k = 'final', title }) {
  const [ans, setAns] = useState({}), [done, setDone] = useState(false), pct = Math.round(qs.filter((q, i) => ans[i] === q.a).length / qs.length * 100)
  const submit = () => { setDone(true); const n = setBest(st, uid, k, pct); setSt(n); save(n) }
  return <div className="card"><h3>{title || `الاختبار النهائي للوحدة ${n} (15%)`}</h3>{qs.map((q, i) => <div key={i} className="q"><p><b>{i + 1}.</b> {q.q}</p>
    {q.o.map((o, j) => <label key={j} className={done ? (j === q.a ? 'ok' : ans[i] === j ? 'bad' : '') : ''}><input type="radio" disabled={done} checked={ans[i] === j} onChange={() => setAns({ ...ans, [i]: j })} /> {o}</label>)}{done && <small>{q.why}</small>}</div>)}
    {!done ? <button className="btn" disabled={Object.keys(ans).length < qs.length} onClick={submit}>تسليم الاختبار</button> : <p><b>النتيجة: {pct}%</b> — أفضل نتيجة تُحفظ.</p>}</div>
}

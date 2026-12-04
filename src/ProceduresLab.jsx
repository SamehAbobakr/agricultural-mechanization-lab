import React, { useState } from 'react'
import { procs } from './data/procedures.js'
import { grade, shuffle, reference } from './lib/proc.js'
import { save } from './lib/progress.js'
import { PageHead, Bar } from './ui.jsx'

const verdict = n => n === 100 ? 'ترتيب سليم بالكامل' : n >= 70 ? 'قريب — راجع القواعد غير المحققة' : 'يحتاج مراجعة — الترتيب الخاطئ قد يكون خطرًا'

function Proc({ p, onDone, back, best }) {
  const ids = p.steps.map(s => s.id), S = Object.fromEntries(p.steps.map(s => [s.id, s]))
  const [pool, setPool] = useState(() => shuffle(ids)), [seq, setSeq] = useState([]), [res, setRes] = useState(null)
  const add = id => { if (res) return; setSeq([...seq, id]); setPool(pool.filter(x => x !== id)) }
  const del = id => { if (res) return; setPool([...pool, id]); setSeq(seq.filter(x => x !== id)) }
  const mv = (i, d) => { const a = [...seq], j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; setSeq(a) }
  const check = () => { const g = grade(seq, p.rules); setRes(g); onDone(p.id, g.score) }
  const again = () => { setPool(shuffle(ids)); setSeq([]); setRes(null) }
  const ref = reference(p.steps, p.rules), failed = res ? res.res.filter(x => !x.ok) : []
  return <>
    <div className="crumbs" role="navigation" aria-label="مسار"><button className="chip" onClick={back}>الإجراءات</button><span aria-hidden="true">/</span><b>{p.ar}</b></div>
    <p className="lead">{p.intro}</p>
    <div className="proc-grid">
      <section className="card" aria-labelledby="seq-h"><h3 id="seq-h">ترتيبك <small>({seq.length} من {p.steps.length})</small></h3>
        {seq.length === 0 && <p className="muted">اختر الخطوات من القائمة المجاورة بالترتيب الذي تراه صحيحًا. يمكنك تحريك أي خطوة لأعلى أو لأسفل.</p>}
        <ol className="seq">{seq.map((id, i) => <li key={id} className={res ? (res.res.some(x => !x.ok && (x.a === id || x.b === id)) ? 'bad' : 'ok') : ''}>
          <span>{S[id].t}</span>
          {!res && <span className="mv"><button aria-label="تحريك لأعلى" disabled={i === 0} onClick={() => mv(i, -1)}>▲</button><button aria-label="تحريك لأسفل" disabled={i === seq.length - 1} onClick={() => mv(i, 1)}>▼</button><button aria-label="إرجاع الخطوة" onClick={() => del(id)}>✕</button></span>}</li>)}</ol>
        {!res && <button className="btn" disabled={pool.length > 0} onClick={check}>{pool.length ? `تبقّى ${pool.length} خطوات` : 'تحقّق من الترتيب'}</button>}</section>
      {!res ? <section className="card" aria-labelledby="pool-h"><h3 id="pool-h">الخطوات المتاحة</h3><div className="pool">{pool.map(id => <button key={id} className="chip step" onClick={() => add(id)}>{S[id].t}</button>)}</div>
        {pool.length === 0 && <p className="muted">رتّبت كل الخطوات. راجع الترتيب ثم اضغط «تحقّق».</p>}</section>
        : <section className="card result" aria-live="polite"><h3>النتيجة</h3><p className="score"><b>{res.score}</b>/100</p><p>{verdict(res.score)}</p>
          {best != null && <small className="muted">أفضل نتيجة لك: {Math.max(best, res.score)}/100</small>}
          {failed.length > 0 && <><h4>قواعد لم تتحقق</h4><ul className="pts">{failed.map((x, i) => <li key={i}><b>{x.why}</b><br /><small>«{S[x.a].t}» يجب أن تسبق «{S[x.b].t}»</small></li>)}</ul></>}
          <h4>ترتيب صحيح مرجعي مع السبب</h4><ol className="pts">{ref.map(id => <li key={id}><b>{S[id].t}</b><br /><small>{S[id].why}</small></li>)}</ol>
          <p className="muted"><small>قد يوجد أكثر من ترتيب صحيح؛ التصحيح بقواعد الأسبقية. اتبع دائمًا كتيّب المعدّة الفعلية.</small></p>
          <button className="btn" onClick={again}>جرّب مرة أخرى</button></section>}
    </div></>
}
export default function ProceduresLab({ st, setSt }) {
  const [cur, setCur] = useState(null), p = procs.find(x => x.id === cur)
  const done = (id, v) => { const n = { ...st, proc: { ...(st.proc || {}), [id]: Math.max(v, st.proc?.[id] ?? 0) } }; setSt(n); save(n) }
  const tried = procs.filter(k => st.proc?.[k.id] != null).length
  return <>
    <PageHead ar="معمل الإجراءات" en="Procedures Lab">كثير من الحوادث سببها خطوة صحيحة في وقت خطأ. رتّب خطوات كل إجراء ثم راجع القواعد وأسبابها.</PageHead>
    {p ? <Proc key={p.id} p={p} onDone={done} back={() => setCur(null)} best={st.proc?.[p.id]} /> : <>
      <p className="muted">جرّبت {tried} من {procs.length} إجراءات. هذه النتائج للتدريب ولا تؤثر على درجات الوحدات.</p>
      <div className="grid">{procs.map(k => <button key={k.id} className="card unit proc-card" onClick={() => setCur(k.id)}>
        <span className={'tag t-' + k.cat}>{k.cat}</span><b>{k.ar}</b><small>{k.steps.length} خطوات</small><Bar v={st.proc?.[k.id] ?? null} label="أفضل نتيجة" /></button>)}</div></>}</>
}

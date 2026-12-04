import React, { useState } from 'react'
import { parts } from './data/tractor.js'
import { img } from './data/content.js'
import Tractor3D from './Tractor3D.jsx'
import { models, groups } from './data/models.js'
import CaliperTrainer from './Caliper.jsx'

const cut = img('John Deere 3350 tractor cut.JPG', 'صورة حقيقية: جرار John Deere 3350 مقطوع (Technikmuseum Speyer)', 'Kozuch (Wikimedia Commons)', 'راجع صفحة الملف')
const rnd = () => parts[Math.floor(Math.random() * parts.length)].id
function Extra({ m, st, setSt }) {
  const [sel, setSel] = useState(m.parts[0].id), [a, setA] = useState({}), p = m.parts.find(x => x.id === sel), i = m.parts.indexOf(p)
  return <><div className="ws"><div className="card ws-stage"><Tractor3D key={m.key} model={m.key} items={m.parts} sel={sel} onPick={setSel} /></div>
    <aside className="card ws-info"><span className="badge">{i + 1} / {m.parts.length}</span><h3>{p.ar}</h3><p className="mono">{p.en}</p><p><b>الوظيفة:</b> {p.fn}</p><p className="warn"><b>⚠️ نصيحة / سلامة:</b> {p.safe}</p>
      <div className="row"><button className="chip" onClick={() => setSel(m.parts[(i + m.parts.length - 1) % m.parts.length].id)}>→ السابق</button><button className="chip" onClick={() => setSel(m.parts[(i + 1) % m.parts.length].id)}>التالي ←</button></div></aside></div>
    <div className="chips">{m.parts.map((q, k) => <button key={q.id} className={'chip ' + (sel === q.id ? 'on' : '')} onClick={() => setSel(q.id)}>{k + 1}. {q.ar}</button>)}</div>
    {m.key === 'caliper' && <CaliperTrainer st={st} setSt={setSt} />}
    <div className="card job"><h3>💼 لماذا تهمّك في سوق العمل؟</h3><p>{m.job}</p><small>مهارة تطبيقية عامة؛ القيم الفعلية (عزم، خلوص، ضغط) تؤخذ دائمًا من كتيّب الموديل وتعليمات الشركة المصنّعة.</small></div>
    <div className="card"><h3>تحقّق سريع</h3>{m.quiz.map((q, k) => <div className="q" key={k}><p><b>{q.q}</b></p><div className="row">{q.o.map((o, j) => <button key={j} className={'chip ' + (a[k] === undefined ? '' : j === q.a ? 'ok' : a[k] === j ? 'bad' : '')} disabled={a[k] !== undefined} onClick={() => setA({ ...a, [k]: j })}>{o}</button>)}</div>{a[k] !== undefined && <small>{a[k] === q.a ? '✅ صح' : '❌ الصحيح: ' + q.o[q.a]}</small>}</div>)}</div></>
}
export default function Workshop({ st, setSt, start }) {
  const [mk, setMk] = useState(models.some(x => x.key === start) || start === 'tractor' ? start : 'tractor'), mm = models.find(x => x.key === mk)
  return <><h1>الورشة التفاعلية <small>Interactive Workshop</small></h1>
    <p className="lead">مجسّمات ثلاثية الأبعاد حقيقية بإضاءة وظلال: الجرار، وأدوات ورشة، ومكوّنات، ومعدّات حقلية. اسحب للدوران واضغط أي جزء لتعرف وظيفته.</p>
    <div className="models">{groups.map(([g, t]) => <div key={g} className="mgrp"><small>{t}</small><div className="row">{(g === 'tractor' ? [{ key: 'tractor', ar: 'الجرار الزراعي' }] : models.filter(x => x.g === g)).map(x => <button key={x.key} className={'chip ' + (mk === x.key ? 'on' : '')} onClick={() => setMk(x.key)}>{x.ar}</button>)}</div></div>)}</div>
    {mm ? <Extra key={mm.key} m={mm} st={st} setSt={setSt} /> : <TractorLab />}</>
}
function TractorLab() {
  const [sel, setSel] = useState('engine'), [quiz, setQuiz] = useState(null), [score, setScore] = useState({ ok: 0, n: 0 }), [msg, setMsg] = useState('')
  const i = parts.findIndex(x => x.id === sel), p = parts[i], qp = quiz && parts.find(x => x.id === quiz)
  const pick = id => {
    if (!quiz) return setSel(id)
    const good = id === quiz; setScore(s => ({ ok: s.ok + (good ? 1 : 0), n: s.n + 1 })); setMsg(good ? '✅ صح' : `❌ لا — هذا ${parts.find(x => x.id === id).ar}`); setSel(quiz); setQuiz(rnd())
  }
  const start = () => { setScore({ ok: 0, n: 0 }); setMsg(''); setQuiz(rnd()) }, go = d => setSel(parts[(i + d + parts.length) % parts.length].id)
  return <><div className="ws"><div className="card ws-stage"><Tractor3D sel={quiz ? null : sel} onPick={pick} />
      <div className="row"><button className="btn" onClick={quiz ? () => setQuiz(null) : start}>{quiz ? 'إنهاء الاختبار' : 'اختبرني: حدّد الجزء'}</button><small>الحد: نموذج تعليمي مبسّط وليس موديلًا بعينه.</small></div></div>
      <aside className="card ws-info">{qp ? <><span className="badge">اختبار</span><h3>اضغط على: {qp.ar}</h3><p className="mono">{qp.en}</p><p><b>{score.ok}/{score.n}</b> {msg}</p></> :
        <><span className="badge">{i + 1} / {parts.length}</span><h3>{p.ar}</h3><p className="mono">{p.en}</p>
          <p><b>الوظيفة:</b> {p.fn}</p><p><b>علاقته بباقي الأجزاء:</b> {p.rel}</p><p className="warn"><b>⚠️ سلامة:</b> {p.safe}</p>
          <div className="row"><button className="chip" onClick={() => go(-1)}>→ السابق</button><button className="chip" onClick={() => go(1)}>التالي ←</button></div></>}</aside></div>
    <div className="chips">{parts.map((q, k) => <button key={q.id} className={'chip ' + (sel === q.id && !quiz ? 'on' : '')} onClick={() => !quiz && setSel(q.id)}>{k + 1}. {q.ar}</button>)}</div>
    <h2>الجرار الحقيقي من الداخل</h2><div className="grid"><figure className="media"><img src={cut.src} alt={cut.ar} loading="lazy" onError={e => { e.currentTarget.style.display = 'none' }} />
      <figcaption>{cut.ar}<br /><small>{cut.credit} · {cut.license} · <a href={cut.full} target="_blank" rel="noreferrer">المصدر</a></small></figcaption></figure></div>
    <div className="card"><small>الحدود: المواقع والتفاصيل تختلف من موديل لآخر، وسرعات الـ PTO وغيرها يجب التحقق منها من كتيّب الموديل. المراجع: FAO Sustainable Agricultural Mechanization + كتاب الميكنة المقرّر (TODO: verify).</small></div></>
}

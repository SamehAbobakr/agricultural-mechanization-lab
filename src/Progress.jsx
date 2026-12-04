import React from 'react'
import { units } from './data/content.js'
import { cases } from './data/faults.js'
import { procs } from './data/procedures.js'
import { WEIGHTS, PASS, MIN_SIM, MIN_MISSION } from './lib/progress.js'
import { overview, remaining, labs, PARTS } from './lib/overview.js'
import { PageHead, Bar } from './ui.jsx'

export default function Progress({ st }) {
  const o = overview(st, units), L = labs(st, cases, procs), cal = st.settings?.caliperBest
  return <>
    <PageHead ar="تقدّمك" en="Progress Tracking">كل درجة هنا محفوظة على جهازك فقط. الإتقان (Mastered) يحتاج {PASS}% إجمالًا، ولا يقلّ أداؤك في المحاكاة عن {MIN_SIM}% ولا في المهمة العملية عن {MIN_MISSION}%.</PageHead>
    <div className="stats" aria-label="ملخص">
      <div className="stat card"><b>{o.mastered}/{o.total}</b><span>وحدات متقنة</span></div>
      <div className="stat card"><b>{o.avg}%</b><span>متوسط الإجمالي</span></div>
      <div className="stat card"><b>{o.started}/{o.total}</b><span>وحدات بدأتها</span></div>
      <div className="stat card"><b>{L.reduce((a, l) => a + l.done, 0)}</b><span>تدريبات معامل محلولة</span></div>
    </div>
    <h2>الوحدات</h2>
    <div className="uprog">{o.rows.map(({ u, d, s }) => { const rem = remaining(d)
      return <article key={u.id} className={'card ' + (s.mastered ? 'mastered' : '')}>
        <div className="uhead"><h3><a href={`#/unit/${u.id}`}>{u.n}. {u.ar}</a></h3><span className={'badge' + (s.mastered ? ' ok' : '')}>{s.mastered ? 'Mastered' : `${s.total}%`}</span></div>
        {PARTS.map(([k, ar]) => <Bar key={k} v={d[k]} label={`${ar} (${WEIGHTS[k]}%)`} min={k === 'sim' ? MIN_SIM : k === 'mission' ? MIN_MISSION : null} />)}
        {rem.length > 0 ? <><b className="remhead">المتبقي للإتقان</b><ul className="pts">{rem.map(x => <li key={x}>{x}</li>)}</ul></> : <p className="ok">أتممت متطلبات هذه الوحدة. 🎉</p>}
      </article> })}</div>
    <h2>معامل التدريب</h2>
    <p className="muted">نتائج التدريب هنا للممارسة ولا تدخل في درجات الوحدات.</p>
    <div className="grid">{L.map(l => <a key={l.k} href={l.href} className="card unit"><b>{l.ar}</b><small>{l.done} من {l.n} حالات/إجراءات</small>
      <ul className="mini">{l.all.map(([t, v]) => <li key={t}><span>{t}</span><b>{v == null ? '—' : v}</b></li>)}</ul></a>)}
      <a href="#/workshop" className="card unit"><b>تدريب القدمة ذات الورنية</b><small>في الورشة ← قدمة</small><span>{cal != null ? `أفضل نتيجة ${cal}%` : 'لم تُجرَّب'}</span></a></div>
  </>
}

import React from 'react'
import { units } from './data/content.js'
import { cases } from './data/faults.js'
import { procs } from './data/procedures.js'
import { score, save } from './lib/progress.js'
import { totalXp, level } from './lib/xp.js'
import { overview } from './lib/overview.js'
import { PageHead } from './ui.jsx'
// Completion certificate: unlocks when every ready room is Mastered. Educational, not an official credential.
export default function Certificate({ st, setSt }) {
  const rows = units.filter(u => u.ready).map(u => ({ u, s: score(st.units?.[u.id]) })), left = rows.filter(r => !r.s.mastered)
  const setName = v => { const n = { ...st, settings: { ...st.settings, name: v } }; setSt(n); save(n) }
  if (left.length) return <><PageHead ar="شهادة الإتمام" en="Certificate">تُفتح الشهادة عند إتقان كل الغرف.</PageHead>
    <div className="card"><h3>🔒 متبقّي {left.length} من {rows.length} غرف</h3><ul className="pts">{left.map(r => <li key={r.u.id}><a href={`#/unit/${r.u.id}`}>{r.u.ar}</a> — الإجمالي {r.s.total}%</li>)}</ul></div></>
  const x = totalXp(st, units, cases, procs), L = level(x), o = overview(st, units), name = st.settings?.name || ''
  return <><div className="noprint"><PageHead ar="🎓 شهادة الإتمام" en="Certificate">أتممت المسار من زيرو إلى هيرو. اكتب اسمك ثم اطبع أو احفظ كـ PDF.</PageHead>
    <div className="card"><label>الاسم على الشهادة<input type="text" value={name} maxLength={60} onChange={e => setName(e.target.value)} placeholder="اسمك" /></label>
      <button className="btn" onClick={() => window.print()}>🖨️ اطبع / احفظ PDF</button></div></div>
    <section className="cert" aria-label="شهادة"><small>Agricultural Mechanization Lab</small><h1>شهادة إتمام</h1><p>يشهد «مختبر الميكنة الزراعية» بأن</p><h2>{name || '................'}</h2>
      <p>أتمّ مسار <b>من زيرو إلى هيرو</b> بإتقان {rows.length} غرف بمتوسط {o.avg}%، وبلغ رتبة <b>{L.icon} {L.ar}</b> بمجموع {x} XP.</p>
      <ul className="cert-rows">{rows.map(r => <li key={r.u.id}>{r.u.ar}<b>{r.s.total}%</b></li>)}</ul>
      <small>{new Date().toLocaleDateString('ar-EG')} · شهادة تعليمية داخل التطبيق، وليست اعتمادًا رسميًا.</small></section></>
}

import React from 'react'
import { score } from './lib/progress.js'
import { TASKS, unitXp, level, streak, badges, totalXp } from './lib/xp.js'
import { fun } from './data/fun.js'
import { Bar } from './ui.jsx'

const taskDone = (d, k) => d?.[k] != null
export const roomState = (st, u) => {
  const d = st.units?.[u.id] || {}, done = TASKS.filter(([k]) => taskDone(d, k)).length
  return { d, done, s: score(d), xp: unitXp(d) }
}
// Profile card: rank, XP bar, streak, badges (top of Dashboard).
export function Profile({ st, units, cases, procs }) {
  const x = totalXp(st, units, cases, procs), L = level(x), sk = streak(st.days), B = badges(st, units, cases, procs)
  return <section className="thm card profile" aria-label="ملفك الشخصي">
    <div className="rank"><span className="rank-i" aria-hidden="true">{L.icon}</span><div><small>المستوى {L.lvl}</small><h2>{L.ar}</h2></div>
      <div className="streak" title="أيام متتالية"><b>🔥 {sk}</b><small>{sk === 1 ? 'يوم' : 'أيام'} متتالية</small></div></div>
    <Bar v={L.pct} label={L.next ? `${x} XP · باقي ${L.left} للرتبة «${L.next[1]}»` : `${x} XP · وصلت للقمة`} />
    <div className="badges">{B.map(b => <span key={b.t} className={'badge' + (b.ok ? ' on' : '')} title={b.d}><i aria-hidden="true">{b.ok ? b.i : '🔒'}</i><small>{b.t}</small></span>)}</div>
    <small>{B.filter(b => b.ok).length} من {B.length} شارات · مرّر/اضغط على الشارة لمعرفة شرطها</small></section>
}
// Room header: difficulty, time, XP and a numbered task checklist (Task 1..N).
export function RoomHead({ u, st }) {
  const f = fun[u.id] || {}, r = roomState(st, u)
  return <section className="thm room">
    <div className="chips"><span className={'chip d-' + (f.diff === 'سهل' ? 'e' : 'm')}>{f.diff || 'متوسط'}</span><span className="chip">⏱ ~{f.min || 45} دقيقة</span><span className="chip">⭐ {r.xp} / 700 XP</span>{r.s.mastered && <span className="chip ok">✓ Room Completed</span>}</div>
    {f.hook && <p className="brief">🎯 <b>مهمتك:</b> {f.hook}</p>}
    <ol className="tasks"><li className="t on"><b>1</b><span>اقرأ وتعلّم واشاهد<small>الدروس والشروحات المتحركة</small></span><em>📖</em></li>
      {TASKS.map(([k, ar, ic], i) => { const v = r.d[k]; return <li key={k} className={'t' + (v != null ? ' on' : '')}><b>{i + 2}</b><span>{ar}<small>{v == null ? 'لم تُجرَّ بعد' : `أفضل نتيجة ${v}%`}</small></span><em>{v != null ? '✅' : ic}</em></li> })}</ol>
    <Bar v={Math.round(r.done / TASKS.length * 100)} label={`${r.done} من ${TASKS.length} مهام`} />
    {f.fact && <p className="fact">🤓 <b>هل تعلم؟</b> {f.fact}</p>}</section>
}
// Learning path: rooms as cards (replaces the plain journey list).
export function Paths({ st, units, curId, thumbs, Pic }) {
  const R = units.map(u => ({ u, ...roomState(st, u) })), tot = R.filter(r => r.u.ready)
  return <><div className="thm card path-head"><h2>🛣️ من زيرو إلى هيرو: مسار الميكنة الزراعية</h2><p>{tot.length} غرف جاهزة · أتقن كل غرفة لتفتح رتبة جديدة وتجمع الشارات.</p>
    {R[0]?.u.id === 'u0' && !R[0].s.mastered && <p className="brief">🔑 <b>ابدأ بغرفة «زيرو»</b> قبل باقي الغرف؛ مش إجبارى، لكن بتسهّل عليك كل اللى بعدها.</p>}
    <Bar v={tot.length ? Math.round(tot.filter(r => r.s.mastered).length / tot.length * 100) : 0} label="تقدّم المسار" /></div>
    <div className="rooms">{R.map(({ u, done, s, xp }) => { const f = fun[u.id] || {}, now = u.id === curId
      return <a key={u.id} href={`#/unit/${u.id}`} className={'roomcard' + (u.ready ? '' : ' locked') + (s.mastered ? ' done' : '')}>
        {thumbs[u.id] ? <Pic m={thumbs[u.id]} /> : <i className="ph" />}
        <div className="rc-b"><div className="chips"><span className="chip">غرفة {u.n}</span>{u.ready && <span className={'chip d-' + (f.diff === 'سهل' ? 'e' : 'm')}>{f.diff || 'متوسط'}</span>}{!u.ready && <span className="chip">🔒 قريبًا</span>}</div>
          <b>{u.ar}</b><small lang="en">{u.en}</small>
          {u.ready && <><Bar v={Math.round(done / TASKS.length * 100)} label={`${done}/${TASKS.length} مهام`} /><small>⭐ {xp} XP · ⏱ ~{f.min || 45} د</small></>}
          <em>{s.mastered ? '✓ مكتملة' : now ? '▶ أكمل من هنا' : u.ready ? 'ابدأ الغرفة' : ''}</em></div></a> })}</div></>
}

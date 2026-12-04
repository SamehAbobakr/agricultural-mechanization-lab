import React, { useMemo, useState } from 'react'
import { units } from './data/content.js'
import { save } from './lib/progress.js'
import { day, streak } from './lib/xp.js'
import { PageHead } from './ui.jsx'
const seed = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => (h = Math.imul(h ^ h >>> 15, 2246822069) >>> 0) / 4294967296 }
// 5 questions per day, same for everyone on the same date (seeded by date); drawn from every ready unit's quiz.
export default function Daily({ st, setSt }) {
  const today = day(), best = st.daily?.[today]
  const qs = useMemo(() => { const r = seed(today), pool = units.filter(u => u.ready).flatMap(u => (u.quiz || []).map(q => ({ ...q, from: u.ar })))
    return pool.map(q => [r(), q]).sort((a, b) => a[0] - b[0]).slice(0, 5).map(x => x[1]) }, [today])
  const [ans, setAns] = useState({}), [done, setDone] = useState(false)
  const ok = qs.filter((q, i) => ans[i] === q.a).length, pct = Math.round(ok / qs.length * 100)
  const submit = () => { setDone(true); const n = { ...st, daily: { ...(st.daily || {}), [today]: Math.max(pct, best ?? 0) } }; setSt(n); save(n) }
  return <><PageHead ar="التحدّي اليومى" en="Daily Challenge">5 أسئلة جديدة كل يوم · حتى 30 XP · وبتحافظ على سلسلتك 🔥 ({streak(st.days)} يوم)</PageHead>
    {best != null && !done && <div className="note tip">✅ أنجزت تحدّى النهارده بنتيجة {best}%. تقدر تعيده لتحسين النتيجة (الـ XP بيتحسب من أفضل نتيجة).</div>}
    <div className="card">{qs.map((q, i) => <div key={i} className="q"><p><b>{i + 1}.</b> {q.q} <small>({q.from})</small></p>
      {q.o.map((o, j) => <label key={j} className={done ? (j === q.a ? 'ok' : ans[i] === j ? 'bad' : '') : ''}><input type="radio" disabled={done} checked={ans[i] === j} onChange={() => setAns({ ...ans, [i]: j })} /> {o}</label>)}
      {done && <small>{q.why}</small>}</div>)}
      {!done ? <button className="btn" disabled={Object.keys(ans).length < qs.length} onClick={submit}>تسليم</button>
        : <p><b>{ok} من {qs.length} — {pct}%</b> {pct === 100 ? '🎉 ممتاز! عين صقر' : pct >= 60 ? '👏 كويس، ارجع بكرة' : '💪 راجع الشرح وجرّب تانى'}</p>}</div></>
}

import React, { useState } from 'react'
import { save } from './lib/progress.js'

// Vernier caliper reading trainer. Model: metric caliper, resolution 0.1 mm (vernier = 10 divisions spanning 9 mm).
const PX = 38, WIN = 20, rnd = () => (Math.floor(Math.random() * 551) + 50) / 10
function Scale({ v, hi }) {
  const w = Math.floor(v), x0 = w - 3, X = mm => (mm - x0) * PX + 10, k = Math.round((v - w) * 10), mains = []
  for (let m = x0; m <= x0 + WIN; m++) mains.push(m)
  return <svg viewBox={`0 0 ${WIN * PX + 20} 190`} style={{ width: '100%', direction: 'ltr', background: 'color-mix(in srgb,var(--blue) 8%,transparent)', borderRadius: 14 }} role="img" aria-label="تدريج القدمة ذات الورنية">
    <rect x="0" y="16" width={WIN * PX + 20} height="72" fill="#DDE4EA" /><rect x={X(v)} y="92" width={10 * .9 * PX + 24} height="66" fill="#B9C6D1" rx="4" />
    {mains.map(m => <g key={m}><line x1={X(m)} y1="88" x2={X(m)} y2={m % 5 ? 66 : 54} stroke="#1d252c" strokeWidth={m === w && hi ? 3 : 1.5} /><text x={X(m)} y="46" fontSize="13" textAnchor="middle" fill="#1d252c">{m}</text></g>)}
    {Array.from({ length: 11 }, (_, i) => <g key={i}><line x1={X(v + .9 * i)} y1="92" x2={X(v + .9 * i)} y2={i % 5 ? 114 : 124} stroke={hi && i === k ? '#D79A00' : '#1d252c'} strokeWidth={hi && i === k ? 4 : 1.5} /><text x={X(v + .9 * i)} y="144" fontSize="13" textAnchor="middle" fill="#1d252c">{i}</text></g>)}
    {hi && <><line x1={X(v + .9 * k)} y1="40" x2={X(v + .9 * k)} y2="130" stroke="#D79A00" strokeDasharray="4 3" /><path d={`M${X(w)} 20 l-6 -10 h12z`} fill="#1E5A8A" /><path d={`M${X(v)} 160 l-6 10 h12z`} fill="#B3261E" /></>}
    <text x="10" y="184" fontSize="12" fill="var(--mu)">mm</text></svg>
}
export default function CaliperTrainer({ st, setSt }) {
  const [mode, setMode] = useState('learn'), [v, setV] = useState(23.7), [q, setQ] = useState({ v: rnd(), n: 0, ok: 0, a: '', done: false, shown: false })
  const best = st?.settings?.caliperBest, w = Math.floor(v), k = Math.round((v - w) * 10)
  const submit = () => { const good = Math.abs(+q.a - q.v) < .05, ok = q.ok + good, n = q.n + 1
    if (n === 6) { const pct = Math.round(ok / 6 * 100), nb = Math.max(best || 0, pct), s = { ...st, settings: { ...st.settings, caliperBest: nb } }; setSt(s); save(s); setQ({ ...q, ok, n, done: true, shown: true, good }) } else setQ({ ...q, ok, n, shown: true, good }) }
  const next = () => setQ({ v: rnd(), n: q.n, ok: q.ok, a: '', done: false, shown: false })
  return <div className="card"><h3>🎯 تدريب قراءة القدمة (دقة 0.1 mm)</h3>
    <div className="row"><button className={'chip ' + (mode === 'learn' ? 'on' : '')} onClick={() => setMode('learn')}>تعلّم</button><button className={'chip ' + (mode === 'test' ? 'on' : '')} onClick={() => { setMode('test'); setQ({ v: rnd(), n: 0, ok: 0, a: '', done: false, shown: false }) }}>اختبر نفسك (6 قراءات)</button>{best != null && <span className="badge">أفضل نتيجة {best}%</span>}</div>
    {mode === 'learn' ? <><Scale v={v} hi /><input type="range" min="0" max="60" step="0.1" value={v} onChange={e => setV(+e.target.value)} aria-label="موضع المنزلق" style={{ width: '100%' }} />
      <p className="mono">① المقياس الرئيسي: آخر خط قبل صفر الورنية = <b>{w}</b> mm<br />② الورنية: الخط المنطبق على خط رئيسي هو رقم <b>{k}</b> ← {k} × 0.1 = <b>{(k / 10).toFixed(1)}</b> mm<br />③ القراءة = {w} + {(k / 10).toFixed(1)} = <b>{v.toFixed(1)} mm</b></p></> :
      q.done ? <><p><b>{q.ok}/6</b> — {q.ok >= 5 ? 'ممتاز!' : 'كرّر التدريب في وضع «تعلّم» ثم أعد المحاولة.'}</p><button className="btn" onClick={() => setQ({ v: rnd(), n: 0, ok: 0, a: '', done: false, shown: false })}>حاول مجددًا</button></> :
        <><Scale v={q.v} hi={q.shown} /><p>القراءة {q.n + (q.shown ? 0 : 1)}/6 — ما قراءة القدمة بالملّيمتر؟</p>
          <div className="row"><input type="number" step="0.1" value={q.a} disabled={q.shown} onChange={e => setQ({ ...q, a: e.target.value })} aria-label="القراءة (mm)" /><button className="btn" disabled={q.a === '' || q.shown} onClick={submit}>تأكيد</button></div>
          {q.shown && <p>{q.good ? '✅ صح' : '❌ لا'} — القراءة الصحيحة <b>{q.v.toFixed(1)} mm</b></p>}{q.shown && !q.done && <button className="btn" onClick={next}>التالي</button>}</>}
    <small>نموذج تعليمي لقدمة 0.1 mm؛ كثير من القدمات الحقيقية بدقة 0.05 أو 0.02 mm — اقرأ دقة قدمتك من الجسم.</small></div>
}

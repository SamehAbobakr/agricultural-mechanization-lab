import React, { useEffect, useState } from 'react'
import { parts } from './data/tractor.js'
import { save, setBest } from './lib/progress.js'
import Tractor3D from './Tractor3D.jsx'

const P = id => parts.find(p => p.id === id)
const STEPS = [
  ['engine', 'نقطة البداية: المحرك يحوّل الوقود إلى حركة دورانية — كل القدرة تنبع من هنا.'],
  ['clutch', 'القابض يصل المحرك بناقل الحركة أو يفصله، فتستطيع الوقوف دون إطفاء المحرك وتغيير الترس.'],
  ['trans', 'ناقل الحركة يغيّر النسبة: ترس أبطأ = عزم أكبر وسرعة أقل.'],
  ['final', 'التخفيض النهائي والمحور الخلفي يزيدان العزم أكثر ويديران العجلات الكبيرة التي تولّد الجر.'],
  ['drawbar', 'عند قضيب الجر تتحوّل قوة الدفع إلى قوة شدّ تسحب المعدة: P = F × v.'],
  ['pto', 'فرع آخر: عمود الـ PTO يأخذ قدرة المحرك مباشرة ليدير معدات دوّارة.'],
  ['hyd', 'فرع ثالث: مضخة الهيدروليك تعمل من المحرك وتغذّي الأسطوانات.'],
  ['hitch', 'والوصلة الثلاثية ترفع المعدات المركّبة بالقدرة الهيدروليكية. هكذا تكتمل الصورة.'] ]

function Tour() {
  const [i, setI] = useState(0), [play, setPlay] = useState(false)
  useEffect(() => { if (!play) return; const t = setInterval(() => setI(k => (k + 1) % STEPS.length), 4500); return () => clearInterval(t) }, [play])
  const [id, tx] = STEPS[i], p = P(id)
  return <div className="card"><h3>جولة مسار القدرة — من الوقود إلى الحقل</h3>
    <div className="ws"><Tractor3D sel={id} onPick={x => { const k = STEPS.findIndex(s => s[0] === x); if (k >= 0) { setI(k); setPlay(false) } }} />
      <div><span className="badge">الخطوة {i + 1} / {STEPS.length}</span><h3>{p.ar}</h3><p>{tx}</p><p className="warn"><b>⚠️</b> {p.safe}</p>
        <div className="row"><button className="chip" onClick={() => { setPlay(false); setI((i + STEPS.length - 1) % STEPS.length) }}>→ السابق</button><button className="btn" onClick={() => { setPlay(false); setI((i + 1) % STEPS.length) }}>التالي ←</button><button className={'chip ' + (play ? 'on' : '')} onClick={() => setPlay(!play)}>{play ? 'إيقاف' : 'تشغيل تلقائي'}</button></div>
        <div className="dots">{STEPS.map((s, k) => <button key={s[0]} className={'dot' + (k === i ? ' on' : k < i ? ' done' : '')} onClick={() => { setPlay(false); setI(k) }} aria-label={P(s[0]).ar} />)}</div></div></div></div>
}
const shuffle = a => [...a].sort(() => Math.random() - .5)
const round = () => { const t = parts[Math.floor(Math.random() * parts.length)]; return { t, o: shuffle([t, ...shuffle(parts.filter(x => x.id !== t.id)).slice(0, 3)]) } }
function Match({ st, setSt, uid }) {
  const [r, setR] = useState(round), [n, setN] = useState(0), [ok, setOk] = useState(0), [fb, setFb] = useState('')
  const go = id => { const g = id === r.t.id, k = ok + g; setFb(g ? '✅ صح' : `❌ الصحيح: ${r.t.ar}`)
    if (n + 1 === 6) { const s = setBest(st, uid, 'sim', Math.round(k / 6 * 100)); setSt(s); save(s) } setOk(k); setN(n + 1); if (n + 1 < 6) setR(round()) }
  const done = n >= 6
  return <div className="card"><h3>تحدّي التعرّف على الأجزاء (يُحتسب كدرجة المحاكاة)</h3>{done ? <><p><b>{ok}/6</b> {fb}</p><button className="btn" onClick={() => { setN(0); setOk(0); setFb(''); setR(round()) }}>حاول مجددًا</button></> :
    <><p>أي جزء له هذه الوظيفة؟ ({n + 1}/6) {fb}</p><blockquote className="lesson">{r.t.fn}</blockquote><div className="row">{r.o.map(o => <button key={o.id} className="chip" onClick={() => go(o.id)}>{o.ar}</button>)}</div></>}<small>أفضل نتيجة تُحفظ. تدرّب أولًا في الجولة أعلاه ثم في صفحة «الورشة».</small></div>
}
export default function AnatomyLab({ st, setSt, uid }) { return <><Tour /><Match st={st} setSt={setSt} uid={uid} /></> }

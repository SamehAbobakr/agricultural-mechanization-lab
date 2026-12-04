import React, { useRef, useState } from 'react'
import { units } from './data/content.js'
import { save, sanitize, score, WEIGHTS, PASS, MIN_SIM, MIN_MISSION } from './lib/progress.js'

const Seg = ({ v, set, opts }) => <div className="seg" role="radiogroup">{opts.map(([k, t]) => <button key={String(k)} role="radio" aria-checked={v === k} className={'chip ' + (v === k ? 'on' : '')} onClick={() => set(k)}>{t}</button>)}</div>
const Row = ({ t, d, children }) => <div className="set-row"><div><b>{t}</b>{d && <small>{d}</small>}</div>{children}</div>
const webgl = () => { try { return !!document.createElement('canvas').getContext('webgl') } catch { return false } }

export function Settings({ st, setSt, prefs, setPrefs }) {
  const file = useRef(null), [msg, setMsg] = useState(''), [uid, setUid] = useState('u1'), P = (k, v) => setPrefs({ ...prefs, [k]: v })
  const ready = units.filter(u => u.ready), done = ready.filter(u => score(st.units[u.id]).mastered).length, started = Object.keys(st.units).length
  const exp = () => { const b = new Blob([JSON.stringify({ app: 'aml', v: 1, at: new Date().toISOString(), progress: st }, null, 1)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'aml-progress.json'; a.click(); URL.revokeObjectURL(a.href); setMsg('تم تصدير ملف التقدم.') }
  const imp = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return
    try { const o = JSON.parse(await f.text()), p = o.progress || o; if (!p || typeof p.units !== 'object') throw 0; const n = sanitize(p); if (confirm('سيستبدل هذا التقدم الحالي. متابعة؟')) { setSt(n); save(n); setMsg('تم استيراد التقدم.') } } catch { setMsg('❌ الملف غير صالح.') } }
  const resetUnit = () => { if (confirm('مسح تقدم هذه الوحدة فقط؟')) { const u = { ...st.units }; delete u[uid]; const n = { ...st, units: u }; setSt(n); save(n); setMsg('تم مسح الوحدة.') } }
  return <><h1>الإعدادات <small>Settings</small></h1>
    <div className="card"><h3>المظهر والراحة</h3>
      <Row t="السمة" d="التلقائي يتبع نظام جهازك"><Seg v={prefs.theme} set={v => P('theme', v)} opts={[['light', 'فاتح'], ['dark', 'داكن'], ['auto', 'تلقائي']]} /></Row>
      <Row t="حجم الخط"><Seg v={prefs.font} set={v => P('font', v)} opts={[[.94, 'صغير'], [1, 'عادي'], [1.12, 'كبير'], [1.25, 'كبير جدًا']]} /></Row>
      <Row t="الحركة" d="يوقف الدوران التلقائي للجرار والانتقالات"><Seg v={prefs.motion} set={v => P('motion', v)} opts={[['auto', 'حسب النظام'], ['reduce', 'تقليل'], ['full', 'كاملة']]} /></Row>
      <Row t="جودة المجسّم ثلاثي الأبعاد" d="«متوازنة» أخف على الجوال والبطارية؛ تُطبَّق عند فتح الورشة"><Seg v={prefs.quality} set={v => P('quality', v)} opts={[['balanced', 'متوازنة'], ['high', 'عالية']]} /></Row></div>
    <div className="card"><h3>تقدّمك</h3><div className="stats"><p className="stat"><b>{started}</b><span>وحدات بدأتها</span></p><p className="stat"><b>{done}</b><span>وحدات Mastered</span></p><p className="stat"><b>{ready.length}</b><span>وحدات متاحة</span></p></div>
      <div className="row"><button className="btn" onClick={exp}>تصدير التقدم (JSON)</button><button className="chip" onClick={() => file.current.click()}>استيراد</button><input ref={file} type="file" accept="application/json" hidden onChange={imp} /></div>
      <small>التقدم محفوظ في هذا المتصفح فقط؛ صدّره كنسخة احتياطية أو لنقله لجهاز آخر.</small>
      <div className="row"><select value={uid} onChange={e => setUid(e.target.value)} aria-label="الوحدة">{ready.map(u => <option key={u.id} value={u.id}>{u.ar}</option>)}</select><button className="chip" onClick={resetUnit}>مسح هذه الوحدة</button>
        <button className="btn danger" onClick={() => { if (confirm('مسح كل التقدم؟ لا يمكن التراجع.')) { const n = { units: {}, settings: {} }; setSt(n); save(n); setMsg('تم مسح كل التقدم.') } }}>مسح الكل</button></div>
      <p role="status" aria-live="polite">{msg}</p></div>
    <div className="card"><h3>حالة جهازك</h3><table><tbody><tr><td>WebGL (المجسّم الحقيقي)</td><td className={webgl() ? 'ok' : 'bad'}>{webgl() ? 'مدعوم' : 'غير مدعوم — تُستخدم النسخة المبسّطة'}</td></tr>
      <tr><td>الشاشة</td><td className="mono">{innerWidth}×{innerHeight} @{devicePixelRatio || 1}x</td></tr><tr><td>الإصدار</td><td className="mono">AML 0.10</td></tr></tbody></table></div></>
}
export function About() {
  const ready = units.filter(u => u.ready).length
  return <><h1>عن المشروع <small>About</small></h1>
    <section className="about-hero card"><h2>مختبر الميكنة الزراعية</h2><p className="lead">بيئة تدريب هندسي تفاعلية تأخذك من «ما هو الجرار؟» إلى «شخّص هذا العطل واحسب القدرة المطلوبة» — بالمجسّمات والمحاكاة والحسابات والمهام الميدانية، لا بالقراءة وحدها.</p>
      <div className="stats"><p className="stat"><b>{ready}/{units.length}</b><span>وحدات جاهزة</span></p><p className="stat"><b>12</b><span>جزءًا في الجرار ثلاثي الأبعاد</span></p><p className="stat"><b>6</b><span>وظائف مستهدفة في «جاهزية سوق العمل»</span></p></div></section>
    <div className="grid"><div className="card"><h3>كيف تتعلّم هنا؟</h3><p>تعلّم ← شاهد ← احسب/جرّب ← اختبر. كل وحدة تجمع درسًا وصورًا حقيقية وتفاعلًا ثم تقييمًا.</p></div>
      <div className="card"><h3>كيف يُحسب التقدم؟</h3><p>{Object.entries(WEIGHTS).map(([k, w]) => `${k} ${w}%`).join(' · ')}. النجاح ≥ {PASS}% مع حد أدنى {MIN_SIM}% للمحاكاة و{MIN_MISSION}% للمهمة — فلا يُمنح Mastered بمشاهدة الدرس فقط.</p></div>
      <div className="card"><h3>التقنية</h3><p>React + Vite، واجهة RTL، ومجسّم WebGL مكتوب بلا مكتبات خارجية، وحفظ التقدم محليًا في المتصفح دون حسابات.</p></div></div>
    <h2>خريطة الوحدات</h2><ol className="journey">{units.map(u => <li key={u.id}><span className="stake">{u.n}</span><a className="stop" href={`#/unit/${u.id}`}><span><b>{u.ar}</b><small>{u.en}</small><em>{u.ready ? 'متاحة' : 'قيد الإعداد'}</em></span></a></li>)}</ol>
    <div className="card"><h3>المصادر والحدود</h3><ul><li>الصور من Wikimedia Commons مع نسب المصدر أسفل كل صورة؛ والفيديوهات روابط FAO وصفحات خارجية.</li><li>المجسّم والمحاكاة نماذج تعليمية مبسّطة وليست موديلًا بعينه، والأرقام افتراضات تعليمية.</li><li>بعض المراجع عليها علامة «TODO: verify» لحين مطابقتها بمقرّرك.</li><li>لا تغني المحاكاة عن التدريب العملي وكتيّب تشغيل الجرار وتعليمات السلامة.</li></ul></div></>
}

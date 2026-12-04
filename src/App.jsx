import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react'
import { units, photos, videoCards, FAO_VIDEOS } from './data/content.js'
import { headline } from './lib/career.js'
import Simulator from './Simulator.jsx'
import MaintenanceLab from './MaintenanceLab.jsx'
import ProceduresLab from './ProceduresLab.jsx'
import Missions from './Missions.jsx'
import FinalTest from './FinalTest.jsx'
import EngineLab from './Engine.jsx'
import AnatomyLab from './Tour.jsx'
import Capstone from './Capstone.jsx'
import TransmissionLab from './Transmission.jsx'
import TillageLab from './Tillage.jsx'
import Explainer from './Explainers.jsx'
import { finalQ2, finalQ3, finalQ4, finalQ5 } from './data/missions.js'
import { Settings, About } from './Settings.jsx'
import { loadPrefs, savePrefs, resolveTheme } from './lib/prefs.js'
import { load, save, score, setBest, drawbarKW, PASS } from './lib/progress.js'
import { overview, remaining } from './lib/overview.js'
import Progress from './Progress.jsx'
import Daily from './Daily.jsx'
import { simQ6, missionQ6, finalQ6 } from './data/u6.js'
import { simQ0, missionQ0, finalQ0 } from './data/u0.js'
import { simQ7, missionQ7, finalQ7 } from './data/u7.js'
import { simQ8, missionQ8, finalQ8 } from './data/u8.js'
import { simQ9, missionQ9, finalQ9 } from './data/u9.js'
import Certificate from './Certificate.jsx'
import { PageHead, NotFound, Bar } from './ui.jsx'
import { Profile, RoomHead, Paths } from './Hub.jsx'
import { cases } from './data/faults.js'
import { procs } from './data/procedures.js'
import { touchDay } from './lib/xp.js'

// Heavy / rarely-first pages are code-split: the WebGL workshop and the career page load on demand.
const Workshop = lazy(() => import('./Workshop.jsx'))
const Career = lazy(() => import('./Career.jsx'))
const GROUPS = [[null, [['/', 'Dashboard', 'لوحة التحكم']]],
  ['تعلّم', [['/map', 'Learning Map', 'خريطة التعلم'], ['/workshop', 'Workshop', 'الورشة'], ['/simulator', 'Simulator', 'المحاكي']]],
  ['تدرّب', [['/maintenance', 'Maintenance Lab', 'معمل الصيانة'], ['/procedures', 'Procedures Lab', 'معمل الإجراءات'], ['/missions', 'Field Missions', 'المهام الميدانية'], ['/daily', 'Daily Challenge', 'التحدّى اليومى']]],
  ['التوظيف', [['/career', 'Career Readiness', 'جاهزية سوق العمل']]],
  ['تابع', [['/progress', 'Progress', 'تقدّمك'], ['/certificate', 'Certificate', 'شهادة الإتمام'], ['/settings', 'Settings', 'الإعدادات'], ['/about', 'About', 'عن المشروع']]]]
const useHash = () => { const [h, s] = useState(location.hash.slice(1) || '/'); useEffect(() => { const f = () => s(location.hash.slice(1) || '/'); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, []); return h }

function Media({ m }) {
  return <figure className="media"><img src={m.src} alt={m.ar} loading="lazy" onError={e => { e.currentTarget.style.display = 'none' }} />
    <figcaption>{m.ar}<br /><small>{m.credit} · {m.license} · <a href={m.full} target="_blank" rel="noreferrer">المصدر</a></small></figcaption></figure>
}
function Calc() {
  const [f, setF] = useState(20), [v, setV] = useState(7.2)
  return <div className="card"><h3>حاسبة قدرة السحب (الحساب)</h3>
    <label>قوة الشد F (kN)<input type="number" min="0" value={f} onChange={e => setF(+e.target.value)} /></label>
    <label>السرعة v (km/h)<input type="number" min="0" value={v} onChange={e => setV(+e.target.value)} /></label>
    <p className="mono">P = {f} × ({v}/3.6) = <b>{drawbarKW(f, v).toFixed(2)} kW</b></p>
    <small>الافتراضات: قدرة سحب نظرية = قوة × سرعة؛ تتجاهل الانزلاق (slip) وفاقد الدفع. ليست قدرة المحرك.</small></div>
}
// Seeded shuffle (mulberry32) so a retry shows the options in a new order and positions cannot be memorised.
function shuffled(n, seed) { const a = [...Array(n).keys()]; let t = seed >>> 0; const r = () => { t += 0x6D2B79F5; let x = Math.imul(t ^ t >>> 15, 1 | t); x ^= x + Math.imul(x ^ x >>> 7, 61 | x); return ((x ^ x >>> 14) >>> 0) / 4294967296 }; for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
function Quiz({ u, st, setSt }) {
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 2 ** 31)), [ans, setAns] = useState({}), [done, setDone] = useState(false)
  const items = useMemo(() => u.quiz.map((q, qi) => { const p = shuffled(q.o.length, seed + qi * 7919); return { q: q.q, why: q.why, o: p.map(k => q.o[k]), a: p.indexOf(q.a) } }), [u, seed])
  const correct = items.filter((q, i) => ans[i] === q.a).length, pct = Math.round(correct / items.length * 100), best = st.units?.[u.id]?.quiz
  // Keep the BEST attempt (a retake can never lower the recorded score).
  const submit = () => { setDone(true); const n = setBest(st, u.id, 'quiz', pct); setSt(n); save(n) }
  const retry = () => { setSeed(Math.floor(Math.random() * 2 ** 31)); setAns({}); setDone(false) }
  return <div className="card"><h3>أسئلة تطبيقية</h3>{items.map((q, i) => <div key={i} className="q"><p><b>{i + 1}.</b> {q.q}</p>
    {q.o.map((o, j) => <label key={j} className={done ? (j === q.a ? 'ok' : ans[i] === j ? 'bad' : '') : ''}><input type="radio" name={`${u.id}-quiz-${i}`} disabled={done} checked={ans[i] === j} onChange={() => setAns({ ...ans, [i]: j })} /> {o}</label>)}
    {done && <small>{q.why}</small>}</div>)}
    {!done ? <button className="btn" disabled={Object.keys(ans).length < items.length} onClick={submit}>تسليم</button> : <p><b>النتيجة: {pct}%</b> · أفضل نتيجة لك {Math.max(pct, best ?? 0)}% — هذا جزء واحد فقط من التقييم (30%). <button className="chip" onClick={retry}>إعادة المحاولة (ترتيب جديد)</button></p>}</div>
}
const Pic = ({ m, cls = '' }) => <img className={cls} src={m.src} alt={m.ar} loading="lazy" onError={e => { e.currentTarget.style.visibility = 'hidden' }} />
const go = id => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
const ML = { u0: ['tractor', 'الجرار كاملًا'], u1: ['tractor', 'الجرار كاملًا'], u3: ['tractor', 'الجرار كاملًا'], u4: ['gears', 'زوج التروس'], u5: ['plough', 'المحراث المطرحي'], u6: ['hitch', 'الوصلة الثلاثية'], u7: ['sprayer', 'الرشّاش ذو الذراع'], u8: ['tractor', 'الجرار كاملًا'], u9: ['tractor', 'الجرار كاملًا'] }
function Unit({ id, st, setSt }) {
  const u = units.find(x => x.id === id); if (!u) return <Soon t="وحدة غير موجودة" />
  const cover = u.media?.[0] || u.preview
  const head = <header className="banner">{cover && <Pic m={cover} cls="banner-img" />}<div className="banner-body"><h1>{u.ar}</h1><p className="en">{u.en}</p></div></header>
  if (!u.ready) return <>{head}<Soon t="المحتوى قيد الإعداد في مرحلة قادمة" /></>
  return <>{head}
    <RoomHead u={u} st={st} />
    <div className="steps" role="navigation">{[['learn', 'تعلّم'], ['see', 'شاهد'], ['calc', 'احسب'], ['test', 'اختبر']].map(([k, t], i) => <button key={k} onClick={() => go(k)}><b>{i + 1}</b>{t}</button>)}</div>
    <section id="learn"><h2>Task 1 · ماذا ستتعلّم</h2><ul className="goals">{u.goals.map(g => <li key={g}>{g}</li>)}</ul>
      {u.lesson.map(s => <div className="lesson" key={s.h}><h3>{s.h}</h3><p>{s.p}</p>
        {s.pts && <ul className="pts">{s.pts.map(x => <li key={x}>{x}</li>)}</ul>}
        {s.anim && <Explainer id={s.anim} />}
        {s.ex && s.ex.map(e => <div className="ex" key={e.t}><b>✏️ {e.t}</b>{e.l.map(l => <div key={l} className="mono">{l}</div>)}</div>)}
        {s.fig != null && u.media?.[s.fig] && <figure className="inlinefig"><Pic m={u.media[s.fig]} /><figcaption>{u.media[s.fig].ar}<small> — {u.media[s.fig].credit}</small></figcaption></figure>}
        {s.tip && <div className="note tip">💡 {s.tip}</div>}{s.warn && <div className="note warn">⚠️ {s.warn}</div>}</div>)}
      {u.mistakes && <div className="card"><h3>أخطاء شائعة يقع فيها الدارسون</h3><ul className="pts">{u.mistakes.map(x => <li key={x}>{x}</li>)}</ul></div>}
      {u.terms && <div className="card"><h3>قاموس المصطلحات</h3><dl className="terms">{u.terms.map(([e, a, d]) => <div key={e}><dt>{a} <small>({e})</small></dt><dd>{d}</dd></div>)}</dl></div>}
      {u.summary && <div className="card"><h3>ملخّص الوحدة</h3><ol className="pts">{u.summary.map(x => <li key={x}>{x}</li>)}</ol></div>}</section>
    <section id="see"><h2>Task 1 · شاهد الآلة كما هي في الحقل</h2>
      <div className="gallery">{u.media.map((m, i) => <figure key={m.src} className={i === 0 ? 'wide' : ''}><Pic m={m} /><figcaption>{m.ar}<small> — {m.credit}، {m.license} · <a href={m.full} target="_blank" rel="noreferrer">المصدر</a></small></figcaption></figure>)}</div>
      <h3>فيديوهات وشروحات</h3><div className="videos">{(u.vids || videoCards).map(v => <a key={v.t} href={v.url || FAO_VIDEOS} target="_blank" rel="noreferrer" className="vcard"><Pic m={photos[v.poster]} /><span className="play" aria-hidden="true" /><b>{v.t}</b></a>)}</div>
      <small>الشروحات المتحركة التفاعلية موجودة داخل الدروس أعلاه. الروابط هنا تُفتح في صفحات خارجية؛ نتائج YouTube بحث مباشر ولم نعتمد فيديو بعينه بعد.</small></section>
    <section id="calc"><h2>Task 3 · {u.id === 'u1' ? 'احسبها بنفسك' : 'جرّب بنفسك'}</h2>{u.id === 'u9' ? <FinalTest st={st} setSt={setSt} uid={u.id} k="sim" qs={simQ9} title="تحدّي حسابات الصيانة والتكلفة (25%)" /> : u.id === 'u2' ? <EngineLab st={st} setSt={setSt} uid={u.id} /> : u.id === 'u3' ? <AnatomyLab st={st} setSt={setSt} uid={u.id} /> : u.id === 'u4' ? <TransmissionLab st={st} setSt={setSt} uid={u.id} /> : u.id === 'u5' ? <TillageLab st={st} setSt={setSt} uid={u.id} /> : u.id === 'u8' ? <FinalTest st={st} setSt={setSt} uid={u.id} k="sim" qs={simQ8} title="تحدّي حسابات المزرعة المتكامل (25%)" /> : u.id === 'u7' ? <FinalTest st={st} setSt={setSt} uid={u.id} k="sim" qs={simQ7} title="تحدّي المعايرة والحسابات (25%)" /> : u.id === 'u0' ? <FinalTest st={st} setSt={setSt} uid={u.id} k="sim" qs={simQ0} title="تحدّي «سمّي الأجزاء» (25%)" /> : u.id === 'u6' ? <FinalTest st={st} setSt={setSt} uid={u.id} k="sim" qs={simQ6} title="تحدّي الحسابات الهيدروليكية (25%)" /> : <Calc />}{ML[u.id] && <a className="card ml3d" href={'#/workshop/' + ML[u.id][0]}>🧊 جرّب المجسّم ثلاثي الأبعاد: <b>{ML[u.id][1]}</b> ←</a>}</section>
    <section id="test"><h2>Task 2 · 4 · 5 · اختبر فهمك (أسئلة ← مهمة ← نهائي)</h2><Quiz u={u} st={st} setSt={setSt} />{u.id === 'u1' && <FinalTest st={st} setSt={setSt} />}{u.id !== 'u1' && <>{u.id === 'u9' ? <FinalTest st={st} setSt={setSt} uid={u.id} k="mission" qs={missionQ9} title="المهمة الميدانية: يوم صيانة (30%)" /> : u.id === 'u8' ? <FinalTest st={st} setSt={setSt} uid={u.id} k="mission" qs={missionQ8} title="المهمة الميدانية: يوم عمل كامل (30%)" /> : u.id === 'u7' ? <FinalTest st={st} setSt={setSt} uid={u.id} k="mission" qs={missionQ7} title="المهمة الميدانية: يوم رش وحصاد (30%)" /> : u.id === 'u0' ? <FinalTest st={st} setSt={setSt} uid={u.id} k="mission" qs={missionQ0} title="المهمة الميدانية: أول يوم عمل (30%)" /> : u.id === 'u6' ? <FinalTest st={st} setSt={setSt} uid={u.id} k="mission" qs={missionQ6} title="المهمة الميدانية: ورشة الهيدروليك (30%)" /> : <Capstone uid={u.id} st={st} setSt={setSt} />}<FinalTest st={st} setSt={setSt} uid={u.id} n={u.n} qs={{ u2: finalQ2, u3: finalQ3, u4: finalQ4, u5: finalQ5, u6: finalQ6, u0: finalQ0, u7: finalQ7, u8: finalQ8, u9: finalQ9 }[u.id]} /></>}
      <div className="card"><h3>المراجع</h3><ul>{u.refs.map(r => <li key={r.t}>{r.u ? <a href={r.u} target="_blank" rel="noreferrer">{r.t}</a> : r.t}</li>)}</ul>
      <small>تنبيه سلامة: المحاكاة تعليمية ولا تغني عن التدريب العملي وكتيّب تشغيل الموديل.</small></div></section></>
}
const Soon = ({ t }) => <div className="card soon"><h3>🚧 {t}</h3><p>مخطّط لمراحل قادمة حسب خطة التنفيذ في docs/PROGRESS.md</p></div>
const current = st => units.find(u => u.ready && !score(st.units[u.id]).mastered) || units[0]
const STATIONS = [['/workshop', 'الورشة', 'اضغط على أجزاء الجرار وافهم وظيفة كل جزء', 'cut'], ['/simulator', 'المحاكي', 'غيّر الترس والحمل وشاهد السرعة والقوة', 'modern'], ['/maintenance', 'معمل الصيانة', 'شخّص أعطالًا حقيقية بالأعراض والفحوصات', 'deutz'], ['/procedures', 'معمل الإجراءات', 'رتّب خطوات تغيير المحمل وإزالة انسداد الـ PTO والتزوّد بالوقود', 'cut'], ['/missions', 'المهام الميدانية', 'اختر الجرار المناسب لعمل حقلي واكتب مبرّرك', 'hero']]
function Dash({ st }) {
  const c = current(st), s = score(st.units[c.id]), o = overview(st, units), rem = remaining(st.units[c.id]), hl = headline(st)
  return <><section className="hero"><Pic m={photos.hero} cls="hero-img" /><div className="hero-body"><h1>من أول جرار إلى أول وظيفة</h1>
    <p>رحلة تدريب هندسي بصور حقيقية وحسابات ومحاكاة، تنتهي بدليل مهارات وسيرة ذاتية. ساعة يوميًا تكفي.</p><a className="btn big" href={`#/unit/${c.id}`}>أكمل: {c.ar}</a></div>
    <small className="credit">{photos.hero.credit} · <a href={photos.hero.full} target="_blank" rel="noreferrer">المصدر</a></small></section>
    <Profile st={st} units={units} cases={cases} procs={procs} />
    <a className="card careerstrip" href="#/career"><span aria-hidden="true">💼</span><span><b>جاهزيتك لوظيفة «{hl.role.ar}»: {hl.overall}%</b><small>{hl.verdict} · اعرف الفجوات وحضّر المقابلة وكوّن سيرتك ←</small></span></a>
    <section className="strip" aria-label="تقدّمك">
      <div><small>الوحدة الحالية</small><b>{c.ar}</b><Bar v={Math.round(s.total)} label="الإجمالي" min={PASS} /></div>
      <div><small>وحدات متقنة</small><b>{o.mastered} من {o.total}</b><a href="#/progress">تفاصيل التقدم</a></div>
      <div><small>المتبقي للإتقان</small>{rem.length ? <ul>{rem.slice(0, 2).map(x => <li key={x}>{x}</li>)}</ul> : <b className="ok">أتممت المتطلبات</b>}</div>
    </section>
    <h2>محطات التدريب</h2><div className="stations">{STATIONS.map(([p, t, d, k], i) => <a key={p} href={'#' + p} className={'station-card' + (i === 0 ? ' big' : '')}><Pic m={photos[k]} /><span><b>{t}</b>{d}</span></a>)}</div></>
}
function Map({ st }) {
  const c = current(st), thumbs = { u1: photos.hero, u2: photos.deutz, u3: photos.cut, u4: photos.modern, u5: photos.hero, u6: photos.modern, u0: photos.hero, u7: photos.fleet, u8: photos.hero, u9: photos.deutz }
  return <><PageHead ar="مسار التعلّم" en="Learning Path">كل وحدة غرفة (Room) فيها مهام مرقّمة، وكل مهمة بتديك XP.</PageHead>
    <Paths st={st} units={units} curId={c.id} thumbs={thumbs} Pic={Pic} /></>
}
export default function App() {
  const h = useHash(), [st, setSt] = useState(load), [prefs, setPrefs] = useState(loadPrefs), [sys, setSys] = useState(0), [open, setOpen] = useState(false)
  const theme = resolveTheme(prefs), setTheme = t => setPrefs({ ...prefs, theme: t })
  useEffect(() => { const m = matchMedia('(prefers-color-scheme: dark)'), f = () => setSys(x => x + 1); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  useEffect(() => { const d = document.documentElement; d.dataset.theme = theme; d.dataset.motion = prefs.motion; d.style.fontSize = prefs.font * 100 + '%'; savePrefs(prefs) }, [prefs, theme, sys])
  useEffect(() => { setOpen(false); scrollTo(0, 0) }, [h])
  useEffect(() => { const n = touchDay(st); if (n !== st) { setSt(n); save(n) } }, [st])
  let view
  if (h === '/') view = <Dash st={st} />; else if (h === '/map') view = <Map st={st} />; else if (h.startsWith('/unit/')) view = <Unit id={h.split('/')[2]} st={st} setSt={setSt} />
  else if (h === '/career' || h.startsWith('/career/')) view = <Career st={st} setSt={setSt} sub={h.split('/')[2] || ''} />
  else if (h === '/certificate') view = <Certificate st={st} setSt={setSt} />
  else if (h === '/progress') view = <Progress st={st} />; else if (h === '/settings') view = <Settings st={st} setSt={setSt} prefs={prefs} setPrefs={setPrefs} />; else if (h === '/about') view = <About />
  else if (h.startsWith('/workshop')) view = <Workshop key={h} st={st} setSt={setSt} start={h.split('/')[2]} />
  else if (h === '/simulator') view = <Simulator />
  else if (h === '/maintenance') view = <MaintenanceLab st={st} setSt={setSt} />
  else if (h === '/procedures') view = <ProceduresLab st={st} setSt={setSt} />
  else if (h === '/daily') view = <Daily st={st} setSt={setSt} />
  else if (h === '/missions') view = <Missions st={st} setSt={setSt} />
  else view = <NotFound />
  return <div className="app"><a className="skip" href="#/" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus() }}>تخطّي إلى المحتوى</a><header><button className="menu" onClick={() => setOpen(!open)} aria-label="القائمة">☰</button><b className="brand">AML</b>
    <button className="menu" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="تبديل المظهر">{theme === 'light' ? '☾' : '☀'}</button></header>
    <nav className={open ? 'open' : ''} aria-label="التنقل الرئيسي"><div className="brand-big">مختبر الميكنة<small>Agricultural Mechanization Lab</small></div>
      {GROUPS.map(([g, items]) => <div className="ngroup" key={g || 'top'}>{g && <span className="ntitle">{g}</span>}{items.map(([p, en, ar]) => { const on = h === p || (p === '/map' && h.startsWith('/unit')) || (p !== '/' && h.startsWith(p + '/')); return <a key={p} href={'#' + p} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined}>{ar}<small lang="en">{en}</small></a> })}</div>)}
      <button className="theme" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>{theme === 'light' ? 'مظهر داكن' : 'مظهر فاتح'}</button></nav>
    <main id="main" tabIndex={-1}><Suspense fallback={<p role="status">جاري التحميل…</p>}>{view}</Suspense></main></div>
}

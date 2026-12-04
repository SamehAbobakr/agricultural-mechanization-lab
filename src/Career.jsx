import React, { useMemo, useState } from 'react'
import { units } from './data/content.js'
import { fun } from './data/fun.js'
import { COMPS, ROLES, PROOFS, IV, IV_CATS, VOCAB, VOCAB_CATS, SPEC } from './data/career.js'
import { levels, roleReport, allRoles, headline, GATES, proofDone, proofVerified, vocabKnown, specBest, ivCoverage, ivDone, trainingMinutes } from './lib/career.js'
import { save, score } from './lib/progress.js'
import { day } from './lib/xp.js'
import { PageHead, Bar } from './ui.jsx'

const TABS = [['', 'نظرة عامة', 'Overview'], ['proof', 'الإثبات العملي', 'Hands-on'], ['interview', 'تحضير المقابلة', 'Interview'], ['english', 'الإنجليزية التقنية', 'Tech English'], ['cv', 'السيرة الذاتية', 'CV']]
// Persist a change to st.career (immutable update).
const useCareer = (st, setSt) => fn => { const n = { ...st, career: fn(st.career || {}) }; setSt(n); save(n) }

export default function Career({ st, setSt, sub = '' }) {
  const upd = useCareer(st, setSt)
  const tab = TABS.some(t => t[0] === sub) ? sub : ''
  return <div className="career"><div className="noprint"><PageHead ar="جاهزية سوق العمل" en="Career Readiness">من «أنا اتعلّمت» إلى «أنا أقدر أثبت»: وظائف حقيقية، ومهارات مطلوبة، ودليل عملي، وتحضير مقابلة، وسيرة ذاتية من إنجازاتك.</PageHead></div>
    <div className="tabs noprint" role="tablist" aria-label="أقسام جاهزية سوق العمل">{TABS.map(([k, ar, en]) => <a key={k} href={'#/career' + (k ? '/' + k : '')} role="tab" aria-selected={tab === k} className={'tab' + (tab === k ? ' on' : '')}>{ar}<small lang="en">{en}</small></a>)}</div>
    {tab === '' && <Overview st={st} upd={upd} />}
    {tab === 'proof' && <Proof st={st} upd={upd} />}
    {tab === 'interview' && <Interview st={st} upd={upd} />}
    {tab === 'english' && <English st={st} upd={upd} />}
    {tab === 'cv' && <CV st={st} setSt={setSt} upd={upd} />}</div>
}

function Overview({ st, upd }) {
  const L = useMemo(() => levels(st), [st]), reports = useMemo(() => allRoles(st), [st])
  const chosen = st.career?.role || headline(st).role.id, rep = reports.find(r => r.role.id === chosen) || reports[0], r = rep.role
  return <>
    <div className="card honest"><h3>🧭 كلمة صريحة قبل ما تبدأ</h3><p>الموقع بيبني <b>المعرفة</b> ويدّيك <b>دليل مهارة</b> تقدر تعرضه. لكن أي صاحب عمل هيسأل كمان عن <b>ساعات عملية حقيقية</b> وسلامة والتزام. علشان كده الجاهزية هنا = ٧٠٪ معرفة + ٣٠٪ إثبات عملي، ومش بنقول «جاهز» إلا لو الاتنين موجودين.</p></div>
    <h2>اختر الوظيفة المستهدفة</h2>
    <div className="rolegrid">{reports.map(x => <button key={x.role.id} className={'rolecard' + (x.role.id === r.id ? ' on' : '')} onClick={() => upd(c => ({ ...c, role: x.role.id }))} aria-pressed={x.role.id === r.id}>
      <span className="ri" aria-hidden="true">{x.role.icon}</span><b>{x.role.ar}</b><small lang="en">{x.role.en}</small><span className={'vd' + (x.ready ? ' ok' : '')}>{x.overall}% · {x.verdict}</span></button>)}</div>
    <section className="card" aria-label="تقرير الجاهزية"><h3>{r.icon} {r.ar}</h3><p>{r.blurb}</p>
      <Bar v={rep.overall} label="الجاهزية الكلية" min={GATES.overall} /><Bar v={rep.know} label="المعرفة (70%)" /><Bar v={rep.hands} label={`الإثبات العملي (30%) — ${rep.done} من ${r.proof.length}`} min={GATES.hands} />
      <p className={'verdict' + (rep.ready ? ' ok' : '')}>{rep.ready ? '✅ جاهز للتقديم على هذه الوظيفة بملف قوي.' : `الحالة: ${rep.verdict}. ` + rep.why.join(' · ')}</p>
      <h4>مهام الوظيفة المعتادة</h4><ul className="pts">{r.tasks.map(t => <li key={t}>{t}</li>)}</ul></section>
    <section className="card"><h3>🎯 أسرع طريق لسدّ الفجوة</h3>
      {rep.gaps.length === 0 && rep.missing.length === 0 ? <p>لا توجد فجوات ظاهرة. راجع قسم المقابلة والسيرة الذاتية وقدّم.</p> : <ol className="pts">
        {rep.gaps.slice(0, 4).map(g => <li key={g.c.id}><a href={g.c.href}>{g.c.ar}</a> — مستواك {g.lvl}% والمطلوب {GATES.gap}%{g.w === 3 ? ' (حرجة لهذه الوظيفة)' : ''}</li>)}
        {rep.missing.slice(0, 3).map(p => <li key={p.id}><a href="#/career/proof">إثبات عملي</a>: {p.ar}</li>)}</ol>}</section>
    <section className="card"><h3>خارج الموقع: ما سيسأل عنه صاحب العمل</h3><ul className="pts">{r.outside.map(t => <li key={t}>{t}</li>)}</ul><small>هذه أمور لا يستطيع أي موقع إعطاءها لك؛ اطلبها من ورشة أو مزرعة أو وكيل قريب منك.</small></section>
    <h2>مصفوفة مهاراتك</h2><div className="card matrix">{COMPS.map(c => <div key={c.id} className={r.req[c.id] ? 'req' : ''}><Bar v={L[c.id]} label={c.ar + (r.req[c.id] ? ' ★'.repeat(r.req[c.id]) : '')} min={GATES.gap} /></div>)}<small>النجوم = أهمية المهارة للوظيفة المختارة (★ مفيدة · ★★★ حرجة). الخط = الحد المطلوب {GATES.gap}%.</small></div></>
}

function Proof({ st, upd }) {
  const done = PROOFS.filter(p => proofDone(st, p.id)).length, ver = PROOFS.filter(p => proofVerified(st, p.id)).length
  const set = (id, patch) => upd(c => ({ ...c, proof: { ...(c.proof || {}), [id]: { ...(c.proof?.[id] || {}), ...patch } } }))
  return <><div className="card honest"><h3>🛠️ سجل الإثبات العملي</h3><p>أصحاب العمل بيصدّقوا اللي اتعمل بالإيد. نفّذ كل مهمة على جرار أو معدّة حقيقية تحت إشراف شخص مسؤول (فنّي، مشرف، مدرّب)، واكتب اسمه. المهمة بدون اسم مشرف تُحسب «ذاتية» ولا تُكتب «موثّقة» في سيرتك.</p>
    <Bar v={Math.round(done / PROOFS.length * 100)} label={`${done} من ${PROOFS.length} مهمة · ${ver} موثّقة`} /></div>
    <ul className="proofs">{PROOFS.map(p => { const d = st.career?.proof?.[p.id] || {}, comp = COMPS.find(c => c.id === p.comp)
      return <li key={p.id} className={'proof' + (d.done ? ' on' : '')}><label className="chk"><input type="checkbox" checked={!!d.done} onChange={e => set(p.id, { done: e.target.checked, date: e.target.checked ? (d.date || day()) : d.date })} /><span><b>{p.ar}</b><small>{p.how}</small><small className="tag">{comp?.ar}</small></span></label>
        {d.done && <div className="pf"><label>التاريخ<input type="date" value={d.date || ''} max={day()} onChange={e => set(p.id, { date: e.target.value })} /></label><label>اسم المشرف / الجهة<input type="text" maxLength={60} value={d.by || ''} placeholder="مثال: م. أحمد — ورشة النيل" onChange={e => set(p.id, { by: e.target.value })} /></label>
          <span className={'vb' + (d.by?.trim() ? ' ok' : '')}>{d.by?.trim() ? '✓ موثّقة' : 'ذاتية'}</span></div>}</li> })}</ul></>
}

function Interview({ st, upd }) {
  const [cat, setCat] = useState('tech'), [i, setI] = useState(0), [show, setShow] = useState(false), [tick, setTick] = useState({}), [draft, setDraft] = useState('')
  const list = IV.filter(q => q.cat === cat), q = list[i % list.length], best = st.career?.iv?.[q.id]
  const reset = n => { setI(n); setShow(false); setTick({}); setDraft('') }
  const saveTick = () => { const cov = Math.round(Object.values(tick).filter(Boolean).length / q.pts.length * 100); upd(c => ({ ...c, iv: { ...(c.iv || {}), [q.id]: Math.max(cov, c.iv?.[q.id] ?? 0) } })); reset(i + 1) }
  return <><div className="card honest"><h3>🎤 درّب نفسك على المقابلة</h3><p>اقرأ السؤال، <b>جاوب بصوت عالٍ</b> أو اكتب إجابتك، ثم اعرض النقاط الأساسية وعلّم اللي غطّيته. الهدف تغطية ٧٥٪ من النقاط في كل سؤال. ({ivDone(st)} من {IV.length} أسئلة جاهزة)</p></div>
    <div className="chips" role="tablist">{IV_CATS.map(([k, ar]) => <button key={k} className={'chip' + (cat === k ? ' on' : '')} onClick={() => { setCat(k); reset(0) }}>{ar} · {ivCoverage(st, k)}%</button>)}</div>
    <section className="card"><small>سؤال {(i % list.length) + 1} من {list.length}{best != null ? ` · أفضل تغطية لك ${best}%` : ''}</small><h3>{q.q}</h3>
      <label>إجابتك (اختياري — لا تُحفظ)<textarea rows={4} value={draft} onChange={e => setDraft(e.target.value)} placeholder="اكتب أو قُل إجابتك بصوت عالٍ لمدة دقيقة…" /></label>
      {!show ? <button className="btn" onClick={() => setShow(true)}>اعرض النقاط الأساسية</button> : <>
        <h4>علّم النقاط التي غطّيتها:</h4><ul className="ticks">{q.pts.map((p, k) => <li key={k}><label className="chk"><input type="checkbox" checked={!!tick[k]} onChange={e => setTick({ ...tick, [k]: e.target.checked })} /><span>{p}</span></label></li>)}</ul>
        <div className="note warn">🚩 إجابة تُقلق صاحب العمل: {q.flag}</div>
        <button className="btn" onClick={saveTick}>احفظ وانتقل للسؤال التالي</button></>}
      <div className="row"><button className="chip" onClick={() => reset(Math.max(0, i - 1))}>السابق</button><button className="chip" onClick={() => reset(i + 1)}>تخطّي</button></div></section></>
}

function English({ st, upd }) {
  const [cat, setCat] = useState('all'), [i, setI] = useState(0), [show, setShow] = useState(false), [ans, setAns] = useState({}), [done, setDone] = useState(false)
  const box = t => st.career?.vocab?.[t] ?? 0
  const cards = useMemo(() => VOCAB.filter(v => cat === 'all' || v[3] === cat).map(v => ({ v, b: st.career?.vocab?.[v[0]] ?? 0 })).sort((a, b) => a.b - b.b).map(x => x.v), [cat, st.career?.vocab])
  const c = cards[i % cards.length], mark = ok => { upd(k => ({ ...k, vocab: { ...(k.vocab || {}), [c[0]]: ok ? Math.min(3, box(c[0]) + 1) : 0 } })); setShow(false); setI(x => x + (ok ? 0 : 1)) }
  const pct = Math.round(SPEC.qs.filter((q, k) => ans[k] === q.a).length / SPEC.qs.length * 100)
  const submit = () => { setDone(true); upd(k => ({ ...k, spec: Math.max(pct, k.spec ?? 0) })) }
  return <><div className="card honest"><h3>🌍 الإنجليزية التقنية</h3><p>الكتالوجات وكتيّبات الخدمة غالبًا بالإنجليزية. اتعلّم المصطلحات في سياق جملة حقيقية، وبعدها اقرأ ورقة مواصفات وجاوب منها. ({vocabKnown(st)} من {VOCAB.length} مصطلح متقن)</p><Bar v={Math.round(vocabKnown(st) / VOCAB.length * 100)} label="المصطلحات" /></div>
    <div className="chips">{VOCAB_CATS.map(([k, ar]) => <button key={k} className={'chip' + (cat === k ? ' on' : '')} onClick={() => { setCat(k); setI(0); setShow(false) }}>{ar}</button>)}</div>
    <section className="card flash"><small>درجة الإتقان {box(c[0])} من 3 (3 = متقن)</small><h2 lang="en" dir="ltr">{c[0]}</h2><p lang="en" dir="ltr" className="mono">“{c[2]}”</p>
      {!show ? <button className="btn" onClick={() => setShow(true)}>اعرض المعنى</button> : <><p className="ar-answer">{c[1]}</p><div className="row"><button className="btn" onClick={() => mark(true)}>✓ عرفتها</button><button className="chip" onClick={() => mark(false)}>لسه</button></div></>}</section>
    <h2>تحدّي ورقة المواصفات <small lang="en">Spec Sheet</small></h2>
    <section className="card"><table className="spec" dir="ltr" lang="en"><caption>{SPEC.title}</caption><tbody>{SPEC.rows.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>
      {SPEC.qs.map((q, k) => <div className="q" key={k} dir="ltr" lang="en"><p><b>{k + 1}.</b> {q.q}</p>{q.o.map((o, j) => <label key={j} className={done ? (j === q.a ? 'ok' : ans[k] === j ? 'bad' : '') : ''}><input type="radio" name={'sp' + k} disabled={done} checked={ans[k] === j} onChange={() => setAns({ ...ans, [k]: j })} /> {o}</label>)}{done && <small>{q.why}</small>}</div>)}
      {!done ? <button className="btn" disabled={Object.keys(ans).length < SPEC.qs.length} onClick={submit}>Submit</button> : <p><b>النتيجة: {pct}%</b> · أفضل نتيجة {Math.max(pct, specBest(st))}% <button className="chip" onClick={() => { setAns({}); setDone(false) }}>إعادة</button></p>}
      <small>ورقة تعليمية افتراضية وليست موديلًا حقيقيًا.</small></section></>
}

function CV({ st, setSt, upd }) {
  const cv = st.career?.cv || {}, [copied, setCopied] = useState(false), en = cv.lang === 'en'
  const L = useMemo(() => levels(st), [st]), role = ROLES.find(r => r.id === (st.career?.role)) || headline(st).role, rep = roleReport(st, role, L)
  const setF = (k, v) => upd(c => ({ ...c, cv: { ...(c.cv || {}), [k]: v } }))
  const setName = v => { const n = { ...st, settings: { ...st.settings, name: v } }; setSt(n); save(n) }
  const name = st.settings?.name || '', ready = units.filter(u => u.ready), mastered = ready.filter(u => score(st.units?.[u.id]).mastered)
  const skills = COMPS.filter(c => L[c.id] >= 60).sort((a, b) => L[b.id] - L[a.id]).slice(0, 8)
  const ver = PROOFS.filter(p => proofVerified(st, p.id)), self = PROOFS.filter(p => proofDone(st, p.id) && !proofVerified(st, p.id))
  const hours = Math.round(trainingMinutes(st, units, fun) / 6) / 10, full = ready.length > 0 && mastered.length === ready.length
  const T = en ? { h: 'Training Record', sk: 'Verified skills (self-paced, assessed in AML)', rm: 'Completed training rooms', hp: 'Hands-on tasks', vf: 'supervisor-verified', sf: 'self-reported', ex: 'Estimated training time', en: 'Technical English', iv: 'Interview practice', obj: 'Objective', ft: 'Self-paced training record on the AML platform; not an accredited certificate.', hr: 'h', tm: 'terms mastered', sp: 'spec-sheet score', q: 'questions practiced' }
    : { h: 'سجل التدريب', sk: 'المهارات (تعلّم ذاتي وتقييم داخل AML)', rm: 'الغرف التدريبية المتقنة', hp: 'المهام العملية', vf: 'موثّقة بمشرف', sf: 'ذاتية', ex: 'زمن التدريب التقديري', en: 'الإنجليزية التقنية', iv: 'تدريب المقابلة', obj: 'الهدف المهني', ft: 'سجل تدريب ذاتي على منصة AML؛ ليس شهادة معتمدة رسميًا.', hr: 'ساعة', tm: 'مصطلح متقن', sp: 'درجة ورقة المواصفات', q: 'سؤال تدرّبت عليه' }
  const rn = en ? role.en : role.ar, nm = c => en ? c.en : c.ar
  const objective = cv.summary || (en ? `Entry-level candidate seeking a ${rn} position; trained in agricultural mechanization with assessed skills and logged hands-on tasks.` : `خريج تدريب في الميكنة الزراعية يتطلّع للعمل كـ ${rn}، بمهارات مُقيَّمة ومهام عملية مسجّلة.`)
  const text = [name, [cv.phone, cv.email, cv.city].filter(Boolean).join(' | '), '', `${T.obj}: ${objective}`, '', `${T.sk}:`, ...skills.map(c => `- ${nm(c)} (${L[c.id]}%)`), '', `${T.rm}:`, ...mastered.map(u => `- ${en ? u.en : u.ar} (${score(st.units[u.id]).total}%)`), '',
    `${T.hp}: ${ver.length} ${T.vf}${self.length ? `, ${self.length} ${T.sf}` : ''}`, `${T.ex}: ~${hours} ${T.hr}`, `${T.en}: ${vocabKnown(st)} ${T.tm} · ${T.sp} ${specBest(st)}%`, `${T.iv}: ${ivDone(st)} ${T.q}`, '', T.ft].filter(x => x != null).join('\n')
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { setCopied(false) } }
  return <><div className="noprint"><div className="card"><h3>✍️ بيانات السيرة الذاتية</h3><p>بتتولّد من إنجازاتك المسجّلة. بياناتك بتفضل على جهازك فقط.</p>
    <div className="formgrid"><label>الاسم<input type="text" value={name} maxLength={60} onChange={e => setName(e.target.value)} /></label><label>الهاتف<input type="tel" inputMode="tel" value={cv.phone || ''} maxLength={20} onChange={e => setF('phone', e.target.value)} /></label>
      <label>البريد<input type="email" value={cv.email || ''} maxLength={60} onChange={e => setF('email', e.target.value)} /></label><label>المدينة<input type="text" value={cv.city || ''} maxLength={40} onChange={e => setF('city', e.target.value)} /></label></div>
    <label>نبذة / الهدف المهني (اتركها فارغة للتوليد التلقائي)<textarea rows={3} maxLength={300} value={cv.summary || ''} onChange={e => setF('summary', e.target.value)} /></label>
    <div className="row"><span>اللغة:</span><button className={'chip' + (!en ? ' on' : '')} onClick={() => setF('lang', 'ar')}>العربية</button><button className={'chip' + (en ? ' on' : '')} onClick={() => setF('lang', 'en')}>English</button>
      <span>الوظيفة:</span><select value={role.id} aria-label="الوظيفة" onChange={e => upd(c => ({ ...c, role: e.target.value }))}>{ROLES.map(r => <option key={r.id} value={r.id}>{r.ar}</option>)}</select></div>
    <div className="row"><button className="btn" onClick={() => window.print()}>🖨️ اطبع / PDF</button><button className="btn" onClick={copy}>{copied ? '✓ تم النسخ' : '📋 انسخ كنص'}</button></div>
    {!rep.ready && <small>تنبيه: ملفك لسه «{rep.verdict}» لهذه الوظيفة؛ أكمل الفجوات في «نظرة عامة» قبل التقديم.</small>}</div></div>
    <section className="cvdoc" dir={en ? 'ltr' : 'rtl'} lang={en ? 'en' : 'ar'} aria-label="السيرة الذاتية"><header><h1>{name || (en ? 'Your Name' : 'اسمك')}</h1><p>{[cv.phone, cv.email, cv.city].filter(Boolean).join(' · ') || (en ? 'phone · email · city' : 'هاتف · بريد · مدينة')}</p><h2>{rn}</h2></header>
      <h3>{T.obj}</h3><p>{objective}</p>
      <h3>{T.sk}</h3><ul>{skills.length ? skills.map(c => <li key={c.id}>{nm(c)} <b>{L[c.id]}%</b></li>) : <li>—</li>}</ul>
      <h3>{T.rm}</h3><ul>{mastered.length ? mastered.map(u => <li key={u.id}>{en ? u.en : u.ar} <b>{score(st.units[u.id]).total}%</b></li>) : <li>—</li>}</ul>
      <h3>{T.hp}</h3><p>{ver.length} {T.vf}{self.length ? ` · ${self.length} ${T.sf}` : ''}</p>{!en && ver.length > 0 && <ul>{ver.map(p => <li key={p.id}>{p.ar} — {st.career.proof[p.id].by}{st.career.proof[p.id].date ? ` (${st.career.proof[p.id].date})` : ''}</li>)}</ul>}
      <h3>{T.en}</h3><p>{vocabKnown(st)} {T.tm} · {T.sp} {specBest(st)}%</p><h3>{T.iv}</h3><p>{ivDone(st)} {T.q}</p><h3>{T.ex}</h3><p>~{hours} {T.hr}{full ? (en ? ' · completed the full AML path' : ' · أتمّ مسار AML كاملًا') : ''}</p>
      <footer><small>{T.ft}</small></footer></section></>
}

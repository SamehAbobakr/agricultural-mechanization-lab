import React, { useEffect, useRef, useState } from 'react'
import { parts } from './data/tractor.js'
import { createStage } from './lib/gl3d.js'
import Lite from './Tractor3DLite.jsx'
import { loadPrefs, reducedMotion } from './lib/prefs.js'

// WebGL viewer (real depth buffer, per-pixel lighting). model='tractor' (default) or a key from data/models.js. Falls back to the canvas-2D "Lite" tractor without WebGL.
export default function Tractor3D({ sel, onPick, model = 'tractor', items = parts }) {
  const cv = useRef(null), mk = useRef({}), st = useRef(null), pk = useRef(onPick), [ok, setOk] = useState(true)
  const [auto, setAuto] = useState(() => !reducedMotion(loadPrefs())), [xr, setXr] = useState(false)
  pk.current = onPick
  useEffect(() => {
    let s = null; try { s = createStage(cv.current, { model, maxDpr: loadPrefs().quality === 'high' ? 2.5 : 1.5, onPick: id => pk.current(id), onUser: () => setAuto(false) }) } catch (e) { console.warn(e) }
    if (!s) return setOk(false)
    st.current = s; return () => s.destroy()
  }, [])
  useEffect(() => { const s = st.current; if (!s) return; s.setModel(model); setXr(false); s.setMarkers(items.map(p => ({ id: p.id, el: mk.current[p.id] }))) }, [model, ok])
  useEffect(() => { st.current?.set({ sel, xray: xr, auto }) }, [sel, xr, auto, ok, model])
  if (!ok) return model === 'tractor' ? <Lite sel={sel} onPick={onPick} /> : <p className="warn">هذا المجسّم يحتاج WebGL — فعّله من إعدادات المتصفح.</p>
  const v = k => { st.current.view(k); setAuto(false) }
  return <div className="t3d"><div className="stage"><canvas ref={cv} className="gl-cv" role="img" aria-label="مجسّم ثلاثي الأبعاد — اسحب للدوران، قرصة أو عجلة للتقريب" />
    <div className="t3d-ov">{items.map((p, i) => <button key={model + p.id} ref={el => (mk.current[p.id] = el)} className={'mk' + (sel === p.id ? ' on' : '')} onClick={() => onPick(p.id)} aria-label={p.ar} title={p.ar}>{i + 1}</button>)}</div>
    <span className="hint">اسحب للدوران · عجلة الماوس / قرصة للتقريب</span></div>
    <div className="tools">{[['persp', 'منظور'], ['side', 'جانبي'], ['front', 'أمامي'], ['rear', 'خلفي'], ['top', 'علوي']].map(([k, t]) => <button key={k} className="chip" onClick={() => v(k)}>{t}</button>)}
      <button className="chip" onClick={() => st.current.zoom(1.2)}>＋</button><button className="chip" onClick={() => st.current.zoom(.83)}>－</button>
      {model === 'tractor' && <button className={'chip ' + (xr ? 'on' : '')} onClick={() => setXr(!xr)}>كشف الغطاء (X-Ray)</button>}
      <button className={'chip ' + (auto ? 'on' : '')} onClick={() => setAuto(!auto)}>دوران تلقائي</button></div></div>
}

// Derived progress summary (pure functions; no storage). Used by Dashboard and Progress pages.
import { WEIGHTS, PASS, MIN_SIM, MIN_MISSION, score } from './progress.js'

export const PARTS = [['quiz', 'الأسئلة'], ['sim', 'المحاكاة'], ['mission', 'المهمة العملية'], ['final', 'الاختبار النهائي']]

// What is still missing for a unit to reach Mastered, in plain Arabic (empty array when mastered).
export function remaining(d = {}) {
  const s = score(d), out = []
  for (const [k, ar] of PARTS) if (d[k] == null) out.push(`لم تُجرَّ: ${ar}`)
  if (d.sim != null && d.sim < MIN_SIM) out.push(`المحاكاة ${d.sim}% — الحد الأدنى ${MIN_SIM}%`)
  if (d.mission != null && d.mission < MIN_MISSION) out.push(`المهمة ${d.mission}% — الحد الأدنى ${MIN_MISSION}%`)
  if (!s.mastered && out.length === 0) out.push(`الإجمالي ${s.total}% — المطلوب ${PASS}%`)
  return s.mastered ? [] : out
}

export function overview(st, units) {
  const ready = units.filter(u => u.ready), rows = ready.map(u => ({ u, d: st.units?.[u.id] || {}, s: score(st.units?.[u.id]) }))
  const mastered = rows.filter(r => r.s.mastered).length
  const avg = rows.length ? Math.round(rows.reduce((a, r) => a + r.s.total, 0) / rows.length) : 0
  const started = rows.filter(r => Object.keys(r.d).length).length
  return { rows, mastered, avg, started, total: ready.length }
}

// Practice-lab results kept outside unit scores (they do not change Mastered).
export function labs(st, cases, procs) {
  const items = [
    { k: 'lab', ar: 'معمل الصيانة', href: '#/maintenance', all: cases.map(c => [c.ar, st.lab?.[c.id]]) },
    { k: 'proc', ar: 'معمل الإجراءات', href: '#/procedures', all: procs.map(p => [p.ar, st.proc?.[p.id]]) }]
  return items.map(i => ({ ...i, done: i.all.filter(x => x[1] != null).length, n: i.all.length }))
}
export { WEIGHTS, PASS }

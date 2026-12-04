// Career readiness maths. Pure functions over the saved state `st` — no storage, no React.
// Readiness(role) = 70% knowledge (weighted competencies) + 30% hands-on proofs. A role is "ready to apply" only with BOTH
// evidence kinds: safety >= 75, hands-on >= 50, overall >= 80. (A website alone can never make someone job-ready.)
import { score } from './progress.js'
import { COMPS, ROLES, PROOFS, IV, VOCAB, SPEC } from '../data/career.js'
import { cases } from '../data/faults.js'
import { procs } from '../data/procedures.js'

export const GATES = { overall: 80, safety: 75, hands: 50, gap: 70 }
const avg = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0)
export const vocabKnown = st => VOCAB.filter(v => (st.career?.vocab?.[v[0]] ?? 0) >= 2).length
export const specBest = st => st.career?.spec ?? 0
export const ivCoverage = (st, cat) => { const q = IV.filter(x => x.cat === cat); return Math.round(avg(q.map(x => st.career?.iv?.[x.id] ?? 0))) }
export const ivDone = st => IV.filter(x => (st.career?.iv?.[x.id] ?? 0) >= 75).length
export const proofDone = (st, id) => !!st.career?.proof?.[id]?.done
export const proofVerified = (st, id) => proofDone(st, id) && !!(st.career?.proof?.[id]?.by || '').trim()

// One evidence value (0..100) or null when an optional source has no data.
function source(st, s) {
  if (s.startsWith('unit:')) return score(st.units?.[s.slice(5)]).total
  if (s === 'lab') return avg(cases.map(c => st.lab?.[c.id] ?? 0))
  if (s === 'proc') return avg(procs.map(p => st.proc?.[p.id] ?? 0))
  if (s === 'caliper') return st.settings?.caliperBest ?? 0
  if (s === '?daily') { const v = Object.values(st.daily || {}); return v.length ? avg(v) : null }
  if (s.startsWith('iv:')) return ivCoverage(st, s.slice(3))
  if (s === 'vocab') return vocabKnown(st) / VOCAB.length * 100
  if (s === 'spec') return specBest(st)
  return 0
}
export function compLevel(st, c) { const v = c.src.map(s => source(st, s)).filter(x => x != null); return Math.round(avg(v)) }
export const levels = st => Object.fromEntries(COMPS.map(c => [c.id, compLevel(st, c)]))

export function roleReport(st, role, L = levels(st)) {
  const ids = Object.keys(role.req), wsum = ids.reduce((a, k) => a + role.req[k], 0)
  const know = Math.round(ids.reduce((a, k) => a + L[k] * role.req[k], 0) / wsum)
  const done = role.proof.filter(p => proofDone(st, p)).length, hands = Math.round(done / role.proof.length * 100)
  const overall = Math.round(0.7 * know + 0.3 * hands)
  const safety = L.safety, ready = overall >= GATES.overall && safety >= GATES.safety && hands >= GATES.hands
  // Gaps: weighted shortfall vs the target level, biggest first.
  const gaps = ids.map(k => ({ c: COMPS.find(c => c.id === k), lvl: L[k], w: role.req[k], loss: Math.max(0, GATES.gap - L[k]) * role.req[k] }))
    .filter(g => g.loss > 0).sort((a, b) => b.loss - a.loss)
  const missing = role.proof.filter(p => !proofDone(st, p)).map(id => PROOFS.find(x => x.id === id))
  const verdict = ready ? 'جاهز للتقديم' : overall >= 65 ? 'قريب من الجاهزية' : overall >= 35 ? 'في الطريق' : 'بداية الرحلة'
  const why = []
  if (overall < GATES.overall) why.push(`الجاهزية ${overall}% والمطلوب ${GATES.overall}%`)
  if (safety < GATES.safety) why.push(`السلامة ${safety}% والمطلوب ${GATES.safety}%`)
  if (hands < GATES.hands) why.push(`الإثبات العملي ${hands}% والمطلوب ${GATES.hands}%`)
  return { role, know, hands, overall, ready, verdict, gaps, missing, why, done }
}
export const allRoles = st => { const L = levels(st); return ROLES.map(r => roleReport(st, r, L)) }
// Overall "employability" headline = the best role's readiness.
export const headline = st => allRoles(st).reduce((a, b) => (b.overall > a.overall ? b : a))
export const trainingMinutes = (st, units, fun) => units.filter(u => score(st.units?.[u.id]).mastered).reduce((a, u) => a + (fun[u.id]?.min || 45), 0)

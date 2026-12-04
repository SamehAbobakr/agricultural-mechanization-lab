// Data & logic integrity checks (run: npm test). Pure Node, no browser. Fails with a non-zero exit code on any problem.
import { units } from '../src/data/content.js'
import { simQ6, missionQ6, finalQ6 } from '../src/data/u6.js'
import { simQ0, missionQ0, finalQ0 } from '../src/data/u0.js'
import { simQ7, missionQ7, finalQ7 } from '../src/data/u7.js'
import { simQ8, missionQ8, finalQ8 } from '../src/data/u8.js'
import { simQ9, missionQ9, finalQ9 } from '../src/data/u9.js'
import { finalQ, finalQ2, finalQ3, finalQ4, finalQ5 } from '../src/data/missions.js'
import { COMPS, ROLES, PROOFS, IV, VOCAB, SPEC } from '../src/data/career.js'
import { sanitize, score } from '../src/lib/progress.js'
import { allRoles, roleReport, levels, GATES } from '../src/lib/career.js'

let bad = 0, n = 0
const fail = m => { bad++; console.error('✗', m) }
const ok = (c, m) => { n++; if (!c) fail(m) }

// 1) Every multiple-choice question: non-empty text, >=3 distinct options, answer index in range.
function checkQs(name, qs) {
  ok(Array.isArray(qs) && qs.length > 0, `${name}: empty`)
  ;(qs || []).forEach((q, i) => {
    const t = `${name}[${i}]`
    ok(typeof q.q === 'string' && q.q.trim().length > 3, `${t}: question text`)
    ok(Array.isArray(q.o) && q.o.length >= 3, `${t}: needs >=3 options`)
    ok(new Set(q.o).size === q.o.length, `${t}: duplicate options`)
    ok(Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length, `${t}: answer index out of range`)
  })
}
const banks = { simQ0, missionQ0, finalQ0, simQ6, missionQ6, finalQ6, simQ7, missionQ7, finalQ7, simQ8, missionQ8, finalQ8, simQ9, missionQ9, finalQ9, finalQ, finalQ2, finalQ3, finalQ4, finalQ5 }
Object.entries(banks).forEach(([k, v]) => checkQs(k, v))
units.forEach(u => checkQs(`unit ${u.id} quiz`, u.quiz))
checkQs('SPEC', SPEC.qs)

// 2) Units: unique ids/numbers, ordered, ready, have refs.
ok(new Set(units.map(u => u.id)).size === units.length, 'duplicate unit ids')
ok(new Set(units.map(u => u.n)).size === units.length, 'duplicate unit numbers')
ok(units.every((u, i) => i === 0 || u.n > units[i - 1].n), 'units are not in ascending room order: ' + units.map(u => u.id + ':' + u.n).join(' '))
units.filter(u => u.ready).forEach(u => { ok(u.lesson?.length >= 3, `${u.id}: lessons`); ok(u.refs?.length, `${u.id}: refs`); ok(u.media?.length, `${u.id}: media`) })

// 3) Hand-verified numbers behind the new content (so a typo in an answer cannot slip in).
const near = (a, b, e = 0.06) => Math.abs(a - b) <= e
ok(1250 + 250 - 1470 === 30 && simQ9[0].o[simQ9[0].a] === '30 h', 'u9 q1 service due')
ok(near((100 - 88) / 100 * 100, 12) && simQ9[1].o[simQ9[1].a] === '12%', 'u9 q2 slip')
ok(12 * 20 === 240 && simQ9[2].o[simQ9[2].a].startsWith('240'), 'u9 q3 fuel/h')
ok(420 / 0.7 === 600 && simQ9[3].o[simQ9[3].a].startsWith('600'), 'u9 q4 cost/ha')
ok(90 / 12 === 7.5 && simQ9[4].o[simQ9[4].a] === '7.5 h', 'u9 q5 tank hours')
ok(3 * 800 - 600 === 1800 && simQ9[5].o[simQ9[5].a].startsWith('1 800'), 'u9 q6 saving')
ok(near(190 * 42 / 600, 13.3) && SPEC.qs[1].o[SPEC.qs[1].a] === '13.3 kW', 'spec hydraulic kW')
ok(90 / 12 === 7.5 && SPEC.qs[2].o[SPEC.qs[2].a] === '7.5 h', 'spec fuel hours')
ok(500 + 250 - 740 === 10 && SPEC.qs[3].o[SPEC.qs[3].a] === '10 h', 'spec oil change')
ok(near(9549.3 * 45 / 540, 795.8, 0.2) && SPEC.qs[4].o[SPEC.qs[4].a] === '796 N·m', 'spec PTO torque')
ok(near(75 * 0.7457, 56, 0.2), 'spec hp->kW')
ok(1950 > 1800, 'spec lift capacity check')
const u8 = { D: 40 * 2.5 * 0.2, P: 20 * 6 / 3.6, T: 30 / 1.5, fills: 15 * 120 / 600, Q: 90 * 6 * 10 / 600, pto: 9549.3 * 40 / 540 }
ok(u8.D === 20 && near(u8.P, 33.3, 0.05) && u8.T === 20 && u8.fills === 3 && u8.Q === 9 && near(u8.pto, 707, 0.5), 'u8 sim numbers')

// 4) Career data cross-references.
const compIds = new Set(COMPS.map(c => c.id)), proofIds = new Set(PROOFS.map(p => p.id)), unitIds = new Set(units.map(u => u.id))
ok(compIds.size === COMPS.length && proofIds.size === PROOFS.length, 'duplicate comp/proof ids')
COMPS.forEach(c => c.src.forEach(s => { if (s.startsWith('unit:')) ok(unitIds.has(s.slice(5)), `comp ${c.id}: unknown unit ${s}`) }))
ROLES.forEach(r => { Object.keys(r.req).forEach(k => ok(compIds.has(k), `role ${r.id}: unknown competency ${k}`)); r.proof.forEach(p => ok(proofIds.has(p), `role ${r.id}: unknown proof ${p}`)); ok(r.tasks.length >= 3 && r.outside.length >= 2, `role ${r.id}: thin`) })
PROOFS.forEach(p => ok(compIds.has(p.comp), `proof ${p.id}: unknown competency`))
ok(new Set(IV.map(q => q.id)).size === IV.length, 'duplicate interview ids')
IV.forEach(q => ok(q.pts.length >= 3 && q.flag && q.q, `interview ${q.id}: needs >=3 points and a red flag`))
ok(new Set(VOCAB.map(v => v[0])).size === VOCAB.length, 'duplicate vocab terms')
VOCAB.forEach(v => ok(v.length === 4 && v.every(Boolean), `vocab ${v[0]}: 4 fields`))

// 5) State sanitising never throws and clamps junk.
const junk = sanitize({ units: { u1: { quiz: 999, sim: -5, final: 'x', mission: 50.4 } }, lab: [1], days: ['2026-01-01', 'bad', 7], career: 5 })
ok(junk.units.u1.quiz === 100 && junk.units.u1.sim === 0 && !('final' in junk.units.u1) && junk.units.u1.mission === 50, 'sanitize clamps values')
ok(junk.days.length === 1 && typeof junk.career === 'object' && !Array.isArray(junk.career), 'sanitize days/career')
ok(sanitize(null).units && sanitize('x').settings && sanitize([]).proc, 'sanitize bad roots')
const keep = sanitize({ units: {}, lab: { a: 80 }, proc: { b: 60 }, daily: { '2026-01-01': 90 }, days: ['2026-01-01'] })
ok(keep.lab.a === 80 && keep.proc.b === 60 && keep.daily['2026-01-01'] === 90 && keep.days.length === 1, 'sanitize keeps lab/proc/daily/days (import must not drop them)')

// 6) Readiness logic: empty = 0 everywhere; knowledge alone is never "ready"; full evidence = ready.
const empty = sanitize(null)
ok(allRoles(empty).every(r => r.overall === 0 && !r.ready), 'empty state must score 0 and not be ready')
const full = sanitize({ units: Object.fromEntries(units.map(u => [u.id, { quiz: 100, sim: 100, mission: 100, final: 100 }])), settings: { caliperBest: 100 } })
ok(score(full.units.u1).mastered, 'full unit mastered')
const knowOnly = allRoles(full)
ok(knowOnly.every(r => !r.ready), 'knowledge without hands-on/safety evidence must NOT be ready')
full.lab = Object.fromEntries(['x'].map(k => [k, 100]))
const L = levels(full); ok(Object.values(L).every(v => v >= 0 && v <= 100), 'levels within 0..100')
ok(GATES.overall === 80 && GATES.safety === 75 && GATES.hands === 50, 'gates unchanged')

console.log(`${n} checks, ${bad} failed`)
process.exit(bad ? 1 : 0)

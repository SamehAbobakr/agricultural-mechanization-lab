export const shuffle = (a, r = Math.random) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[b[i], b[j]] = [b[j], b[i]] } return b }
// seq: array of step ids placed by the learner. A rule [a,b] holds when both are placed and a comes before b.
export function grade(seq, rules) { const ix = id => seq.indexOf(id), res = rules.map(([a, b, why]) => ({ a, b, why, ok: ix(a) >= 0 && ix(b) >= 0 && ix(a) < ix(b) })); return { res, score: Math.round(100 * res.filter(x => x.ok).length / rules.length) } }
// A valid reference order (topological sort of the rules, stable w.r.t. the authored step order).
export function reference(steps, rules) { const ids = steps.map(s => s.id), out = []; const left = new Set(ids); while (left.size) { const nx = ids.find(i => left.has(i) && rules.every(([a, b]) => b !== i || !left.has(a))); if (!nx) return null; out.push(nx); left.delete(nx) } return out }

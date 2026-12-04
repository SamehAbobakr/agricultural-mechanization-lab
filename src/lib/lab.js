// Case score: diagnosis 40 + action 30 + checks 30 (relevant coverage minus 10 per irrelevant check, floor 0).
export function labScore(cs, used, diag, act) {
  const rel = cs.checks.filter(x => x.rel), usedRel = used.filter(id => rel.some(x => x.id === id)).length, usedIrr = used.length - usedRel
  const checks = Math.max(0, Math.round(30 * usedRel / rel.length - 10 * usedIrr))
  const d = diag === cs.root ? 40 : 0, a = cs.acts[act]?.[1] ? 30 : 0
  return { checks, d, a, total: checks + d + a }
}

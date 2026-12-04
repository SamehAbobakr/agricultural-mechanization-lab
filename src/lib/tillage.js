// Tillage teaching model (basic mechanics only; soil specific draft is a USER-SUPPLIED assumption, not a measured value).
//  D[kN] = ks[kN/m2] * W[m] * d[m] ; P_db[kW] = D * S[km/h] / 3.6 ; C[ha/h] = W[m] * S[km/h] * eff / 10
export const draft = (ks, W, dCm) => ks * W * dCm / 100
export const power = (D, S) => D * S / 3.6
export const capacity = (W, S, effPct) => W * S * effPct / 100 / 10
const fmt = v => Math.round(v * 100) / 100
const pick = (a, r) => a[Math.floor(r() * a.length)]
export function genQ(kind, r = Math.random) {
  const W = pick([1.2, 1.5, 2, 3, 4], r), S = pick([5, 6, 7.2, 8], r), eff = pick([70, 75, 80, 85], r), ks = pick([40, 50, 60], r), d = pick([15, 20, 25, 30], r)
  let q, ok, bad, why
  if (kind === 'cap') { ok = fmt(capacity(W, S, eff)); bad = [fmt(W * S / 10), fmt(ok * 10), fmt(ok / 10)]
    q = `عرض عمل ${W} m وسرعة ${S} km/h وكفاءة حقلية ${eff}%. السعة الحقلية (ha/h)؟`; why = `C = ${W} × ${S} × ${eff / 100} ÷ 10 = ${ok} ha/h.`
  } else if (kind === 'draft') { ok = fmt(draft(ks, W, d)); bad = [fmt(ok * 10), fmt(ok / 10), fmt(ks * W)]
    q = `تربة قوة شدّها النوعية ${ks} kN/m²، عرض ${W} m، عمق ${d} cm. قوة الشد المطلوبة (kN)؟`; why = `D = ${ks} × ${W} × ${d / 100} = ${ok} kN.`
  } else { const D = fmt(draft(ks, W, d)); ok = fmt(power(D, S)); bad = [fmt(D * S), fmt(D / S), fmt(ok * 2)]
    q = `قوة شد ${D} kN بسرعة ${S} km/h. قدرة السحب المطلوبة (kW)؟`; why = `P = ${D} × ${S} ÷ 3.6 = ${ok} kW.` }
  const opts = [...new Set([ok, ...bad])]
  for (let k = 2; opts.length < 4; k++) { const x = fmt(ok * k + 0.7); if (!opts.includes(x)) opts.push(x) }
  const o = opts.slice(0, 4).sort((a, b) => a - b)
  return { q, o: o.map(String), a: o.indexOf(ok), why }
}
export const KINDS = ['cap', 'draft', 'power', 'cap', 'draft', 'power']

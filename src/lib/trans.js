// Gear-train / PTO teaching model (basic mechanics only; NOT a specific tractor).
//  i = z_driven / z_driver ; n_out = n_in / i ; T_out = T_in * i * eta  (eta = 1 for the ideal case)
//  multi-stage: i_total = i1 * i2 * ... ; PTO torque: T[N.m] = 9549.3 * P[kW] / n[rpm]
export const ratio = (z1, z2) => z2 / z1
export const nOut = (nIn, z1, z2) => nIn * z1 / z2
export const tOut = (tIn, z1, z2, eta = 1) => tIn * (z2 / z1) * eta
export const ptoTorque = (kW, rpm) => 9549.3 * kW / rpm
export const ptoRatio = (engRpm, ptoRpm) => engRpm / ptoRpm
export const PTO_SPEEDS = [540, 1000] // common standard PTO speeds (TODO: verify with ASABE S203 / ISO 500 in the course reference)
const fmt = v => (v >= 100 ? Math.round(v) : Math.round(v * 10) / 10)
const pick = (a, r) => a[Math.floor(r() * a.length)]
// Builds a 4-option question (correct + typical mistakes); `r` is an injectable RNG for testing.
export function genQ(kind, r = Math.random) {
  const z1 = pick([12, 15, 18, 20, 24], r), z2 = pick([36, 45, 54, 60, 72], r), nIn = pick([1200, 1500, 1800, 2000], r), tIn = pick([80, 100, 120, 150], r), i = z2 / z1
  let q, ok, bad, why
  if (kind === 'speed') {
    ok = fmt(nOut(nIn, z1, z2)); bad = [fmt(nIn * i), nIn, fmt(nIn * z1 / (z2 + z1))]
    q = `ترس دافع ${z1} سنًّا يدير ترسًا مدفوعًا ${z2} سنًّا بسرعة ${nIn} rpm. ما سرعة الترس المدفوع؟`; why = `i = ${z2}/${z1} = ${fmt(i)} ← n = ${nIn} ÷ ${fmt(i)} = ${ok} rpm.`
  } else if (kind === 'torque') {
    ok = fmt(tOut(tIn, z1, z2)); bad = [fmt(tIn / i), tIn, fmt(tIn * i * 1.2)]
    q = `الدافع ${z1} سنًّا والمدفوع ${z2} سنًّا، وعزم الدخول ${tIn} N·m. ما عزم الخرج (بلا فواقد)؟`; why = `T = ${tIn} × ${fmt(i)} = ${ok} N·m (السرعة تنقص والعزم يزيد).`
  } else {
    ok = fmt(i); bad = [fmt(1 / i), fmt(z2 - z1), fmt(z1 * z2 / 100)]
    q = `ما نسبة النقل i لترس دافع ${z1} سنًّا ومدفوع ${z2} سنًّا؟`; why = `i = المدفوع ÷ الدافع = ${z2}/${z1} = ${fmt(i)}.`
  }
  const opts = [...new Set([ok, ...bad])]
  for (let k = 2; opts.length < 4; k++) { const x = fmt(ok * k + 3); if (!opts.includes(x)) opts.push(x) }
  const o = opts.slice(0, 4).sort((a, b) => a - b)
  return { q, o: o.map(String), a: o.indexOf(ok), why }
}
export const KINDS = ['speed', 'torque', 'ratio', 'speed', 'torque', 'speed']

// Scoring per approved blueprint: quiz 30, simulation 25, mission 30, final 15; pass >= 75.
// MIN_SIM / MIN_MISSION = 70 taken from the user's earlier (Qwen) file: 'المحاكاة/المهمة العملية شرط >=70%'. Confirm.
export const WEIGHTS = { quiz: 30, sim: 25, mission: 30, final: 15 }
export const PASS = 75, MIN_SIM = 70, MIN_MISSION = 70
const KEY = 'aml.v1'
// Persisted state shape (v1): { units:{[uid]:{quiz,sim,mission,final}}, settings:{}, lab:{}, proc:{}, daily:{}, days:[], career:{} }
const isObj = v => v && typeof v === 'object' && !Array.isArray(v)
const pct = v => (typeof v === 'number' && isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : null)
// sanitize(): accepts untrusted JSON (imported file / corrupted storage) and returns a safe state. Never throws.
export function sanitize(p) {
  const o = isObj(p) ? p : {}, num = m => Object.fromEntries(Object.entries(isObj(m) ? m : {}).map(([k, v]) => [k, pct(v)]).filter(([, v]) => v != null))
  const units = {}
  for (const [id, d] of Object.entries(isObj(o.units) ? o.units : {})) units[id] = num(d)
  return { units, settings: isObj(o.settings) ? o.settings : {}, lab: num(o.lab), proc: num(o.proc), daily: num(o.daily),
    days: (Array.isArray(o.days) ? o.days : []).filter(d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)).slice(-120),
    career: isObj(o.career) ? o.career : {} }
}
export const load = () => { try { return sanitize(JSON.parse(localStorage.getItem(KEY))) } catch { return sanitize(null) } }
export const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch {} }
export function score(u = {}) {
  const total = Object.entries(WEIGHTS).reduce((a, [k, w]) => a + (u[k] ?? 0) * w / 100, 0)
  const mastered = total >= PASS && (u.sim ?? 0) >= MIN_SIM && (u.mission ?? 0) >= MIN_MISSION
  return { total: Math.round(total * 10) / 10, mastered }
}
// Drawbar power: P[kW] = F[kN] * v[m/s]; v[m/s] = v[km/h] / 3.6 (basic mechanics)
export const drawbarKW = (kN, kmh) => kN * (kmh / 3.6)
// store best score per unit/component (quiz|sim|mission|final)
export const setBest = (st, uid, k, v) => ({ ...st, units: { ...st.units, [uid]: { ...(st.units[uid] || {}), [k]: Math.max(v, st.units[uid]?.[k] ?? 0) } } })

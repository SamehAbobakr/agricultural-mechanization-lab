// TryHackMe-style layer: XP, ranks, badges, streak. All DERIVED from existing progress (st.units/lab/proc) + st.days.
import { score } from './progress.js'
export const XP = { quiz: 100, sim: 150, mission: 200, final: 150 }, MASTER_BONUS = 100, LAB_XP = 50
export const RANKS = [[0, 'مبتدئ الورشة', '🔧'], [450, 'ميكانيكي صاعد', '⚙️'], [1350, 'فنّي جرارات', '🚜'], [2700, 'مهندس ميداني', '🧰'], [4200, 'خبير الميكنة', '🏆'], [6000, 'أسطورة الحقل', '👑']]
export const TASKS = [['quiz', 'الأسئلة', '📝'], ['sim', 'المحاكاة / التحدّي', '🎮'], ['mission', 'المهمة الميدانية', '🎯'], ['final', 'الاختبار النهائي', '🏁']]
export const day = (d = new Date()) => d.toISOString().slice(0, 10)
export const unitXp = d => Object.entries(XP).reduce((a, [k, w]) => a + Math.round((d?.[k] ?? 0) * w / 100), 0) + (score(d).mastered ? MASTER_BONUS : 0)
export const totalXp = (st, units, cases = [], procs = []) => units.reduce((a, u) => a + unitXp(st.units?.[u.id]), 0) + Object.values(st.daily || {}).reduce((a, v) => a + Math.round(v * 30 / 100), 0)
  + cases.filter(c => st.lab?.[c.id] != null).length * LAB_XP + procs.filter(p => st.proc?.[p.id] != null).length * LAB_XP
export function level(x) {
  let i = 0; RANKS.forEach((r, j) => { if (x >= r[0]) i = j })
  const r = RANKS[i], n = RANKS[i + 1]
  return { lvl: i + 1, ar: r[1], icon: r[2], next: n, pct: n ? Math.round((x - r[0]) / (n[0] - r[0]) * 100) : 100, left: n ? n[0] - x : 0 }
}
export function streak(days = []) {
  const s = new Set(days); let n = 0, d = new Date()
  if (!s.has(day(d))) d.setDate(d.getDate() - 1) // today not played yet: streak still alive until midnight
  while (s.has(day(d))) { n++; d.setDate(d.getDate() - 1) }
  return n
}
export const touchDay = st => (st.days || []).includes(day()) ? st : { ...st, days: [...(st.days || []), day()].slice(-120) }
export function badges(st, units, cases = [], procs = []) {
  const U = units.filter(u => u.ready).map(u => st.units?.[u.id] || {}), has = f => U.some(f), sk = streak(st.days)
  const procBest = Object.values(st.proc || {}).some(v => v === 100)
  return [
    ['🚀', 'أول خطوة', 'أنجزت أول نشاط', U.some(d => Object.keys(d).length)],
    ['🎯', 'عين الصقر', '100% في أسئلة أي وحدة', has(d => d.quiz === 100)],
    ['🎮', 'سيّد المحاكاة', '90%+ في محاكاة/تحدّي', has(d => (d.sim ?? 0) >= 90)],
    ['🧩', 'الترتيب الصح', '100 في معمل الإجراءات', procBest],
    ['🩺', 'دكتور الجرارات', 'شخّصت كل حالات معمل الصيانة', cases.length > 0 && cases.every(c => st.lab?.[c.id] != null)],
    ['🏅', 'وحدة متقنة', 'أتقنت وحدة كاملة (Mastered)', has(d => score(d).mastered)],
    ['🔥', 'ثلاث أيام ولّعت', 'سلسلة 3 أيام متتالية', sk >= 3],
    ['🛠️', 'أول إثبات عملي', 'سجّلت مهمة عملية في «جاهزية سوق العمل»', Object.values(st.career?.proof || {}).some(p => p?.done)],
    ['💼', 'جاهز للمقابلة', 'غطّيت 75%+ من نقاط 10 أسئلة مقابلة', Object.values(st.career?.iv || {}).filter(v => v >= 75).length >= 10],
    ['👑', 'خلّصت المسار', 'أتقنت كل الوحدات', U.length > 0 && U.every(d => score(d).mastered)]].map(([i, t, d, ok]) => ({ i, t, d, ok }))
}

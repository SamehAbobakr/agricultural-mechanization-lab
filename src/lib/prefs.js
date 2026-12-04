// User preferences (separate from learning progress so "reset progress" never wipes them).
const KEY = 'aml.prefs', D = { theme: 'auto', font: 1, motion: 'auto', quality: 'balanced' }
export const loadPrefs = () => { try { const o = JSON.parse(localStorage.getItem(KEY)), t = localStorage.getItem('aml.theme'); return { ...D, ...(t && !o ? { theme: t } : {}), ...(o || {}) } } catch { return { ...D } } }
export const savePrefs = p => { try { localStorage.setItem(KEY, JSON.stringify(p)) } catch {} }
export const reducedMotion = p => p.motion === 'reduce' || (p.motion === 'auto' && matchMedia('(prefers-reduced-motion: reduce)').matches)
export const resolveTheme = p => p.theme === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : p.theme

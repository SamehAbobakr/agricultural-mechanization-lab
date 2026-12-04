import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'

// Last line of defence: a render error must never leave the learner on a blank page or lose progress.
class Boundary extends React.Component {
  state = { err: null }
  static getDerivedStateFromError(err) { return { err } }
  componentDidCatch(err, info) { console.error('AML render error', err, info?.componentStack) }
  render() {
    if (!this.state.err) return this.props.children
    return <div role="alert" style={{ maxWidth: 560, margin: '4rem auto', padding: '1.5rem', font: '1rem/1.8 system-ui,sans-serif', direction: 'rtl' }}>
      <h1>حدث خطأ غير متوقع</h1><p>تقدّمك محفوظ على جهازك ولم يُمسّ. جرّب إعادة تحميل الصفحة، أو الرجوع للرئيسية.</p>
      <p><button onClick={() => location.reload()}>إعادة التحميل</button> <a href="#/" onClick={() => this.setState({ err: null })}>الرئيسية</a></p>
      <details><summary>تفاصيل تقنية</summary><pre style={{ whiteSpace: 'pre-wrap', direction: 'ltr' }}>{String(this.state.err?.stack || this.state.err)}</pre></details></div>
  }
}
createRoot(document.getElementById('root')).render(<Boundary><App /></Boundary>)

// Offline support (PWA): only on real http(s) hosts, never on localhost dev servers.
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
}

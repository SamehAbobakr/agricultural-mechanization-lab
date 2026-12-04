import React, { useEffect, useRef, useState } from 'react'
// In-site animated explainers (hand-drawn SVG, work offline). Schematic teaching drawings - NOT footage of a real model.
const C = { ink: 'var(--ink)', y: 'var(--y)', b: 'var(--blue)', ok: 'var(--ok)', bad: 'var(--bad)', mu: 'var(--mu)', sf: 'var(--sf)', ln: 'var(--ln)' }
const rad = d => d * Math.PI / 180
const AR = /^[\s\d.:()+\-×÷=«»"]*[\u0600-\u06FF]/
const T = ({ x, y, children, s = 14, a = 'middle', f = C.ink, w }) => { const str = React.Children.toArray(children).join(''), ar = AR.test(str), anc = ar && a !== 'middle' ? (a === 'start' ? 'end' : 'start') : a
  return <text x={x} y={y} fontSize={s} textAnchor={anc} fill={f} fontWeight={w} style={{ unicodeBidi: 'plaintext', direction: ar ? 'rtl' : 'ltr' }}>{children}</text> }
const Arrow = ({ x1, y1, x2, y2, c = C.bad, w = 4 }) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 11; return <g stroke={c} fill={c} strokeWidth={w}><line x1={x1} y1={y1} x2={x2 - Math.cos(a) * h * .6} y2={y2 - Math.sin(a) * h * .6} /><polygon stroke="none" points={`${x2},${y2} ${x2 - h * Math.cos(a - .45)},${y2 - h * Math.sin(a - .45)} ${x2 - h * Math.cos(a + .45)},${y2 - h * Math.sin(a + .45)}`} /></g> }
const Bar = ({ x, y, w, h = 18, v, max, c = C.y, label }) => <g><rect x={x} y={y} width={w} height={h} rx="4" fill="none" stroke={C.ln} /><rect x={x} y={y} width={Math.max(0, Math.min(w, w * v / max))} height={h} rx="4" fill={c} />{label && <T x={x + w + 8} y={y + h - 4} a="start" s={13}>{label}</T>}</g>
const Wheel = ({ cx, cy, r, ang }) => <g><circle cx={cx} cy={cy} r={r} fill="#222" /><circle cx={cx} cy={cy} r={r * .45} fill={C.y} />{[0, 60, 120].map(a => <line key={a} x1={cx} y1={cy} x2={cx + r * .42 * Math.cos(rad(a + ang))} y2={cy + r * .42 * Math.sin(rad(a + ang))} stroke="#222" strokeWidth="2" />)}{[0, 90, 180, 270].map(a => <line key={a} x1={cx + r * Math.cos(rad(a + ang))} y1={cy + r * Math.sin(rad(a + ang))} x2={cx + (r - 7) * Math.cos(rad(a + ang))} y2={cy + (r - 7) * Math.sin(rad(a + ang))} stroke="#777" strokeWidth="3" />)}</g>
const Tractor = ({ x, y, ang }) => <g transform={`translate(${x} ${y})`}><rect x="-8" y="-50" width="112" height="34" rx="5" fill={C.b} /><rect x="-22" y="-96" width="52" height="48" rx="5" fill={C.sf} stroke={C.ink} strokeWidth="2" /><rect x="88" y="-74" width="6" height="26" fill={C.ink} /><rect x="-36" y="-4" width="20" height="8" fill={C.ink} /><Wheel cx={0} cy={0} r={36} ang={ang} /><Wheel cx={105} cy={16} r={22} ang={ang * 1.6} /></g>
const Ground = ({ y, off }) => <g><rect x="0" y={y} width="600" height={300 - y} fill="#8a6a3f" opacity=".55" />{Array.from({ length: 14 }, (_, i) => <rect key={i} x={((i * 50 - off) % 700 + 700) % 700 - 50} y={y + 10} width="24" height="5" rx="2" fill="#5b4526" />)}</g>

// ---- u1: P = F x v
const power = [
  { cap: 'جرار يسحب معدّة: الجرار يتحرك للأمام ويجرّ المعدّة خلفه عبر قضيب الجر.', draw: (t, ts) => <g><Ground y={226} off={ts * 60} /><rect x="14" y="170" width="86" height="50" rx="5" fill={C.mu} /><line x1="100" y1="210" x2="190" y2="210" stroke={C.ink} strokeWidth="3" /><Tractor x={260} y={216} ang={ts * 120} /></g> },
  { cap: 'قوة الشد F: القوة الأفقية التي يبذلها الجرار لسحب المعدّة (هنا 20 kN).', draw: (t, ts) => <g><Ground y={226} off={ts * 60} /><rect x="14" y="170" width="86" height="50" rx="5" fill={C.mu} /><line x1="100" y1="210" x2="190" y2="210" stroke={C.ink} strokeWidth="3" /><Tractor x={260} y={216} ang={ts * 120} /><Arrow x1={110} y1={150} x2={200} y2={150} /><T x={155} y={136} f={C.bad} w="bold">F = 20 kN</T></g> },
  { cap: 'السرعة v: 7.2 km/h = 7.2 ÷ 3.6 = 2 m/s. السرعة الأعلى تعني مسافة أكبر في كل ثانية.', draw: (t, ts) => <g><Ground y={226} off={ts * 60} /><rect x="14" y="170" width="86" height="50" rx="5" fill={C.mu} /><line x1="100" y1="210" x2="190" y2="210" stroke={C.ink} strokeWidth="3" /><Tractor x={260} y={216} ang={ts * 120} /><Arrow x1={110} y1={150} x2={200} y2={150} /><T x={155} y={136} f={C.bad} w="bold">F = 20 kN</T><Arrow x1={330} y1={90} x2={450} y2={90} c={C.ok} /><T x={390} y={76} f={C.ok} w="bold">v = 2 m/s</T></g> },
  { cap: 'القدرة P = F × v = 20 × 2 = 40 kW. القدرة هي «الشغل في الثانية».', draw: () => <g><T x={300} y={70} s={26} w="bold">P = F × v</T><T x={300} y={115} s={24}>20 kN × 2 m/s = 40 kW</T><Bar x={110} y={150} w={380} v={40} max={80} label="" /><T x={110} y={200} a="start" s={13} f={C.mu}>0</T><T x={490} y={200} a="end" s={13} f={C.mu}>80 kW</T><T x={300} y={240} f={C.mu}>الشريط يملأ نصف المقياس أي 40 kW من 80</T></g> },
  { cap: 'تضاعف السرعة مع ثبات F تُضاعف القدرة المطلوبة: 20 × 4 = 80 kW. لذلك يحتاج العمل الأسرع جرارًا أقوى.', draw: (t, ts) => { const k = .5 + .5 * Math.min(1, t * 2); return <g><T x={300} y={60} s={22} w="bold">السرعة ×2 ⇒ القدرة ×2</T><Bar x={110} y={100} w={380} v={40} max={80} c={C.y} /><T x={300} y={135} s={13}>v = 2 m/s → 40 kW</T><Bar x={110} y={165} w={380} v={80 * k} max={80} c={C.bad} /><T x={300} y={200} s={13}>v = 4 m/s → {Math.round(80 * k)} kW</T></g> } }]

// ---- u2: four-stroke cycle
const R = 40, L = 110, CY = 250, CX = 300
const cycleScene = s => (t, ts) => {
  const th = s * 180 + t * 180, c = rad(th), pin = CY - (R * Math.cos(c) + Math.sqrt(L * L - R * R * Math.sin(c) ** 2)), crown = pin - 26, px = CX + R * Math.sin(c), py = CY - R * Math.cos(c)
  const fill = [`rgba(30,90,138,.35)`, `rgba(215,120,0,${.2 + .35 * t})`, `rgba(245,184,0,${.75 - .45 * t})`, `rgba(120,120,120,.4)`][s], iv = s === 0 ? 12 : 0, ev = s === 3 ? 12 : 0
  return <g>
    <rect x="256" y="60" width="88" height={crown - 60} fill={fill} />
    <path d="M254 40 V222 M346 40 V222" stroke={C.ink} strokeWidth="6" fill="none" /><rect x="250" y="36" width="100" height="24" fill={C.ink} />
    {[[276, iv], [324, ev]].map(([x, o], i) => <g key={i}><line x1={x} y1="36" x2={x} y2={60 + o} stroke={C.mu} strokeWidth="3" /><rect x={x - 11} y={60 + o} width="22" height="5" fill={o ? C.ok : C.mu} /></g>)}
    <polygon points="296,36 304,36 302,64 298,64" fill={C.bad} />
    {s === 2 && t < .35 && <g fill="none" stroke={C.y} strokeWidth="3"><path d="M300 66 l-12 24 M300 66 l0 28 M300 66 l12 24" /></g>}
    {s === 0 && <Arrow x1={200} y1={20} x2={270} y2={52} c={C.b} />}{s === 3 && <Arrow x1={330} y1={52} x2={420} y2={20} c={C.mu} />}
    <rect x="258" y={crown} width="84" height="40" rx="3" fill="#bbb" stroke={C.ink} strokeWidth="2" /><line x1="258" y1={crown + 12} x2="342" y2={crown + 12} stroke={C.ink} /><line x1="258" y1={crown + 20} x2="342" y2={crown + 20} stroke={C.ink} />
    <line x1={CX} y1={pin} x2={px} y2={py} stroke={C.ink} strokeWidth="6" /><circle cx={CX} cy={CY} r={R} fill="none" stroke={C.ln} strokeWidth="3" /><circle cx={px} cy={py} r="7" fill={C.y} stroke={C.ink} /><circle cx={CX} cy={CY} r="5" fill={C.ink} />
    <T x={20} y={100} s={17} w="bold" f={C.b} a="start">{['الشوط الأول: الشفط', 'الشوط الثاني: الانضغاط', 'الشوط الثالث: القدرة', 'الشوط الرابع: العادم'][s]}</T><T x={20} y={126} s={13} f={C.mu} a="start">زاوية العمود المرفقي: {Math.round(th)} درجة من 720</T>
    <T x={460} y={110} a="start" s={13}>صمام الهواء: {iv ? 'مفتوح' : 'مغلق'}</T><T x={460} y={134} a="start" s={13}>صمام العادم: {ev ? 'مفتوح' : 'مغلق'}</T></g>
}
const cycle = [
  'الشفط: ينزل المكبس ويفتح صمام الهواء فيدخل هواء نقي فقط (بلا وقود).',
  'الانضغاط: يصعد المكبس والصمامان مغلقان فيُضغط الهواء بشدة وترتفع حرارته كثيرًا.',
  'القدرة: يُحقن الوقود عند نهاية الانضغاط فيشتعل ذاتيًا ويدفع المكبس للأسفل — هذا هو الشوط الوحيد الذي يعطي شغلًا.',
  'العادم: يصعد المكبس ويفتح صمام العادم فتخرج الغازات المحترقة، ثم تبدأ دورة جديدة بعد دورتين كاملتين للعمود المرفقي.'].map((cap, s) => ({ cap, draw: cycleScene(s) }))

// ---- u3: power flow
const along = (pts, f) => { const ls = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = ls.reduce((a, b) => a + b, 0); let d = ((f % 1) + 1) % 1 * tot; for (let i = 0; i < ls.length; i++) { if (d <= ls[i]) { const k = d / ls[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k] } d -= ls[i] } return pts[pts.length - 1] }
const PATHS = { drive: [[110, 156], [580, 156]], pto: [[170, 170], [170, 258], [590, 258]], hyd: [[65, 110], [65, 52], [590, 52]] }
const BOX = [['المحرك', 20, 110, 90, 60], ['القابض', 130, 110, 80, 60], ['ناقل الحركة', 230, 110, 100, 60], ['المحور والتخفيض', 350, 110, 110, 60], ['العجلات', 480, 110, 100, 60], ['عمود PTO', 350, 220, 100, 50], ['مضخة هيدروليك', 20, 20, 90, 40], ['الوصلة الثلاثية', 350, 20, 110, 40]]
const flowScene = keys => (t, ts) => <g>
  {Object.entries(PATHS).map(([k, p]) => <polyline key={k} points={p.map(q => q.join(',')).join(' ')} fill="none" stroke={keys.includes(k) ? C.y : C.ln} strokeWidth={keys.includes(k) ? 7 : 3} />)}
  {BOX.map(([n, x, y, w, h]) => <g key={n}><rect x={x} y={y} width={w} height={h} rx="8" fill={C.sf} stroke={C.ink} strokeWidth="2" /><T x={x + w / 2} y={y + 20} s={n.length > 12 ? 11 : 13}>{n}</T></g>)}
  {keys.map(k => [0, .25, .5, .75].map(o => { const [x, y] = along(PATHS[k], ts * .18 + o); return <circle key={k + o} cx={x} cy={y} r="6" fill={C.bad} stroke={C.ink} /> }))}</g>
const flow = [
  ['مسار القدرة إلى العجلات: المحرك ← القابض ← الناقل ← المحور الخلفي والتخفيض النهائي ← العجلات.', ['drive']],
  ['فرع الـ PTO: تنقل القدرة الدوّارة إلى معدّة خارجية مثل المرشّة أو الدرّاسة.', ['pto']],
  ['فرع الهيدروليك: مضخة يديرها المحرك تدفع سائلًا مضغوطًا يرفع الوصلة الثلاثية وتشغّل الأسطوانات.', ['hyd']],
  ['كل المسارات معًا: محرك واحد يغذّي الجر والـ PTO والهيدروليك في آن واحد، ولذلك تتقاسم كلها قدرته.', ['drive', 'pto', 'hyd']]].map(([cap, k]) => ({ cap, draw: flowScene(k) }))

// ---- u4: gears (meshing involute-like trapezoid teeth)
const gearPath = (z, Rp) => { const p = 360 / z; return Array.from({ length: z }, (_, k) => [-.3, -.17, .17, .3].map((o, j) => { const a = rad(k * p + o * p), r = j === 1 || j === 2 ? Rp + 6 : Rp - 6; return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}` })).flat().join(' ') }
const Gear = ({ x, y, z, Rp, ang, c, lbl }) => <g transform={`translate(${x} ${y})`}><g transform={`rotate(${ang})`}><polygon points={gearPath(z, Rp)} fill={c} stroke={C.ink} strokeWidth="2" /><circle r={Rp * .18} fill={C.sf} stroke={C.ink} strokeWidth="2" /><line x1="0" y1="0" x2={Rp * .7} y2="0" stroke={C.ink} strokeWidth="4" /></g><T x={0} y={Rp + 26} s={13}>{lbl}</T></g>
const iso = x => '\u2066' + x + '\u2069'
const gearScene = (z1, z2, nIn, tIn) => (t, ts) => { const R1 = z1 * 4.5, R2 = z2 * 4.5, x1 = 300 - R2, x2 = 300 + R1, th = ts * 50, i = z2 / z1, f = v => Math.round(v * 10) / 10
  return <g><T x={10} y={16} s={13} a="start">الدخول: {iso(nIn + ' rpm')} — عزم {iso(tIn + ' N·m')}</T><T x={10} y={34} s={13} a="start">الخرج: {iso(f(nIn / i) + ' rpm')} — عزم {iso(f(tIn * i) + ' N·m')} (مثالي)</T>
    <Gear x={x1} y={156} z={z1} Rp={R1} ang={th} c={C.y} lbl={`دافع ${z1} سنًّا`} /><Gear x={x2} y={156} z={z2} Rp={R2} ang={180 - 180 / z2 - th * z1 / z2} c="#9ec3e0" lbl={`مدفوع ${z2} سنًّا`} /></g> }
const ptoScene = () => (t, ts) => <g>
  {[[540, 150, 955, 260], [1000, 450, 516, 140]].map(([n, x, Tq, bw]) => <g key={n}><circle cx={x} cy={110} r="46" fill={C.sf} stroke={C.ink} strokeWidth="3" />{Array.from({ length: 6 }, (_, k) => <line key={k} x1={x} y1={110} x2={x + 46 * Math.cos(rad(k * 60 + ts * 100 * n / 540))} y2={110 + 46 * Math.sin(rad(k * 60 + ts * 100 * n / 540))} stroke={C.b} strokeWidth="5" />)}<circle cx={x} cy={110} r="10" fill={C.y} stroke={C.ink} /><T x={x} y={185} s={16} w="bold">{n} rpm</T><Bar x={x - 70} y={205} w={140} v={Tq} max={955} c={n === 540 ? C.bad : C.ok} /><T x={x} y={245} s={14}>T = {Tq} N·m</T></g>)}
  <T x={300} y={290} s={13} f={C.mu}>عند قدرة ثابتة (54 kW) تعطي السرعة الأعلى عزمًا أقل: T = 9549.3 × 54 ÷ n</T></g>
const gears = [
  { cap: 'ترس دافع صغير (12 سنًّا) يدير ترسًا كبيرًا (24 سنًّا): تنقص السرعة للنصف ويتضاعف العزم — هذا «تخفيض» (i = 24/12 = 2).', draw: gearScene(12, 24, 1800, 100) },
  { cap: 'العكس: دافع كبير (24) يدير مدفوعًا صغيرًا (12): تتضاعف السرعة ويقل العزم للنصف — هذا «تضخيم سرعة» (i = 12/24 = 0.5).', draw: gearScene(24, 12, 1200, 100) },
  { cap: 'عمود الـ PTO: لنفس القدرة (54 kW) يكون العزم عند 540 rpm نحو 955 N·m وعند 1000 rpm نحو 516 N·m؛ لذلك تُصمَّم الأعمدة والمعدّات لسرعة محدّدة.', draw: ptoScene() }]

// ---- u5: furrow slice + coverage
const slice = (x, y, rot, k) => <g key={k} transform={`translate(${x + 30} ${y + 25}) rotate(${rot})`}><rect x="-30" y="-25" width="60" height="50" fill="#7a5a30" stroke={C.ink} /><rect x="-30" y="-25" width="60" height="10" fill={C.ok} /></g>
const plowScene = s => (t, ts) => { const e = s === 1 ? t : 1, ang = 150 * e, dx = -65 * e, dy = -Math.sin(Math.PI * e) * 46
  return <g><rect x="40" y="230" width="520" height="50" fill="#6b4a25" />
    {s === 0 ? <g><rect x="40" y="180" width="520" height="50" fill="#7a5a30" stroke={C.ink} /><rect x="40" y="180" width="520" height="10" fill={C.ok} /><line x1="300" y1="170" x2="300" y2="232" stroke={C.bad} strokeWidth="3" strokeDasharray="8 6" strokeDashoffset={-ts * 20} /><line x1="296" y1="230" x2="362" y2="230" stroke={C.bad} strokeWidth="3" strokeDasharray="8 6" strokeDashoffset={-ts * 20} /><T x={330} y={160} s={13} f={C.bad}>قطع أفقي (سكّة المحراث) ورأسي</T></g>
      : <g><rect x="360" y="180" width="200" height="50" fill="#7a5a30" stroke={C.ink} /><rect x="360" y="180" width="200" height="10" fill={C.ok} />
        {(s === 2 ? [0, 1, 2] : [1, 2]).map(k => slice(235 - 65 * k, 180, 150, k))}{s === 1 && slice(300 + dx, 180 + dy, ang, 'mv')}
        {s === 2 && <T x={300} y={140} s={15} w="bold">شرائح مقلوبة: الغطاء النباتي صار مدفونًا والتربة مفكّكة</T>}</g>}
    <T x={300} y={30} s={14} f={C.mu}>مقطع عرضي تخطيطي (منظر من الخلف)</T></g> }
const plow = ['القطع: سكّة المحراث تقطع الشريحة أفقيًا على العمق المطلوب، وحافة رأسية تفصلها عن الأرض غير المحروثة.', 'الرفع والقلب: الريشة (Moldboard) ترفع الشريحة وتقلبها وتضعها في الخندق المجاور.', 'النتيجة: صف من الشرائح المقلوبة يدفن بقايا النبات ويفكّك التربة ويهوّيها لتجهيز مرقد البذور.'].map((cap, s) => ({ cap, draw: plowScene(s) }))
const covScene = shown => (t, ts) => { const p = (ts * .12) % 1 * 5, row = Math.min(4, Math.floor(p)), fr = p - row, dir = row % 2 === 0
  return <g><rect x="80" y="40" width="440" height="200" fill="none" stroke={C.ink} strokeWidth="2" />
    {Array.from({ length: 5 }, (_, r) => { const full = r < row, part = r === row, w = full ? 440 : part ? 440 * fr : 0, x = (r % 2 === 0) ? 80 : 520 - w; return w > 0 && <rect key={r} x={x} y={40 + r * 40} width={w} height="40" fill={C.ok} opacity=".45" /> })}
    <rect x={dir ? 80 + fr * 440 - 10 : 520 - fr * 440 - 10} y={40 + row * 40 + 8} width="20" height="24" rx="4" fill={C.b} stroke={C.ink} />
    <T x={50} y={150} s={13} f={C.mu}>W</T>
    {shown && <T x={300} y={275} s={14}>C = W × S × eff ÷ 10 = 3 × 6 × 0.8 ÷ 10 = 1.44 ha/h</T>}
    <T x={300} y={24} s={13} f={C.mu}>منظر علوي: كل شريط = عرض العمل W، والمساحة المنجزة = W × المسافة</T></g> }
const coverage = [{ cap: 'السعة الحقلية: المساحة المنجزة في الساعة = عرض العمل × السرعة. تتراكم المساحة كأشرطة عرض كل منها W.', draw: covScene(false) }, { cap: 'الكفاءة الحقلية تأخذ في الحساب وقت الدوران في نهايات الحقل والتداخل بين الأشرطة، فتكون السعة الفعلية أقل من النظرية.', draw: covScene(true) }]

export const EXPL = { power: ['شرح متحرّك: قدرة السحب P = F × v', power], cycle: ['شرح متحرّك: دورة الأربع أشواط في محرك الديزل', cycle], flow: ['شرح متحرّك: مسارات القدرة في الجرار', flow], gears: ['شرح متحرّك: التروس والـ PTO', gears], plow: ['شرح متحرّك: كيف يقطع المحراث التربة ويقلبها', plow], coverage: ['شرح متحرّك: السعة الحقلية', coverage] }
export default function Explainer({ id }) {
  const [title, scenes] = EXPL[id] || [], reduced = () => { try { return document.documentElement.dataset.motion === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false } }
  const [i, setI] = useState(0), [play, setPlay] = useState(() => !reduced()), [clock, setClock] = useState(0), [vis, setVis] = useState(true), ref = useRef(null)
  useEffect(() => { if (typeof IntersectionObserver === 'undefined' || !ref.current) return; const o = new IntersectionObserver(([e]) => setVis(e.isIntersecting)); o.observe(ref.current); return () => o.disconnect() }, [])
  useEffect(() => { if (!play || !vis) return; let raf, l = performance.now(); const f = n => { setClock(c => c + (n - l) / 1000); l = n; raf = requestAnimationFrame(f) }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf) }, [play, vis])
  if (!scenes) return null
  const sc = scenes[i], t = (clock / 4) % 1, n = scenes.length
  return <figure className="xplain" ref={ref}><div className="xhead">🎬 {title} <small>(رسم متحرّك داخل الموقع)</small></div>
    <svg viewBox="0 0 600 300" role="img" aria-label={sc.cap} style={{ direction: 'ltr' }}>{sc.draw(t, clock)}</svg>
    <p className="xcap" aria-live="polite"><b>{i + 1}/{n}</b> — {sc.cap}</p>
    <div className="xctl"><button className="btn" onClick={() => setI((i + n - 1) % n)} aria-label="المشهد السابق">‹ السابق</button><button className="btn" onClick={() => setPlay(!play)}>{play ? '⏸ إيقاف' : '▶ تشغيل'}</button><button className="btn" onClick={() => setI((i + 1) % n)} aria-label="المشهد التالي">التالي ›</button>
      <span className="dots">{scenes.map((_, k) => <button key={k} className={'dot ' + (k === i ? 'on' : '')} onClick={() => setI(k)} aria-label={'مشهد ' + (k + 1)} />)}</span></div>
    <small>رسم تخطيطي للتعليم وليس تصويرًا لموديل بعينه.</small></figure>
}

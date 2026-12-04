import { extra } from './extra.js'
const W = (f, w = 900) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f)}?width=${w}`
const page = f => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f)}`
export const img = (file, ar, credit, license) => ({ src: W(file), full: page(file), ar, credit, license })

export const FAO_VIDEOS = 'https://www.fao.org/sustainable-agricultural-mechanization/resources/multimedia/en/'
export const units = [
 { id: 'u1', n: 1, ar: 'أساسيات الميكنة الزراعية', en: 'Fundamentals of Agricultural Mechanization', ready: true,
   goals: ['تعرّف الميكنة الزراعية ومستويات مصادر القدرة', 'تفرّق بين الجرار الزراعي ومعدّاته', 'تحسب قدرة السحب (Drawbar Power) من قوة الشد والسرعة'],
   lesson: [
    { h: 'ما هي الميكنة الزراعية؟ (Agricultural Mechanization)', p: 'هي استخدام الأدوات والمعدات والآلات في العمليات الزراعية. تصنّفها منظمة FAO حسب مصدر القدرة إلى: أدوات يدوية (Hand-tool technology)، وقدرة حيوانية (Draught animal technology)، وقدرة ميكانيكية (Mechanical power technology). الهدف ليس "آلة أكبر" بل اختيار القدرة المناسبة للعمل والمزرعة.' },
    { h: 'الجرار الزراعي (Agricultural Tractor)', p: 'مصدر القدرة الرئيسي في المزرعة: يسحب المعدات (Drawbar)، ويحمل معدات مركّبة (3-point hitch)، ويعطي قدرة دوّارة عبر عمود الإدارة (PTO)، وقدرة هيدروليكية. سنفصّل كل جزء في وحدات قادمة.' },
    { h: 'معادلة قدرة السحب (Drawbar Power)', p: 'P = F × v — F قوة الشد بالنيوتن وv السرعة بالمتر/ثانية. بالوحدات العملية: P (kW) = F (kN) × v (km/h) ÷ 3.6. معادلة ميكانيكا أساسية؛ القيم الحقيقية لقوة الشد تعتمد على التربة والمعدة والموديل.' } ],
   media: [
    img('Modern-tractor.jpg', 'جرار حديث رباعي الدفع (New Holland)', 'Solitude (Wikimedia Commons)', 'CC BY-SA 2.0'),
    img('Agricultural machinery.jpg', 'معدات زراعية متنوعة — USDA-ARS Beltsville', 'USDA ARS (Wikimedia Commons)', 'راجع صفحة الملف'),
    img('Farm Tractor vs CUT vs Garden Tractor.jpg', 'مقارنة: جرار مزرعة / جرار مرافق مدمج / جرار حدائق', 'Wikimedia Commons', 'راجع صفحة الملف'),
    img('Tractor arando la tierra para cultivo.jpg', 'جرار أثناء الحرث', 'Wikimedia Commons', 'راجع صفحة الملف') ],
   videos: [
    { ar: 'مكتبة فيديوهات FAO للميكنة الزراعية المستدامة (رسمية)', url: 'https://www.fao.org/sustainable-agricultural-mechanization/resources/multimedia/en/' },
    { ar: 'FAO: Agricultural mechanization — 3 examples (نسخة عربية)', url: 'https://digital-media.fao.org/archive/-2A6XC5I6SO1A.html' } ],
   quiz: [
    { q: 'أي مما يلي يمثل "قدرة ميكانيكية" حسب تصنيف FAO؟', o: ['محراث يدوي', 'ثور يجر المحراث', 'جرار بمحرك ديزل', 'مجرفة'], a: 2, why: 'القدرة الميكانيكية تأتي من محركات، بينما اليدوي والحيواني فئتان مختلفتان.' },
    { q: 'جرار يشدّ بقوة 20 kN بسرعة 7.2 km/h. ما قدرة السحب؟', o: ['20 kW', '40 kW', '144 kW', '2.8 kW'], a: 1, why: 'v = 7.2/3.6 = 2 m/s ← P = 20 × 2 = 40 kW.' },
    { q: 'إذا ثبتت قوة الشد وزادت السرعة للضعف، ماذا يحدث لقدرة السحب؟', o: ['تتضاعف', 'تنقص للنصف', 'لا تتغير', 'تصبح صفرًا'], a: 0, why: 'P = F × v؛ علاقة طردية مع السرعة عند ثبات F.' },
    { q: 'ما الذي يعطي المعدات قدرة دوّارة من الجرار؟', o: ['Drawbar', 'PTO', 'Radiator', 'Clutch'], a: 1, why: 'الـ PTO (Power Take-Off) هو عمود الإدارة المخصص للقدرة الدوّارة.' } ],
   refs: [{ t: 'FAO — Sustainable Agricultural Mechanization', u: 'https://www.fao.org/sustainable-agricultural-mechanization/en/' },
          { t: 'P = F·v: ميكانيكا أساسية — أضف مرجعًا جامعيًا من مقرّرك (TODO: verify)', u: '' }] },
 { id: 'u2', n: 2, ar: 'محركات الديزل', en: 'Diesel Engines', ready: true,
   goals: ['تشرح دورة الأربع أشواط في محرك الديزل', 'تحسب سعة المحرك (Displacement) ونسبة الانضغاط', 'تحسب قدرة المحرك من العزم والسرعة'],
   lesson: [
    { h: 'كيف يعمل محرك الديزل؟', p: 'في الديزل يدخل الهواء وحده ثم يُضغط بشدة فترتفع حرارته، وعند نهاية الانضغاط يُحقن الوقود فيشتعل ذاتيًا بحرارة الهواء — بلا شمعة إشعال. لذلك نسب الانضغاط فيه أعلى كثيرًا من محركات البنزين.' },
    { h: 'دورة الأربع أشواط', p: 'شفط ← انضغاط ← قدرة ← عادم. الدورة تكتمل في دورتين للعمود المرفقي (720°)، ولكل أسطوانة شوط قدرة واحد فقط فيها؛ لذلك يستعمل المحرك عدة أسطوانات وحدّافة لتنعيم الحركة.' },
    { h: 'السعة والقدرة', p: 'سعة الأسطوانة Vd = π/4 × D² × L، والإجمالية = Vd × عدد الأسطوانات. القدرة عند العمود: P (kW) = T (N·m) × n (rpm) ÷ 9549.3. والعزم والقدرة يتغيران مع السرعة، فالقدرة القصوى والعزم الأقصى لا يحدثان عند السرعة نفسها عادةً.' } ],
   media: [ img('Deutz 614 MAH.jpg', 'محرك ديزل Deutz 614 MAH للآلات الزراعية', 'Jacek79 (Wikimedia Commons)', 'راجع صفحة الملف'),
     img('John Deere 3350 tractor cut.JPG', 'جرار مقطوع يُظهر المحرك وموقعه', 'Kozuch (Wikimedia Commons)', 'راجع صفحة الملف') ],
   vids: [
    { t: 'رسم متحرك: محرك ديزل رباعي الأشواط (testingautos.com)', url: 'https://www.testingautos.com/car_care/four-stroke-engine.html', poster: 'deutz' },
    { t: 'محرك رباعي الأشواط — رسوم متحركة تفاعلية (animatedengines.com)', url: 'https://animatedengines.com/otto.html', poster: 'cut' },
    { t: 'ابحث على YouTube: 4 stroke diesel engine animation', url: 'https://www.youtube.com/results?search_query=4+stroke+diesel+engine+animation', poster: 'modern' } ],
   quiz: [
    { q: 'بماذا يشتعل الوقود في محرك الديزل؟', o: ['شمعة إشعال', 'حرارة الهواء المضغوط', 'شرارة المغناطيس', 'حرارة الرادياتير'], a: 1, why: 'اشتعال بالانضغاط: الهواء الساخن المضغوط يشعل الوقود المحقون.' },
    { q: 'محرك 4 أسطوانات، القطر 100 mm والشوط 120 mm. ما السعة الإجمالية تقريبًا؟', o: ['0.94 L', '3.77 L', '4.71 L', '37.7 L'], a: 1, why: 'Vd = π/4 × 0.1² × 0.12 = 0.000942 m³ = 0.942 L؛ × 4 = 3.77 L.' },
    { q: 'عزم 400 N·m عند 2000 rpm. ما القدرة؟', o: ['8.4 kW', '83.8 kW', '167.6 kW', '800 kW'], a: 1, why: 'P = 400 × 2000 ÷ 9549.3 ≈ 83.8 kW.' },
    { q: 'حجم الأسطوانة المزاح 0.90 L وحيّز الاحتراق 0.05 L. ما نسبة الانضغاط؟', o: ['18 : 1', '19 : 1', '20 : 1', '0.9 : 1'], a: 1, why: 'CR = (0.90 + 0.05) ÷ 0.05 = 19.' },
    { q: 'كم دورة للعمود المرفقي تلزم لإكمال الأشواط الأربعة؟', o: ['دورة', 'دورتان', 'أربع دورات', 'نصف دورة'], a: 1, why: 'كل شوط 180°؛ أربعة أشواط = 720° = دورتان.' } ],
   refs: [{ t: 'FAO — Sustainable Agricultural Mechanization', u: 'https://www.fao.org/sustainable-agricultural-mechanization/en/' },
          { t: 'مرجع جامعي لمحركات الاحتراق الداخلي (أضف مرجع مقرّرك — TODO: verify)', u: '' }] },
 { id: 'u3', n: 3, ar: 'الجرار الزراعي وأجزاؤه', en: 'Tractor Anatomy', ready: true,
   goals: ['تسمّي الأجزاء الاثني عشر الرئيسية للجرار وتحدّد وظيفة كل منها', 'تتتبّع مسار القدرة من المحرك إلى العجلات والـ PTO والهيدروليك', 'تتعرّف على احتياطات السلامة المرتبطة بكل جزء'],
   lesson: [
    { h: 'الجرار كسلسلة نقل قدرة', p: 'المحرك ← القابض ← ناقل الحركة ← المحور الخلفي والتخفيض النهائي ← العجلات وقضيب الجر. وتتفرّع من المحرك قدرتان إضافيتان: عمود الـ PTO (دوراني) والهيدروليك (سوائل مضغوطة) الذي يرفع الوصلة الثلاثية.' },
    { h: 'لماذا العجلات الخلفية أكبر؟', p: 'لتعطي مساحة تلامس وجرًّا أكبر (Traction) ولتقلّل الغوص في التربة، بينما الأمامية الأصغر للتوجيه. توزيع الوزن بين المقدمة والمؤخرة جزء من تصميم الجرار.' },
    { h: 'السلامة أولًا', p: 'أخطر الأجزاء الدوّارة الـ PTO (يلزم غطاء واقٍ)، والسوائل الهيدروليكية المضغوطة قد تخترق الجلد، والرادياتير ساخن ومضغوط. هيكل ROPS مع حزام الأمان يحمي السائق من الانقلاب.' } ],
   media: [ img('John Deere 3350 tractor cut.JPG', 'جرار مقطوع يُظهر الأجزاء الداخلية فعليًا (Technikmuseum Speyer)', 'Kozuch (Wikimedia Commons)', 'راجع صفحة الملف'),
     img('Modern-tractor.jpg', 'جرار حديث رباعي الدفع (New Holland)', 'Solitude (Wikimedia Commons)', 'CC BY-SA 2.0'),
     img('Agricultural machinery.jpg', 'معدات زراعية متنوعة — USDA-ARS Beltsville', 'USDA ARS (Wikimedia Commons)', 'راجع صفحة الملف') ],
   vids: [
    { t: 'مكتبة فيديوهات FAO للميكنة الزراعية المستدامة (رسمية)', url: FAO_VIDEOS, poster: 'fleet' },
    { t: 'ابحث على YouTube: tractor parts and functions explained', url: 'https://www.youtube.com/results?search_query=tractor+parts+and+functions+explained', poster: 'cut' },
    { t: 'ابحث على YouTube: tractor PTO safety', url: 'https://www.youtube.com/results?search_query=tractor+PTO+safety', poster: 'hero' } ],
   quiz: [
    { q: 'ما ترتيب مسار القدرة الصحيح نحو العجلات؟', o: ['ناقل ← محرك ← قابض', 'محرك ← قابض ← ناقل ← تخفيض نهائي', 'قابض ← محرك ← ناقل', 'محرك ← ناقل ← رادياتير'], a: 1, why: 'القدرة تنساب من المحرك عبر القابض ثم الناقل ثم المحور الخلفي والتخفيض النهائي.' },
    { q: 'أي جزء يشغّل المعدات الدوّارة مباشرة من المحرك؟', o: ['Drawbar', 'PTO', 'Radiator', 'Steering axle'], a: 1, why: 'الـ PTO عمود دوّار مخصص لنقل القدرة للمعدات.' },
    { q: 'ماذا تفعل الوصلة الثلاثية؟', o: ['تبرّد المحرك', 'ترفع وتخفض المعدات المركّبة', 'تغيّر نسبة التروس', 'تخزّن الوقود'], a: 1, why: 'ذراعان سفليان وذراع علوي ترفعها الهيدروليكية.' },
    { q: 'سبب ارتفاع حرارة المحرك الأكثر شيوعًا من الخيارات التالية؟', o: ['نقص سائل التبريد أو انسداد الرادياتير', 'زيادة ضغط الإطارات', 'امتلاء خزان الوقود', 'سلامة القابض'], a: 0, why: 'الرادياتير يطرد حرارة المحرك؛ نقص السائل أو انسداده يرفع الحرارة.' },
    { q: 'ما الجزء الذي يحميك عند انقلاب الجرار بشرط ربط الحزام؟', o: ['ROPS', 'PTO', 'Hitch', 'Clutch'], a: 0, why: 'هيكل ROPS يحمي السائق، لكنه لا يعمل بفاعلية دون حزام الأمان.' } ],
   refs: [{ t: 'FAO — Sustainable Agricultural Mechanization', u: 'https://www.fao.org/sustainable-agricultural-mechanization/en/' },
          { t: 'كتيّب مشغّل موديل جرار محدد وكتاب الميكنة المقرّر (TODO: verify)', u: '' }] },
 { id: 'u4', n: 4, ar: 'نقل الحركة و PTO', en: 'Power Transmission & PTO', ready: true,
   goals: ['تحسب نسبة النقل والسرعة والعزم عبر تروس ومراحل متعددة', 'تحسب عزم عمود الـ PTO من القدرة والسرعة وتختار عمودًا مناسبًا', 'تطبّق احتياطات السلامة حول الأجزاء الدوّارة'],
   lesson: [
    { h: 'نسبة النقل: السرعة مقابل العزم', p: 'عند تعشيق ترسين: i = عدد أسنان المدفوع ÷ عدد أسنان الدافع. السرعة عند الخرج n = n_in ÷ i، والعزم T = T_in × i × η (η الكفاءة وتكون أقل من 1 في الواقع). في الحالة المثالية لا تتغير القدرة؛ فنقص السرعة يقابله زيادة في العزم. وفي المراحل المتعددة تُضرب النسب: i = i₁ × i₂ × …' },
    { h: 'قابض ← ناقل ← تخفيض نهائي ← تفاضلي', p: 'القابض يصل المحرك بالناقل ويفصله عند تغيير الترس. الناقل يوفّر عدة نسب نقل، والتخفيض النهائي يزيد العزم عند العجلات. التفاضلي (Differential) يسمح للعجلتين بالدوران بسرعتين مختلفتين في المنعطفات، وقفله يُستعمل لتحسين الجر عند انزلاق إحدى العجلتين.' },
    { h: 'عمود الإدارة PTO', p: 'ينقل القدرة الدوّارة إلى معدّات مثل الدرّاسات والمرشّات. السرعتان القياسيتان 540 و1000 rpm (المعيار الدولي ISO 500؛ راجع رقم الطبعة في مقرّرك). عزم العمود T (N·m) = 9549.3 × P (kW) ÷ n (rpm): نفس القدرة عند سرعة أقل تعني عزمًا أكبر. وتحمل المعدّات عادةً حماية مثل مسمار القص أو قابضًا انزلاقيًا ضد الأحمال المفاجئة.' },
    { h: 'سلامة الأجزاء الدوّارة', p: 'يجب بقاء الغطاء الواقي للـ PTO وأغطية الأعمدة في أماكنها، وتجنّب الملابس الفضفاضة والشعر الطويل المكشوف. لا تخطُّ فوق عمود دوّار ولا تنظّف أو تصلح معدّة قبل إيقاف المحرك وفصل الـ PTO وانتظار توقّف الدوران التام.' } ],
   media: [ img('John Deere 3350 tractor cut.JPG', 'جرار مقطوع يُظهر القابض والناقل والمحور الخلفي (Technikmuseum Speyer)', 'Kozuch (Wikimedia Commons)', 'راجع صفحة الملف'),
     img('Modern-tractor.jpg', 'جرار حديث رباعي الدفع (New Holland)', 'Solitude (Wikimedia Commons)', 'CC BY-SA 2.0'),
     img('Agricultural machinery.jpg', 'معدات زراعية متنوعة — USDA-ARS Beltsville', 'USDA ARS (Wikimedia Commons)', 'راجع صفحة الملف') ],
   vids: [
    { t: 'مكتبة فيديوهات FAO للميكنة الزراعية المستدامة (رسمية)', url: FAO_VIDEOS, poster: 'fleet' },
    { t: 'ابحث على YouTube: tractor transmission explained', url: 'https://www.youtube.com/results?search_query=tractor+transmission+explained', poster: 'cut' },
    { t: 'ابحث على YouTube: PTO driveline safety shield', url: 'https://www.youtube.com/results?search_query=PTO+driveline+safety+shield', poster: 'hero' } ],
   quiz: [
    { q: 'ما سرعتا الـ PTO الشائعتان؟', o: ['100 و200 rpm', '540 و1000 rpm', '2000 و4000 rpm', '60 و90 rpm'], a: 1, why: 'السرعتان الشائعتان 540 و1000 rpm (راجع معيار مقرّرك).' },
    { q: 'ترس 15 سنًّا يدير ترسًا 45 سنًّا بسرعة 1500 rpm. سرعة المدفوع؟', o: ['4500 rpm', '500 rpm', '1500 rpm', '50 rpm'], a: 1, why: 'i = 45/15 = 3 ← 1500 ÷ 3 = 500 rpm.' },
    { q: 'عند زيادة نسبة النقل (تخفيض السرعة) تبقى القدرة ثابتة مثاليًا؛ ماذا يحدث للعزم عند الخرج؟', o: ['يزيد', 'ينقص', 'لا يتغيّر', 'يصبح صفرًا'], a: 0, why: 'P = T × ω ثابتة، فنقص السرعة يقابله زيادة العزم.' },
    { q: 'ما وظيفة التفاضلي (Differential)؟', o: ['تبريد الناقل', 'السماح للعجلتين بسرعتين مختلفتين في المنعطف', 'رفع المعدّات', 'زيادة سرعة المحرك'], a: 1, why: 'العجلة الخارجية تقطع مسافة أطول فتحتاج سرعة أكبر.' },
    { q: 'قدرة 30 kW عند 1000 rpm على الـ PTO. العزم تقريبًا؟', o: ['28.7 N·m', '286.5 N·m', '2865 N·m', '3.2 N·m'], a: 1, why: 'T = 9549.3 × 30 ÷ 1000 ≈ 286.5 N·m.' } ],
   refs: [{ t: 'FAO — Sustainable Agricultural Mechanization', u: 'https://www.fao.org/sustainable-agricultural-mechanization/en/' },
          { t: 'معيار سرعات الـ PTO (ASABE S203 / ISO 500) وكتاب الميكنة المقرّر (TODO: verify)', u: '' } ] },
 { id: 'u5', n: 5, ar: 'مقدمة في آلات الحرث', en: 'Tillage Machinery', ready: true,
   goals: ['تفرّق بين الحرث الأولي والثانوي وأمثلة معدّاتهما', 'تحسب قوة الشد وقدرة السحب المطلوبة وتختار الجرار', 'تحسب السعة الحقلية للمعدّة وتطبّق احتياطات السلامة'],
   lesson: [
    { h: 'الحرث الأولي والثانوي', p: 'الحرث الأولي (Primary tillage) يقطع التربة ويفكّكها بعمق ويقلبها أو يشقّها، ومن معدّاته المحراث المطرحي (Moldboard) والمحراث القرصي والمحراث الحفّار (Chisel). والحرث الثانوي (Secondary tillage) يُنعّم التربة ويسوّيها ويجهّز مرقد البذور، ومن معدّاته الأمشاط القرصية والشوكية.' },
    { h: 'قوة الشد وقدرة السحب', p: 'قوة الشد التقريبية D = ks × W × d، حيث ks قوة الشد النوعية للتربة (kN/m²)، وW عرض العمل (m)، وd العمق (m). ثم P = D × v، وبالوحدات العملية P (kW) = D (kN) × S (km/h) ÷ 3.6. قيمة ks تتغير كثيرًا مع نوع التربة ورطوبتها والمعدّة؛ فالأرقام هنا افتراضات تعليمية، وقيمها الفعلية تُؤخذ من مرجع المقرّر (TODO: verify).' },
    { h: 'السعة الحقلية', p: 'C (ha/h) = W (m) × S (km/h) × كفاءة حقلية ÷ 10. الكفاءة الحقلية (غالبًا 65–90% حسب العملية) تراعي الدوران في نهايات الحقل والتداخل وفقد الوقت (TODO: verify مع المرجع). زمن العمل = المساحة ÷ السعة.' },
    { h: 'السلامة مع معدّات الحرث', p: 'شفرات المحاريث والأقراص حادة وثقيلة. أخفض المعدّة للأرض وأوقف المحرك وانزع المفتاح قبل أي ضبط أو تنظيف، ولا تقف تحت معدّة مرفوعة بالهيدروليك فقط، وانتبه لصخور وعوائق قد تكسر القطع أو تقلب الجرار.' } ],
   media: [ img('Tractor arando la tierra para cultivo.jpg', 'جرار يحرث الأرض استعدادًا للزراعة', 'Wikimedia Commons', 'راجع صفحة الملف'),
     img('Modern-tractor.jpg', 'جرار حديث رباعي الدفع (New Holland)', 'Solitude (Wikimedia Commons)', 'CC BY-SA 2.0'),
     img('Agricultural machinery.jpg', 'معدات زراعية متنوعة — USDA-ARS Beltsville', 'USDA ARS (Wikimedia Commons)', 'راجع صفحة الملف') ],
   vids: [
    { t: 'مكتبة فيديوهات FAO للميكنة الزراعية المستدامة (رسمية)', url: FAO_VIDEOS, poster: 'fleet' },
    { t: 'ابحث على YouTube: moldboard plow how it works', url: 'https://www.youtube.com/results?search_query=moldboard+plow+how+it+works', poster: 'hero' },
    { t: 'ابحث على YouTube: primary vs secondary tillage', url: 'https://www.youtube.com/results?search_query=primary+vs+secondary+tillage', poster: 'modern' } ],
   quiz: [
    { q: 'أي مما يلي حرث أولي؟', o: ['المحراث المطرحي', 'مشط تنعيم خفيف', 'مرش مبيدات', 'حصّادة'], a: 0, why: 'المطرحي يقطع التربة ويقلبها بعمق.' },
    { q: 'إذا تضاعف عمق الحرث مع ثبات العرض والتربة، فقوة الشد المطلوبة تقريبًا:', o: ['تتضاعف', 'تنقص للنصف', 'لا تتغير', 'تصبح صفرًا'], a: 0, why: 'D = ks × W × d؛ علاقة طردية مع d في هذا النموذج المبسّط.' },
    { q: 'عرض 2 m وسرعة 5 km/h وكفاءة 75%. السعة الحقلية؟', o: ['0.75 ha/h', '7.5 ha/h', '1.5 ha/h', '0.075 ha/h'], a: 0, why: 'C = 2 × 5 × 0.75 ÷ 10 = 0.75 ha/h.' },
    { q: 'قوة شد 12 kN بسرعة 7.2 km/h. قدرة السحب؟', o: ['24 kW', '86.4 kW', '1.7 kW', '12 kW'], a: 0, why: 'v = 2 m/s ← P = 12 × 2 = 24 kW.' },
    { q: 'ما وظيفة الحرث الثانوي؟', o: ['تنعيم التربة وتجهيز مرقد البذور', 'حصاد المحصول', 'تخزين الحبوب', 'ضخ المياه'], a: 0, why: 'الثانوي يُنعّم ويسوّي بعد الأولي.' } ],
   refs: [{ t: 'FAO — Sustainable Agricultural Mechanization', u: 'https://www.fao.org/sustainable-agricultural-mechanization/en/' },
          { t: 'قيم ks والكفاءة الحقلية: مرجع مقرّرك أو معيار ASAE D497.7 «Agricultural Machinery Management Data» (يُستخدم مع EP496)', u: '' } ] },
]

export const photos = {
  hero: img('Tractor arando la tierra para cultivo.jpg', 'جرار يحرث الأرض استعدادًا للزراعة', 'Wikimedia Commons', 'راجع صفحة الملف'),
  modern: img('Modern-tractor.jpg', 'جرار حديث رباعي الدفع (New Holland)', 'Solitude (Wikimedia Commons)', 'CC BY-SA 2.0'),
  cut: img('John Deere 3350 tractor cut.JPG', 'جرار John Deere 3350 مقطوع — Technikmuseum Speyer', 'Kozuch (Wikimedia Commons)', 'راجع صفحة الملف'),
  deutz: img('Deutz 614 MAH.jpg', 'محرك ديزل Deutz 614 MAH', 'Jacek79 (Wikimedia Commons)', 'راجع صفحة الملف'),
  fleet: img('Agricultural machinery.jpg', 'معدات زراعية — USDA-ARS Beltsville', 'USDA ARS (Wikimedia Commons)', 'راجع صفحة الملف'),
}
// Titles are as listed on FAO's own multimedia page; search the title there (no YouTube IDs verified).
export const videoCards = [
  { t: 'أهمية الميكنة للدول النامية — Josef Kienzle (FAO)', poster: 'fleet' },
  { t: 'القمح والذرة بجرار ذي عجلتين في إثيوبيا (FACASI / CIMMYT / ACIAR)', poster: 'hero' },
  { t: 'الزراعة الحافظة بجرار ذي عجلتين في زيمبابوي', poster: 'modern' },
]

import { makeU0 } from './u0.js'
import { makeU6 } from './u6.js'
import { makeU7 } from './u7.js'
import { makeU8 } from './u8.js'
import { makeU9 } from './u9.js'
units.unshift(makeU0(img, FAO_VIDEOS))
units.push(makeU6(img, FAO_VIDEOS), makeU7(img, FAO_VIDEOS), makeU9(img, FAO_VIDEOS), makeU8(img, FAO_VIDEOS))
units.forEach(u => { if (extra[u.id]) Object.assign(u, extra[u.id]) })

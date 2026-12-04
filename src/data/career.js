// Career-readiness layer. Pure data (no JSX) so scripts/check-data.mjs can validate it in Node.
// HONESTY RULE: nothing here claims official recognition. Job-role descriptions are generic (not tied to a named employer or salary);
// requirements marked "خارج الموقع" are things employers usually ask for that no website can provide (hands-on hours, licences, references).

// Competency = what an employer actually screens for. `src` lists evidence sources (see lib/career.js):
//   unit:<id> room total · lab/proc = practice labs average · caliper · daily (optional) · iv:<cat> interview coverage · vocab · spec
export const COMPS = [
  { id: 'safety', ar: 'السلامة والصحة المهنية', en: 'Health & Safety (HSE)', src: ['unit:u0', 'proc', 'iv:safety'], href: '#/unit/u0' },
  { id: 'tractor', ar: 'معرفة الجرار ومكوّناته', en: 'Tractor Knowledge', src: ['unit:u3', 'unit:u0'], href: '#/unit/u3' },
  { id: 'engine', ar: 'محركات الديزل', en: 'Diesel Engines', src: ['unit:u2'], href: '#/unit/u2' },
  { id: 'power', ar: 'نقل القدرة وعمود الإدارة (PTO)', en: 'Power Transmission & PTO', src: ['unit:u4'], href: '#/unit/u4' },
  { id: 'hydraulic', ar: 'الهيدروليك والوصلة الثلاثية', en: 'Hydraulics & 3-Point Hitch', src: ['unit:u6'], href: '#/unit/u6' },
  { id: 'tillage', ar: 'آلات الحرث والعمل الحقلي', en: 'Tillage & Field Work', src: ['unit:u5'], href: '#/unit/u5' },
  { id: 'spray', ar: 'الرش والبذر والحصاد والمعايرة', en: 'Spraying, Seeding & Calibration', src: ['unit:u7'], href: '#/unit/u7' },
  { id: 'calc', ar: 'حسابات القدرة والسعة الحقلية', en: 'Power & Capacity Calculations', src: ['unit:u1', '?daily'], href: '#/unit/u1' },
  { id: 'maint', ar: 'الصيانة الوقائية وتكلفة التشغيل', en: 'Preventive Maintenance & Costing', src: ['unit:u9'], href: '#/unit/u9' },
  { id: 'diag', ar: 'تشخيص الأعطال', en: 'Fault Diagnosis', src: ['lab', 'unit:u3'], href: '#/maintenance' },
  { id: 'proc', ar: 'اتباع الإجراءات الآمنة', en: 'Safe Procedures', src: ['proc'], href: '#/procedures' },
  { id: 'meas', ar: 'القياس بالأدوات (القدمة)', en: 'Measuring Tools', src: ['caliper'], href: '#/workshop' },
  { id: 'plan', ar: 'التخطيط المتكامل للمزرعة', en: 'Integrated Farm Planning', src: ['unit:u8'], href: '#/unit/u8' },
  { id: 'english', ar: 'الإنجليزية التقنية وقراءة الكتالوج', en: 'Technical English & Spec Reading', src: ['vocab', 'spec'], href: '#/career/english' }]

// Weights: how much each competency matters for the role (1 = nice to have, 3 = critical). `proof` = hands-on tasks that matter for the role.
export const ROLES = [
  { id: 'operator', icon: '🚜', ar: 'مشغّل جرار وميكنة زراعية', en: 'Tractor / Machinery Operator',
    blurb: 'يشغّل الجرار والمعدات في الحرث والزراعة والنقل ويلتزم بإجراءات السلامة والفحص اليومي.',
    tasks: ['الفحص اليومي قبل التشغيل', 'ربط المعدّات وفكّها', 'العمل بسرعة وعمق منضبطين', 'تسجيل ساعات التشغيل والملاحظات'],
    req: { safety: 3, tractor: 2, power: 2, tillage: 2, proc: 2, hydraulic: 1, calc: 1, maint: 1 },
    proof: ['p1', 'p2', 'p3', 'p7', 'p8', 'p12'],
    outside: ['رخصة قيادة مناسبة لنوع الآلة', 'ساعات تشغيل فعلية موثّقة من مشرف', 'سمعة الالتزام والمواعيد'] },
  { id: 'tech', icon: '🔧', ar: 'فنّي صيانة جرارات ومعدّات', en: 'Tractor & Equipment Technician',
    blurb: 'يجري الصيانة الدورية ويشخّص الأعطال ويصلحها ويسجّل الأعمال ويطلب القطع.',
    tasks: ['تغيير الزيوت والفلاتر والتشحيم', 'تشخيص الأعطال بالأعراض والفحوص', 'فحص الهيدروليك ونقل الحركة', 'قراءة الكتيّب وجداول الصيانة'],
    req: { safety: 3, engine: 3, maint: 3, diag: 3, proc: 3, tractor: 2, hydraulic: 2, meas: 2, power: 1, english: 1 },
    proof: ['p1', 'p3', 'p4', 'p5', 'p6', 'p10', 'p11', 'p12'],
    outside: ['تدريب عملي في ورشة أو وكيل (شهور)', 'عدّة يدوية وخبرة استخدامها', 'شهادة سلامة أو إسعافات أولية'] },
  { id: 'sprayer', icon: '💧', ar: 'فنّي معدّات الرش والبذر والحصاد', en: 'Spraying / Seeding / Harvest Technician',
    blurb: 'يعاير الرشّاشات والبذّارات ويضبط معدّات الحصاد ويحسب المعدلات والسعات.',
    tasks: ['معايرة الرشّاش (L/ha)', 'ضبط معدل البذر والتباعد', 'صيانة الفوهات والمرشّحات', 'حساب السعة الحقلية وزمن الإنجاز'],
    req: { safety: 3, spray: 3, calc: 2, hydraulic: 2, maint: 1, tractor: 1, meas: 1, proc: 1 },
    proof: ['p1', 'p2', 'p9', 'p10', 'p13'],
    outside: ['تدريب على السلامة مع المبيدات', 'خبرة موسمية في الرش أو الحصاد', 'ارتداء معدات الوقاية وفق التعليمات'] },
  { id: 'supervisor', icon: '📋', ar: 'مشرف ميكنة مزرعة', en: 'Farm Mechanization Supervisor',
    blurb: 'يخطط تشغيل المعدّات ويوزّع المهام ويتابع الصيانة والتكاليف ويضمن السلامة.',
    tasks: ['تخطيط يوم العمل والمواسم', 'اختيار الآلة المناسبة للمهمة', 'متابعة جداول الصيانة والتكاليف', 'قيادة الفريق والتبليغ عن الحوادث'],
    req: { safety: 3, calc: 3, plan: 3, maint: 2, tillage: 1, spray: 1, diag: 1, power: 1, english: 1 },
    proof: ['p3', 'p12', 'p13'],
    outside: ['سنوات خبرة ميدانية ومراجع', 'مهارات قيادة وتواصل مع العمال', 'إلمام ببرامج السجلات (Excel)'] },
  { id: 'support', icon: '🛠️', ar: 'دعم فنّي وما بعد البيع (وكيل معدّات)', en: 'Dealer Technical Support',
    blurb: 'يشرح مواصفات الآلات للعملاء ويدعمهم فنيًا ويقرأ الكتالوجات الإنجليزية ويتابع الضمان والخدمة.',
    tasks: ['قراءة الكتالوجات والمواصفات', 'اقتراح الجرار المناسب بحساب القدرة', 'شرح الصيانة الدورية للعميل', 'تسجيل الشكاوى والمتابعة'],
    req: { calc: 3, english: 3, tractor: 2, power: 2, hydraulic: 2, engine: 1, maint: 1, safety: 1 },
    proof: ['p3', 'p13'],
    outside: ['مهارات تواصل وعرض', 'إنجليزية محادثة وكتابة', 'معرفة بمنتجات العلامات التجارية المتاحة'] },
  { id: 'engineer', icon: '🎓', ar: 'مهندس ميكنة زراعية (مبتدئ)', en: 'Junior Agricultural Mechanization Engineer',
    blurb: 'يصمّم ويقيّم أنظمة التشغيل ويحسب القدرات والتكاليف ويدعم القرارات الفنية.',
    tasks: ['حسابات القدرة والسعة والتكلفة', 'تقييم أداء الآلات وكفاءتها', 'إعداد تقارير فنية مختصرة', 'متابعة المعايير والمراجع'],
    req: { calc: 3, engine: 2, power: 2, hydraulic: 2, tillage: 2, plan: 2, maint: 2, safety: 2, english: 2, diag: 1 },
    proof: ['p3', 'p8', 'p9', 'p12', 'p13'],
    outside: ['شهادة جامعية في الهندسة الزراعية أو ما يعادلها', 'مشروع تخرّج أو تدريب صيفي', 'إتقان Excel وقراءة المعايير (ASABE/ISO)'] }]

// Hands-on proofs: things a website cannot verify. Record them with a supervisor name; the CV marks them "verified" only if a name is entered.
export const PROOFS = [
  { id: 'p1', comp: 'proc', ar: 'فحص ما قبل التشغيل كاملًا', how: 'زيت المحرك، المبرّد، الوقود، الإطارات، التسريبات، الأغطية الواقية، الفرامل والأضواء' },
  { id: 'p2', comp: 'hydraulic', ar: 'ربط معدّة بالوصلة الثلاثية وفكّها', how: 'تثبيت الدبابيس والذراع العلوي وضبط الاستواء مع التأكد من غطاء الـ PTO' },
  { id: 'p3', comp: 'maint', ar: 'قراءة عدّاد الساعات وتسجيل الخدمة القادمة', how: 'ملء سجل صيانة بالتاريخ والعدّاد والبند واسمك' },
  { id: 'p4', comp: 'maint', ar: 'تغيير زيت محرك وفلتر تحت إشراف', how: 'مع تنظيف ما حول السدّادة والتخلص الآمن من الزيت المستعمل' },
  { id: 'p5', comp: 'maint', ar: 'قياس ضغط الإطارات وضبطه', how: 'حسب توصية الكتيّب ونوع العمل' },
  { id: 'p6', comp: 'maint', ar: 'تشحيم نقاط الشحم', how: 'تحديد النقاط من الكتيّب وتنظيف الحلمات قبل الحقن' },
  { id: 'p7', comp: 'tractor', ar: 'تشغيل الجرار والتحرك بأمان', how: 'ركوب آمن، بدء التشغيل، تغيير الترس، الفرملة، الإيقاف ونزع المفتاح' },
  { id: 'p8', comp: 'tillage', ar: 'تشغيل معدّة حرث وضبط العمق وقياسه', how: 'قياس العمق الفعلي بمسطرة وتسجيل الفرق عن المطلوب' },
  { id: 'p9', comp: 'spray', ar: 'معايرة رشّاش وحساب L/ha', how: 'قياس تدفق الفوهات والسرعة والعرض ثم الحساب والمقارنة بالمطلوب' },
  { id: 'p10', comp: 'meas', ar: 'قياس قطعة بالقدمة ذات الورنية', how: 'ثلاث قراءات وتسجيل المتوسط والتحقق من تصفير القدمة' },
  { id: 'p11', comp: 'diag', ar: 'تشخيص عطل حقيقي أو مُجهَّز بالفحص التدريجي', how: 'مثل انسداد فلتر وقود: اعراض ← فحوص ← سبب جذري ← إجراء' },
  { id: 'p12', comp: 'safety', ar: 'كتابة تقرير حادث أو شبه حادث (Near-miss) من صفحة', how: 'ما حدث، السبب، الإجراء الفوري، كيف نمنع تكراره' },
  { id: 'p13', comp: 'calc', ar: 'حساب تكلفة ساعة التشغيل وتكلفة الهكتار من بيانات مزرعة حقيقية', how: 'وقود + عمالة + صيانة + استهلاك ÷ السعة الحقلية' }]

// Interview bank. `pts` = key points a strong answer covers (the learner ticks what they covered). `flag` = a red-flag answer.
export const IV_CATS = [['tech', 'فنّي'], ['safety', 'سلامة'], ['scenario', 'مواقف'], ['behav', 'سلوكي']]
export const IV = [
  { id: 'i1', cat: 'tech', q: 'ما الفرق بين قدرة المحرك وقدرة السحب (Drawbar Power)؟', pts: ['قدرة المحرك تُقاس عند عمود المحرك/الحدافة', 'قدرة السحب أقل بسبب فواقد نقل الحركة والانزلاق ومقاومة التدحرج', 'P = F × v (kW = kN × m/s)', 'نختار الجرار بقدرة السحب المطلوبة لا برقم المحرك فقط'], flag: 'أن تقول إنهما نفس الشيء.' },
  { id: 'i2', cat: 'tech', q: 'اشرح دورة الأربع أشواط في محرك الديزل.', pts: ['سحب هواء فقط', 'ضغط الهواء فترتفع حرارته', 'حقن الوقود في نهاية الضغط فيشتعل ذاتيًا ثم التمدد (القدرة)', 'العادم'], flag: 'الحديث عن شمعات إشعال/شرارة كالبنزين.' },
  { id: 'i3', cat: 'tech', q: 'ما وظيفة عمود الإدارة PTO وما سرعتاه الشائعتان؟', pts: ['ينقل قدرة دوّارة من الجرار إلى المعدّة', 'السرعتان الشائعتان 540 و1000 rpm', 'لا تركّب معدّة مصمّمة لسرعة على أخرى', 'الغطاء الواقي يبقى في مكانه دائمًا'], flag: 'تشغيل PTO بلا غطاء واقٍ.' },
  { id: 'i4', cat: 'tech', q: 'كيف تعمل الوصلة الثلاثية ولماذا يوجد ذراع علوي؟', pts: ['ذراعان سفليان وذراع علوي لحمل المعدّة', 'الذراع العلوي يضبط الميل الأمامي/الخلفي', 'الأذرع السفلية والرافعات تضبط الارتفاع والاستواء', 'تثبيت الدبابيس والتحقق قبل الرفع'], flag: 'عدم ذكر تثبيت الدبابيس أو الفحص.' },
  { id: 'i5', cat: 'tech', q: 'كيف تختار الجرار المناسب لحرث 20 هكتارًا؟', pts: ['حساب قوة الشد D = ks·W·d', 'قدرة السحب P = D·S ÷ 3.6', 'إضافة هامش أمان للانزلاق والفواقد', 'اختيار أصغر جرار كافٍ اقتصاديًا ثم حساب زمن العمل'], flag: 'اختيار الأكبر دائمًا دون حساب.' },
  { id: 'i6', cat: 'tech', q: 'كيف تحسب السعة الحقلية (Field Capacity)؟', pts: ['C = العرض × السرعة × الكفاءة ÷ 10', 'الوحدة ha/h مع W بالمتر وS بـ km/h', 'الكفاءة الحقلية تقلّ بسبب الدوران والتعبئة والتوقف', 'زمن العمل = المساحة ÷ السعة'], flag: 'إهمال الكفاءة الحقلية.' },
  { id: 'i7', cat: 'tech', q: 'كيف تعاير رشّاشًا ليحقق معدلًا مطلوبًا؟', pts: ['L/ha = 600 × Q ÷ (S × W)', 'قياس تدفق الفوهات وسرعة الجرار الفعلية وعرض الرش', 'مقارنة الناتج بالمعدل المطلوب', 'تعديل الضغط أو الفوهات أو السرعة ثم إعادة القياس'], flag: 'الرش دون معايرة.' },
  { id: 'i8', cat: 'tech', q: 'ما أسباب ارتفاع حرارة المحرك؟', pts: ['نقص المبرّد أو تسريب', 'مبرّد (رادياتير) متسخ أو مسدود', 'سير المروحة/مضخة المياه أو الثرموستات', 'حمل زائد على المحرك'], flag: 'الاستمرار في العمل مع ارتفاع الحرارة.' },
  { id: 'i9', cat: 'tech', q: 'ماذا يعني دخان العادم الأسود والأبيض والأزرق؟', pts: ['الأسود: احتراق غير كامل (فلتر هواء مسدود أو حقن زائد)', 'الأبيض: وقود غير محترق أو محرك بارد/ماء', 'الأزرق: زيت يحترق (تآكل حلقات أو صمامات)', 'التشخيص يحتاج فحوصًا لا تخمينًا'], flag: 'الجزم بالسبب دون فحص.' },
  { id: 'i10', cat: 'tech', q: 'المحرك لا يدور. كيف تبدأ التشخيص؟', pts: ['ابدأ بالأسهل والأرخص: بطارية وأقطاب وقاطع أمان الترس/القابض', 'الوقود: خزان وفلتر وهواء في النظام', 'البادئ والتوصيلات', 'سجّل ما فحصت ولا تغيّر قطعًا بالتخمين'], flag: 'تغيير القطع عشوائيًا.' },
  { id: 'i11', cat: 'tech', q: 'المعدّة ترتفع ببطء. ما أسباب ضعف رفع الهيدروليك؟', pts: ['مستوى الزيت أو تهوية/تلوّث', 'فلتر مسدود', 'تسريب خرطوم أو أسطوانة', 'صمام تفريج أو مضخة متآكلة'], flag: 'رفع الضغط فوق المسموح.' },
  { id: 'i12', cat: 'tech', q: 'ما هو انزلاق العجلات وكيف تقلّله؟', pts: ['(المسافة النظرية − الفعلية) ÷ النظرية', 'ثقل إضافي وضغط إطارات مناسب', 'تقليل العمق أو العرض', 'الانزلاق العالي يهدر وقودًا وإطارات'], flag: 'زيادة السرعة كحل.' },
  { id: 's1', cat: 'safety', q: 'ما خطوات الفحص اليومي قبل تشغيل الجرار؟', pts: ['مستوى زيت المحرك والمبرّد والوقود', 'تسريبات وإطارات وربط الصواميل', 'الأغطية الواقية والفرامل والأضواء', 'تسجيل الملاحظات وإبلاغ المشرف بأي خلل'], flag: 'تخطي الفحص لضيق الوقت.' },
  { id: 's2', cat: 'safety', q: 'انسدّت معدّة تعمل بالـ PTO. ماذا تفعل؟', pts: ['فصل الـ PTO وإيقاف المحرك', 'نزع المفتاح', 'انتظار توقف الأجزاء الدوّارة تمامًا', 'إزالة الانسداد بأداة لا بيدك'], flag: 'إزالة الانسداد والمحرك دائر.' },
  { id: 's3', cat: 'safety', q: 'كيف تركب الجرار وتنزل منه بأمان؟', pts: ['ثلاث نقاط تلامس', 'مواجهة الجرار أثناء النزول', 'حزام الأمان مع هيكل الحماية (ROPS)', 'الحذر في المنحدرات والتربة الرطبة'], flag: 'القفز من الجرار.' },
  { id: 's4', cat: 'safety', q: 'لاحظت تسريبًا من خرطوم هيدروليكي عالي الضغط. ما الإجراء؟', pts: ['خفض المعدّة وإيقاف المحرك وتفريغ الضغط', 'لا فحص بالأيدي: استخدم كرتونة', 'خطر اختراق السائل للجلد', 'إبلاغ الصيانة وتسجيل العطل'], flag: 'سدّ التسريب بيدك.' },
  { id: 's5', cat: 'safety', q: 'ما قواعد التزوّد بالوقود الآمن؟', pts: ['إيقاف المحرك وتركه يبرد', 'لا تدخين ولا شرر', 'حاوية معتمدة وعدم الملء الزائد', 'تنظيف أي سكب فورًا'], flag: 'التعبئة والمحرك دائر.' },
  { id: 's6', cat: 'safety', q: 'أُصيب زميل بجوار آلة تعمل. ماذا تفعل أولًا؟', pts: ['إيقاف الآلة وتأمين المكان دون تعريض نفسك للخطر', 'طلب المساعدة والإسعاف', 'إسعاف أولي حسب تدريبك', 'إبلاغ المشرف وتسجيل الحادث'], flag: 'نقل المصاب بعنف دون تقييم.' },
  { id: 'c1', cat: 'scenario', q: 'عميل يشكو من استهلاك وقود مرتفع. كيف تتعامل؟', pts: ['اسأل عن نوع العمل والحمل والترس', 'افحص فلتر الهواء والانزلاق والإطارات والتسريبات', 'قارن الاستهلاك L/h بالمعتاد للموديل', 'اشرح النتيجة بالأرقام واقترح الحل'], flag: 'إلقاء اللوم على جودة الوقود دون فحص.' },
  { id: 'c2', cat: 'scenario', q: 'مزارع يصرّ على شراء أكبر جرار دائمًا. ماذا تقول؟', pts: ['احسب القدرة المطلوبة فعلًا', 'قارن تكلفة الهكتار بين خيارين', 'أصغر جرار كافٍ بهامش أمان', 'احترم قراره وقدّم أرقامًا لا جدالًا'], flag: 'الموافقة بلا حساب لإتمام البيع.' },
  { id: 'c3', cat: 'scenario', q: 'رأيت زميلًا يتجاوز إجراء سلامة لتوفير الوقت. ما تصرّفك؟', pts: ['أوقفه فورًا بأدب إن كان الخطر وشيكًا', 'اشرح السبب بإيجاز', 'إن تكرر أبلغ المشرف', 'السلامة أولى من الجدول'], flag: 'تجاهل الأمر.' },
  { id: 'c4', cat: 'scenario', q: 'سألك العميل سؤالًا فنيًا لا تعرف إجابته. ماذا تفعل؟', pts: ['اعترف بصدق ولا تخمّن', 'ارجع للكتيّب أو اسأل مشرفًا', 'حدّد موعدًا للرد', 'لا تخمّن أبدًا في أمور السلامة'], flag: 'اختلاق إجابة.' },
  { id: 'b1', cat: 'behav', q: 'حدّثنا عن خطأ ارتكبته وماذا تعلمت منه (STAR).', pts: ['الموقف والمهمة باختصار', 'ما فعلته والخطأ بصراحة', 'النتيجة والأثر', 'ما غيّرته لتجنب التكرار'], flag: 'إنكار أي خطأ.' },
  { id: 'b2', cat: 'behav', q: 'كيف تنظّم يوم عمل مزدحم في موسم الذروة؟', pts: ['فحص يومي أولًا', 'ترتيب الأولويات حسب الموعد والخطر', 'تسجيل الساعات والملاحظات', 'التواصل مع المشرف عند التعارض'], flag: 'العمل بلا خطة.' },
  { id: 'b3', cat: 'behav', q: 'لماذا تريد العمل في مجال الميكنة الزراعية؟', pts: ['دافع حقيقي ومحدّد', 'مثال تعلّمته أو نفذته', 'ما تريد تطويره', 'ربط رغبتك بحاجة صاحب العمل'], flag: 'إجابة عامة بلا مثال.' },
  { id: 'b4', cat: 'behav', q: 'ما أقوى مهارة تعلّمتها حتى الآن ودليلك عليها؟', pts: ['مهارة محددة', 'دليل رقمي أو عملي (درجة، مهمة، إثبات مشرف)', 'مثال استخدام', 'خطتك للتحسّن'], flag: 'ادعاء بلا دليل.' }]

// Technical English flashcards: [English term, Arabic, usage line as it appears in manuals/spec sheets, category]
export const VOCAB = [
  ['Drawbar', 'قضيب السحب', 'Maximum drawbar pull: 28 kN.', 'power'], ['Rated power', 'القدرة المقنّنة', 'Rated power at 2200 rpm: 56 kW.', 'power'], ['Torque', 'عزم الدوران', 'Peak torque 290 N·m at 1400 rpm.', 'power'],
  ['Power take-off (PTO)', 'عمود الإدارة', 'PTO speeds: 540 / 1000 rpm.', 'power'], ['Gearbox / Transmission', 'صندوق التروس', 'Transmission: 12 forward / 12 reverse.', 'power'], ['Clutch', 'القابض', 'Dry-type clutch; check free play weekly.', 'power'],
  ['Displacement', 'السعة اللترية للمحرك', 'Engine displacement: 4.0 L.', 'engine'], ['Injector', 'حاقن الوقود', 'Replace faulty injector in sets.', 'engine'], ['Turbocharger', 'شاحن توربيني', 'Allow the turbo to cool before shutdown.', 'engine'],
  ['Coolant', 'سائل التبريد', 'Check coolant level when engine is cold.', 'engine'], ['Air filter', 'فلتر الهواء', 'Inspect the air filter every 50 hours.', 'maint'], ['Fuel filter / Water separator', 'فلتر الوقود/فاصل الماء', 'Drain the water separator daily.', 'maint'],
  ['Engine oil', 'زيت المحرك', 'Change engine oil and filter every 250 hours.', 'maint'], ['Grease point (Grease nipple)', 'نقطة تشحيم', 'Lubricate all grease points every 50 hours.', 'maint'], ['Service interval', 'فاصل الخدمة', 'Service interval: 250 h.', 'maint'],
  ['Hour meter', 'عدّاد الساعات', 'Record the hour meter reading.', 'maint'], ['Torque wrench', 'مفتاح عزم', 'Tighten to 120 N·m using a torque wrench.', 'tools'], ['Vernier caliper', 'قدمة ذات ورنية', 'Measure with a vernier caliper, accuracy 0.05 mm.', 'tools'],
  ['Feeler gauge', 'مقياس سُمك (فيلر)', 'Set valve clearance with a feeler gauge.', 'tools'], ['Pressure gauge', 'مقياس ضغط', 'Check hydraulic pressure with a gauge.', 'tools'], ['Hydraulic pump', 'مضخة هيدروليك', 'Pump flow: 42 L/min at 190 bar.', 'hyd'],
  ['Relief valve', 'صمام التفريج', 'The relief valve limits maximum pressure.', 'hyd'], ['Hydraulic cylinder', 'أسطوانة هيدروليكية', 'Inspect cylinder rod for scoring.', 'hyd'], ['Three-point hitch', 'الوصلة الثلاثية', 'Category II three-point hitch.', 'hyd'],
  ['Lift capacity', 'قدرة الرفع', 'Lift capacity at hitch points: 1800 kg.', 'hyd'], ['Top link', 'الذراع العلوي', 'Adjust the top link to level the implement.', 'hyd'], ['Lower link arm', 'الذراع السفلي', 'Fit the lower link ball ends securely.', 'hyd'],
  ['Plough / Plow', 'محراث', 'Set plough working depth to 25 cm.', 'field'], ['Disc harrow', 'مشط قرصي', 'Disc harrow for secondary tillage.', 'field'], ['Seed drill', 'بذّارة', 'Calibrate the seed drill before sowing.', 'field'],
  ['Boom sprayer', 'رشّاش بذراع', 'Boom sprayer: 12 m working width.', 'field'], ['Nozzle', 'فوهة رش', 'Replace worn nozzles to keep the spray pattern even.', 'field'], ['Application rate', 'معدل الرش/التطبيق', 'Target application rate: 120 L/ha.', 'field'],
  ['Wheel slip', 'انزلاق العجلات', 'Keep wheel slip below the recommended limit.', 'field'], ['Ballast', 'ثقل إضافي', 'Add ballast to improve traction.', 'field'], ['Rollover protective structure (ROPS)', 'هيكل الحماية من الانقلاب', 'Always use the seat belt with ROPS.', 'safety'],
  ['Guard / Shield', 'غطاء واقٍ', 'Never operate without the PTO shield.', 'safety'], ['Lockout / Tagout', 'قفل ووسم العزل', 'Apply lockout/tagout before servicing.', 'safety'], ['Personal protective equipment (PPE)', 'معدات الوقاية الشخصية', 'Wear PPE: gloves, goggles, safety shoes.', 'safety'],
  ['Near miss', 'حادث وشيك', 'Report every near miss to your supervisor.', 'safety'], ['Warranty', 'الضمان', 'Warranty is void if service intervals are missed.', 'work'], ['Spare part / Part number', 'قطعة غيار/رقم القطعة', 'Quote the part number when ordering.', 'work'],
  ['Downtime', 'زمن التوقف', 'Planned maintenance reduces downtime.', 'work'], ['Operator’s manual', 'كتيّب المشغّل', 'Read the operator’s manual before first use.', 'work']]
export const VOCAB_CATS = [['all', 'الكل'], ['power', 'القدرة'], ['engine', 'المحرك'], ['maint', 'الصيانة'], ['tools', 'العدد'], ['hyd', 'الهيدروليك'], ['field', 'الحقل'], ['safety', 'السلامة'], ['work', 'العمل']]

// Spec-sheet reading challenge. The sheet is HYPOTHETICAL (not a real model); answers are computed from it.
export const SPEC = {
  title: 'Model X-75 — Utility Tractor (hypothetical teaching sheet)',
  rows: [['Engine', '4-cylinder turbo diesel, 4.0 L'], ['Rated power', '75 hp (56 kW) @ 2200 rpm'], ['Max. torque', '290 N·m @ 1400 rpm'], ['PTO', '540 / 1000 rpm, max. 45 kW at PTO'],
    ['Hydraulic pump', '42 L/min @ 190 bar'], ['Three-point hitch', 'Category II, lift capacity 1,800 kg at hitch points'], ['Fuel tank', '90 L (average consumption 12 L/h)'],
    ['Service intervals', 'Engine oil + filter: every 250 h · Grease points: every 50 h · Hydraulic oil: every 1,200 h'], ['Operating weight', '3,100 kg']],
  qs: [
    { q: 'What is the rated engine power in kW?', o: ['75 kW', '56 kW', '45 kW', '290 kW'], a: 1, why: 'The sheet states 75 hp (56 kW) at 2200 rpm.' },
    { q: 'Hydraulic power at the pump (kW = bar × L/min ÷ 600)?', o: ['13.3 kW', '7.98 kW', '42 kW', '190 kW'], a: 0, why: '190 × 42 ÷ 600 = 13.3 kW.' },
    { q: 'How long can the tractor run on a full tank at average consumption?', o: ['1.3 h', '10.8 h', '7.5 h', '90 h'], a: 2, why: '90 L ÷ 12 L/h = 7.5 h.' },
    { q: 'Engine oil was last changed at 500 h and the hour meter reads 740 h. How many hours remain until the next oil change?', o: ['10 h', '250 h', '510 h', '260 h'], a: 0, why: 'Next change at 500 + 250 = 750 h → 750 − 740 = 10 h.' },
    { q: 'Torque at the PTO at 540 rpm with 45 kW (T = 9549.3 × P ÷ n)?', o: ['79.6 N·m', '796 N·m', '7 957 N·m', '45 N·m'], a: 1, why: '9549.3 × 45 ÷ 540 ≈ 795.8 N·m.' },
    { q: 'You must mount an implement weighing 1,950 kg. What is the correct decision?', o: ['Mount it; the difference is small', 'Do not mount it: it exceeds the 1,800 kg lift capacity', 'Mount it and raise hydraulic pressure', 'Mount it only at 1000 rpm PTO'], a: 1, why: '1,950 kg is above the stated 1,800 kg lift capacity; exceeding it is unsafe.' }] }

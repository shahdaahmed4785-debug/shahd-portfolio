export type Pair = {ar:string;en:string};
const p=(ar:string,en:string):Pair=>({ar,en});
export type Project={slug:string;name:Pair;category:Pair;about:Pair;challenge:Pair;role:Pair;steps:Pair[];result?:Pair;image?:string;url?:string;samples?:Pair[];videos?:string[]};
export const initial={name:p('شهد صالح','Shahd Saleh'),title:p('صناعة المحتوى وإدارة الحسابات','Content Creator & Social Media Manager'),tagline:p('من أول فكرة لآخر نشر.','From the first idea to the final post.'),bio:p('أخطط المحتوى الشهري، وأكتب البوستات والسكريبتات بالعربي والإنجليزي، وأدير فريق المونتاج والتصوير والتصميم حتى النشر. اشتغلت مع حسابات في مجالات متنوعة في مصر وأمريكا، وأسست Aymetra X وأقود محتواها.','I plan monthly content, write posts and scripts in Arabic and English, and coordinate editing, photography and design through publication. I have worked across industries serving audiences in Egypt and the US, and founded Aymetra X, where I lead content.'),portrait:'',email:'shahdaahmed4785@gmail.com',whatsapp:'https://wa.me/201221458729',linkedin:'https://www.linkedin.com/in/shahd-saleh-275997424',instagram:'https://www.instagram.com/shahd_ahmed_3214/',pdf:'/portfolio.pdf',seo:p('شهد صالح | صناعة المحتوى وإدارة الحسابات','Shahd Saleh | Content Creator'),skills:[p('خطط محتوى شهرية','Monthly content planning'),p('كتابة عربي وإنجليزي','Arabic & English copywriting'),p('إدارة الحسابات','Social media management'),p('إدارة فريق الإنتاج','Production team coordination'),p('أنظمة المحتوى','Content systems')],tools:['LinkedIn','Facebook','X','Instagram','Canva','ChatGPT','Google Docs'],stats:[{value:'05',label:p('حسابات متنوعة','Accounts across industries')},{value:'02',label:p('لغات المحتوى','Content languages')},{value:'04',label:p('منصات','Platforms')},{value:'05',label:p('قطع يوميًا على حساب واحد','Daily pieces for one account')}],workflow:[p('بريف وفهم الجمهور','Brief & audience'),p('خطة شهرية','Monthly plan'),p('كتابة وتصميم','Writing & design'),p('مراجعة','Review'),p('نشر وقياس','Publish & measure')],samples:[p('ممكن تبيع كراتين فاضية وتكسب، وممكن تبيع منتج شكله تحفة ومحدش يشتريه.','You can sell empty boxes and profit, or sell a beautiful product nobody buys.'),p('لو سافرت ٧ أيام وكل حاجة في شركتك وقفت، فالمشكلة مش في الإجازة.','If you travel for seven days and your business stops, the holiday is not the problem.'),p('أول سؤال في مكالمة البيع ممكن يكون أهم من آخر جملة لإقفال الصفقة.','The first question in a sales call may matter more than the closing line.'),p('مصدر دخل واحد ناجح قد يكون أفضل من خمسة مصادر تستنزف وقتك ومالك.','One successful income stream may be better than five income streams that consume your time and money.')],testimonials:[] as {name:string;quote:Pair}[],projects:[
{slug:'cheerful',name:p('Cheerful Companies','Cheerful Companies'),category:p('محتوى يومي · عربي وإنجليزي','Daily bilingual content'),about:p('تأسيس شركات أمريكية وحلول دفع للجمهور المصري والعربي – Global Start.','US company formation and payment solutions for Egyptian and Arab audiences – Global Start.'),challenge:p('تبسيط موضوعات LLC والضرائب والبنوك وStripe مع التزام بالنشر اليومي.','Simplify LLCs, taxes, banking and Stripe while maintaining daily publishing.'),role:p('قيادة المحتوى والتخطيط والكتابة وتوجيه الفريق','Content leadership, planning, writing and team direction'),steps:[p('خطة ٣٠ يوم وبنك أفكار','30-day plan and idea bank'),p('٥ قطع يوميًا: ٢ قصيرة و٣ طويلة','Five daily pieces: two short and three long'),p('نسخ إنجليزية ومراجعة التصميم والتعليقات','English adaptations, design and comment review')],samples:[p('قرار واحد ممكن يوفر عليك مئات الدولارات كل سنة… أو يخليك تدفع مصاريف زيادة من غير ما تاخد بالك!','One decision could save you hundreds of dollars every year—or cost you more without noticing.'),p('إمتى تعمل الشغل بنفسك عشان توفر فلوسك… وإمتى تدفع لحد يعمله عشان توفر وقتك؟','When should you do the work yourself to save money, and when should you pay someone to save time?'),p('الشخص الذي يستخدم المنتج ليس دائمًا الشخص الذي يدفع ثمنه.','The person who uses a product is not always the person who pays for it.')]},
{slug:'shahenda',name:p('عيادة د. شاهندة مختار','Dr. Shahenda Mokhtar Clinic'),category:p('محتوى طبي · ريلز وكاروسيل','Medical content · Reels & carousels'),about:p('عيادة أسنان في بنها. الحساب لديه 10K متابع بحسب ملف ديسمبر ٢٠٢٦.','Dental clinic in Benha. Account had 10K followers according to the December 2026 portfolio.'),challenge:p('حضور منتظم ومحتوى طبي مفهوم دون إعلان مباشر طوال الوقت.','Consistent presence and accessible medical content beyond direct promotion.'),role:p('المسؤولية عن المحتوى والإشراف على التصميم والمونتاج والنشر','Content, design and editing supervision, and publishing'),steps:[p('خطة شهرية وسكريبتات','Monthly plan and scripts'),p('توعية وأسئلة للطبيب وقبل وبعد','Education, doctor Q&A and before/after'),p('تنسيق الظهور التلفزيوني ومراجعة النشر','TV appearance coordination and publishing review')],image:'/work/79.jpeg',url:'https://www.instagram.com/dr_shahenda_mokhtar/'},
{slug:'abdullah',name:p('عبدالله محمد','Abdullah Mohamed'),category:p('حملات · UGC · ريلز','Campaigns · UGC · Reels'),about:p('ممثل وموديل ومبدع UGC؛ 51.6K متابع بحسب الملف.','Actor, model and UGC creator; 51.6K followers as listed in the portfolio.'),challenge:p('اختيار أفكار تناسب الشخصية والجمهور.','Select ideas that suit the creator and audience.'),role:p('المحتوى والإشراف على التنفيذ','Content and execution supervision'),steps:[p('حملات Limitless وTwist وMAVIN','Limitless, Twist and MAVIN campaigns'),p('ريلز POV وتوجيه التصوير','POV reels and filming direction')],image:'/work/90.jpeg',url:'https://www.instagram.com/abdullahmuhhameed/'},
{slug:'ucan',name:p('U Can','U Can'),category:p('تدريب طبي · إطلاق ورش','Medical training · Workshop launches'),about:p('منصة تدريب طبي للعلاج الطبيعي.','Medical training platform for physiotherapy.'),challenge:p('تقديم محتوى تعليمي مختصر وإطلاق الورش والكورسات.','Present concise educational content and launch workshops and courses.'),role:p('المحتوى والإشراف على التنفيذ','Content and execution supervision'),steps:[p('أفكار ونصوص إعلانات الورش','Workshop ideas and ad copy'),p('توجيه تصميم الكاروسيل وبطاقات الورش','Carousel and workshop card direction')],image:'/work/98.jpeg',url:'https://www.instagram.com/u_can111/'},
{slug:'aymetra',name:p('Aymetra X','Aymetra X'),category:p('مشروعي · مؤسسة','My venture · Founder'),about:p('شركة سوفتوير وتسويق رقمي وأتمتة.','Software, digital marketing and automation company.'),challenge:p('بناء هوية محتوى منتظمة للشركة.','Build a consistent content identity.'),role:p('مؤسسة وقائدة المحتوى','Founder and content lead'),steps:[p('هوية محتوى مصرية بسيطة','Accessible Egyptian content voice'),p('كاروسيل وفيديوهات قصيرة','Carousels and short videos'),p('الإشراف على التصميم والمونتاج والتعليق الصوتي','Design, editing and voiceover supervision'),p('خطة شهرية ومراجعة النتائج','Monthly plan and results review')],result:p('بحسب الملف: نشر منتظم دون إعلانات مدفوعة والوصول لعملاء في مصر والخليج.','As reported in the portfolio: consistent publishing without paid ads and reaching customers in Egypt and the Gulf.'),image:'/work/106.jpeg',url:'https://www.instagram.com/aymetrax/'}] as Project[]};
export const growthUpdate = {
  "title": {
    "ar": "استراتيجية المحتوى والتسويق للنمو",
    "en": "Content & Growth Marketing Strategist"
  },
  "tagline": {
    "ar": "هدفي مش إن البراند يظهر أكتر وبس؛ هدفي إنه يبقى مفهوم، موثوق، ومطلوب من العميل الصح.",
    "en": "Beyond visibility: making brands understood, trusted and wanted by the right audience."
  },
  "bio": {
    "ar": "أنا شهد صالح، استراتيجية محتوى وتسويق للنمو ومؤسسة Aymetra X. بجمع بين عين الـCopywriter وتفكير الـStrategist وفهم الـGrowth Marketer. ببدأ من فهم السوق والجمهور، وبحوّل الفهم ده لتمركز واضح ورسائل قوية ومحتوى قابل للاختبار والتحسين. اشتغلت على صناعة المحتوى بالعربي والإنجليزي وإدارة فرق التنفيذ في مجالات مختلفة.",
    "en": "I’m Shahd Saleh, a Content & Growth Marketing Strategist and founder of Aymetra X. I combine a copywriter’s eye, a strategist’s thinking and a growth marketer’s understanding. I turn audience and market insights into clear positioning, persuasive messaging and testable creative. My work spans Arabic and English content and production team coordination across industries."
  },
  "seo": {
    "ar": "شهد صالح | استراتيجية المحتوى والتسويق للنمو",
    "en": "Shahd Saleh | Content & Growth Marketing Strategist"
  },
  "skills": [
    {
      "ar": "استراتيجية المحتوى والنمو",
      "en": "Content & growth strategy"
    },
    {
      "ar": "فهم الجمهور والسوق والتمركز",
      "en": "Audience research & positioning"
    },
    {
      "ar": "الكتابة الإبداعية والـHooks والسكريبتات",
      "en": "Copywriting, hooks & scripts"
    },
    {
      "ar": "استراتيجية الفيديوهات القصيرة وتوجيه الإنتاج",
      "en": "Short-form creative & production direction"
    },
    {
      "ar": "إدارة الحسابات وفرق التنفيذ",
      "en": "Social media & production coordination"
    },
    {
      "ar": "اختبار الأفكار وتحليل الأداء",
      "en": "Creative testing & performance analysis"
    }
  ],
  "workflow": [
    {
      "ar": "فهم السوق والجمهور",
      "en": "Market & audience insight"
    },
    {
      "ar": "تحديد الرسالة والتمركز",
      "en": "Messaging & positioning"
    },
    {
      "ar": "ابتكار الزوايا والـHooks",
      "en": "Concepts, angles & hooks"
    },
    {
      "ar": "الكتابة والتنفيذ البصري",
      "en": "Copy & visual execution"
    },
    {
      "ar": "الاختبار والمراجعة",
      "en": "Testing & review"
    },
    {
      "ar": "القياس والتحسين",
      "en": "Measure & optimize"
    }
  ],
  "performance": [
    {
      "title": {
        "ar": "إزاي تبقى غني (من غير حظ)",
        "en": "How to build wealth without luck"
      },
      "views": 113267,
      "engagement": 5217,
      "image": "/results/post-1.webp"
    },
    {
      "title": {
        "ar": "340 مليار دولار في 90 يوم",
        "en": "340 billion dollars in 90 days"
      },
      "views": 70193,
      "engagement": 2603,
      "image": "/results/post-2.webp"
    },
    {
      "title": {
        "ar": "بيزنس من الصفر في 2027",
        "en": "Starting a business from scratch in 2027"
      },
      "views": 17669,
      "engagement": 1939,
      "image": "/results/post-3.webp"
    },
    {
      "title": {
        "ar": "تخيل عميل أمريكي",
        "en": "Imagine a US customer"
      },
      "views": 527182,
      "engagement": 36215,
      "image": "/results/post-4.webp"
    },
    {
      "title": {
        "ar": "المحتوى مش بيجيب عملاء",
        "en": "Content that brings customers"
      },
      "views": 43709,
      "engagement": 1525,
      "image": "/results/post-5.webp"
    }
  ],
  "philosophy": {
    "ar": "المحتوى مش جدول نشر. كل قطعة ليها وظيفة: توصل، تبني الثقة، توضح المشكلة، تثبت الخبرة أو تقرّب العميل من قرار الشراء.",
    "en": "Content is not a publishing calendar. Every piece has a job: reach, build trust, clarify a problem, demonstrate expertise or move the customer closer to a decision."
  }
};
export const updatedInitial = {...initial, ...growthUpdate};
export type Content=typeof updatedInitial;

/** محتوى «أدوات المونتير» — عدّل أو أضف بحرية */

export interface Shortcut {
  keys: string[];
  label: string;
}

export const SHORTCUT_APPS = [
  { id: "premiere", name: "Premiere Pro" },
  { id: "ae", name: "After Effects" },
  { id: "davinci", name: "DaVinci Resolve" },
  { id: "capcutpc", name: "CapCut PC" },
  { id: "filmora", name: "Filmora" },
];

const S = (keys: string, label: string): Shortcut => ({ keys: keys.split(" "), label });

export const SHORTCUTS: Record<string, Shortcut[]> = {
  premiere: [
    S("Space", "تشغيل / إيقاف"),
    S("V", "أداة التحديد"),
    S("C", "أداة الشفرة للقص"),
    S("Ctrl K", "قص عند المؤشر (Add Edit)"),
    S("Ctrl Shift K", "قص كل المسارات عند المؤشر"),
    S("Q", "حذف من بداية المقطع حتى المؤشر مع سد الفراغ"),
    S("W", "حذف من المؤشر حتى نهاية المقطع مع سد الفراغ"),
    S("Shift Delete", "حذف المقطع وسد الفراغ (Ripple Delete)"),
    S("I", "تحديد نقطة البداية In"),
    S("O", "تحديد نقطة النهاية Out"),
    S("J", "تشغيل للخلف"),
    S("K", "إيقاف"),
    S("L", "تشغيل للأمام (كررها للتسريع)"),
    S("Ctrl D", "إضافة انتقال الفيديو الافتراضي"),
    S("Ctrl Shift D", "إضافة انتقال الصوت الافتراضي"),
    S("Ctrl R", "السرعة والمدة"),
    S("M", "إضافة علامة Marker"),
    S("S", "تشغيل / إيقاف المغناطيس Snap"),
    S("\\", "عرض التايم لاين كاملاً"),
    S("Ctrl M", "تصدير الفيديو"),
  ],
  ae: [
    S("Space", "معاينة"),
    S("Ctrl N", "Composition جديدة"),
    S("Ctrl K", "إعدادات الـ Composition"),
    S("Ctrl Y", "طبقة Solid جديدة"),
    S("Ctrl Alt Y", "طبقة تعديل Adjustment Layer"),
    S("P", "إظهار الموضع Position"),
    S("S", "إظهار الحجم Scale"),
    S("R", "إظهار الدوران Rotation"),
    S("T", "إظهار الشفافية Opacity"),
    S("A", "إظهار نقطة الارتكاز Anchor"),
    S("U", "إظهار كل الخصائص المتحركة"),
    S("F9", "تنعيم الحركة Easy Ease"),
    S("Shift F3", "فتح Graph Editor"),
    S("J", "الكيفريم السابق"),
    S("K", "الكيفريم التالي"),
    S("Ctrl Shift D", "تقسيم الطبقة"),
    S("Alt [", "قص بداية الطبقة عند المؤشر"),
    S("Alt ]", "قص نهاية الطبقة عند المؤشر"),
    S("Ctrl Shift C", "تجميع الطبقات Precompose"),
    S("Ctrl M", "إضافة إلى Render Queue"),
  ],
  davinci: [
    S("Space", "تشغيل / إيقاف"),
    S("A", "وضع التحديد"),
    S("B", "وضع الشفرة Blade"),
    S("T", "وضع التهذيب Trim"),
    S("Ctrl B", "قص المقطع عند المؤشر"),
    S("Shift Backspace", "حذف وسد الفراغ"),
    S("I", "نقطة البداية In"),
    S("O", "نقطة النهاية Out"),
    S("N", "تشغيل / إيقاف المغناطيس"),
    S("M", "إضافة Marker"),
    S("Ctrl T", "إضافة الانتقال الافتراضي"),
    S("Ctrl R", "أدوات التحكم في السرعة Retime"),
    S("Shift Z", "عرض التايم لاين كاملاً"),
    S("F9", "إدراج المقطع Insert"),
    S("F10", "الكتابة فوق Overwrite"),
    S("Alt S", "Node تسلسلي جديد (صفحة Color)"),
    S("Shift D", "إيقاف التلوين مؤقتاً للمقارنة"),
    S("Shift 4", "صفحة Edit"),
    S("Shift 6", "صفحة Color"),
    S("Shift 8", "صفحة Deliver"),
  ],
  capcutpc: [
    S("Space", "تشغيل / إيقاف"),
    S("A", "أداة التحديد"),
    S("B", "أداة التقسيم"),
    S("Ctrl B", "تقسيم المقطع عند المؤشر"),
    S("Q", "حذف الجزء يسار المؤشر"),
    S("W", "حذف الجزء يمين المؤشر"),
    S("Delete", "حذف المحدد"),
    S("Ctrl C", "نسخ"),
    S("Ctrl V", "لصق"),
    S("Ctrl Z", "تراجع"),
    S("Ctrl Shift Z", "إعادة"),
    S("Ctrl I", "استيراد ملفات"),
    S("Ctrl =", "تكبير التايم لاين"),
    S("Ctrl -", "تصغير التايم لاين"),
    S("Ctrl E", "تصدير"),
  ],
  filmora: [
    S("Space", "تشغيل / إيقاف"),
    S("Ctrl B", "تقسيم المقطع"),
    S("Ctrl Z", "تراجع"),
    S("Ctrl Y", "إعادة"),
    S("Delete", "حذف"),
    S("Shift Delete", "حذف وسد الفراغ"),
    S("Ctrl I", "استيراد ملفات"),
    S("I", "نقطة البداية"),
    S("O", "نقطة النهاية"),
    S("M", "إضافة علامة"),
    S("Ctrl R", "التحكم في السرعة"),
    S("Ctrl E", "تصدير"),
  ],
};

export const TOUCH_TIPS = [
  { keys: ["قرصة بإصبعين"], label: "تكبير وتصغير التايم لاين لدقة أعلى" },
  { keys: ["ضغطة مطولة"], label: "سحب المقطع وإعادة ترتيبه" },
  { keys: ["سحب الأطراف"], label: "تهذيب بداية ونهاية المقطع" },
  { keys: ["تقسيم"], label: "ضع المؤشر ثم قسّم المقطع" },
];

export interface ExportPreset {
  id: string;
  name: string;
  icon: string;
  ratio: [number, number];
  ratioLabel: string;
  resolution: string;
  fps: string;
  bitrate: string;
  codec: string;
  audio: string;
  tip: string;
}

export const EXPORT_PRESETS: ExportPreset[] = [
  { id: "reels", name: "TikTok / Reels", icon: "🎵", ratio: [9, 16], ratioLabel: "9:16 (رأسي)", resolution: "1080 × 1920", fps: "30 أو 60", bitrate: "10 – 15 Mbps", codec: "H.264 (MP4) High Profile", audio: "AAC · 256 kbps · 48 kHz", tip: "ابعد النصوص المهمة عن أسفل الشاشة وجانب الأزرار." },
  { id: "yt4k", name: "YouTube 4K", icon: "📺", ratio: [16, 9], ratioLabel: "16:9 (أفقي)", resolution: "3840 × 2160", fps: "نفس fps التصوير (24 – 60)", bitrate: "35 – 45 Mbps (30fps) · 53 – 68 Mbps (60fps)", codec: "H.264 أو H.265 (MP4)", audio: "AAC-LC · 384 kbps · 48 kHz", tip: "لا ترفع دقة لقطات 1080p إلا لو عايز ترميز أفضل من يوتيوب." },
  { id: "yt1080", name: "YouTube 1080p", icon: "▶️", ratio: [16, 9], ratioLabel: "16:9 (أفقي)", resolution: "1920 × 1080", fps: "نفس fps التصوير (24 – 60)", bitrate: "8 – 10 Mbps (30fps) · 12 – 15 Mbps (60fps)", codec: "H.264 (MP4) · VBR", audio: "AAC-LC · 384 kbps · 48 kHz", tip: "وحّد مستوى الصوت النهائي حوالي -14 LUFS." },
  { id: "story", name: "Instagram Story", icon: "📸", ratio: [9, 16], ratioLabel: "9:16 (رأسي)", resolution: "1080 × 1920", fps: "30", bitrate: "6 – 10 Mbps", codec: "H.264 (MP4)", audio: "AAC · 128 – 256 kbps · 48 kHz", tip: "اترك حوالي 250 بكسل فارغة أعلى وأسفل الشاشة." },
  { id: "light", name: "WhatsApp / حجم خفيف", icon: "💬", ratio: [9, 16], ratioLabel: "9:16 أو 16:9", resolution: "720 × 1280 (أو 1280 × 720)", fps: "30", bitrate: "2 – 3 Mbps", codec: "H.264 (MP4) Main Profile", audio: "AAC · 128 kbps · 44.1 kHz", tip: "لو الجودة مهمة أرسله كـ «مستند» حتى لا يُضغط." },
];

export const GLOSSARY = [
  { term: "Keyframes", ar: "الإطارات المفتاحية", icon: "◆", text: "نقاط على التايم لاين تحفظ قيمة خاصية (مكان، حجم، شفافية) في لحظة محددة، والبرنامج يحسب الحركة بينها تلقائياً." },
  { term: "Speed Ramp", ar: "تدرج السرعة", icon: "⏩", text: "تغيير سرعة اللقطة تدريجياً من سريع لبطيء أو العكس داخل نفس المقطع لإبراز لحظة مهمة." },
  { term: "Masking", ar: "القناع", icon: "🎭", text: "تحديد جزء من الصورة لإظهاره أو إخفائه أو تطبيق تأثير عليه فقط دون باقي الكادر." },
  { term: "J-Cut & L-Cut", ar: "تداخل الصوت والصورة", icon: "✂️", text: "في J-Cut تسمع صوت المشهد التالي قبل ما تشوفه، وفي L-Cut يستمر صوت المشهد السابق فوق صورة المشهد الجديد." },
  { term: "Color Grading vs Correction", ar: "التلوين مقابل التصحيح", icon: "🎨", text: "التصحيح (Correction) يصلح الإضاءة وتوازن الأبيض لتبدو الصورة طبيعية. التلوين (Grading) يأتي بعده ليعطي الفيديو مزاجاً وأسلوباً فنياً." },
  { term: "LUTs", ar: "جداول البحث اللوني", icon: "🧪", text: "ملف جاهز (غالباً .cube) يحوّل ألوان الصورة لمظهر معين بضغطة، ويُضبط بعده حسب اللقطة." },
  { term: "Proxy", ar: "ملفات البروكسي", icon: "🪶", text: "نسخ خفيفة منخفضة الدقة من لقطاتك تعمل عليها بسلاسة، وعند التصدير يستخدم البرنامج الملفات الأصلية." },
  { term: "Bitrate", ar: "معدل البت", icon: "📊", text: "كمية البيانات في كل ثانية من الفيديو. كلما زاد تحسنت الجودة وكبر حجم الملف." },
  { term: "B-Roll", ar: "اللقطات الداعمة", icon: "🎞️", text: "لقطات إضافية تُعرض فوق الكلام الأساسي لتوضيحه أو إخفاء القطعات وكسر الملل." },
  { term: "Render", ar: "المعالجة / الرندر", icon: "⚙️", text: "عملية حساب كل المؤثرات والطبقات وإنتاجها في صورة نهائية، إما للمعاينة أو لملف التصدير." },
  { term: "Motion Blur", ar: "ضبابية الحركة", icon: "💨", text: "تمويه طبيعي يظهر على العناصر السريعة، يجعل الحركة أنعم وأقرب لكاميرا السينما." },
  { term: "Frame Rate", ar: "معدل الإطارات", icon: "🎬", text: "عدد الصور في الثانية (fps). 24 للإحساس السينمائي، 30 للمحتوى العادي، 60 أو أكثر للنعومة والإبطاء." },
  { term: "Jump Cut", ar: "القطع القافز", icon: "🦘", text: "حذف جزء من لقطة ثابتة فتبدو الشخصية كأنها قفزت. شائع في فيديوهات اليوتيوب لتسريع الإيقاع." },
  { term: "Chroma Key", ar: "الكروما", icon: "🟩", text: "إزالة لون محدد (غالباً الأخضر) من الخلفية واستبدالها بأي صورة أو فيديو." },
];

export const RESOURCE_CATEGORIES = [
  { id: "sfx", name: "مؤثرات صوتية", icon: "🔊" },
  { id: "music", name: "موسيقى بدون حقوق", icon: "🎵" },
  { id: "broll", name: "لقطات B-Roll", icon: "🎞️" },
  { id: "fonts", name: "خطوط عربية", icon: "✒️" },
  { id: "overlays", name: "Overlays وانتقالات", icon: "✨" },
];

const R = (cat: string, name: string, url: string, text: string, license: string) => ({ cat, name, url, text, license });

export const RESOURCES = [
  R("sfx", "Pixabay Sound Effects", "https://pixabay.com/sound-effects/", "آلاف المؤثرات الجاهزة للتحميل المباشر.", "مجاني"),
  R("sfx", "Mixkit SFX", "https://mixkit.co/free-sound-effects/", "مؤثرات منتقاة: Whoosh و Impact و Click.", "مجاني"),
  R("sfx", "Freesound", "https://freesound.org", "مكتبة مجتمعية ضخمة للأصوات الطبيعية.", "راجع رخصة كل ملف"),
  R("music", "YouTube Audio Library", "https://studio.youtube.com", "من داخل YouTube Studio، آمنة لفيديوهات يوتيوب.", "بعضها يتطلب ذكر المصدر"),
  R("music", "Pixabay Music", "https://pixabay.com/music/", "موسيقى متنوعة حسب المزاج والنوع.", "مجاني"),
  R("music", "Mixkit Music", "https://mixkit.co/free-stock-music/", "تراكات عصرية للإعلانات والفلوجات.", "مجاني"),
  R("broll", "Pexels Videos", "https://www.pexels.com/videos/", "لقطات عالية الدقة رأسية وأفقية.", "مجاني"),
  R("broll", "Coverr", "https://coverr.co", "لقطات أنيقة للمشاريع والإعلانات.", "مجاني"),
  R("broll", "Mixkit Stock Video", "https://mixkit.co/free-stock-video/", "B-Roll مصنف بعناية.", "راجع رخصة كل ملف"),
  R("fonts", "Cairo — القاهرة", "https://fonts.google.com/specimen/Cairo", "عصري وواضح، ممتاز للعناوين والترجمة.", "مفتوح المصدر"),
  R("fonts", "Tajawal — تجوال", "https://fonts.google.com/specimen/Tajawal", "ناعم ومقروء على شاشة الموبايل.", "مفتوح المصدر"),
  R("fonts", "Lalezar — لاله زار", "https://fonts.google.com/specimen/Lalezar", "عريض وقوي للـ Thumbnails والهوك.", "مفتوح المصدر"),
  R("fonts", "Reem Kufi — ريم كوفي", "https://fonts.google.com/specimen/Reem+Kufi", "كوفي أنيق للمقدمات السينمائية.", "مفتوح المصدر"),
  R("overlays", "Mixkit Templates", "https://mixkit.co/free-premiere-pro-templates/", "قوالب وانتقالات لبريمير.", "مجاني"),
  R("overlays", "ProductionCrate", "https://www.productioncrate.com", "مؤثرات VFX وطبقات دخان وشرر.", "مجاني جزئياً"),
  R("overlays", "Videezy", "https://www.videezy.com", "Light Leaks و Film Grain وغيرها.", "راجع رخصة كل ملف"),
];

/** مواد خام آمنة ومجانية للتطبيق العملي */
export const PRACTICE_PACK = [
  R("broll", "Pexels Videos", "https://www.pexels.com/videos/", "حمّل 5 لقطات لنفس الموضوع (قهوة، شارع، شغل) وركّبهم على الإيقاع.", "مجاني"),
  R("broll", "Pixabay Videos", "https://pixabay.com/videos/", "لقطات طبيعة ومدن ممتازة لتدريب التلوين والـ Speed Ramp.", "مجاني"),
  R("sfx", "Mixkit — مؤثرات صوتية", "https://mixkit.co/free-sound-effects/", "Whoosh و Pop و Impact للتدريب على توقيت الانتقالات والنصوص.", "مجاني"),
  R("music", "Mixkit — موسيقى", "https://mixkit.co/free-stock-music/", "اختار تراك بإيقاع واضح وقص على الـ Beat.", "مجاني"),
  R("music", "Pixabay Music", "https://pixabay.com/music/", "موسيقى خلفية للفلوجات والإعلانات التدريبية.", "مجاني"),
  R("fonts", "Google Fonts — خطوط عربية", "https://fonts.google.com/?lang=ar_Arab", "Cairo و Tajawal و Lalezar للعناوين والترجمة داخل الفيديو.", "مفتوح المصدر"),
];

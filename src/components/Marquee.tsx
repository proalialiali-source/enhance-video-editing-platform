const TICKER = ["تعلم من الصفر للاحتراف", "مسارات للموبايل والكمبيوتر", "تتبع ذكي للتقدم", "شهادات تحفيزية فورية", "مكتبة اختصارات وأدوات المونتير"];

/** شريط متحرك بعرض الشاشة كله */
export default function Marquee() {
  return (
    <div className="ticker" dir="ltr">
      <div className="ticker-track">
        {[0, 1].map((copy) => (
          <div key={copy} className="ticker-copy" aria-hidden={copy === 1}>
            {[...TICKER, ...TICKER, ...TICKER].map((t, i) => (
              <span key={i} dir="rtl">
                {t} <em>✦</em>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

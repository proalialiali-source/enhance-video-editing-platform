import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Sparkles, X } from "lucide-react";
import { COURSES_DATA } from "../data/courses";
import { useStore, type Device, type Level } from "../lib/store";
import { cn } from "../utils/cn";
import { Modal, TimelineRuler } from "./ui";
import AppLogo3D from "./AppLogo3D";
import BackupPanel from "./BackupPanel";
import { brandOf } from "../data/appBrands";

const DEVICES: { id: Device; icon: string; title: string; text: string; glow: string }[] = [
  { id: "mobile", icon: "📱", title: "الموبايل (الهاتف)", text: "مونتاج سريع واحترافي من تليفونك", glow: "#FCD34D" },
  { id: "pc", icon: "💻", title: "الكمبيوتر (PC / Mac)", text: "احتراف برامج المونتاج الثقيلة والسينمائية", glow: "#EA580C" },
  { id: "both", icon: "🚀", title: "الاتنين معاً", text: "تصفح كل برامج الموبايل والكمبيوتر", glow: "#F59E0B" },
];

const LEVELS: { id: Level; hint: string }[] = [
  { id: "مبتدئ", hint: "أول مرة أمنتج" },
  { id: "متوسط", hint: "بعرف الأساسيات" },
  { id: "متقدم", hint: "عايز أحترف" },
];

const QUESTIONS = ["هتبدأ رحلتك في المونتاج على إيه؟", "إنت شغفك في أنهي برنامج تحديداً؟", "خلّينا نظبط الاستوديو على مقاسك"];

export default function Onboarding({ onDone, onClose, onRestored }: { onDone: () => void; onClose?: () => void; onRestored: (snow?: boolean) => void }) {
  const { profile, setProfile } = useStore();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<"next" | "back">("next");
  const [device, setDevice] = useState<Device | null>(profile?.device ?? null);
  const [favorite, setFavorite] = useState(profile?.favorite ?? "");
  const [name, setName] = useState(profile?.name ?? "");
  const [level, setLevel] = useState<Level>(profile?.level ?? "مبتدئ");

  const apps = COURSES_DATA.filter((c) => device === "both" || c.platform === device);
  const validFav = apps.some((a) => a.id === favorite);
  const canNext = step === 0 ? !!device : step === 1 ? validFav : true;

  const go = (n: number) => {
    setDir(n > step ? "next" : "back");
    setStep(n);
  };

  const finish = () => {
    setProfile({ device: device!, favorite, name: name.trim().slice(0, 40), level });
    onDone();
  };

  return (
    <Modal label="إعداد رحلتك في المونتاج" onClose={onClose} className="max-w-3xl overflow-hidden lg:max-w-4xl">
      <div className="pointer-events-none absolute -top-24 right-10 h-64 w-64 rounded-full bg-violet-600/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-0 h-64 w-64 rounded-full bg-cyan-500/15 blur-3xl" />
      <TimelineRuler className="opacity-70" />

      <form
        className="relative p-5 sm:p-8"
        onSubmit={(e) => {
          e.preventDefault();
          if (!canNext) return;
          if (step < 2) go(step + 1);
          else finish();
        }}
      >
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2" aria-label={`الخطوة ${step + 1} من 3`}>
            {[0, 1, 2].map((i) => (
              <span key={i} className={cn("h-2 rounded-full transition-all duration-500", i === step ? "w-8 bg-violet-400" : i < step ? "w-2 bg-cyan-400" : "w-2 bg-white/15")} />
            ))}
            <span className="ms-2 text-xs text-slate-500">مشهد {step + 1} / 3</span>
          </div>
          {onClose && (
            <button type="button" onClick={onClose} className="icon-btn" aria-label="إغلاق">
              <X size={18} />
            </button>
          )}
        </div>

        <div key={step} className={dir === "next" ? "anim-step-next" : "anim-step-back"}>
          <h2 className="font-display text-2xl font-black leading-snug text-white sm:text-3xl">{QUESTIONS[step]}</h2>

          {step === 0 && (
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {DEVICES.map((d) => {
                const active = device === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDevice(d.id)}
                    className="group relative flex items-center gap-4 overflow-hidden rounded-2xl border p-4 text-start transition-all duration-300 hover:-translate-y-1 sm:flex-col sm:p-6 sm:text-center"
                    style={{
                      borderColor: active ? d.glow : "#ffffff14",
                      background: active ? `${d.glow}1c` : "#1e1510",
                      boxShadow: active ? `0 0 40px -12px ${d.glow}` : "none",
                    }}
                  >
                    <span className="text-4xl transition-transform duration-300 group-hover:scale-110 sm:text-5xl">{d.icon}</span>
                    <span>
                      <b className="block font-display text-base text-white">{d.title}</b>
                      <span className="mt-1 block text-sm leading-relaxed text-slate-400">{d.text}</span>
                    </span>
                    {active && (
                      <span className="absolute end-3 top-3 grid h-5 w-5 place-items-center rounded-full" style={{ background: d.glow }}>
                        <Check size={13} className="text-black" strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {step === 1 && (
            <div className="mt-5 space-y-4">
              {(["mobile", "pc"] as const).map((p) => {
                const list = apps.filter((a) => a.platform === p);
                if (!list.length) return null;
                return (
                  <div key={p}>
                    <p className="mb-2 text-sm font-semibold text-slate-400">{p === "mobile" ? "📱 برامج الموبايل" : "💻 برامج الكمبيوتر"}</p>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {list.map((c) => {
                        const active = favorite === c.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setFavorite(c.id)}
                            className="flex items-center gap-3 rounded-2xl border p-3 text-start transition-all duration-300 hover:bg-white/5"
                            data-tilt-zone
                            style={{ borderColor: active ? brandOf(c.id).accent : "#ffffff14", background: active ? `${brandOf(c.id).accent}18` : undefined, boxShadow: active ? `0 0 30px -12px ${brandOf(c.id).accent}` : undefined }}
                          >
                            <AppLogo3D appId={c.id} size={44} />
                            <span className="min-w-0 flex-1">
                              <b dir="ltr" className="block truncate text-right font-display text-sm text-white">{c.name}</b>
                              <span className="line-clamp-1 text-xs text-slate-400">{c.tagline}</span>
                            </span>
                            {active && <Check size={18} style={{ color: c.color }} />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {step === 2 && (
            <div className="mt-6 space-y-6">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-300">
                  اسمك <span className="font-normal text-slate-500">(اختياري — هيظهر في ترحيبك وشهاداتك)</span>
                </span>
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="يا مبدع" className="field text-lg" autoComplete="name" />
              </label>
              <div>
                <span className="mb-2 block text-sm font-semibold text-slate-300">مستواك الحالي</span>
                <div className="grid grid-cols-3 gap-2.5">
                  {LEVELS.map((l, i) => (
                    <button
                      key={l.id}
                      type="button"
                      aria-pressed={level === l.id}
                      onClick={() => setLevel(l.id)}
                      className={cn("rounded-2xl border p-3 transition-all sm:p-4", level === l.id ? "border-amber-400 bg-amber-400/10 shadow-[0_0_30px_-12px_#f59e0b]" : "border-white/10 bg-[#1e1510] hover:border-white/25")}
                    >
                      <span dir="ltr" className="mb-2 flex h-6 items-end justify-center gap-1">
                        {[0, 1, 2].map((b) => (
                          <span key={b} className={cn("w-1.5 rounded-sm", b <= i ? "bg-amber-400" : "bg-white/15")} style={{ height: 8 + b * 8 }} />
                        ))}
                      </span>
                      <b className="block font-display text-white">{l.id}</b>
                      <span className="text-xs text-slate-400">{l.hint}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 flex items-center justify-between gap-3">
          <button type="button" onClick={() => go(step - 1)} className={cn("btn-ghost", step === 0 && "invisible")}>
            <ArrowRight size={17} /> السابق
          </button>
          <button type="submit" disabled={!canNext} className="btn-primary px-7">
            {step < 2 ? (
              <>
                التالي <ArrowLeft size={17} />
              </>
            ) : (
              <>
                <Sparkles size={17} /> ادخل الاستوديو
              </>
            )}
          </button>
        </div>
      </form>
      <div className="relative border-t border-white/10 p-5 sm:px-8">
        <p className="mb-2 text-xs text-slate-500">{profile ? "النسخ الاحتياطي: احفظ تقدمك أو انقله لجهاز تاني" : "عندك نسخة احتياطية من جهاز تاني؟"}</p>
        <BackupPanel canExport={!!profile} onRestored={onRestored} />
      </div>
    </Modal>
  );
}

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Eye, ListChecks, Lock, Share2, X } from "lucide-react";
import { COURSES_DATA, getCourse, type Course } from "../data/courses";
import { progressOf, useStore } from "../lib/store";
import type { Navigate } from "../lib/router";
import { drawCertificate, formatDate, loadCertificateFonts } from "../lib/certificate";
import { Confetti, CopyButton, Modal, ProgressBar } from "./ui";
import QuizModal from "./QuizModal";
import AppLogo3D from "./AppLogo3D";

interface Target {
  course: Course;
  preview: boolean;
}

function CertificateModal({ course, preview, onClose }: Target & { onClose: () => void }) {
  const { profile, certs, setProfile } = useStore();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [name, setName] = useState(profile?.name || "يا مبدع");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fallbackDate] = useState(() => new Date().toISOString());
  const cert = certs[course.id];
  const date = (!preview && cert?.date) || fallbackDate;
  const serial = (!preview && cert?.serial) || `MS-SAMPLE-${new Date(fallbackDate).getFullYear()}-000000`;

  useEffect(() => {
    loadCertificateFonts().then(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready && canvas.current) drawCertificate(canvas.current, { name: name.trim() || "يا مبدع", course, date, serial, preview });
  }, [ready, name, course, date, serial, preview]);

  // نحفظ الاسم المعدّل في ملف المستخدم
  const saveName = () => {
    if (!preview && profile && name.trim() && name.trim() !== "يا مبدع") setProfile({ ...profile, name: name.trim() });
  };

  const download = () => {
    if (!canvas.current) return;
    setBusy(true);
    setError("");
    saveName();
    canvas.current.toBlob((blob) => {
      setBusy(false);
      if (!blob) return setError("تعذّر إنشاء الصورة، جرّب متصفحاً آخر.");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `certificate-${course.id}-${serial}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    }, "image/png");
  };

  const share = preview
    ? `🎬 بتعلم المونتاج على ${course.name} في استوديو المونتاج، وهدفي الشهادة!`
    : `🎉 أنا ${name.trim() || "مبدع"} خلصت مسار ${course.name} بنسبة 100% في استوديو المونتاج!\n📅 ${formatDate(date)}\n🔖 ${serial}\n#مونتاج #تعلم_المونتاج`;

  return (
    <Modal label="الشهادة التحفيزية" onClose={onClose} className="max-w-4xl p-4 sm:p-6">
      <Confetti burst={ready && !preview ? 1 : 0} />
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-black text-white sm:text-xl">{preview ? "معاينة نموذج الشهادة" : "شهادتك جاهزة 🎉"}</h2>
        <button type="button" onClick={onClose} className="icon-btn" aria-label="إغلاق">
          <X size={18} />
        </button>
      </div>
      <div className="relative overflow-hidden rounded-xl border border-amber-400/30 shadow-[0_20px_60px_-25px_#f59e0b]">
        <canvas ref={canvas} width={2400} height={1697} className="block h-auto w-full bg-[#140e0a]" aria-label={`شهادة ${name} في ${course.name}`} />
        {!ready && <p className="absolute inset-0 grid place-items-center text-slate-400">جاري تجهيز الشهادة...</p>}
      </div>
      <label className="mt-4 block">
        <span className="mb-1.5 block text-sm text-slate-400">الاسم على الشهادة</span>
        <input value={name} onChange={(e) => setName(e.target.value)} onBlur={saveName} maxLength={40} className="field" />
      </label>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <button type="button" onClick={download} disabled={!ready || busy} className="btn-gold flex-1 py-3">
          <Download size={18} /> {busy ? "جاري التحميل..." : "تحميل الشهادة كصورة (PNG)"}
        </button>
        <CopyButton text={share} label="مشاركة الإنجاز (نسخ النص)" className="justify-center py-3" />
      </div>
      {error && <p className="mt-2 text-sm text-rose-400">{error}</p>}
    </Modal>
  );
}

export default function Certificates({ highlight, navigate }: { highlight?: string; navigate: Navigate }) {
  const { completed, certs, profile, quizPassed } = useStore();

  const [target, setTarget] = useState<Target | null>(() => {
    const c = getCourse(highlight);
    return c && progressOf(c, completed).pct === 100 && quizPassed.includes(c.id) ? { course: c, preview: false } : null;
  });
  const close = useCallback(() => setTarget(null), []);
  const [quiz, setQuiz] = useState<Course | null>(() => {
    const c = getCourse(highlight);
    return c && progressOf(c, completed).pct === 100 && !quizPassed.includes(c.id) ? c : null;
  });

  const items = COURSES_DATA.map((course) => ({ course, ...progressOf(course, completed) })).sort((a, b) => b.pct - a.pct);
  const unlocked = items.filter((i) => i.pct === 100 && quizPassed.includes(i.course.id));
  const pending = items.filter((i) => i.pct === 100 && !quizPassed.includes(i.course.id));
  const locked = items.filter((i) => i.pct < 100);

  return (
    <div className="space-y-8">
      <section className="card relative overflow-hidden border-amber-400/20 p-6 sm:p-8">
        <div className="pointer-events-none absolute -top-24 end-0 h-64 w-64 rounded-full bg-amber-500/15 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-3xl font-black text-white">شهاداتي 🏆</h1>
            <p className="mt-1 max-w-lg leading-7 text-slate-400">أكمل أي برنامج بنسبة 100% وانجح في اختبار من 3 أسئلة، وتتفتح لك شهادة تحفيزية باسمك تقدر تحملها وتشاركها.</p>
          </div>
          <button type="button" onClick={() => setTarget({ course: getCourse(profile?.favorite) ?? COURSES_DATA[0], preview: true })} className="btn-ghost shrink-0 justify-center border-amber-400/40 text-amber-300">
            <Eye size={17} /> معاينة نموذج شهادة
          </button>
        </div>
      </section>

      {pending.length > 0 && (
        <section>
          <h2 className="section-title mb-4">فاضلها اختبار سريع ({pending.length})</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {pending.map(({ course }) => (
              <button key={course.id} type="button" onClick={() => setQuiz(course)} className="card flex items-center gap-3 border-amber-300/40 p-4 text-start transition hover:-translate-y-1">
                <AppLogo3D appId={course.id} size={44} />
                <span className="min-w-0 flex-1">
                  <b dir="ltr" className="block truncate text-right font-display text-sm text-white">{course.name}</b>
                  <span className="text-xs text-amber-300">3 أسئلة وتفتح الشهادة</span>
                </span>
                <ListChecks size={20} className="shrink-0 text-amber-300" />
              </button>
            ))}
          </div>
        </section>
      )}

      {unlocked.length > 0 && (
        <section>
          <h2 className="section-title mb-4">شهادات مفتوحة ({unlocked.length})</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {unlocked.map(({ course }) => (
              <button key={course.id} type="button" onClick={() => setTarget({ course, preview: false })} className="group rounded-3xl bg-gradient-to-br from-amber-200/70 via-amber-600/30 to-amber-300/70 p-px text-start transition hover:-translate-y-1">
                <span className="flex h-full flex-col items-center rounded-[calc(1.5rem-1px)] bg-[#1d150f] p-6 text-center">
                  <AppLogo3D appId={course.id} size={60} />
                  <span className="mt-3 text-xs font-semibold text-amber-300">شهادة إنجاز</span>
                  <b dir="ltr" className="font-display text-lg text-white">{course.name}</b>
                  {certs[course.id] && <span className="mt-1 text-xs text-slate-500">{formatDate(certs[course.id].date)}</span>}
                  <span className="btn-gold mt-4">
                    <Download size={16} /> عرض وتحميل
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="section-title mb-4">في الطريق ({locked.length})</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {locked.map(({ course, pct, done, total }) => (
            <button key={course.id} type="button" onClick={() => navigate("course", course.id)} className="card p-4 text-start transition hover:border-white/25">
              <span className="flex items-center gap-3">
                <AppLogo3D appId={course.id} size={44} className="opacity-60 grayscale-[40%]" />
                <span className="min-w-0 flex-1">
                  <b dir="ltr" className="block truncate text-right font-display text-sm text-white">{course.name}</b>
                  <span className="text-xs text-slate-500">
                    باقي {total - done} دروس
                  </span>
                </span>
                <Lock size={17} className="text-slate-600" />
              </span>
              <span className="mt-3 flex items-center gap-3">
                <ProgressBar value={pct} color={course.color} color2={course.color2} />
                <b className="text-xs text-slate-300">{pct}%</b>
              </span>
            </button>
          ))}
        </div>
      </section>

      <p className="flex items-center justify-center gap-2 text-center text-xs text-slate-600">
        <Share2 size={13} /> الشهادات تحفيزية لتشجيعك على الاستمرار.
      </p>

      {target && <CertificateModal {...target} onClose={close} />}
      {quiz && (
        <QuizModal
          course={quiz}
          onClose={() => setQuiz(null)}
          onCertificate={() => {
            setTarget({ course: quiz, preview: false });
            setQuiz(null);
          }}
        />
      )}
    </div>
  );
}

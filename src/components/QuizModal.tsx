import { useState } from "react";
import { Award, RotateCcw, X } from "lucide-react";
import type { Course } from "../data/courses";
import { QUIZZES } from "../data/extras";
import { useStore } from "../lib/store";
import { cn } from "../utils/cn";
import { Confetti, Modal } from "./ui";

export default function QuizModal({ course, onClose, onCertificate }: { course: Course; onClose: () => void; onCertificate: () => void }) {
  const { passQuiz } = useStore();
  const questions = QUIZZES[course.id];
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [burst, setBurst] = useState(0);
  const finished = step === questions.length;
  const passed = score >= 2;
  const q = questions[step];

  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === q.answer) setScore((s) => s + 1);
  };
  const next = () => {
    if (step === questions.length - 1 && score >= 2) {
      passQuiz(course.id);
      setBurst((b) => b + 1);
    }
    setStep(step + 1);
    setPicked(null);
  };
  const retry = () => {
    setStep(0);
    setPicked(null);
    setScore(0);
  };

  return (
    <Modal label="اختبار الإتقان" onClose={onClose} className="max-w-lg p-5 sm:p-7">
      <Confetti burst={burst} />
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-amber-300">اختبار الإتقان · <bdi>{course.name}</bdi></p>
          <p className="text-xs text-slate-500">{finished ? "النتيجة" : `سؤال ${step + 1} من ${questions.length} — النجاح من 2`}</p>
        </div>
        <button type="button" onClick={onClose} className="icon-btn !h-11 !w-11" aria-label="إغلاق">
          <X size={18} />
        </button>
      </div>

      {finished ? (
        <div className="text-center anim-rise">
          <p className="text-6xl">{passed ? "🏆" : "💪"}</p>
          <h2 className="mt-3 font-display text-2xl font-black text-white">{passed ? "نجحت! شهادتك اتفتحت" : "قربت! جرّب تاني"}</h2>
          <p className="mt-1 text-slate-400">جاوبت <bdi dir="ltr">{score}/{questions.length}</bdi> صح.</p>
          {passed ? (
            <button type="button" onClick={onCertificate} className="btn-gold mt-5 w-full py-3">
              <Award size={18} /> استلم شهادتك
            </button>
          ) : (
            <button type="button" onClick={retry} className="btn-gold mt-5 w-full py-3">
              <RotateCcw size={18} /> إعادة المحاولة
            </button>
          )}
        </div>
      ) : (
        <div key={step} className="anim-rise">
          <h2 className="font-display text-lg font-black leading-8 text-white">{q.q}</h2>
          <div className="mt-3 space-y-2">
            {q.options.map((option, i) => (
              <button
                key={option}
                type="button"
                disabled={picked !== null}
                onClick={() => pick(i)}
                className={cn(
                  "flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-start text-sm transition",
                  picked === null && "border-white/10 bg-white/[0.03] text-slate-200 hover:border-amber-300/50",
                  picked !== null && i === q.answer && "border-emerald-400/60 bg-emerald-500/15 text-emerald-200",
                  picked === i && i !== q.answer && "border-rose-400/60 bg-rose-500/15 text-rose-200",
                  picked !== null && picked !== i && i !== q.answer && "border-white/5 text-slate-500",
                )}
              >
                <bdi>{option}</bdi>
                {picked !== null && (i === q.answer ? "✓" : picked === i ? "✗" : "")}
              </button>
            ))}
          </div>
          {picked !== null && (
            <div aria-live="polite" className="mt-3">
              <p className="rounded-2xl bg-amber-400/10 p-3 text-sm leading-6 text-amber-100">
                <b>{picked === q.answer ? "إجابة صح 👏 " : "مش دي. "}</b>
                {q.why}
              </p>
              <button type="button" onClick={next} className="btn-gold mt-3 w-full py-3">
                {step === questions.length - 1 ? "اعرض النتيجة" : "السؤال التالي"}
              </button>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

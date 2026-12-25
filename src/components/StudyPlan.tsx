import { Check, Target } from "lucide-react";
import { ALL_LESSONS, minutesOf } from "../lib/lessons";
import { DAILY_GOALS, useStore } from "../lib/store";
import { cn } from "../utils/cn";

const STAGES = ["الواجهة والأساسيات", "التقطيع والإيقاع", "المؤثرات والألوان", "التصدير والتطبيق"];

/** خريطة من 4 مراحل، كل مرحلة = ربع تقدم الكورس */
export function Roadmap({ pct }: { pct: number }) {
  const current = Math.min(3, Math.floor(pct / 25));
  return (
    <ol aria-label="خريطة المراحل" className="grid grid-cols-4 gap-1.5">
      {STAGES.map((name, i) => {
        const fill = Math.max(0, Math.min(100, (pct - i * 25) * 4));
        const done = fill === 100;
        return (
          <li key={name} aria-current={i === current && !done ? "step" : undefined} className="min-w-0">
            <span className="block h-1.5 overflow-hidden rounded-full bg-white/10">
              <span className="block h-full rounded-full bg-gradient-to-l from-orange-600 to-amber-300 transition-[width] duration-700" style={{ width: `${fill}%` }} />
            </span>
            <span className={cn("mt-1.5 block text-center text-[10px] leading-4 sm:text-[11px]", done ? "text-amber-300" : i === current ? "font-bold text-white" : "text-slate-500")}>
              {done && <Check size={11} className="me-0.5 inline" strokeWidth={3} />}
              {name}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function DailyGoalPicker({ compact }: { compact?: boolean }) {
  const { dailyGoal, setDailyGoal, todayDone } = useStore();
  const minutes = Math.round(todayDone.reduce((t, id) => t + minutesOf(ALL_LESSONS.find((x) => x.lesson.id === id)?.lesson.duration ?? "0"), 0));
  const reached = minutes >= dailyGoal;
  return (
    <div className={cn("rounded-2xl border border-amber-200/10 bg-black/20", compact ? "px-3 py-1.5" : "p-3")}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 font-display text-sm font-bold text-white">
          <Target size={15} className="text-amber-300" /> هدف اليوم
          {compact && (
            <span className={cn("text-[11px]", reached ? "text-amber-300" : "text-slate-500")}>
              {reached ? "✓ " : ""}{minutes}/{dailyGoal} د
            </span>
          )}
        </span>
        <span role="group" aria-label="اختار هدفك اليومي" className="flex gap-1">
          {DAILY_GOALS.map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={g === dailyGoal}
              onClick={() => setDailyGoal(g)}
              className={cn("min-h-9 rounded-full border px-3 text-xs font-bold transition", g === dailyGoal ? "border-amber-300/60 bg-amber-300/15 text-amber-200" : "border-white/10 text-slate-400 hover:text-white")}
            >
              {g} دقيقة
            </button>
          ))}
        </span>
      </div>
      {!compact && (
        <>
          <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white/10">
            <span className="block h-full rounded-full bg-gradient-to-l from-orange-600 to-amber-300 transition-[width] duration-700" style={{ width: `${Math.min(100, (minutes / dailyGoal) * 100)}%` }} />
          </span>
          <p className={cn("mt-1.5 text-[11px]", reached ? "font-bold text-amber-300" : "text-slate-500")}>
            {reached ? `🔥 حققت هدف النهارده (${minutes} دقيقة)` : `${minutes} من ${dailyGoal} دقيقة — بتتحسب من مدة الدروس اللي تكملها النهارده`}
          </p>
        </>
      )}
    </div>
  );
}

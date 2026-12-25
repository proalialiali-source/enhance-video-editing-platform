import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { COURSES_DATA, durationLabel, getCourse, type Course, type Platform } from "../data/courses";
import { progressOf, useStore } from "../lib/store";
import type { Navigate } from "../lib/router";
import { cn } from "../utils/cn";
import { lockScroll } from "../lib/scrollLock";
import { ChevronLeft, ChevronRight, Monitor, Scale, Smartphone } from "lucide-react";
import CompareModal from "./CompareModal";
import { Chips, ProgressBar } from "./ui";
import AppLogo3D from "./AppLogo3D";
import { brandOf } from "../data/appBrands";

const vars = (c: Course, i = 0) => {
  const b = brandOf(c.id);
  return { "--c": b.accent, "--c2": b.accent2, "--d": `${i * 90}ms` } as CSSProperties;
};

function Tube({ course, big }: { course: Course; big?: boolean }) {
  return (
    <span className={cn("tube", big && "tube-big")} aria-hidden>
      <span className="tube-halo" />
      <span className="tube-ring" />
      <span className="tube-glass">
        <span className="tube-aura" />
        <span className="tube-beam" />
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} className="spark" style={{ left: `${14 + ((i * 37) % 72)}%`, animationDelay: `${((i * 0.29) % 1.8).toFixed(2)}s` }} />
        ))}
        <span className="emblem">
          <AppLogo3D appId={course.id} size={big ? 104 : 76} />
        </span>
        <span className="tube-frost" />
        <span className="tube-streak" />
      </span>
      <span className="tube-base" />
    </span>
  );
}

function Focus({ course, favorite, onClose, navigate }: { course: Course; favorite: boolean; onClose: () => void; navigate: Navigate }) {
  const { completed, quizPassed } = useStore();
  const { pct, done, total } = progressOf(course, completed);
  const back = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const unlock = lockScroll();
    back.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      unlock();
      window.removeEventListener("keydown", onKey);
      prevFocus?.focus({ preventScroll: true });
    };
  }, [onClose]);

  return createPortal(
    <div className="focus-view" role="dialog" aria-modal="true" aria-label={course.name} style={vars(course)}>
      <div className="focus-inner">
        <header className="text-center">
          {favorite && <span className="crown">👑 مسارك المفضل ⭐</span>}
          <h2 dir="ltr" className="mt-2 font-display text-2xl font-black uppercase text-white sm:text-4xl">{course.name}</h2>
          <p className="mt-1 text-sm text-slate-300">{course.tagline}</p>
        </header>

        <div className="focus-stage">
          <div className="focus-center" data-tilt-zone>
            <Tube course={course} big />
            <span className="pedestal" />
          </div>
          <div className="callout callout-1">
            <span dir="ltr">01</span>
            <small>مستوى الكورس</small>
            <b>{course.difficulty}</b>
          </div>
          <div className="callout callout-2">
            <span dir="ltr">02</span>
            <small>الدروس والساعات</small>
            <b>{total} دروس · {durationLabel(course)}</b>
          </div>
          <div className="callout callout-3">
            <span dir="ltr">03</span>
            <small>الإنجاز والشهادة</small>
            <b>{pct}% · {pct < 100 ? `باقي ${total - done} دروس للشهادة` : quizPassed.includes(course.id) ? "الشهادة جاهزة 🏆" : "فاضل اختبار 3 أسئلة"}</b>
            <ProgressBar value={pct} color={brandOf(course.id).accent} color2={brandOf(course.id).accent2} className="mt-2" />
          </div>
        </div>

        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={() => navigate("course", course.id)} className="btn-gold px-8 py-3 text-base">
            دخول الكورس الآن ←
          </button>
          {pct === 100 && (
            <button type="button" onClick={() => navigate("certificates", course.id)} className="btn-ghost justify-center">
              عرض الشهادة
            </button>
          )}
          <button ref={back} type="button" onClick={onClose} className="btn-ghost justify-center">
            العودة لغرفة الكبسولات
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function Showcase({ navigate }: { navigate: Navigate }) {
  const { profile, completed } = useStore();
  const [filter, setFilter] = useState<"all" | Platform>("all");
  const [selected, setSelected] = useState<string | null>(null);
  const [centered, setCentered] = useState<string | null>(null);
  const [compare, setCompare] = useState(false);
  const closeCompare = useRef(() => setCompare(false)).current;
  const row = useRef<HTMLDivElement>(null);
  const close = useRef(() => setSelected(null)).current;

  const rank = (c: Course) => (c.id === profile?.favorite ? 2 : c.platform === profile?.device ? 1 : 0);
  const list = COURSES_DATA.filter((c) => filter === "all" || c.platform === filter).sort((a, b) => rank(b) - rank(a));
  const current = getCourse(selected ?? undefined);

  const position = Math.max(0, list.findIndex((c) => c.id === centered));
  const scrollToCapsule = (i: number) => {
    const root = row.current;
    const el = root?.querySelectorAll<HTMLElement>("[data-id]")[Math.max(0, Math.min(list.length - 1, i))];
    if (!root || !el) return;
    const a = el.getBoundingClientRect();
    const b = root.getBoundingClientRect();
    root.scrollBy({ left: a.left + a.width / 2 - (b.left + b.width / 2), behavior: "smooth" });
  };

  // على الموبايل: الكبسولة التي في المنتصف تُضاء تلقائياً
  useEffect(() => {
    const root = row.current!;
    root.scrollTo({ left: 0 });
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCentered((e.target as HTMLElement).dataset.id!)),
      { root, rootMargin: "0px -40% 0px -40%", threshold: 0 },
    );
    root.querySelectorAll("[data-id]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [filter]);

  return (
    <section className="showroom" aria-labelledby="showroom-title">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="showroom-title" className="section-title">غرفة مسارات البرامج</h2>
          <p className="text-sm text-slate-400">كل البرامج مفتوحة ليك، اختار وجرّب في أي وقت.</p>
        </div>
        <div className="flex min-w-0 flex-col items-start gap-2 md:flex-row md:items-center">
          <button type="button" onClick={() => setCompare(true)} className="btn-gold min-h-11 !py-2 text-sm">
            <Scale size={16} /> قارن بين البرامج
          </button>
          <Chips
            value={filter}
            onChange={setFilter}
            items={[
              { id: "all", label: "الكل" },
              { id: "mobile", label: "الموبايل 📱" },
              { id: "pc", label: "الكمبيوتر 💻" },
            ]}
          />
        </div>
      </div>

      <div className="relative">
      <button type="button" className="capsule-arrow right-0" aria-label="البرنامج السابق" disabled={position === 0} onClick={() => scrollToCapsule(position - 1)}>
        <ChevronRight size={22} />
      </button>
      <button type="button" className="capsule-arrow left-0" aria-label="البرنامج التالي" disabled={position === list.length - 1} onClick={() => scrollToCapsule(position + 1)}>
        <ChevronLeft size={22} />
      </button>
      <div ref={row} key={filter} className={cn("capsules no-scrollbar", current && "has-selection")}>
        {list.map((c, i) => {
          const fav = c.id === profile?.favorite;
          const { pct } = progressOf(c, completed);
          const DeviceIcon = c.platform === "mobile" ? Smartphone : Monitor;
          return (
            <button key={c.id} data-id={c.id} data-tilt-zone type="button" onClick={() => setSelected(c.id)} className={cn("capsule", centered === c.id && "centered")} style={vars(c, i)}>
              <span className="flex h-7 items-end justify-center">{fav && <span className="crown">👑 مسارك المفضل ⭐</span>}</span>
              <span className="relative block">
                <Tube course={c} />
                <span className="plate" dir="ltr">{c.name}</span>
              </span>
              <b className="mt-3 block font-display text-sm text-white">{c.arabicName}</b>
              <span className="capsule-progress" dir="rtl" aria-hidden>
                <span style={{ width: `${pct}%` }} />
              </span>
              <span className="capsule-meta">
                <DeviceIcon size={12} strokeWidth={2.4} aria-label={c.platform === "mobile" ? "موبايل" : "كمبيوتر"} />
                {c.difficulty}
                <i aria-hidden />
                <bdi dir="ltr">{pct}%</bdi>
              </span>
            </button>
          );
        })}
      </div>

      </div>

      <div className="lg:hidden">
        <div className="flex justify-center">
          {list.map((c, i) => (
            <button key={c.id} type="button" className="capsule-dot" aria-label={c.name} aria-current={i === position} onClick={() => scrollToCapsule(i)}>
              <span />
            </button>
          ))}
        </div>
        <p className="pb-4 text-center text-xs text-amber-200/70">
          <bdi dir="ltr" className="font-bold text-amber-300">{position + 1} / {list.length}</bdi> · اسحب لاستعراض باقي البرامج
        </p>
      </div>
      <p className="hidden pb-5 pt-4 text-center text-xs text-amber-200/70 lg:block">مرّر المؤشر على أي كبسولة لإضاءتها · اضغط لفتح المسار</p>

      {compare && (
        <CompareModal
          onClose={closeCompare}
          onPick={(id) => {
            setCompare(false);
            navigate("course", id);
          }}
        />
      )}
      {current && <Focus course={current} favorite={current.id === profile?.favorite} onClose={close} navigate={navigate} />}
    </section>
  );
}

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Award, Check, ChevronDown, ChevronLeft, ChevronRight, Clock, ExternalLink, Keyboard, Maximize2, Minimize2, NotebookPen, Paperclip, Target, Upload, UserRound } from "lucide-react";
import { durationLabel, lessonsOf, type Course } from "../data/courses";
import { EXPORT_PRESETS, SHORTCUTS, TOUCH_TIPS } from "../data/toolkit";
import { progressOf, useStore } from "../lib/store";
import { replaceRoute, type Navigate } from "../lib/router";
import { getActiveOrNextLesson } from "../lib/lessons";
import { cn } from "../utils/cn";
import { Confetti, Modal, ProgressBar } from "./ui";
import AppLogo3D from "./AppLogo3D";
import BookmarkButton from "./BookmarkButton";
import CinemaPlayer from "./CinemaPlayer";
import QuizModal from "./QuizModal";
import { DailyGoalPicker, Roadmap } from "./StudyPlan";

type Tab = "summary" | "notes" | "files";

export default function CoursePlayer({ course, videoId, navigate }: { course: Course; videoId?: string; navigate: Navigate }) {
  const { completed, toggleLesson, visit, lastByApp, notes, setNote, quizPassed } = useStore();
  const lessons = lessonsOf(course);

  // الرابط بيحدد الدرس (من البحث أو المحفوظات)، وإلا المساعد الموحد
  const [fallbackId] = useState(() => getActiveOrNextLesson(course, { lastByApp, completed }).id);
  const currentId = lessons.find((l) => l.videoId === videoId)?.id ?? fallbackId;
  const index = Math.max(0, lessons.findIndex((l) => l.id === currentId));
  const lesson = lessons[index];
  const moduleIndex = course.modules.findIndex((m) => m.lessons.some((l) => l.id === lesson.id));
  const done = completed.has(lesson.id);
  const { pct, done: doneCount, total } = progressOf(course, completed);

  const [open, setOpen] = useState<Set<number>>(() => new Set([moduleIndex]));
  const [theater, setTheater] = useState(false);
  const [tab, setTab] = useState<Tab>("summary");
  const [burst, setBurst] = useState(0);
  const [celebrate, setCelebrate] = useState(false);
  const [quiz, setQuiz] = useState(false);
  const certified = quizPassed.includes(course.id);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => visit(course.id, lesson.id), [course.id, lesson.id, visit]);
  useEffect(() => setOpen((o) => (o.has(moduleIndex) ? o : new Set(o).add(moduleIndex))), [moduleIndex]);

  const select = (id: string) => {
    replaceRoute("course", course.id, lessons.find((l) => l.id === id)!.videoId);
    const el = top.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: "smooth" });
  };

  const complete = () => {
    if (!done) {
      setBurst((b) => b + 1);
      if (doneCount + 1 === total && !certified) setCelebrate(true);
    }
    toggleLesson(course.id, lesson.id);
  };

  const shortcuts = SHORTCUTS[course.id];
  const note = notes[lesson.id] ?? "";

  return (
    <div ref={top} className="scroll-mt-24">
      <Confetti burst={burst} />

      <header className="mb-4 flex items-center gap-3">
        <button type="button" onClick={() => navigate("home")} className="icon-btn" aria-label="العودة للرئيسية">
          <ArrowRight size={19} />
        </button>
        <AppLogo3D appId={course.id} size={44} />
        <div className="min-w-0 flex-1">
          <h1 dir="ltr" className="truncate text-right font-display text-lg font-black text-white sm:text-2xl">{course.name}</h1>
          <p className="truncate text-xs text-slate-500">
            {course.difficulty} · {durationLabel(course)} · {total} دروس
          </p>
        </div>
        <button type="button" onClick={() => setTheater((t) => !t)} aria-pressed={theater} className={cn("btn-ghost hidden lg:inline-flex", theater && "border-violet-400/60 text-white")}>
          {theater ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          {theater ? "إنهاء وضع السينما" : "وضع السينما"}
        </button>
      </header>

      <div className="mb-3 grid items-center gap-3 md:grid-cols-[1fr_auto]">
        <Roadmap pct={pct} />
        <DailyGoalPicker compact />
      </div>

      {theater && <div className="pointer-events-none fixed inset-0 -z-[1] bg-black/80 anim-fade" />}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:grid-rows-[auto_1fr] lg:gap-x-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        {/* المشغّل */}
        <div className={cn("min-w-0 lg:col-start-1 lg:row-start-1", theater && "lg:col-span-2 lg:mx-auto lg:w-full lg:max-w-[min(100%,calc((100vh-190px)*16/9))]")}>
          <div className="rounded-3xl border p-1.5 transition-shadow duration-500 sm:p-2" style={{ borderColor: `${course.color}44`, boxShadow: `0 20px 70px -30px ${course.color}`, background: "#1e1510" }}>
            <CinemaPlayer key={lesson.id} lesson={lesson} course={course} />
          </div>
          <div className="mt-2 flex flex-wrap justify-between gap-2">
            <BookmarkButton lessonId={lesson.id} />
            <a href={`https://www.youtube.com/watch?v=${lesson.videoId}`} target="_blank" rel="noopener noreferrer" className="btn-ghost min-h-11 border-amber-300/40 text-sm text-amber-200">
              فتح على يوتيوب ↗
            </a>
          </div>
        </div>

        {/* التحكم والتبويبات */}
        <div className="min-w-0 space-y-4 lg:col-start-1 lg:row-start-2">
          <div>
            <p className="text-xs font-semibold" style={{ color: course.color }}>
              الوحدة {moduleIndex + 1}: {course.modules[moduleIndex].title}
            </p>
            <h2 className="mt-1 font-display text-xl font-black leading-snug text-white sm:text-2xl">{lesson.title}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="tag">
                <UserRound size={12} /> <bdi>{lesson.instructor}</bdi>
              </span>
              <span className="tag">
                <Clock size={12} /> <bdi dir="ltr">{lesson.duration}</bdi>
              </span>
              <span className="tag">درس {index + 1} من {total}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex">
            <button
              type="button"
              onClick={complete}
              aria-pressed={done}
              className={cn(
                "col-span-2 flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 font-display text-base font-black transition-all duration-300 active:scale-95 sm:flex-1",
                done ? "border border-emerald-400/50 bg-emerald-500/15 text-emerald-300" : "bg-gradient-to-l from-orange-600 to-amber-300 text-[#1f1206] shadow-[0_12px_40px_-14px_#ea580c] hover:brightness-110",
              )}
            >
              <Check size={20} strokeWidth={3} />
              {done ? "تم إكمال الدرس ✓" : "تم إكمال الدرس ✓  (+50 XP)"}
            </button>
            <button type="button" disabled={index === 0} onClick={() => select(lessons[index - 1].id)} className="btn-ghost justify-center">
              <ChevronRight size={18} /> السابق
            </button>
            <button type="button" disabled={index === total - 1} onClick={() => select(lessons[index + 1].id)} className="btn-ghost justify-center">
              التالي <ChevronLeft size={18} />
            </button>
          </div>
          <button type="button" onClick={() => setTheater((t) => !t)} className="btn-ghost w-full justify-center lg:hidden">
            {theater ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            {theater ? "إنهاء وضع السينما" : "وضع السينما"}
          </button>

          <div className="card overflow-hidden">
            <div role="tablist" className="grid grid-cols-3 border-b border-white/10">
              {(
                [
                  ["summary", "ملخص الدرس والتحدي", <Target size={16} />],
                  ["notes", "ملاحظاتي", <NotebookPen size={16} />],
                  ["files", "المرفقات والأدوات", <Paperclip size={16} />],
                ] as const
              ).map(([id, label, icon]) => (
                <button
                  key={id}
                  role="tab"
                  type="button"
                  aria-selected={tab === id}
                  onClick={() => setTab(id)}
                  className={cn("flex flex-col items-center justify-center gap-1 border-b-2 px-2 py-3 font-display text-xs font-bold transition sm:flex-row sm:gap-2 sm:text-sm", tab === id ? "border-violet-400 bg-violet-500/10 text-white" : "border-transparent text-slate-500 hover:text-slate-200")}
                >
                  {icon}
                  {label}
                </button>
              ))}
            </div>

            <div key={tab + lesson.id} className="p-4 anim-rise sm:p-6">
              {tab === "summary" && (
                <div className="space-y-5">
                  <div>
                    <h3 className="mb-3 font-display font-bold text-white">أهم النقاط</h3>
                    <ul className="space-y-2.5">
                      {lesson.takeaways.map((t) => (
                        <li key={t} className="flex gap-3 leading-7 text-slate-300">
                          <span className="mt-2.5 h-2 w-2 shrink-0 rotate-45" style={{ background: course.color }} />
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-2xl border border-amber-400/30 bg-amber-400/[0.07] p-4">
                    <p className="mb-1 flex items-center gap-2 font-display font-black text-amber-300">
                      <Target size={18} /> تحدي تطبيقي
                    </p>
                    <p className="leading-7 text-amber-50/90">{lesson.challenge}</p>
                  </div>
                </div>
              )}

              {tab === "notes" && (
                <div>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(lesson.id, e.target.value)}
                    aria-label="ملاحظاتي على الدرس"
                    placeholder={"اكتب هنا... مثال:\n02:15 — طريقة عمل الزووم\nالاختصار: Ctrl + K\nفكرة لفيديو جاي"}
                    className="field min-h-44 resize-y leading-8"
                  />
                  <p className="mt-2 flex justify-between text-xs text-slate-500">
                    <span>{note ? "✓ محفوظة تلقائياً على جهازك" : "الحفظ تلقائي لكل درس"}</span>
                    <span>{note.length} حرف</span>
                  </p>
                </div>
              )}

              {tab === "files" && (
                <div className="space-y-5">
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 font-display font-bold text-white">
                      <Keyboard size={17} /> {shortcuts ? "أهم اختصارات البرنامج" : "حركات اللمس الأساسية"}
                    </h3>
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {(shortcuts ? shortcuts.slice(0, 8) : TOUCH_TIPS).map((s) => (
                        <li key={s.label} className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.03] px-3 py-2 text-sm text-slate-300">
                          <span>{s.label}</span>
                          <span dir="ltr" className="flex shrink-0 gap-1">
                            {s.keys.map((k) => (
                              <kbd key={k} className="keycap keycap-sm">{k}</kbd>
                            ))}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 font-display font-bold text-white">
                      <Upload size={17} /> إعدادات تصدير مقترحة
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {EXPORT_PRESETS.map((p) => (
                        <button key={p.id} type="button" onClick={() => navigate("toolkit", "export", p.id)} className="btn-ghost text-xs">
                          {p.icon} {p.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 border-t border-white/10 pt-4">
                    {shortcuts && (
                      <button type="button" onClick={() => navigate("toolkit", "shortcuts", course.id)} className="btn-ghost">
                        <Keyboard size={16} /> كل الاختصارات
                      </button>
                    )}
                    <button type="button" onClick={() => navigate("toolkit", "resources")} className="btn-ghost">
                      <Paperclip size={16} /> مكتبة الموارد المجانية
                    </button>
                    <button type="button" onClick={() => navigate("toolkit", "resources", "practice")} className="btn-ghost border-amber-300/40 text-amber-200">
                      🎬 مواد خام للتطبيق
                    </button>
                    <a href={course.site} target="_blank" rel="noreferrer" className="btn-ghost">
                      <ExternalLink size={16} /> الموقع الرسمي
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* قائمة التشغيل */}
        <aside className={cn("min-w-0 lg:col-start-2", theater ? "lg:row-start-2" : "lg:row-span-2 lg:row-start-1")}>
          <div className="card overflow-hidden lg:sticky lg:top-24 lg:flex lg:max-h-[calc(100dvh-7.5rem)] lg:flex-col">
            <div className="border-b border-white/10 p-4">
              <div className="mb-2 flex items-center justify-between">
                <b className="font-display text-white">تقدمك في الكورس</b>
                <span className="text-sm text-slate-400">
                  {doneCount}/{total} · <b className="text-white">{pct}%</b>
                </span>
              </div>
              <ProgressBar value={pct} color={course.color} color2={course.color2} className="h-2" />
              {pct === 100 && (
                <button type="button" onClick={() => (certified ? navigate("certificates", course.id) : setQuiz(true))} className="btn-gold mt-3 w-full">
                  <Award size={17} /> {certified ? "استلم شهادتك" : "ابدأ اختبار الإتقان (3 أسئلة)"}
                </button>
              )}
            </div>
            <div className="lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
              {course.modules.map((m, mi) => {
                const isOpen = open.has(mi);
                const mDone = m.lessons.filter((l) => completed.has(l.id)).length;
                return (
                  <div key={m.title} className="border-b border-white/5 last:border-0">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setOpen((o) => {
                          const n = new Set(o);
                          if (!n.delete(mi)) n.add(mi);
                          return n;
                        })
                      }
                      className="flex w-full items-center gap-3 p-4 text-start transition hover:bg-white/[0.03]"
                    >
                      <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg font-display text-sm font-black", mDone === m.lessons.length ? "bg-emerald-500/20 text-emerald-300" : "bg-white/5 text-slate-300")}>
                        {mDone === m.lessons.length ? <Check size={16} /> : mi + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-sm font-bold leading-6 text-white">{m.title}</span>
                        <span className="text-xs text-slate-500">{mDone}/{m.lessons.length} مكتمل</span>
                      </span>
                      <ChevronDown size={17} className={cn("shrink-0 text-slate-500 transition-transform duration-300", isOpen && "rotate-180")} />
                    </button>
                    <div className={cn("grid transition-[grid-template-rows,visibility] duration-300", isOpen ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]")}>
                      <ul className="overflow-hidden">
                        {m.lessons.map((l) => {
                          const active = l.id === lesson.id;
                          const ok = completed.has(l.id);
                          return (
                            <li key={l.id}>
                              <button
                                type="button"
                                onClick={() => select(l.id)}
                                aria-current={active}
                                className={cn("flex w-full items-center gap-3 border-s-[3px] py-3 ps-5 pe-4 text-start transition", active ? "bg-white/[0.06]" : "border-transparent hover:bg-white/[0.03]")}
                                style={active ? { borderColor: course.color } : undefined}
                              >
                                <span className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-full border", ok ? "border-emerald-400 bg-emerald-400 text-black" : "border-white/20")}>
                                  {ok ? <Check size={12} strokeWidth={4} /> : active && <span className="h-2 w-2 animate-pulse rounded-full" style={{ background: course.color }} />}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className={cn("block text-sm leading-6", active ? "font-semibold text-white" : "text-slate-400")}>{l.title}</span>
                                  <span className="mt-0.5 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                                    <bdi className="truncate">{l.instructor}</bdi>
                                    <bdi dir="ltr" className="shrink-0 font-mono">{l.duration}</bdi>
                                  </span>
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {quiz && <QuizModal course={course} onClose={() => setQuiz(false)} onCertificate={() => navigate("certificates", course.id)} />}

      {celebrate && (
        <Modal label="مبروك إتمام الكورس" onClose={() => setCelebrate(false)} className="max-w-md p-8 text-center">
          <p className="text-6xl">🏆</p>
          <h2 className="mt-3 font-display text-2xl font-black text-white">مبروك! خلصت المسار كامل</h2>
          <p className="mt-2 leading-7 text-slate-400">
            أتممت <bdi>{course.name}</bdi> بنسبة 100% وكسبت +200 XP. فاضل اختبار سريع من 3 أسئلة وتستلم شهادتك.
          </p>
          <button type="button" onClick={() => { setCelebrate(false); setQuiz(true); }} className="btn-gold mt-6 w-full py-3">
            <Award size={18} /> ابدأ الاختبار
          </button>
          <button type="button" onClick={() => setCelebrate(false)} className="btn-ghost mt-2 w-full justify-center">
            لاحقاً
          </button>
        </Modal>
      )}
    </div>
  );
}

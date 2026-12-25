import { Award, Bookmark, CheckCircle2, Clock, Flame, History, Play, Settings2, Star, Wrench, Zap } from "lucide-react";
import { COURSES_DATA, durationLabel, getCourse, type Course, type Lesson } from "../data/courses";
import { ALL_LESSONS, getActiveOrNextLesson } from "../lib/lessons";
import { displayName, progressOf, useStore } from "../lib/store";
import type { Navigate } from "../lib/router";
import Showcase from "./Showcase";
import { ProgressBar } from "./ui";
import AppLogo3D from "./AppLogo3D";
import LivePreview from "./LivePreview";
import { brandOf } from "../data/appBrands";
import BookmarkButton from "./BookmarkButton";
import { DailyGoalPicker, Roadmap } from "./StudyPlan";
import type { SearchTab } from "./SearchModal";

interface Props {
  navigate: Navigate;
  openPrefs: () => void;
  openSearch: (tab: SearchTab) => void;
  openLesson: (course: Course, lesson: Lesson) => void;
}

export default function Dashboard({ navigate, openPrefs, openSearch, openLesson }: Props) {
  const s = useStore();
  const { profile, completed } = s;
  const favorite = getCourse(profile?.favorite) ?? COURSES_DATA[0];
  const fav = progressOf(favorite, completed);

  const lastCourse = getCourse(s.lastApp);
  const lastLesson = lastCourse && getActiveOrNextLesson(lastCourse, s);
  const nextLesson = getActiveOrNextLesson(favorite, s);
  const openNext = () => openLesson(favorite, nextLesson);
  const saved = s.bookmarks.flatMap((id) => ALL_LESSONS.find((x) => x.lesson.id === id) ?? []);
  const brand = brandOf(favorite.id);

  const stats = [
    { icon: <Zap size={18} />, label: "نقاط الخبرة", value: `${s.xp} XP`, color: "#EA580C" },
    { icon: <Flame size={18} />, label: "أيام متتالية", value: s.streak, color: "#F59E0B" },
    { icon: <CheckCircle2 size={18} />, label: "دروس مكتملة", value: s.lessonsDone, color: "#FCD34D" },
    { icon: <Award size={18} />, label: "شهاداتك", value: s.certified.length, color: "#FB8F7A" },
  ];

  return (
    <div className="space-y-8">
      {/* الترحيب */}
      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="card relative overflow-hidden p-6 sm:p-8">
          <div className="pointer-events-none absolute -end-10 -top-20 h-64 w-64 rounded-full bg-violet-600/20 blur-3xl" />
          <p className="text-sm font-semibold text-cyan-300">● REC — استوديو التعلم شغال</p>
          <h1 className="mt-2 font-display text-3xl font-black leading-tight text-white sm:text-4xl">
            أهلاً {displayName(profile)} <span className="inline-block">🎬</span>
          </h1>
          <p className="mt-2 max-w-md leading-7 text-slate-400">
            {s.lessonsDone ? "كل درس بتخلصه كليب جديد على التايم لاين بتاعك. كمّل!" : "أول كليب على التايم لاين هو أصعب واحد. يلا نبدأ مشهدك الأول."}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="tag">المستوى: {profile?.level ?? "مبتدئ"}</span>
            <button type="button" onClick={openPrefs} className="tag cursor-pointer transition hover:border-violet-400/60 hover:text-white">
              <Settings2 size={12} /> تغيير تفضيلاتي
            </button>
            <button type="button" onClick={() => navigate("toolkit")} className="tag cursor-pointer transition hover:border-cyan-400/60 hover:text-white">
              <Wrench size={12} /> أدوات المونتير
            </button>
          </div>
        </div>

        <div className="card flex flex-col justify-center p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-400/10 text-2xl">{s.rank.icon}</span>
            <div>
              <p className="text-xs text-slate-500">رتبتك الحالية</p>
              <p className="font-display text-xl font-black text-white">{s.rank.name}</p>
            </div>
          </div>
          <ProgressBar value={s.rankPct} color="#F59E0B" color2="#EA580C" className="mt-4 h-2" />
          <p className="mt-2 text-xs text-slate-400">
            {s.nextRank ? `باقي ${s.nextRank.min - s.xp} XP للوصول إلى «${s.nextRank.name}»` : "وصلت لأعلى رتبة — إنت مخرج إبداعي بحق!"}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((st) => (
          <div key={st.label} className="card flex items-center gap-3 p-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: `${st.color}1f`, color: st.color }}>
              {st.icon}
            </span>
            <div className="min-w-0">
              <p className="font-display text-xl font-black text-white">{st.value}</p>
              <p className="truncate text-xs text-slate-500">{st.label}</p>
            </div>
          </div>
        ))}
      </section>

      {lastCourse && lastLesson && (
        <button type="button" onClick={() => openLesson(lastCourse, lastLesson)} className="card flex w-full items-center gap-4 border-amber-400/20 p-4 text-start transition hover:border-amber-400/50">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-amber-400 text-black">
            <History size={20} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold text-amber-300">أكمل من حيث توقفت</span>
            <b className="block truncate font-display text-white">{lastLesson.title}</b>
            <span className="text-xs text-slate-500">
              <bdi>{lastCourse.name}</bdi> · <bdi>{lastLesson.instructor}</bdi> · <bdi dir="ltr">{lastLesson.duration}</bdi>
            </span>
          </span>
          <Play size={20} className="shrink-0 rotate-180 text-slate-400" />
        </button>
      )}

      {/* المسار المختار */}
      <section
        className="relative overflow-hidden rounded-[2rem] border p-5 sm:p-8"
        style={{
          borderColor: `${brand.accent}55`,
          background: `radial-gradient(90% 120% at 100% 0%, ${brand.accent}26, transparent 60%), radial-gradient(80% 100% at 0% 100%, #f59e0b1f, transparent 60%), #1e1510`,
          boxShadow: `0 30px 80px -40px ${brand.accent}`,
        }}
      >
        {/* dir=ltr علشان المونيتور ياخد العمود الأكبر (1.15fr) على الشمال */}
        <div dir="ltr" className="grid items-center gap-6 lg:grid-cols-[1.15fr_0.85fr] xl:gap-10">
          <div dir="rtl" className="min-w-0 lg:order-2" data-tilt-zone>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-xs font-bold text-amber-300">
              <Star size={13} fill="currentColor" /> مسارك المختار (الأولوية لك)
            </p>
            <div className="mt-5 flex items-center gap-5">
              <span className="relative shrink-0">
                <span aria-hidden className="pointer-events-none absolute -inset-8 rounded-full opacity-40" style={{ background: `radial-gradient(closest-side, ${brand.accent}, transparent)` }} />
                <AppLogo3D appId={favorite.id} size={84} />
              </span>
              <div className="min-w-0">
                <h2 dir="ltr" className="text-right font-display text-2xl font-black text-white sm:text-3xl">{favorite.name}</h2>
                <p className="text-sm text-slate-400">{favorite.tagline}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="tag">{favorite.difficulty}</span>
              <span className="tag"><Clock size={12} /> {durationLabel(favorite)}</span>
              <span className="tag">{fav.done}/{fav.total} دروس</span>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <ProgressBar value={fav.pct} color={brand.accent} color2="#FCD34D" className="h-2" />
              <b className="font-display text-white">{fav.pct}%</b>
            </div>
            <button type="button" onClick={openNext} className="btn-primary mt-5 w-full px-8 py-3.5 text-base sm:w-auto">
              <Play size={18} className="rotate-180" fill="currentColor" />
              {fav.pct === 100 ? "راجع الدروس" : "ابدأ / أكمل التعلم الآن"}
            </button>
            <div className="mt-6 space-y-3">
              <Roadmap pct={fav.pct} />
              <DailyGoalPicker />
            </div>
          </div>
          <div dir="rtl" className="min-w-0 lg:order-1">
            <LivePreview key={favorite.id} course={favorite} lesson={nextLesson} completed={completed} onPlay={openNext} />
          </div>
        </div>
      </section>

      <section aria-labelledby="saved-title" className="card p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 id="saved-title" className="flex items-center gap-2 font-display text-lg font-black text-white">
            <Bookmark size={19} className="text-amber-300" /> دروسي المحفوظة <span className="text-sm text-slate-500">({saved.length})</span>
          </h2>
          {saved.length > 0 && (
            <button type="button" onClick={() => openSearch("saved")} className="btn-ghost !py-2 text-xs">
              عرض الكل
            </button>
          )}
        </div>
        {saved.length ? (
          <ul className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {saved.slice(0, 6).map(({ course, lesson }) => (
              <li key={lesson.id} className="flex items-center gap-2 rounded-2xl border border-white/8 bg-black/20 p-2">
                <button type="button" onClick={() => openLesson(course, lesson)} className="flex min-w-0 flex-1 items-center gap-3 text-start">
                  <AppLogo3D appId={course.id} size={38} />
                  <span className="min-w-0 flex-1">
                    <b className="block truncate text-sm text-white">{lesson.title}</b>
                    <span className="block truncate text-xs text-slate-500">
                      <bdi>{course.name}</bdi> · <bdi dir="ltr">{lesson.duration}</bdi>
                    </span>
                  </span>
                </button>
                <BookmarkButton lessonId={lesson.id} compact />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-slate-500">اضغط «حفظ للمراجعة» على أي درس وهتلاقيه هنا.</p>
        )}
      </section>

      <Showcase navigate={navigate} />
    </div>
  );
}

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Award, Clapperboard, DatabaseBackup, Flame, Home, Keyboard, Menu, PlaySquare, Search, Settings2, Snowflake, Wrench, X } from "lucide-react";
import { COURSES_DATA, getCourse, type Course, type Lesson } from "./data/courses";
import { StoreProvider, useStore } from "./lib/store";
import { useRouter, type View } from "./lib/router";
import { cn } from "./utils/cn";
import Onboarding from "./components/Onboarding";
import Dashboard from "./components/Dashboard";
import CoursePlayer from "./components/CoursePlayer";
import Toolkit from "./components/Toolkit";
import Certificates from "./components/Certificates";
import { Modal, TimelineRuler } from "./components/ui";
import SearchModal, { type SearchTab } from "./components/SearchModal";
import BackupPanel from "./components/BackupPanel";
import Marquee from "./components/Marquee";
import Intro, { type IntroDestination } from "./components/Intro";
import Snowfall from "./components/Snowfall";

const NAV: { view: View; label: string; icon: typeof Home }[] = [
  { view: "home", label: "الرئيسية", icon: Home },
  { view: "course", label: "المشغّل", icon: PlaySquare },
  { view: "toolkit", label: "أدوات المونتير", icon: Wrench },
  { view: "certificates", label: "شهاداتي", icon: Award },
];

const BOKEH = [
  ["70%", "-10%", "34rem", "rgb(245 158 11 / 0.17)"],
  ["-12%", "35%", "30rem", "rgb(234 88 12 / 0.13)"],
  ["45%", "70%", "28rem", "rgb(252 211 77 / 0.09)"],
  ["20%", "8%", "9rem", "rgb(252 211 77 / 0.14)"],
  ["85%", "55%", "7rem", "rgb(251 146 60 / 0.16)"],
];

function DesktopNav({ active, go }: { active: View; go: (v: View) => void }) {
  const refs = useRef<Partial<Record<View, HTMLButtonElement | null>>>({});
  const [pill, setPill] = useState({ left: 0, width: 0 });

  useLayoutEffect(() => {
    const measure = () => {
      const el = refs.current[active];
      if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth });
    };
    measure();
    // يعيد القياس عند تحميل الخطوط أو تغيّر العرض
    const ro = new ResizeObserver(measure);
    Object.values(refs.current).forEach((el) => el && ro.observe(el));
    return () => ro.disconnect();
  }, [active]);

  return (
    <nav aria-label="التنقل الرئيسي" className="relative hidden items-center gap-1 rounded-2xl border border-white/8 bg-white/[0.03] p-1 md:flex">
      <span className="absolute inset-y-1 rounded-xl border border-violet-400/30 bg-violet-500/20 transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)]" style={pill} />
      {NAV.map((n) => (
        <button
          key={n.view}
          ref={(el) => {
            refs.current[n.view] = el;
          }}
          type="button"
          onClick={() => go(n.view)}
          aria-current={active === n.view ? "page" : undefined}
          className={cn("relative flex items-center gap-2 whitespace-nowrap rounded-xl px-2 py-2 font-display text-sm font-bold transition-colors lg:px-3", active === n.view ? "text-white" : "text-slate-400 hover:text-white")}
        >
          <n.icon size={16} className="hidden xl:block" />
          {n.label}
        </button>
      ))}
    </nav>
  );
}

function readFlag(store: Storage, key: string) {
  try {
    return store.getItem(key);
  } catch {
    return null;
  }
}
function writeFlag(store: Storage, key: string, value: string) {
  try {
    store.setItem(key, value);
  } catch {
    /* التخزين غير متاح */
  }
}

interface MenuItem {
  label: string;
  icon: typeof Home;
  run: () => void;
  on?: boolean;
}

/** قائمة الأدوات الثانوية على الشاشات الصغيرة */
function QuickMenu({ items }: { items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", away);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", away);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div ref={root} className="relative lg:hidden">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="القائمة السريعة" className="icon-btn !h-11 !w-11">
        {open ? <X size={19} /> : <Menu size={19} />}
      </button>
      {open && (
        <div className="absolute end-0 top-[calc(100%+10px)] z-50 w-56 rounded-2xl border border-amber-300/30 bg-[#1b130e] p-1.5 shadow-2xl anim-rise">
          {items.map((it) => (
            <button
              key={it.label}
              type="button"
              aria-pressed={it.on}
              onClick={() => {
                setOpen(false);
                it.run();
              }}
              className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-start font-display text-sm font-bold text-slate-200 hover:bg-white/5"
            >
              <it.icon size={17} className="text-amber-300" />
              <span className="flex-1">{it.label}</span>
              {it.on !== undefined && <span className={cn("text-[11px]", it.on ? "text-amber-300" : "text-slate-500")}>{it.on ? "شغال" : "مقفول"}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Shell() {
  const { profile, xp, rank, rankPct, streak, lastApp, visit } = useStore();
  const { route, leaving, navigate } = useRouter();
  const [prefs, setPrefs] = useState(false);
  const closePrefs = useCallback(() => setPrefs(false), []);
  const openPrefs = useCallback(() => setPrefs(true), []);

  // التتر يظهر مرة في كل جلسة، ويمكن إعادته من الشريط العلوي
  const [intro, setIntro] = useState<"on" | "leaving" | "off">(() => {
    const atHome = ["", "#", "#/", "#/home"].includes(window.location.hash);
    return atHome && !readFlag(sessionStorage, "montage-intro") ? "on" : "off";
  });
  const [snow, setSnow] = useState(() => {
    const saved = readFlag(localStorage, "montage-snow");
    return saved ? saved === "on" : !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  const toggleSnow = () => {
    writeFlag(localStorage, "montage-snow", snow ? "off" : "on");
    setSnow(!snow);
  };
  const [search, setSearch] = useState<SearchTab | null>(null);
  const [backup, setBackup] = useState(false);
  const [toast, setToast] = useState("");
  const closeSearch = useCallback(() => setSearch(null), []);
  const closeBackup = useCallback(() => setBackup(false), []);

  const openLesson = useCallback(
    (course: Course, lesson: Lesson) => {
      setSearch(null);
      visit(course.id, lesson.id);
      navigate("course", course.id, lesson.videoId);
    },
    [visit, navigate],
  );

  const restored = (savedSnow?: boolean) => {
    if (savedSnow !== undefined) {
      writeFlag(localStorage, "montage-snow", savedSnow ? "on" : "off");
      setSnow(savedSnow);
    }
    setBackup(false);
    setPrefs(false);
    setToast("✓ رجّعنا تقدمك بنجاح");
  };
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(""), 3500);
    return () => window.clearTimeout(t);
  }, [toast]);

  // اختصار البحث: Ctrl/⌘ + K
  const canSearch = intro === "off" && !!profile && !prefs;
  useEffect(() => {
    if (!canSearch) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.code === "KeyK" || e.key.toLowerCase() === "k")) {
        e.preventDefault();
        setSearch((s) => s ?? "all");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [canSearch]);

  const leaveIntro = useCallback(
    (to?: IntroDestination, param?: string) => {
      writeFlag(sessionStorage, "montage-intro", "seen");
      setIntro("leaving");
      if (to) navigate(to, param);
    },
    [navigate],
  );
  const endIntro = useCallback(() => setIntro("off"), []);

  const playerCourse = getCourse(route.param) ?? getCourse(lastApp) ?? getCourse(profile?.favorite) ?? COURSES_DATA[0];

  const go = (v: View) => {
    if (v === "course") navigate("course", (getCourse(lastApp) ?? getCourse(profile?.favorite) ?? COURSES_DATA[0]).id);
    else navigate(v);
  };

  const activeIndex = NAV.findIndex((n) => n.view === route.view);
  const showOnboarding = !profile || prefs;

  return (
    <div className={cn("relative min-h-screen", intro === "on" && "fx-paused")}>
      {/* إضاءة الاستوديو */}
      <div aria-hidden className="studio-bg">
        {BOKEH.map((b, i) => (
          <span key={i} className="bokeh" style={{ left: b[0], top: b[1], width: b[2], height: b[2], "--c": b[3], animationDelay: `${-i * 4}s` } as CSSProperties} />
        ))}
      </div>
      {snow && intro !== "on" && <Snowfall z={-1} />}
      <div aria-hidden className="grain" />

      <header className="sticky top-0 z-40 border-b border-white/8 bg-[#120d0a]/85 backdrop-blur-md">
        <div className="flex h-16 w-full items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-10 xl:px-14">
          <button type="button" onClick={() => navigate("home")} className="flex shrink-0 items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-orange-600 to-amber-300 text-[#1f1206] shadow-[0_0_24px_-6px_#ea580c]">
              <Clapperboard size={19} />
            </span>
            <span className="hidden text-start leading-tight sm:block md:hidden lg:block">
              <b className="block font-display text-[15px] font-black text-white">استوديو المونتاج</b>
              <span dir="ltr" className="hidden text-right font-mono text-[10px] tracking-widest text-amber-400/80 sm:block">00:00:24:00</span>
            </span>
          </button>

          <DesktopNav active={route.view} go={go} />

          <div className="flex shrink-0 items-center gap-2">
            {streak > 0 && (
              <span className="hidden items-center gap-1 text-sm font-bold text-amber-400 xl:flex" title="أيام متتالية">
                <Flame size={16} /> {streak}
              </span>
            )}
            <button type="button" onClick={() => setSearch("all")} title="ابحث في الدروس (Ctrl + K)" aria-label="ابحث في الدروس" className="icon-btn !flex !h-11 !w-auto min-w-11 items-center justify-center gap-2 text-xs font-bold xl:px-3">
              <Search size={18} />
              <span className="hidden xl:inline">بحث</span>
              <kbd dir="ltr" className="hidden rounded border border-white/15 px-1 font-mono text-[10px] text-slate-500 2xl:inline">Ctrl K</kbd>
            </button>
            <button type="button" onClick={() => navigate("home")} title={`${rank.name} — ${rankPct}% للرتبة التالية`} className="flex min-h-11 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1 pe-1 ps-3">
              <span className="text-xs leading-tight">
                <b dir="ltr" className="block whitespace-nowrap font-display text-white">{xp} XP</b>
                <span className="hidden whitespace-nowrap text-[10px] text-slate-400 xl:block">{rank.name}</span>
              </span>
              <span className="grid h-8 w-8 place-items-center rounded-full p-[2px]" style={{ background: `conic-gradient(#f59e0b ${rankPct}%, #ffffff18 0)` }}>
                <span className="grid h-full w-full place-items-center rounded-full bg-[#19120d] text-sm">{rank.icon}</span>
              </span>
            </button>
            <div className="hidden items-center gap-2 lg:flex">
              <button type="button" onClick={toggleSnow} aria-pressed={snow} title="تشغيل أو إيقاف الثلج" className={cn("flex h-10 shrink-0 items-center gap-1 rounded-full border px-2.5 text-xs font-bold transition", snow ? "border-amber-300/50 bg-amber-300/15 text-amber-200" : "border-white/10 text-slate-400")}>
                ❄️<span className="hidden 2xl:inline">الثلج</span>
              </button>
              <button type="button" onClick={() => setIntro("on")} title="إعادة التتر" aria-label="إعادة التتر" className="icon-btn !flex !w-auto min-w-10 items-center justify-center gap-1 px-2 text-xs font-bold">
                <span className="hidden 2xl:inline">إعادة التتر</span>⌨️
              </button>
              <button type="button" onClick={openPrefs} className="icon-btn" aria-label="الإعدادات والنسخ الاحتياطي" title="الإعدادات والنسخ الاحتياطي">
                <Settings2 size={18} />
              </button>
            </div>
            <QuickMenu
              items={[
                { label: "الثلج", icon: Snowflake, run: toggleSnow, on: snow },
                { label: "إعادة التتر", icon: Keyboard, run: () => setIntro("on") },
                { label: "تغيير مساري", icon: Settings2, run: openPrefs },
                { label: "نسخة احتياطية", icon: DatabaseBackup, run: () => setBackup(true) },
              ]}
            />
          </div>
        </div>
        <TimelineRuler className="h-3 opacity-50" />
      </header>

      <main className="mx-auto w-full max-w-[1480px] px-4 pb-10 pt-6 sm:px-6 lg:px-10 xl:px-12">
        {/* النقل بين الصفحات: خروج سريع ثم دخول ناعم */}
        <div key={route.view + (route.view === "course" ? playerCourse.id : "")} className={leaving ? "view-leave" : "view-enter"}>
          {route.view === "home" && <Dashboard navigate={navigate} openPrefs={openPrefs} openSearch={setSearch} openLesson={openLesson} />}
          {route.view === "course" && <CoursePlayer course={playerCourse} videoId={route.param === playerCourse.id ? route.sub : undefined} navigate={navigate} />}
          {route.view === "toolkit" && <Toolkit tab={route.param} sub={route.sub} navigate={navigate} />}
          {route.view === "certificates" && <Certificates highlight={route.param} navigate={navigate} />}
        </div>
      </main>

      <footer className="pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">{route.view === "home" && <Marquee />}</footer>

      <nav aria-label="التنقل السفلي" className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#150f0b]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
        <div className="relative grid grid-cols-4">
          <span className="absolute inset-y-0 right-0 w-1/4 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)]" style={{ transform: `translateX(${-activeIndex * 100}%)` }}>
            <span className="absolute inset-x-5 top-0 h-[3px] rounded-b-full bg-gradient-to-l from-violet-500 to-cyan-400 shadow-[0_0_14px_#ea580c]" />
            <span className="absolute inset-x-3 inset-y-1.5 rounded-2xl bg-violet-500/12" />
          </span>
          {NAV.map((n) => (
            <button key={n.view} type="button" onClick={() => go(n.view)} aria-current={route.view === n.view ? "page" : undefined} className={cn("relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-bold transition-colors", route.view === n.view ? "text-white" : "text-slate-500")}>
              <n.icon size={20} />
              {n.label}
            </button>
          ))}
        </div>
      </nav>

      {search && <SearchModal initialTab={search} onClose={closeSearch} onOpen={openLesson} />}

      {backup && (
        <Modal label="النسخ الاحتياطي" onClose={closeBackup} className="max-w-lg p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-black text-white">نسخة احتياطية 💾</h2>
            <button type="button" onClick={closeBackup} className="icon-btn !h-11 !w-11" aria-label="إغلاق">
              <X size={18} />
            </button>
          </div>
          <p className="mb-4 text-sm leading-6 text-slate-400">ملف JSON فيه تقدمك وملاحظاتك ومحفوظاتك واختباراتك وتفضيلاتك.</p>
          <BackupPanel onRestored={restored} />
        </Modal>
      )}

      {toast && (
        <p role="status" className="fixed inset-x-4 bottom-24 z-[80] mx-auto w-fit rounded-full border border-amber-300/50 bg-[#1b130e] px-5 py-3 text-sm font-bold text-amber-200 shadow-2xl anim-rise md:bottom-6">
          {toast}
        </p>
      )}

      {intro !== "off" && <Intro onLeave={leaveIntro} onDone={endIntro} />}

      {showOnboarding && intro !== "on" && (
        <Onboarding
          onClose={profile ? closePrefs : undefined}
          onRestored={restored}
          onDone={() => {
            setPrefs(false);
            if (profile || route.view === "home") navigate("home");
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}

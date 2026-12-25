import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { COURSES_DATA, getCourse, lessonsOf, type Course } from "../data/courses";

export type Device = "mobile" | "pc" | "both";
export type Level = "مبتدئ" | "متوسط" | "متقدم";

export interface Profile {
  device: Device;
  favorite: string;
  name: string;
  level: Level;
}

interface Saved {
  profile: Profile | null;
  completed: string[];
  notes: Record<string, string>;
  lastByApp: Record<string, string>;
  lastApp: string | null;
  activeDays: string[];
  certs: Record<string, { date: string; serial: string }>;
  bookmarks: string[];
  quizPassed: string[];
  dailyGoal: DailyGoal;
  /** الدروس المكتملة لكل يوم (للهدف اليومي) */
  doneLog: Record<string, string[]>;
}

export type DailyGoal = 15 | 30 | 60;
export const DAILY_GOALS: DailyGoal[] = [15, 30, 60];

const KEY = "montage-studio:v1";
const EMPTY: Saved = { profile: null, completed: [], notes: {}, lastByApp: {}, lastApp: null, activeDays: [], certs: {}, bookmarks: [], quizPassed: [], dailyGoal: 30, doneLog: {} };

export const XP_LESSON = 50;
export const XP_COURSE = 200;
export const RANKS = [
  { name: "هاوي مونتاج", min: 0, icon: "🎬" },
  { name: "مونتير صاعد", min: 300, icon: "✂️" },
  { name: "محترف تايم لاين", min: 1000, icon: "🎞️" },
  { name: "مخرج إبداعي", min: 2500, icon: "🏆" },
];

export const displayName = (p: Profile | null) => p?.name.trim() || "يا مبدع";

const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function streakOf(days: string[]) {
  const set = new Set(days);
  const d = new Date();
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const strings = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string"))] : []);
const record = <T,>(v: unknown, ok: (x: unknown) => x is T) =>
  Object.fromEntries(Object.entries(isObj(v) ? v : {}).filter((e): e is [string, T] => ok(e[1])));
const isString = (x: unknown): x is string => typeof x === "string";
const isList = (x: unknown): x is string[] => Array.isArray(x) && x.every(isString);
const isCert = (x: unknown): x is { date: string; serial: string } =>
  isObj(x) && isString(x.date) && !Number.isNaN(Date.parse(x.date)) && isString(x.serial);

function sanitizeProfile(p: unknown): Profile | null {
  if (!isObj(p)) return null;
  // مسار لوما فيوجن اتبدّل بكين ماستر
  const favorite = p.favorite === "luma" ? "kinemaster" : p.favorite;
  if (!isString(favorite) || !getCourse(favorite)) return null;
  return {
    favorite,
    device: (["mobile", "pc", "both"] as const).find((d) => d === p.device) ?? "both",
    level: (["مبتدئ", "متوسط", "متقدم"] as const).find((l) => l === p.level) ?? "مبتدئ",
    name: isString(p.name) ? p.name.slice(0, 40) : "",
  };
}

/** يحوّل أي بيانات (من التخزين أو من ملف) لشكل سليم */
function sanitize(raw: unknown): Saved {
  const r = isObj(raw) ? raw : {};
  const certs = record(r.certs, isCert);
  return {
    profile: sanitizeProfile(r.profile),
    completed: strings(r.completed),
    notes: record(r.notes, isString),
    lastByApp: record(r.lastByApp, isString),
    lastApp: isString(r.lastApp) && getCourse(r.lastApp) ? r.lastApp : null,
    activeDays: strings(r.activeDays),
    certs,
    bookmarks: strings(r.bookmarks),
    // الشهادات اللي اتفتحت قبل إضافة الاختبار تفضل مفتوحة
    quizPassed: Array.isArray(r.quizPassed) ? strings(r.quizPassed) : Object.keys(certs),
    dailyGoal: DAILY_GOALS.find((g) => g === r.dailyGoal) ?? 30,
    doneLog: record(r.doneLog, isList),
  };
}

function load(): Saved {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? sanitize(JSON.parse(raw)) : EMPTY;
  } catch {
    return EMPTY;
  }
}

/** يتحقق من ملف النسخة الاحتياطية، ويرمي خطأ بالعربي لو مش سليم */
export function parseBackup(text: string) {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error("الملف مش JSON سليم.");
  }
  if (!isObj(json) || json.app !== "montage-studio" || !isObj(json.data) || !Array.isArray(json.data.completed)) {
    throw new Error("ده مش ملف نسخة احتياطية من استوديو المونتاج.");
  }
  const prefs = isObj(json.prefs) ? json.prefs : {};
  return { data: sanitize(json.data), snow: typeof prefs.snow === "boolean" ? prefs.snow : undefined };
}

const newSerial = (id: string) =>
  `MS-${id.toUpperCase()}-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

export function progressOf(course: Course, completed: Set<string>) {
  const all = lessonsOf(course);
  const done = all.filter((l) => completed.has(l.id)).length;
  return { done, total: all.length, pct: Math.round((done / all.length) * 100) };
}

function useStoreValue() {
  const [state, setState] = useState<Saved>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* التخزين غير متاح (وضع خاص) */
    }
  }, [state]);

  const completed = useMemo(() => new Set(state.completed), [state.completed]);
  const finishedApps = useMemo(() => COURSES_DATA.filter((c) => progressOf(c, completed).pct === 100), [completed]);
  const validDone = useMemo(
    () => COURSES_DATA.reduce((n, c) => n + progressOf(c, completed).done, 0),
    [completed],
  );

  const xp = validDone * XP_LESSON + finishedApps.length * XP_COURSE;
  const rankIndex = RANKS.reduce((acc, r, i) => (xp >= r.min ? i : acc), 0);
  const nextRank = RANKS[rankIndex + 1];
  const rankPct = nextRank
    ? Math.round(((xp - RANKS[rankIndex].min) / (nextRank.min - RANKS[rankIndex].min)) * 100)
    : 100;

  const setProfile = useCallback((profile: Profile) => setState((s) => ({ ...s, profile })), []);

  const toggleLesson = useCallback((_appId: string, lessonId: string) => {
    setState((s) => {
      const set = new Set(s.completed);
      const adding = !set.has(lessonId);
      if (adding) set.add(lessonId);
      else set.delete(lessonId);
      const today = dayKey();
      const activeDays = adding && !s.activeDays.includes(today) ? [...s.activeDays, today] : s.activeDays;
      const doneLog = Object.fromEntries(Object.entries(s.doneLog).map(([d, ids]) => [d, ids.filter((id) => id !== lessonId)]));
      if (adding) doneLog[today] = [...(doneLog[today] ?? []), lessonId];
      return { ...s, completed: [...set], activeDays, doneLog };
    });
  }, []);

  const passQuiz = useCallback((appId: string) => {
    setState((s) => ({
      ...s,
      quizPassed: s.quizPassed.includes(appId) ? s.quizPassed : [...s.quizPassed, appId],
      certs: s.certs[appId] ? s.certs : { ...s.certs, [appId]: { date: new Date().toISOString(), serial: newSerial(appId) } },
    }));
  }, []);

  const toggleBookmark = useCallback((lessonId: string) => {
    setState((s) => ({
      ...s,
      bookmarks: s.bookmarks.includes(lessonId) ? s.bookmarks.filter((x) => x !== lessonId) : [lessonId, ...s.bookmarks],
    }));
  }, []);

  const setDailyGoal = useCallback((dailyGoal: DailyGoal) => setState((s) => ({ ...s, dailyGoal })), []);
  const restore = useCallback((data: Saved) => setState(data), []);

  const visit = useCallback((appId: string, lessonId: string) => {
    setState((s) =>
      s.lastApp === appId && s.lastByApp[appId] === lessonId
        ? s
        : { ...s, lastApp: appId, lastByApp: { ...s.lastByApp, [appId]: lessonId } },
    );
  }, []);

  const setNote = useCallback(
    (lessonId: string, text: string) => setState((s) => ({ ...s, notes: { ...s.notes, [lessonId]: text } })),
    [],
  );

  return {
    ...state,
    completed,
    finishedApps,
    certified: finishedApps.filter((c) => state.quizPassed.includes(c.id)),
    todayDone: (state.doneLog[dayKey()] ?? []).filter((id) => completed.has(id)),
    passQuiz,
    toggleBookmark,
    setDailyGoal,
    restore,
    exportBackup: (snow: boolean) => ({
      app: "montage-studio",
      version: 1,
      exportedAt: new Date().toISOString(),
      summary: { xp, streak: streakOf(state.activeDays), lessons: validDone },
      data: state,
      prefs: { snow },
    }),
    lessonsDone: validDone,
    xp,
    rank: RANKS[rankIndex],
    nextRank,
    rankPct,
    streak: streakOf(state.activeDays),
    setProfile,
    toggleLesson,
    visit,
    setNote,
  };
}

const Ctx = createContext<ReturnType<typeof useStoreValue> | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useStoreValue()}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx)!;

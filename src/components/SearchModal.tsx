import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Bookmark, Search, X } from "lucide-react";
import { COURSES_DATA, type Course, type Lesson } from "../data/courses";
import { SYNONYMS } from "../data/extras";
import { ALL_LESSONS } from "../lib/lessons";
import { useStore } from "../lib/store";
import { norm } from "../utils/text";
import { cn } from "../utils/cn";
import { Modal } from "./ui";
import AppLogo3D from "./AppLogo3D";
import BookmarkButton from "./BookmarkButton";

export type SearchTab = "all" | "saved";

const GROUPS = SYNONYMS.map((g) => g.map(norm));
const variants = (term: string) => GROUPS.find((g) => g.includes(term)) ?? [term];

const INDEX = ALL_LESSONS.map((x) => ({
  ...x,
  title: norm(x.lesson.title),
  hay: norm([x.lesson.title, x.lesson.instructor, x.course.name, x.course.arabicName, x.lesson.challenge, ...x.lesson.takeaways].join(" ")),
}));

function find(query: string) {
  const q = norm(query);
  if (!q) return INDEX;
  const whole = variants(q);
  const tokens = q.split(/\s+/).map(variants);
  const hit = (text: string) => whole.some((v) => text.includes(v)) || tokens.every((t) => t.some((v) => text.includes(v)));
  // اللي الكلمة في عنوانه يظهر الأول
  return INDEX.filter((x) => hit(x.hay)).sort((a, b) => Number(hit(b.title)) - Number(hit(a.title)));
}

const HINTS = ["كروما", "كي فريم", "تلوين", "صوت", "ريلز"];

export default function SearchModal({ initialTab, onClose, onOpen }: { initialTab: SearchTab; onClose: () => void; onOpen: (course: Course, lesson: Lesson) => void }) {
  const { bookmarks, completed } = useStore();
  const [tab, setTab] = useState<SearchTab>(initialTab);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);

  const found = useMemo(() => find(query), [query]);
  const results = tab === "saved" ? found.filter((x) => bookmarks.includes(x.lesson.id)) : found;
  const q = norm(query);
  const apps = q && tab === "all" ? COURSES_DATA.filter((c) => norm(`${c.name} ${c.arabicName}`).includes(q)) : [];

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = Math.max(0, Math.min(results.length - 1, active + (e.key === "ArrowDown" ? 1 : -1)));
      setActive(next);
      list.current?.children[next]?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      onOpen(results[active].course, results[active].lesson);
    }
  };

  return (
    <Modal label="البحث في الدروس" onClose={onClose} className="max-w-2xl p-3 sm:p-5">
      <div className="flex items-center gap-2">
        <label className="relative block min-w-0 flex-1">
          <Search size={18} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-amber-300" />
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
              list.current?.scrollTo({ top: 0 });
            }}
            onKeyDown={onKey}
            placeholder="عنوان درس، مهارة، أو اسم مدرب..."
            aria-label="ابحث في كل الدروس"
            className="field ps-11"
          />
        </label>
        <button type="button" onClick={onClose} className="icon-btn !h-11 !w-11" aria-label="إغلاق">
          <X size={18} />
        </button>
      </div>

      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
        {HINTS.map((h) => (
          <button key={h} type="button" onClick={() => { setQuery(h); setActive(0); }} className="tag min-h-9 shrink-0 cursor-pointer hover:border-amber-300/50 hover:text-white">
            {h}
          </button>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-b border-white/10">
        <div role="tablist" className="flex">
          {([["all", "كل الدروس"], ["saved", `دروسي المحفوظة (${bookmarks.length})`]] as const).map(([id, label]) => (
            <button key={id} role="tab" type="button" aria-selected={tab === id} onClick={() => { setTab(id); setActive(0); }} className={cn("min-h-11 border-b-2 px-3 font-display text-sm font-bold", tab === id ? "border-amber-300 text-white" : "border-transparent text-slate-500")}>
              {label}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500">{results.length} درس</span>
      </div>

      {apps.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {apps.map((c) => {
            const first = INDEX.find((x) => x.course.id === c.id)!;
            return (
              <button key={c.id} type="button" onClick={() => onOpen(c, first.lesson)} className="btn-ghost !px-3 !py-1.5 text-xs">
                <AppLogo3D appId={c.id} size={24} /> <bdi>{c.name}</bdi>
              </button>
            );
          })}
        </div>
      )}

      <ul ref={list} className="mt-2 h-[52dvh] space-y-1 overflow-y-auto">
        {results.map(({ course, lesson }, i) => (
          <li key={lesson.id} className={cn("flex items-center gap-2 rounded-2xl border p-1.5", i === active ? "border-amber-300/40 bg-amber-300/[0.07]" : "border-transparent")}>
            <button type="button" onClick={() => onOpen(course, lesson)} onMouseMove={() => setActive(i)} className="flex min-w-0 flex-1 items-center gap-3 p-1 text-start">
              <AppLogo3D appId={course.id} size={36} />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-sm font-semibold leading-6 text-white">{lesson.title}</span>
                <span className="block truncate text-[11px] text-slate-500">
                  <bdi>{course.name}</bdi> · <bdi>{lesson.instructor}</bdi> · <bdi dir="ltr">{lesson.duration}</bdi>
                  {completed.has(lesson.id) && <span className="text-emerald-400"> · ✓ مكتمل</span>}
                </span>
              </span>
            </button>
            <BookmarkButton lessonId={lesson.id} compact />
          </li>
        ))}
        {!results.length && (
          <li className="px-4 py-12 text-center text-sm text-slate-500">
            {tab === "saved" && !bookmarks.length ? (
              <>
                <Bookmark className="mx-auto mb-2" size={28} />
                لسه ما حفظتش دروس. اضغط «حفظ للمراجعة» على أي درس.
              </>
            ) : (
              "مفيش نتائج. جرّب كلمة تانية."
            )}
          </li>
        )}
      </ul>
    </Modal>
  );
}

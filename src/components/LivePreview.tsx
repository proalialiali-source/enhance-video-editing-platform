import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Play } from "lucide-react";
import { lessonsOf, type Course, type Lesson } from "../data/courses";
import { brandOf } from "../data/appBrands";
import { progressOf } from "../lib/store";
import { cn } from "../utils/cn";

const TOOLS = [
  { id: "cut", icon: "✂️", label: "قص" },
  { id: "fx", icon: "✨", label: "مؤثرات" },
  { id: "audio", icon: "🎵", label: "صوت" },
  { id: "color", icon: "🎨", label: "ألوان" },
] as const;
type Tool = (typeof TOOLS)[number]["id"];

const thumb = (videoId: string) => `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

/** عدّاد تايم كود حي (يكتب في الـ DOM مباشرة بدون إعادة رندر) */
function Timecode({ running }: { running: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const frames = useRef(8 * 24 + 14);

  useEffect(() => {
    if (!running || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      frames.current += Math.round(((now - last) / 1000) * 24);
      last = now;
      const f = frames.current;
      const s = Math.floor(f / 24);
      const p = (n: number) => String(n).padStart(2, "0");
      if (ref.current) ref.current.textContent = `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}:${p(f % 24)}`;
    }, 83);
    return () => window.clearInterval(id);
  }, [running]);

  return <span ref={ref}>00:00:08:14</span>;
}

function Screen({ lesson, tool, running, onPlay }: { lesson: Lesson; tool: Tool | null; running: boolean; onPlay: () => void }) {
  const [failed, setFailed] = useState<string | null>(null);

  return (
    <button type="button" onClick={onPlay} className={cn("sp-screen", tool && `sp-tool-${tool}`)} aria-label={`تشغيل الدرس: ${lesson.title}`}>
      {failed !== lesson.videoId && <img src={thumb(lesson.videoId)} alt="" onError={() => setFailed(lesson.videoId)} draggable={false} />}
      <span className="sp-vignette" />
      {tool === "fx" && <span className="sp-leak" />}
      {tool === "cut" && (
        <span className="sp-cut">
          <span>✂️</span>
        </span>
      )}
      <span className="sp-hud" dir="ltr">
        <span className="sp-badge">
          <i /> REC • 4K 60FPS
        </span>
        <span className="sp-badge">
          <Timecode running={running} />
        </span>
      </span>
      <span className="sp-play">
        <Play size={22} fill="currentColor" />
      </span>
      {tool === "audio" && (
        <span className="sp-eq" dir="ltr">
          {Array.from({ length: 24 }, (_, i) => (
            <i key={i} style={{ animationDelay: `${-((i * 0.37) % 1.1)}s` }} />
          ))}
        </span>
      )}
      <span className="sp-title">{lesson.title}</span>
    </button>
  );
}

function Tools({ tool, onPick }: { tool: Tool | null; onPick: (t: Tool | null) => void }) {
  return (
    <div className="sp-tools" role="group" aria-label="أدوات المعاينة">
      {TOOLS.map((t) => (
        <button key={t.id} type="button" aria-pressed={tool === t.id} onClick={() => onPick(tool === t.id ? null : t.id)}>
          <span aria-hidden>{t.icon}</span>
          {t.label}
        </button>
      ))}
    </div>
  );
}

function Timeline({ course, completed, current, tool }: { course: Course; completed: Set<string>; current: Lesson; tool: Tool | null }) {
  const lessons = lessonsOf(course);
  const { pct, done, total } = progressOf(course, completed);

  return (
    <div className="sp-timeline" dir="ltr" aria-hidden>
      <div className="sp-tracks">
        <div className="sp-track">
          <span className="sp-label">
            <b>V1</b> الفيديو
          </span>
          <span className="sp-lane">
            {lessons.map((l) => (
              <span key={l.id} className={cn("sp-clip sp-clip-v", completed.has(l.id) && "done", l.id === current.id && "current")} />
            ))}
          </span>
        </div>
        <div className="sp-track">
          <span className="sp-label">
            <b>FX</b> المؤثرات
          </span>
          <span className={cn("sp-lane", tool === "fx" && "lit")}>
            {[12, 22, 8, 26, 14, 18].map((flex, i) => (
              <span key={i} className={i % 2 ? "sp-clip sp-clip-fx" : "sp-gap"} style={{ flex }} />
            ))}
          </span>
        </div>
        <div className="sp-track">
          <span className="sp-label">
            <b>A1</b> المسار الصوتي
          </span>
          <span className={cn("sp-lane sp-wave", tool === "audio" && "lit")}>
            {Array.from({ length: 36 }, (_, i) => (
              <i key={i} style={{ height: `${35 + ((i * 53) % 61)}%`, animationDelay: `${-((i * 0.23) % 1.2)}s` }} />
            ))}
          </span>
        </div>
        <div className="sp-head-area">
          <div className="sp-head">
            <span />
          </div>
        </div>
      </div>
      <p className="sp-render">
        <span dir="rtl">
          {done}/{total} دروس
        </span>
        <span dir="rtl">{pct}% مكتمل</span>
      </p>
    </div>
  );
}

export default function LivePreview({ course, lesson, completed, onPlay }: { course: Course; lesson: Lesson; completed: Set<string>; onPlay: () => void }) {
  const [tool, setTool] = useState<Tool | null>(null);
  const [visible, setVisible] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const brand = brandOf(course.id);
  const mobile = course.platform === "mobile";

  // إيقاف الحركة لما المعاينة تخرج من الشاشة
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  const screen = <Screen lesson={lesson} tool={tool} running={visible} onPlay={onPlay} />;
  const timeline = <Timeline course={course} completed={completed} current={lesson} tool={tool} />;

  return (
    <div ref={root} className={cn("studio-preview", !visible && "sp-offscreen")} style={{ "--a": brand.accent, "--a2": brand.accent2 } as CSSProperties}>
      {mobile ? (
        <div className="sp-phone">
          <div className="sp-phone-screen">
            <div className="sp-status" dir="ltr" aria-hidden>
              <span>9:41</span>
              <span className="sp-island" />
              <span className="sp-battery" />
            </div>
            <div className="sp-appbar" dir="ltr" aria-hidden>
              <span>✕</span>
              <span className="sp-appname">{course.name}</span>
              <span className="sp-export">تصدير</span>
            </div>
            {screen}
            <Tools tool={tool} onPick={setTool} />
            {timeline}
            <span className="sp-homebar" aria-hidden />
          </div>
        </div>
      ) : (
        <div className="sp-window">
          <div className="sp-titlebar" dir="ltr" aria-hidden>
            <span className="sp-lights">
              <i />
              <i />
              <i />
            </span>
            <span className="sp-appname">{course.name}</span>
            <span className="sp-export">تصدير</span>
          </div>
          <div className="sp-workspace" dir="ltr">
            <div className="sp-bin" aria-hidden>
              <small>الملفات</small>
              {lessonsOf(course)
                .slice(0, 3)
                .map((l) => (
                  <span key={l.id} className={cn(l.id === lesson.id && "on")} style={{ backgroundImage: `url(${thumb(l.videoId)})` }} />
                ))}
            </div>
            <div className="min-w-0" dir="rtl">
              {screen}
            </div>
            <div className="sp-meters" aria-hidden>
              <span className="sp-vu">
                <i />
                <i />
              </span>
              <span className="sp-wheel" />
              <span className="sp-wheel" />
            </div>
          </div>
          <Tools tool={tool} onPick={setTool} />
          {timeline}
        </div>
      )}
    </div>
  );
}

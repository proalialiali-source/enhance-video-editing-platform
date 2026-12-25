import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { lockScroll } from "../lib/scrollLock";
import { cn } from "../utils/cn";
import { createEngine, type FrameInfo, type IntroEngine } from "./intro/engine";
import type { PartId } from "./intro/builders";

export type IntroDestination = "home" | "toolkit" | "certificates";

const LINKS: { label: string; to: IntroDestination; param?: string }[] = [
  { label: "المسارات", to: "home" },
  { label: "التقنيات", to: "toolkit", param: "glossary" },
  { label: "الأدوات", to: "toolkit" },
  { label: "الشهادات", to: "certificates" },
];

const CALLOUTS: { id: PartId; side: "l" | "r"; title: string; text: string }[] = [
  { id: "cap", side: "l", title: "القص والإيقاع", text: "تحكم دقيق في التايم لاين والـ Speed Ramp" },
  { id: "stem", side: "r", title: "التحريك والـ Keyframes", text: "موشن جرافيك وانتقالات سينمائية سلسة" },
  { id: "housing", side: "l", title: "التلوين السينمائي", text: "تصحيح ألوان وـ LUTs بجودة الأفلام" },
  { id: "spring", side: "r", title: "هندسة الصوت", text: "مؤثرات SFX وميكساج نقي واحترافي" },
  { id: "base", side: "r", title: "التصدير والأساسيات", text: "أعلى جودة 4K لكل منصات السوشيال" },
];

export default function Intro({
  onLeave,
  onDone,
}: {
  onLeave: (to?: IntroDestination, param?: string) => void;
  onDone: () => void;
}) {
  const [act, setAct] = useState(0);
  const [phase, setPhase] = useState<"play" | "fade" | "out">("play");
  const [failed, setFailed] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const engine = useRef<IntroEngine | null>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const callouts = useRef<HTMLDivElement>(null);
  const actRef = useRef(0);
  const lock = useRef(0);
  const touch = useRef(0);
  const timers = useRef<number[]>([]);
  const exiting = useRef(false);
  actRef.current = act;

  const finish = useCallback(
    (to?: IntroDestination, param?: string) => {
      if (exiting.current) return;
      exiting.current = true;
      // إظلام سينمائي، ثم كشف المنصة من تحته
      setPhase("fade");
      timers.current.push(
        window.setTimeout(() => {
          onLeave(to, param);
          setPhase("out");
          timers.current.push(window.setTimeout(onDone, 700));
        }, 550),
      );
    },
    [onLeave, onDone],
  );

  const goTo = useCallback((n: number) => {
    const next = Math.max(0, Math.min(3, n));
    if (engine.current) engine.current.goTo(next);
    else setAct(next);
  }, []);

  const step = useCallback(
    (d: number) => {
      const now = performance.now();
      if (now - lock.current < 800) return;
      lock.current = now;
      goTo(actRef.current + d);
    },
    [goTo],
  );

  /* رسم خطوط الشرح مباشرة على الـ DOM بدون إعادة رندر كل إطار */
  const onFrame = useCallback(({ progress: p, explode, anchors }: FrameInfo) => {
    if (progress.current) progress.current.style.transform = `scaleX(${p})`;
    const root = callouts.current;
    if (!root) return;
    const alpha = Math.max(0, Math.min(1, (explode - 0.55) / 0.4));
    root.style.opacity = String(alpha);
    const w = root.clientWidth;
    for (const c of CALLOUTS) {
      const a = anchors[c.id];
      const label = root.querySelector<HTMLElement>(`[data-label="${c.id}"]`);
      const path = root.querySelector<SVGPathElement>(`[data-line="${c.id}"]`);
      const dot = root.querySelector<SVGGElement>(`[data-dot="${c.id}"]`);
      if (!a || !label || !path || !dot) continue;
      const lw = label.offsetWidth;
      const x = c.side === "l" ? Math.max(24, Math.min(w * 0.06, a.x - lw - 90)) : Math.min(w * 0.65 - lw, a.x + w * 0.075);
      const y = a.y - 14;
      label.style.transform = `translate3d(${x}px, ${y - 12}px, 0)`;
      const start = c.side === "l" ? x + lw + 10 : x - 10;
      const elbow = c.side === "l" ? Math.max(start, a.x - 40) : Math.min(start, a.x + 40);
      path.setAttribute("d", `M${start} ${y} L${elbow} ${y} L${a.x} ${a.y}`);
      dot.setAttribute("transform", `translate(${a.x} ${a.y})`);
    }
  }, []);

  useEffect(() => {
    const unlock = lockScroll();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    try {
      engine.current = createEngine(stage.current!, { reduced, onAct: setAct, onFrame });
    } catch (error) {
      console.warn("WebGL غير متاح", error);
      setFailed(true);
      setAct(3);
    }
    return () => {
      engine.current?.dispose();
      engine.current = null;
      timers.current.forEach(clearTimeout);
      timers.current = [];
      exiting.current = false;
      unlock();
    };
  }, [onFrame]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
      else if (e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "PageDown") step(1);
      else if (e.key === "ArrowUp" || e.key === "ArrowRight" || e.key === "PageUp") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finish, step]);

  return createPortal(
    <div
      className={cn("intro", phase === "out" && "intro-out")}
      role="dialog"
      aria-modal="true"
      aria-label="التتر الافتتاحي"
      onWheel={(e) => Math.abs(e.deltaY) > 12 && step(e.deltaY > 0 ? 1 : -1)}
      onClick={(e) => !(e.target as HTMLElement).closest("button") && step(1)}
      onTouchStart={(e) => (touch.current = e.touches[0].clientY)}
      onTouchEnd={(e) => {
        const d = touch.current - e.changedTouches[0].clientY;
        if (Math.abs(d) > 45) step(d > 0 ? 1 : -1);
      }}
    >
      <div ref={stage} className="intro-stage" aria-hidden />
      <div className="intro-beams" aria-hidden />

      {act === 0 && (
        <section key="a1" className="intro-copy copy-1">
          <span className="intro-eyebrow">01 // أكاديمية المونتاج الاحترافي</span>
          <h1>الدقة في كل كادر</h1>
          <p>من أول قصّة في التايم لاين لحد الإخراج السينمائي الكامل على الموبايل والكمبيوتر.</p>
          <button type="button" className="intro-cta" onClick={() => finish("home")}>
            استكشف المسارات <span aria-hidden>←</span>
          </button>
        </section>
      )}

      {act === 1 && (
        <div key="a2" className="intro-layer">
          <section className="intro-copy copy-2">
            <span className="intro-eyebrow">02 // كسر المألوف</span>
            <h1>اكسر المألوف في المونتاج</h1>
          </section>
          <aside className="intro-copy copy-2b">
            <span className="intro-eyebrow">إيقاع وتوقيت</span>
            <p>كل اختصار وحركة بتصنع فرق في إحساس المشاهد.</p>
          </aside>
        </div>
      )}

      {act === 2 && (
        <div key="a3" className="intro-layer">
          <div ref={callouts} className="callouts" style={{ opacity: 0 }}>
            <svg aria-hidden>
              {CALLOUTS.map((c) => (
                <g key={c.id}>
                  <path data-line={c.id} />
                  <g data-dot={c.id}>
                    <circle r="8" className="halo" />
                    <circle r="3" />
                  </g>
                </g>
              ))}
            </svg>
            {CALLOUTS.map((c) => (
              <div key={c.id} data-label={c.id} className={cn("callout-label", c.side === "l" && "left")}>
                <b>{c.title}</b>
                <span>{c.text}</span>
              </div>
            ))}
          </div>
          <ul className="callout-stack">
            {CALLOUTS.map((c) => (
              <li key={c.id}>
                <b>{c.title}</b>
                <span>{c.text}</span>
              </li>
            ))}
          </ul>
          <section className="intro-copy copy-3">
            <span className="intro-eyebrow">03 // تقنية المونتاج</span>
            <h1>مبني من الداخل للاحتراف</h1>
            <p>خمس طبقات مهارة بتشتغل مع بعض في كل فيديو بتطلّعه.</p>
            <button type="button" className="intro-cta" onClick={() => finish("toolkit")}>
              تعرّف على الأدوات <span aria-hidden>←</span>
            </button>
          </section>
        </div>
      )}

      {act === 3 && (
        <section key="a4" className={cn("intro-copy copy-4", failed && "no-webgl")}>
          <span className="intro-eyebrow">04 // المرحلة الأخيرة</span>
          <h1>صُمّم لإحساس مختلف</h1>
          <p>خلّي كل كادر وكل فيديو يحمل بصمتك الخاصة.</p>
          <button type="button" className="intro-cta glow" onClick={() => finish()}>
            ابدأ رحلتك الآن <span aria-hidden>←</span>
          </button>
        </section>
      )}

      <header className="intro-top" dir="ltr">
        <span className="intro-logo" aria-label="استوديو المونتاج">
          <svg viewBox="0 0 32 24" aria-hidden>
            <path d="M2 2 L14 12 L2 22 L2 16 L7 12 L2 8 Z" />
            <path d="M15 2 L30 12 L15 22 L15 16 L21 12 L15 8 Z" />
          </svg>
        </span>
        <nav dir="rtl" aria-label="روابط التتر">
          {LINKS.map((l) => (
            <button key={l.label} type="button" onClick={() => finish(l.to, l.param)}>
              {l.label}
            </button>
          ))}
        </nav>
        <button type="button" dir="rtl" className="intro-skip" autoFocus onClick={() => finish()}>
          تخطي التتر <span aria-hidden>⏭</span>
        </button>
      </header>

      <footer className="intro-bottom" dir="ltr">
        <div className="intro-scenes">
          {["01", "02", "03", "04"].map((n, i) => (
            <button key={n} type="button" aria-label={`المشهد ${i + 1}`} aria-current={act === i} onClick={() => goTo(i)}>
              {n}
            </button>
          ))}
        </div>
        <div className="intro-hairline">
          <span ref={progress} />
        </div>
      </footer>

      <div className={cn("intro-veil", phase !== "play" && "on")} aria-hidden />
    </div>,
    document.body,
  );
}

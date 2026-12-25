import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { brandOf } from "../data/appBrands";
import { cn } from "../utils/cn";

/** مسارا علامة الشريط المتشابك (كاب كات) */
const RIBBON = ["M82 69 L19 38 V35 Q19 27 28 27 H55 Q63 27 63 35 V40", "M82 31 L19 62 V65 Q19 73 28 73 H55 Q63 73 63 65 V60"];

const ADOBE_FONT = "'Source Sans 3', 'Segoe UI', Helvetica, Arial, sans-serif";

const adobe = (text: string, color: string) => (
  <>
    <rect x="7" y="7" width="86" height="86" rx="20" fill="none" stroke={color} strokeWidth="3.5" />
    <text x="50" y="67" textAnchor="middle" fill={color} fontFamily={ADOBE_FONT} fontWeight="800" fontSize="48" letterSpacing="-1">
      {text}
    </text>
  </>
);

function emblem(appId: string, uid: string): ReactNode {
  const g = `${uid}-g`;
  const url = `url(#${g})`;
  const gradient = (stops: string[]) => (
    <defs>
      <linearGradient id={g} x1="10" y1="10" x2="90" y2="90" gradientUnits="userSpaceOnUse">
        {stops.map((c, i) => (
          <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />
        ))}
      </linearGradient>
    </defs>
  );

  switch (appId) {
    case "capcut":
    case "capcutpc":
      return (
        <>
          {gradient(appId === "capcut" ? ["#ffffff", "#ffffff", "#e0f2fe"] : ["#fffbeb", "#d6d3e8", "#a78bfa", "#67e8f9"])}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {RIBBON.map((d) => (
              <path key={d} d={d} stroke={appId === "capcut" ? "#38BDF8" : "#A78BFA"} strokeWidth="13" opacity="0.22" />
            ))}
            {RIBBON.map((d) => (
              <path key={d} d={d} stroke={url} strokeWidth="7.5" />
            ))}
          </g>
        </>
      );
    case "alight":
      return (
        <>
          {gradient(["#6ee7b7", "#10B981", "#06B6D4"])}
          <g fill="none" stroke={url} strokeLinecap="round">
            <circle cx="50" cy="50" r="33" strokeWidth="12" strokeDasharray="150 58" opacity="0.2" />
            <circle className="logo3d-spin" cx="50" cy="50" r="33" strokeWidth="7" strokeDasharray="150 58" />
            <circle className="logo3d-spin logo3d-spin-rev" cx="50" cy="50" r="21" strokeWidth="6.5" strokeDasharray="92 40" />
            <circle className="logo3d-spin" cx="50" cy="50" r="10" strokeWidth="5" strokeDasharray="40 23" />
          </g>
          <circle cx="50" cy="50" r="3.5" fill="#d1fae5" />
        </>
      );
    case "vn":
      return (
        <g fill="#fff">
          <path d="M9 31 H23 L31.5 55 L40 31 H53 L38 70 H25 Z" />
          <path d="M54 70 V31 H66 L79 52 V31 H91 V70 H80 L66 48 V70 Z" />
          <path d="M9 76 H62 L58 81 H14 Z" opacity="0.45" />
        </g>
      );
    case "inshot":
      return (
        <g fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
          {/* أقواس إطار الكاميرا */}
          <path d="M19 34 V27 Q19 19 27 19 H34 M66 19 H73 Q81 19 81 27 V34 M81 66 V73 Q81 81 73 81 H66 M34 81 H27 Q19 81 19 73 V66" strokeWidth="6.5" />
          {/* فتحة العدسة */}
          <circle cx="50" cy="50" r="21" strokeWidth="5.5" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <path key={a} d="M50 29.5 L63 50" strokeWidth="3.2" transform={`rotate(${a} 50 50)`} />
          ))}
        </g>
      );
    case "kinemaster":
      return (
        <>
          {gradient(["#ff6b6b", "#EF4444", "#B91C1C"])}
          <circle cx="50" cy="50" r="39" fill={url} />
          <circle cx="50" cy="50" r="38" fill="none" stroke="#fecaca" strokeWidth="1.2" opacity="0.6" />
          <g className="logo3d-spin logo3d-orbit" fill="#fff">
            {[0, 1, 2, 3, 4].map((i) => {
              const a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
              return <circle key={i} cx={(50 + 29 * Math.cos(a)).toFixed(2)} cy={(50 + 29 * Math.sin(a)).toFixed(2)} r="5" />;
            })}
          </g>
          <path d="M39 34 H47 V46 L57 34 H67 L54 49 L68 66 H58 L47 52 V66 H39 Z" fill="#fff" />
        </>
      );
    case "premiere":
      return adobe("Pr", "#9999FF");
    case "ae":
      return adobe("Ae", "#CF96FD");
    case "davinci":
      return (
        <>
          {[
            [0, "#3B82F6"],
            [120, "#EF4444"],
            [240, "#22C55E"],
          ].map(([angle, color]) => (
            <g key={angle} transform={`rotate(${angle} 50 52)`}>
              <path d="M50 50 C37 46 28 34 33 22 C39 8 61 8 67 22 C72 34 63 46 50 50 Z" fill={color as string} />
              <path d="M39 22 C43 14 55 13 60 19" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
            </g>
          ))}
          <circle cx="50" cy="52" r="9" fill="#fff" opacity="0.3" />
          <circle cx="50" cy="52" r="5.5" fill="#fff" />
        </>
      );
    case "filmora":
      return (
        <>
          {gradient(["#99f6e4", "#2DD4BF", "#0EA5E9"])}
          <path d="M34 17 H52 L85 50 L52 83 H34 L67 50 Z" fill={url} />
          <path d="M15 50 L34 31 L53 50 L34 69 Z" fill={url} opacity="0.95" />
          <path d="M34 31 L53 50 H15 Z" fill="#fff" opacity="0.28" />
        </>
      );
    default:
      return <path d="M36 28 L74 50 L36 72 Z" fill="#fff" />;
  }
}

const DEPTH = [6, 5, 4, 3, 2, 1];

export default function AppLogo3D({ appId, size = 48, className }: { appId: string; size?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const brand = brandOf(appId);
  const Device = appId === "capcut" ? Smartphone : appId === "capcutpc" ? Monitor : null;

  // ميل تفاعلي ناحية الماوس — على الأيقونة أو أقرب منطقة data-tilt-zone (بدون إعادة رندر)
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const zone = el.closest<HTMLElement>("[data-tilt-zone]") ?? el;
    let frame = 0;
    const set = (x: number, y: number, s: number) => {
      el.style.setProperty("--ry", `${x}deg`);
      el.style.setProperty("--rx", `${y}deg`);
      el.style.setProperty("--zoom", String(s));
    };
    const clamp = (n: number) => Math.max(-1, Math.min(1, n));
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = clamp((e.clientX - (r.left + r.width / 2)) / r.width);
        const y = clamp((e.clientY - (r.top + r.height / 2)) / r.height);
        set(x * 26, -y * 22, 1.07);
      });
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      ["--ry", "--rx", "--zoom"].forEach((p) => el.style.removeProperty(p));
    };
    zone.addEventListener("pointermove", move);
    zone.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      zone.removeEventListener("pointermove", move);
      zone.removeEventListener("pointerleave", leave);
    };
  }, []);

  // كل أيقونة تطفو بتوقيت مختلف
  const seed = [...appId].reduce((n, c) => n + c.charCodeAt(0), 0);

  return (
    <span
      ref={ref}
      dir="ltr"
      aria-hidden
      className={cn("logo3d", className)}
      style={
        {
          "--s": `${size}px`,
          "--accent": brand.accent,
          "--face": brand.face,
          "--edge": brand.edge,
          "--rim": brand.rim,
          "--delay": `${-(seed % 50) / 10}s`,
        } as CSSProperties
      }
    >
      <span className="logo3d-halo" />
      <span className="logo3d-float">
        <span className="logo3d-tilt">
          {DEPTH.map((d) => (
            <span key={d} className={cn("logo3d-slab", d === 6 && "logo3d-back")} style={{ "--z": d } as CSSProperties} />
          ))}
          <span className="logo3d-face">
            <svg viewBox="0 0 100 100" width="100%" height="100%" focusable="false">
              {emblem(appId, uid)}
            </svg>
            <span className="logo3d-shine" />
          </span>
          {Device && (
            <span className="logo3d-badge">
              <Device strokeWidth={2.6} />
            </span>
          )}
        </span>
      </span>
    </span>
  );
}

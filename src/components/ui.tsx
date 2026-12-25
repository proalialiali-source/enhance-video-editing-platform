import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Check, Copy } from "lucide-react";
import { cn } from "../utils/cn";
import { lockScroll } from "../lib/scrollLock";

export function ProgressBar({ value, color = "#EA580C", color2 = "#FCD34D", className }: { value: number; color?: string; color2?: string; className?: string }) {
  return (
    <div
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-white/8", className)}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full transition-[width] duration-700 ease-out"
        style={{ width: `${value}%`, background: `linear-gradient(to left, ${color}, ${color2})` }}
      />
    </div>
  );
}

/** مسطرة التايم لاين مع رأس تشغيل متحرك */
export function TimelineRuler({ className }: { className?: string }) {
  return (
    <div dir="ltr" aria-hidden className={cn("relative h-5 w-full overflow-hidden", className)}>
      <div className="ruler absolute inset-0" />
      <div className="playhead absolute inset-y-0">
        <span className="absolute -top-px -left-[5px] h-0 w-0 border-x-[5px] border-t-[7px] border-x-transparent border-t-amber-400" />
        <span className="absolute inset-y-0 -left-px w-[2px] bg-amber-400 shadow-[0_0_10px_#f59e0b]" />
      </div>
    </div>
  );
}

export function Confetti({ burst }: { burst: number }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!burst) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 1800);
    return () => clearTimeout(t);
  }, [burst]);
  if (!visible) return null;
  const colors = ["#EA580C", "#F59E0B", "#FCD34D", "#FB8F7A", "#FFFBEB"];
  return createPortal(
    <div key={burst} className="pointer-events-none fixed inset-0 z-[90] overflow-hidden" aria-hidden>
      {Array.from({ length: 70 }, (_, i) => {
        const angle = (i / 70) * Math.PI * 2 + Math.random();
        const dist = 120 + Math.random() * 320;
        return (
          <span
            key={i}
            className="confetti"
            style={
              {
                background: colors[i % colors.length],
                "--x": `${Math.cos(angle) * dist}px`,
                "--y": `${Math.sin(angle) * dist}px`,
                "--r": `${Math.random() * 720 - 360}deg`,
                width: i % 3 ? 7 : 3,
                height: i % 3 ? 11 : 16,
              } as CSSProperties
            }
          />
        );
      })}
    </div>,
    document.body,
  );
}

export function Modal({ children, onClose, className, label }: { children: ReactNode; onClose?: () => void; className?: string; label: string }) {
  useEffect(() => {
    const unlock = lockScroll();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => {
      unlock();
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);
  return createPortal(
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-black/75 backdrop-blur-md anim-fade">
      <div className="flex min-h-full items-center justify-center p-3 sm:p-6" onClick={(e) => e.target === e.currentTarget && onClose?.()}>
        <div role="dialog" aria-modal="true" aria-label={label} className={cn("relative w-full rounded-3xl border border-white/10 bg-[#19120d] shadow-2xl anim-pop", className)}>
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const t = document.createElement("textarea");
    t.value = text;
    document.body.appendChild(t);
    t.select();
    const ok = document.execCommand("copy");
    t.remove();
    return ok;
  }
}

export function CopyButton({ text, label, className }: { text: string; label: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={cn("btn-ghost", className)}
      onClick={async () => {
        if (await copyText(text)) {
          setDone(true);
          setTimeout(() => setDone(false), 1800);
        }
      }}
    >
      {done ? <Check size={17} className="text-emerald-400" /> : <Copy size={17} />}
      {done ? "تم النسخ!" : label}
    </button>
  );
}

export function Chips<T extends string>({ items, value, onChange }: { items: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="no-scrollbar flex max-w-full gap-2 overflow-x-auto pb-1">
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          aria-pressed={value === it.id}
          onClick={() => onChange(it.id)}
          className={cn(
            "shrink-0 rounded-full border px-4 py-2 font-display text-sm font-bold transition-all duration-300",
            value === it.id
              ? "border-violet-400/60 bg-violet-500/20 text-white shadow-[0_0_20px_-6px_#ea580c]"
              : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25 hover:text-white",
          )}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

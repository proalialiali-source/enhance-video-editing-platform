import { Bookmark, BookmarkCheck } from "lucide-react";
import { useStore } from "../lib/store";
import { cn } from "../utils/cn";

export default function BookmarkButton({ lessonId, compact, className }: { lessonId: string; compact?: boolean; className?: string }) {
  const { bookmarks, toggleBookmark } = useStore();
  const saved = bookmarks.includes(lessonId);
  const label = saved ? "محفوظ للمراجعة" : "حفظ للمراجعة";
  const Icon = saved ? BookmarkCheck : Bookmark;
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={compact ? label : undefined}
      title={label}
      onClick={() => toggleBookmark(lessonId)}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border font-display text-xs font-bold transition active:scale-95",
        compact ? "h-11 w-11" : "min-h-11 px-4",
        saved ? "border-amber-300/60 bg-amber-300/15 text-amber-200" : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-amber-300/40 hover:text-white",
        className,
      )}
    >
      <Icon size={17} />
      {!compact && label}
    </button>
  );
}

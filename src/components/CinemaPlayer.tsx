import { useEffect, useState } from "react";
import { Clock, CloudOff, Play, UserRound } from "lucide-react";
import type { Course, Lesson } from "../data/courses";

function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return online;
}

/**
 * واجهة «اضغط للتشغيل»: صورة مصغرة داكنة، والـ iframe ما يتحمّلش إلا بعد الضغط.
 * مرّر key={lesson.id} علشان الحالة ترجع مع كل درس.
 */
export default function CinemaPlayer({ lesson, course }: { lesson: Lesson; course: Course }) {
  const online = useOnline();
  const [playing, setPlaying] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [thumb, setThumb] = useState<"hqdefault" | "mqdefault" | null>("hqdefault");
  const fallback = () => setThumb((t) => (t === "hqdefault" ? "mqdefault" : null));

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-[#0d0907]">
      {!online || !lesson.videoId ? (
        <div className="absolute inset-0 grid place-items-center px-6 text-center">
          <div>
            <CloudOff className="mx-auto mb-3 text-slate-500" size={36} />
            <p className="font-display font-bold text-white">{online ? "الفيديو قيد الإضافة" : "مفيش اتصال بالإنترنت"}</p>
            <p className="mt-1 text-sm text-slate-400">تقدر تقرأ ملخص الدرس وتطبّق التحدي لحد ما الفيديو يتاح.</p>
          </div>
        </div>
      ) : playing ? (
        <>
          <div className="absolute inset-0 grid place-items-center">
            <span className="h-11 w-11 animate-spin rounded-full border-2 border-white/10" style={{ borderTopColor: "#fcd34d" }} />
          </div>
          <iframe
            className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
            style={{ colorScheme: "normal" }}
            onLoad={() => setLoaded(true)}
            src={`https://www.youtube-nocookie.com/embed/${lesson.videoId}?autoplay=1&rel=0&modestbranding=1`}
            title={lesson.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </>
      ) : (
        <button type="button" onClick={() => setPlaying(true)} aria-label={`تشغيل الدرس: ${lesson.title}`} className="group absolute inset-0 block h-full w-full">
          {thumb && (
            <img
              src={`https://img.youtube.com/vi/${lesson.videoId}/${thumb}.jpg`}
              alt=""
              className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
              onError={fallback}
              // يوتيوب بيرجع صورة رمادية 120px لو المقاس مش متاح
              onLoad={(e) => e.currentTarget.naturalWidth <= 120 && fallback()}
            />
          )}
          <span aria-hidden className="absolute inset-0 bg-[radial-gradient(75%_75%_at_50%_45%,transparent_35%,rgb(13_9_7/0.75)),linear-gradient(to_top,rgb(13_9_7/0.85),transparent_45%)]" />
          <span aria-hidden className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gradient-to-br from-amber-100 via-amber-300 to-amber-500 text-[#241205] shadow-[0_0_0_8px_rgb(252_211_77/0.18),0_0_50px_#f59e0b] transition-transform duration-300 group-hover:scale-110 sm:h-20 sm:w-20">
            <Play size={30} fill="currentColor" className="translate-x-0.5" />
          </span>
          <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 text-xs font-bold text-white">
            <span className="flex min-w-0 items-center gap-1.5 rounded-full bg-black/65 px-3 py-1.5">
              <UserRound size={13} className="shrink-0" />
              <bdi className="truncate">{lesson.instructor}</bdi>
            </span>
            <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-black/65 px-3 py-1.5">
              <Clock size={13} /> <bdi dir="ltr">{lesson.duration}</bdi>
            </span>
          </span>
          <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: `linear-gradient(to left, ${course.color}, ${course.color2})` }} />
        </button>
      )}
    </div>
  );
}

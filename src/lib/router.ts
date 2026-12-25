import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

export type View = "home" | "course" | "toolkit" | "certificates";
export interface Route {
  view: View;
  param?: string;
  sub?: string;
}
export type Navigate = (view: View, param?: string, sub?: string) => void;

const parse = (): Route => {
  const [view, param, sub] = window.location.hash.replace(/^#\/?/, "").split("/");
  const v = (["home", "course", "toolkit", "certificates"] as const).find((x) => x === view) ?? "home";
  return { view: v, param, sub };
};

/** موجّه بسيط بالـ hash مع انتقال خروج/دخول ناعم (يدعم زر الرجوع) */
export function useRouter() {
  const [route, setRoute] = useState<Route>(parse);
  const [leaving, setLeaving] = useState(false);
  const timer = useRef<number>(0);

  const current = useRef(route);
  current.current = route;

  useEffect(() => {
    const onHash = () => {
      window.clearTimeout(timer.current);
      const next = parse();
      const prev = current.current;
      // تغيير التبويب داخل نفس الصفحة لا يحتاج انتقال كامل
      if (next.view === prev.view && (next.view !== "course" || next.param === prev.param)) {
        setRoute(next);
        setLeaving(false);
        return;
      }
      const apply = () => {
        setRoute(next);
        setLeaving(false);
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      };
      // مزج سينمائي حقيقي بين المشهدين عند دعم المتصفح
      const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
      if (doc.startViewTransition) {
        doc.startViewTransition(() => flushSync(apply));
        return;
      }
      setLeaving(true);
      timer.current = window.setTimeout(() => {
        setRoute(next);
        setLeaving(false);
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }, 320);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const navigate: Navigate = useCallback((view, param, sub) => {
    window.location.hash = "/" + [view, param, sub].filter(Boolean).join("/");
  }, []);

  return { route, leaving, navigate };
}

/** يحدّث الرابط الحالي من غير ما يضيف خطوة لسجل الرجوع */
export function replaceRoute(view: View, param?: string, sub?: string) {
  window.history.replaceState(null, "", "#/" + [view, param, sub].filter(Boolean).join("/"));
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

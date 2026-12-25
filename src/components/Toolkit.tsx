import { useState } from "react";
import { BookA, ExternalLink, FolderOpen, Keyboard, Search, Upload } from "lucide-react";
import { EXPORT_PRESETS, GLOSSARY, PRACTICE_PACK, RESOURCES, RESOURCE_CATEGORIES, SHORTCUTS, SHORTCUT_APPS } from "../data/toolkit";
import type { Navigate } from "../lib/router";
import { cn } from "../utils/cn";
import { norm } from "../utils/text";
import { Chips, CopyButton } from "./ui";

const TABS = [
  { id: "shortcuts", label: "اختصارات الكيبورد", icon: Keyboard },
  { id: "export", label: "إعدادات التصدير", icon: Upload },
  { id: "glossary", label: "قاموس المصطلحات", icon: BookA },
  { id: "resources", label: "مكتبة الموارد", icon: FolderOpen },
];

function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="relative block">
      <Search size={18} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-slate-500" />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="field ps-11" />
    </label>
  );
}

const Empty = () => <p className="card p-8 text-center text-slate-500">مفيش نتائج للبحث ده. جرّب كلمة تانية.</p>;

function Shortcuts({ initial }: { initial?: string }) {
  const [app, setApp] = useState(initial && SHORTCUTS[initial] ? initial : "premiere");
  const [q, setQ] = useState("");
  const [mac, setMac] = useState(false);
  const key = (k: string) => (mac ? ({ Ctrl: "⌘", Alt: "⌥", Shift: "⇧" }[k] ?? k) : k);
  const list = SHORTCUTS[app].filter((s) => !q || norm(s.label).includes(norm(q)) || norm(s.keys.join(" ")).includes(norm(q.replace(/\+/g, " "))));
  return (
    <div className="space-y-4">
      <Chips value={app} onChange={setApp} items={SHORTCUT_APPS.map((a) => ({ id: a.id, label: a.name }))} />
      <div className="flex gap-2">
        <div className="flex-1">
          <SearchBox value={q} onChange={setQ} placeholder="ابحث: قص، تصدير، Ctrl K..." />
        </div>
        <div dir="ltr" className="flex shrink-0 rounded-2xl border border-white/10 p-1 text-xs font-bold">
          {[false, true].map((m) => (
            <button key={String(m)} type="button" aria-pressed={mac === m} onClick={() => setMac(m)} className={cn("rounded-xl px-3 transition", mac === m ? "bg-violet-500/30 text-white" : "text-slate-500")}>
              {m ? "Mac" : "Win"}
            </button>
          ))}
        </div>
      </div>
      {list.length ? (
        <div key={app} className="card lux-table overflow-hidden anim-rise">
          <div className="flex justify-between border-b border-amber-300/30 px-4 py-3 font-display text-xs font-black text-amber-300 sm:px-6">
            <span>الأمر</span>
            <span>الاختصار</span>
          </div>
          <ul className="xl:grid xl:grid-cols-2 xl:gap-x-6">
            {list.map((s) => (
              <li key={s.label} className="lux-row flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
                <span className="text-sm leading-6 text-slate-200">{s.label}</span>
                <span dir="ltr" className="flex shrink-0 items-center gap-1.5">
                  {s.keys.map((k, i) => (
                    <span key={i} className="flex items-center gap-1.5">
                      {i > 0 && <span className="text-slate-500">+</span>}
                      <kbd className="keycap">{key(k)}</kbd>
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <Empty />
      )}
      <p className="text-xs text-slate-600">اختصارات الوضع الافتراضي، وقد تختلف قليلاً حسب الإصدار أو إعدادات لوحة المفاتيح.</p>
    </div>
  );
}

function ExportGuide({ initial }: { initial?: string }) {
  const [id, setId] = useState(EXPORT_PRESETS.some((p) => p.id === initial) ? initial! : "reels");
  const p = EXPORT_PRESETS.find((x) => x.id === id)!;
  const rows = [
    ["نسبة الأبعاد", p.ratioLabel],
    ["الدقة", p.resolution],
    ["معدل الإطارات FPS", p.fps],
    ["معدل البت Bitrate", p.bitrate],
    ["الترميز Codec", p.codec],
    ["الصوت", p.audio],
  ];
  const text = `إعدادات ${p.name}\n` + rows.map(([k, v]) => `${k}: ${v}`).join("\n");
  const [w, h] = p.ratio;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {EXPORT_PRESETS.map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)} className={cn("card p-4 text-center transition-all last:col-span-2 sm:last:col-span-1", x.id === id ? "border-cyan-400/70 bg-cyan-400/10 shadow-[0_0_30px_-12px_#fcd34d]" : "hover:border-white/25")}>
            <span className="block text-2xl">{x.icon}</span>
            <span className="mt-1 block font-display text-sm font-bold text-white">{x.name}</span>
          </button>
        ))}
      </div>
      <div key={id} className="card grid gap-6 p-5 anim-rise sm:p-7 md:grid-cols-[220px_1fr]">
        <div className="flex flex-col items-center justify-center">
          <div dir="ltr" className="relative grid place-items-center rounded-xl border-2 border-cyan-400/60 bg-gradient-to-br from-violet-500/20 to-cyan-500/10" style={{ width: w > h ? 200 : 126, aspectRatio: `${w} / ${h}` }}>
            <span className="absolute inset-[8%] rounded border border-dashed border-white/20" />
            <span className="font-mono text-lg font-bold text-white">{w}:{h}</span>
          </div>
          <span className="mt-2 text-xs text-slate-500">المنطقة المنقطة = المساحة الآمنة</span>
        </div>
        <div>
          <dl className="lux-table border-y border-amber-300/30">
            {rows.map(([k, v]) => (
              <div key={k} className="lux-row flex flex-col gap-0.5 px-3 py-3 sm:flex-row sm:justify-between sm:gap-4">
                <dt className="text-sm text-slate-500">{k}</dt>
                <dd className="font-semibold text-white sm:text-end">
                  <bdi>{v}</bdi>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 rounded-xl bg-amber-400/10 p-3 text-sm leading-6 text-amber-200">💡 {p.tip}</p>
          <CopyButton text={text} label="نسخ الإعدادات" className="mt-4 w-full justify-center sm:w-auto" />
        </div>
      </div>
    </div>
  );
}

function Glossary() {
  const [q, setQ] = useState("");
  const list = GLOSSARY.filter((g) => !q || norm(`${g.term} ${g.ar} ${g.text}`).includes(norm(q)));
  return (
    <div className="space-y-4">
      <SearchBox value={q} onChange={setQ} placeholder="ابحث عن مصطلح: Keyframes، القناع..." />
      {list.length ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((g) => (
            <article key={g.term} className="card p-5 transition hover:border-violet-400/40">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 dir="ltr" className="text-right font-display text-lg font-black text-white">{g.term}</h3>
                  <p className="text-sm font-semibold text-violet-300">{g.ar}</p>
                </div>
                <span className="text-2xl" aria-hidden>{g.icon}</span>
              </div>
              <p className="mt-3 text-sm leading-7 text-slate-400">{g.text}</p>
            </article>
          ))}
        </div>
      ) : (
        <Empty />
      )}
    </div>
  );
}

function Resources({ initial }: { initial?: string }) {
  const [cat, setCat] = useState(initial === "practice" ? "practice" : "all");
  const list = cat === "practice" ? PRACTICE_PACK : RESOURCES.filter((r) => cat === "all" || r.cat === cat);
  return (
    <div className="space-y-4">
      <Chips value={cat} onChange={setCat} items={[{ id: "all", label: "الكل" }, { id: "practice", label: "🎬 مواد خام للتطبيق" }, ...RESOURCE_CATEGORIES.map((c) => ({ id: c.id, label: `${c.icon} ${c.name}` }))]} />
      {cat === "practice" && (
        <p className="rounded-2xl border border-amber-300/30 bg-amber-300/[0.07] p-4 text-sm leading-7 text-amber-100">
          💡 <b>تمرين سريع:</b> حمّل 5 لقطات + تراك موسيقى + 3 مؤثرات صوتية، واعمل ريلز 30 ثانية بعنوان بخط عربي، وقص على الإيقاع.
        </p>
      )}
      <div key={cat} className="grid gap-3 anim-rise sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {list.map((r) => {
          const c = RESOURCE_CATEGORIES.find((x) => x.id === r.cat)!;
          return (
            <a key={r.name} href={r.url} target="_blank" rel="noreferrer" className="card group flex flex-col p-5 transition hover:-translate-y-1 hover:border-cyan-400/50">
              <span className="flex items-center justify-between text-xs text-slate-500">
                <span>{c.icon} {c.name}</span>
                <ExternalLink size={15} className="transition group-hover:text-cyan-300" />
              </span>
              <b className="mt-3 font-display text-white">
                <bdi>{r.name}</bdi>
              </b>
              <span className="mt-1 flex-1 text-sm leading-6 text-slate-400">{r.text}</span>
              <span className="tag mt-3 self-start text-emerald-300">{r.license}</span>
            </a>
          );
        })}
      </div>
      <p className="text-xs text-slate-600">شروط الاستخدام قد تتغير، راجع رخصة كل ملف قبل استخدامه في عمل تجاري.</p>
    </div>
  );
}

export default function Toolkit({ tab, sub, navigate }: { tab?: string; sub?: string; navigate: Navigate }) {
  const active = TABS.some((t) => t.id === tab) ? tab! : "shortcuts";
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-3xl font-black text-white">أدوات المونتير 🧰</h1>
        <p className="mt-1 text-slate-400">كل اللي بتحتاجه يومياً وإنت فاتح التايم لاين.</p>
      </header>
      <div role="tablist" className="grid grid-cols-2 gap-2 rounded-3xl border border-white/10 bg-[#1e1510]/70 p-2 md:grid-cols-4">
        {TABS.map((t) => (
          <button key={t.id} role="tab" type="button" aria-selected={active === t.id} onClick={() => navigateTab(t.id)} className={cn("flex items-center justify-center gap-2 rounded-2xl px-2 py-3 font-display text-sm font-bold transition-all duration-300", active === t.id ? "bg-gradient-to-l from-orange-600 to-amber-400 text-[#1f1206] shadow-lg" : "text-slate-400 hover:bg-white/5 hover:text-white")}>
            <t.icon size={17} /> {t.label}
          </button>
        ))}
      </div>
      <div key={active} className="anim-rise">
        {active === "shortcuts" && <Shortcuts initial={sub} />}
        {active === "export" && <ExportGuide initial={sub} />}
        {active === "glossary" && <Glossary />}
        {active === "resources" && <Resources key={sub} initial={sub} />}
      </div>
    </div>
  );

  function navigateTab(id: string) {
    navigate("toolkit", id);
  }
}

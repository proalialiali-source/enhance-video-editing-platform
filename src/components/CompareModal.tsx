import { X } from "lucide-react";
import { COURSES_DATA } from "../data/courses";
import { COMPARISON, type Weight } from "../data/extras";
import { cn } from "../utils/cn";
import { Modal } from "./ui";
import AppLogo3D from "./AppLogo3D";

const WEIGHT: Record<Weight, string> = { خفيف: "text-emerald-300 border-emerald-400/30", متوسط: "text-amber-300 border-amber-400/30", قوي: "text-orange-400 border-orange-500/40" };
const HEAD = ["البرنامج", "المنصة", "السعر / العلامة المائية *", "الجهاز المطلوب", "أفضل استخدام", "الصعوبة"];

export default function CompareModal({ onClose, onPick }: { onClose: () => void; onPick: (id: string) => void }) {
  const rows = COURSES_DATA.map((c) => ({ c, ...COMPARISON[c.id], platform: c.platform === "mobile" ? "📱 موبايل" : "💻 كمبيوتر" }));
  return (
    <Modal label="قارن بين البرامج" onClose={onClose} className="max-w-6xl p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-black text-white">قارن بين البرامج ⚖️</h2>
        <button type="button" onClick={onClose} className="icon-btn !h-11 !w-11" aria-label="إغلاق">
          <X size={18} />
        </button>
      </div>

      {/* شاشات كبيرة: جدول */}
      <div className="hidden overflow-x-auto rounded-2xl border border-amber-300/25 lg:block">
        <table className="lux-table w-full text-start text-sm">
          <thead className="bg-amber-300/10 font-display text-xs text-amber-300">
            <tr>
              {HEAD.map((h) => (
                <th key={h} scope="col" className="px-3 py-3 text-start font-black">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ c, platform, pricing, hardware, use }) => (
              <tr key={c.id} className="lux-row">
                <th scope="row" className="px-3 py-2.5 text-start">
                  <button type="button" onClick={() => onPick(c.id)} className="flex min-h-10 items-center gap-2 font-display font-bold text-white hover:text-amber-200">
                    <AppLogo3D appId={c.id} size={30} />
                    <bdi className="whitespace-nowrap">{c.name}</bdi>
                  </button>
                </th>
                <td className="whitespace-nowrap px-3 text-slate-300">{platform}</td>
                <td className="px-3 py-2 text-xs leading-5 text-slate-400">{pricing}</td>
                <td className="px-3"><span className={cn("rounded-lg border px-2 py-1 text-xs font-bold", WEIGHT[hardware])}>{hardware}</span></td>
                <td className="whitespace-nowrap px-3 text-slate-200">{use}</td>
                <td className="px-3 text-slate-300">{c.difficulty}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* موبايل وتابلت: كروت بدون سكرول أفقي */}
      <ul className="grid gap-3 sm:grid-cols-2 lg:hidden">
        {rows.map(({ c, platform, pricing, hardware, use }) => (
          <li key={c.id} className="rounded-2xl border border-amber-300/20 bg-white/[0.03] p-3">
            <button type="button" onClick={() => onPick(c.id)} className="flex min-h-11 w-full items-center gap-2 font-display font-bold text-white">
              <AppLogo3D appId={c.id} size={34} />
              <bdi className="flex-1 text-start">{c.name}</bdi>
              <span className="text-xs text-amber-300">افتح ←</span>
            </button>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="tag">{platform}</span>
              <span className={cn("tag", WEIGHT[hardware])}>جهاز {hardware}</span>
              <span className="tag">{use}</span>
              <span className="tag">{c.difficulty}</span>
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-400">{pricing} *</p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs leading-5 text-slate-500">* معلومات السعر والعلامة المائية ومتطلبات الجهاز تقريبية، وممكن تتغير مع تحديث خطط الشركات. راجع الموقع الرسمي.</p>
    </Modal>
  );
}

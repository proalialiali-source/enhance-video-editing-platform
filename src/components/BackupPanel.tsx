import { useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import { parseBackup, useStore } from "../lib/store";

type Pending = ReturnType<typeof parseBackup>;

export default function BackupPanel({ onRestored, canExport = true }: { onRestored: (snow?: boolean) => void; canExport?: boolean }) {
  const { exportBackup, restore } = useStore();
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [error, setError] = useState("");

  const download = () => {
    let snow = true;
    try {
      snow = localStorage.getItem("montage-snow") !== "off";
    } catch {
      /* التخزين غير متاح */
    }
    const url = URL.createObjectURL(new Blob([JSON.stringify(exportBackup(snow), null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `montage-studio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const read = async (file?: File) => {
    if (!file) return;
    setError("");
    setPending(null);
    try {
      if (file.size > 2_000_000) throw new Error("الملف أكبر من المتوقع.");
      setPending(parseBackup(await file.text()));
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذّر قراءة الملف.");
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row">
        {canExport && (
          <button type="button" onClick={download} className="btn-ghost min-h-11 flex-1 justify-center">
            <Download size={16} /> تصدير نسخة احتياطية
          </button>
        )}
        <button type="button" onClick={() => input.current?.click()} className="btn-ghost min-h-11 flex-1 justify-center">
          <Upload size={16} /> استعادة التقدم
        </button>
        <input
          ref={input}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            void read(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-rose-400">{error}</p>}
      {pending && (
        <div className="mt-3 rounded-2xl border border-amber-300/30 bg-amber-300/[0.07] p-3 text-sm leading-6 text-amber-100">
          <p>
            النسخة فيها <b>{pending.data.completed.length}</b> درس مكتمل و<b>{pending.data.bookmarks.length}</b> درس محفوظ و
            <b>{Object.keys(pending.data.notes).length}</b> ملاحظة. الاستعادة هتستبدل تقدمك الحالي على الجهاز ده.
          </p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              className="btn-gold flex-1"
              onClick={() => {
                restore(pending.data);
                setPending(null);
                onRestored(pending.snow);
              }}
            >
              تأكيد الاستعادة
            </button>
            <button type="button" className="btn-ghost" onClick={() => setPending(null)}>
              إلغاء
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

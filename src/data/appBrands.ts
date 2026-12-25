/**
 * هوية كل برنامج البصرية (للوجو والإضاءة داخل الكبسولات وكارت الأولوية).
 * منفصلة عن courses.ts عشان ألوان التتر تفضل زي ما هي.
 */
export interface AppBrand {
  accent: string;
  accent2: string;
  /** خلفية وجه الأيقونة */
  face: string;
  /** لون سُمك الأيقونة الجانبي */
  edge: string;
  /** لون الإطار المضيء */
  rim: string;
}

const FALLBACK: AppBrand = { accent: "#F5B942", accent2: "#EA580C", face: "#19120d", edge: "#7c4a16", rim: "#FCD34D" };

export const APP_BRANDS: Record<string, AppBrand> = {
  capcut: { accent: "#38BDF8", accent2: "#CBD5E1", face: "linear-gradient(150deg,#232833,#111318 55%,#090a0d)", edge: "#3d5a73", rim: "#7dd3fc" },
  alight: { accent: "#10B981", accent2: "#06B6D4", face: "linear-gradient(150deg,#12332d,#0B1F1C 60%,#061210)", edge: "#0d6b58", rim: "#34d399" },
  vn: { accent: "#3B82F6", accent2: "#0EA5E9", face: "linear-gradient(145deg,#0b0d12 12%,#1e3a8a 45%,#2563EB 74%,#0EA5E9)", edge: "#17357f", rim: "#60a5fa" },
  inshot: { accent: "#F43F5E", accent2: "#EC4899", face: "linear-gradient(145deg,#F43F5E,#EC4899 55%,#FB7185)", edge: "#9d174d", rim: "#fda4af" },
  kinemaster: { accent: "#EF4444", accent2: "#DC2626", face: "linear-gradient(150deg,#3a1216,#1c0a0c 60%,#120607)", edge: "#8f1d1d", rim: "#f87171" },
  premiere: { accent: "#9999FF", accent2: "#6D5DF6", face: "#00005B", edge: "#34349a", rim: "#9999FF" },
  ae: { accent: "#CF96FD", accent2: "#8B5CF6", face: "#00005B", edge: "#4c2f91", rim: "#CF96FD" },
  davinci: { accent: "#22C55E", accent2: "#3B82F6", face: "linear-gradient(150deg,#222c3d,#111827 55%,#090d16)", edge: "#374151", rim: "#94a3b8" },
  capcutpc: { accent: "#A78BFA", accent2: "#67E8F9", face: "linear-gradient(145deg,#4a4458,#211e2b 45%,#12141b 70%,#15313a)", edge: "#6d6485", rim: "#e9e4f5" },
  filmora: { accent: "#2DD4BF", accent2: "#0EA5E9", face: "linear-gradient(150deg,#1b2a44,#0F172A 60%,#08101f)", edge: "#0f6b75", rim: "#5eead4" },
};

export const brandOf = (id?: string | null) => APP_BRANDS[id ?? ""] ?? FALLBACK;

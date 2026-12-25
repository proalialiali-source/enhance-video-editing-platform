/** توحيد الحروف العربية لتسهيل البحث */
export const norm = (s: string) =>
  s.toLowerCase().replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[\u064B-\u065F\u0640]/g, "").trim();

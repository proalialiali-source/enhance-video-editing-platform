import type { Course } from "../data/courses";

export interface CertificateData {
  name: string;
  course: Course;
  date: string;
  serial: string;
  preview: boolean;
}

export const CERT_W = 2400;
export const CERT_H = 1697;

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));

const DISPLAY = "Cairo, 'Segoe UI', Tahoma, sans-serif";
const BODY = "'IBM Plex Sans Arabic', 'Segoe UI', Tahoma, sans-serif";

export async function loadCertificateFonts() {
  try {
    await Promise.all(
      ["900 80px Cairo", "700 80px Cairo", "500 40px 'IBM Plex Sans Arabic'"].map((f) => document.fonts.load(f, "شهادة ABC")),
    );
  } catch {
    /* نستخدم خط النظام */
  }
}

export function drawCertificate(canvas: HTMLCanvasElement, data: CertificateData) {
  canvas.width = CERT_W;
  canvas.height = CERT_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = CERT_W;
  const H = CERT_H;
  const cx = W / 2;

  const gold = ctx.createLinearGradient(0, 0, W, H);
  gold.addColorStop(0, "#8a6a24");
  gold.addColorStop(0.28, "#f7e3a1");
  gold.addColorStop(0.5, "#c99a3b");
  gold.addColorStop(0.74, "#fbeeb8");
  gold.addColorStop(1, "#8a6a24");

  // الخلفية
  ctx.fillStyle = "#140e0a";
  ctx.fillRect(0, 0, W, H);
  const glow = (x: number, y: number, r: number, color: string) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  };
  glow(cx, 620, 1100, "rgba(201,154,59,0.14)");
  glow(W, 0, 900, "rgba(234,88,12,0.20)");
  glow(0, H, 900, "rgba(252,211,77,0.13)");

  // الإطار
  ctx.strokeStyle = gold;
  ctx.lineWidth = 8;
  ctx.strokeRect(60, 60, W - 120, H - 120);
  ctx.lineWidth = 2;
  ctx.strokeRect(88, 88, W - 176, H - 176);

  // زوايا مزخرفة
  ctx.lineWidth = 5;
  for (const [x, y, sx, sy] of [
    [118, 118, 1, 1],
    [W - 118, 118, -1, 1],
    [118, H - 118, 1, -1],
    [W - 118, H - 118, -1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x, y + 130 * sy);
    ctx.lineTo(x, y);
    ctx.lineTo(x + 130 * sx, y);
    ctx.stroke();
    ctx.fillStyle = gold;
    ctx.save();
    ctx.translate(x + 34 * sx, y + 34 * sy);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-10, -10, 20, 20);
    ctx.restore();
  }

  // مسطرة تايم لاين علوية مع رأس تشغيل
  ctx.strokeStyle = "rgba(247,227,161,0.35)";
  ctx.lineWidth = 3;
  for (let i = 0; i <= 80; i++) {
    const x = 600 + i * 15;
    ctx.beginPath();
    ctx.moveTo(x, 118);
    ctx.lineTo(x, 118 + (i % 10 === 0 ? 40 : i % 5 === 0 ? 28 : 16));
    ctx.stroke();
  }
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath();
  ctx.moveTo(cx - 14, 110);
  ctx.lineTo(cx + 14, 110);
  ctx.lineTo(cx, 138);
  ctx.fill();
  ctx.fillRect(cx - 2, 130, 4, 44);

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  const text = (value: string, x: number, y: number, size: number, color: string | CanvasGradient, weight = 700, family = DISPLAY, max = W - 400, rtl = true) => {
    ctx.direction = rtl ? "rtl" : "ltr";
    let s = size;
    ctx.font = `${weight} ${s}px ${family}`;
    while (ctx.measureText(value).width > max && s > 24) {
      s -= 4;
      ctx.font = `${weight} ${s}px ${family}`;
    }
    ctx.fillStyle = color;
    ctx.fillText(value, x, y);
  };

  text("استوديو المونتاج", cx, 260, 46, "#d6c3ad", 700);
  text("شهادة إنجاز تحفيزية", cx, 420, 118, gold, 900);
  text("تُمنح بكل فخر إلى المبدع / المبدعة", cx, 525, 44, "#b9a692", 500, BODY);

  text(data.name, cx, 705, 136, "#ffffff", 900, DISPLAY, 1700);
  const line = ctx.createLinearGradient(cx - 600, 0, cx + 600, 0);
  line.addColorStop(0, "transparent");
  line.addColorStop(0.5, "#e8c56a");
  line.addColorStop(1, "transparent");
  ctx.fillStyle = line;
  ctx.fillRect(cx - 600, 760, 1200, 4);

  text("لإتمامه جميع دروس وتحديات مسار", cx, 860, 46, "#e7ddd3", 500, BODY);
  text(data.course.name, cx, 975, 92, gold, 900, DISPLAY, 1700, false);
  text("«كل قَصّة أتقنتها قرّبتك خطوة من قصتك الكبيرة.", cx, 1095, 46, "#f3e9dc", 500, BODY);
  text("استمر في صناعة ما يستحق المشاهدة.»", cx, 1170, 46, "#f3e9dc", 500, BODY);

  // الختم
  const sy = 1390;
  ctx.fillStyle = gold;
  ctx.beginPath();
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const r = i % 2 ? 128 : 142;
    ctx.lineTo(cx + Math.cos(a) * r, sy + Math.sin(a) * r);
  }
  ctx.fill();
  ctx.fillStyle = "#17100c";
  ctx.beginPath();
  ctx.arc(cx, sy, 112, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.moveTo(cx - 28, sy - 66);
  ctx.lineTo(cx + 46, sy - 22);
  ctx.lineTo(cx - 28, sy + 22);
  ctx.fill();
  text("100%", cx, sy + 80, 44, gold, 900, DISPLAY, 200, false);

  // التاريخ والرقم
  const column = (x: number, label: string, value: string, rtl: boolean) => {
    text(value, x, 1385, 46, "#fffbeb", 700, DISPLAY, 620, rtl);
    ctx.fillStyle = "rgba(232,197,106,0.5)";
    ctx.fillRect(x - 280, 1420, 560, 2);
    text(label, x, 1480, 34, "#a8937e", 500, BODY);
  };
  column(W - 540, "تاريخ الإتمام", formatDate(data.date), true);
  column(540, "الرقم التسلسلي", data.serial, false);

  text("شهادة تحفيزية لتشجيع التعلم الذاتي، وليست اعتماداً أكاديمياً", cx, H - 115, 28, "#7d6a59", 500, BODY);

  if (data.preview) {
    ctx.save();
    ctx.translate(cx, H / 2);
    ctx.rotate(-Math.PI / 9);
    ctx.globalAlpha = 0.09;
    text("نموذج معاينة", 0, 60, 300, "#ffffff", 900);
    ctx.restore();
  }
}

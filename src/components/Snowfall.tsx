import { useEffect, useRef } from "react";

/** ثلج بثلاث طبقات عمق مع رياح تتأثر بحركة الماوس */
export default function Snowfall({ z = 0 }: { z?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let w = 0;
    let h = 0;
    let raf = 0;
    let wind = 0;
    let target = 0;
    let last = performance.now();

    // صور مرسومة مسبقاً بدل shadowBlur المكلف
    const sprite = (color: string, core: number) => {
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const g = c.getContext("2d")!;
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, `rgba(${color},1)`);
      grad.addColorStop(core, `rgba(${color},0.75)`);
      grad.addColorStop(1, `rgba(${color},0)`);
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
      return c;
    };
    const sprites = [sprite("255,251,235", 0.7), sprite("255,247,230", 0.4), sprite("252,211,120", 0.12)];
    const layers = [
      { share: 0.6, size: [1.5, 3], speed: [14, 28], alpha: 0.55, sway: 4, wind: 8 },
      { share: 0.33, size: [3.5, 7], speed: [28, 48], alpha: 0.7, sway: 18, wind: 22 },
      { share: 0.07, size: [16, 34], speed: [42, 70], alpha: 0.28, sway: 28, wind: 45 },
    ];
    type Flake = { x: number; y: number; r: number; v: number; p: number; l: number };
    let flakes: Flake[] = [];
    const rand = ([a, b]: number[]) => a + Math.random() * (b - a);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const total = Math.min(220, Math.round((w * h) / 7000));
      flakes = layers.flatMap((L, l) =>
        Array.from({ length: Math.round(total * L.share) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: rand(L.size), v: rand(L.speed), p: Math.random() * 7, l })),
      );
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      wind += (target - wind) * Math.min(1, dt * 1.5);
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        const L = layers[f.l];
        f.p += dt;
        f.y += f.v * dt;
        f.x += (Math.sin(f.p) * L.sway + wind * L.wind) * dt;
        if (f.y > h + f.r) {
          f.y = -f.r;
          f.x = Math.random() * w;
        }
        if (f.x > w + f.r) f.x = -f.r;
        else if (f.x < -f.r) f.x = w + f.r;
        ctx.globalAlpha = L.alpha;
        ctx.drawImage(sprites[f.l], f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
      }
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => (target = (e.clientX / w - 0.5) * 2);
    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="snow" style={{ zIndex: z }} />;
}

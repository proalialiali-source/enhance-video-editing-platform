import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { LIME, buildSwitch, disposeScene, grainTexture, studioEnvironment, type PartId } from "./builders";
import { buildKeyboard } from "./keyboard";

/** مدة كل مشهد بالثواني — الرابع يفضل ثابت لحد ما المستخدم يدخل */
export const ACTS = [4, 3.2, 4.8, 2.6];
const STARTS = ACTS.map((_, i) => ACTS.slice(0, i).reduce((a, b) => a + b, 0));
const TOTAL = STARTS[3] + ACTS[3];

export interface FrameInfo {
  progress: number;
  /** ٠ = مغلق، ١ = مفكوك بالكامل */
  explode: number;
  anchors: Record<PartId, { x: number; y: number }>;
}

export interface IntroEngine {
  goTo: (act: number) => void;
  dispose: () => void;
}

interface Pose {
  target: THREE.Vector3;
  az: number;
  el: number;
  roll: number;
  fov: number;
  dist: number;
  shiftX: number;
  shiftY: number;
}

const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const span = (t: number, a: number, b: number) => ease(clamp((t - a) / (b - a), 0, 1));
const rad = THREE.MathUtils.degToRad;

export const isNarrow = (w: number, h: number) => w < 900 || w / h < 1.05;

const BlurShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uStep: { value: new THREE.Vector2() },
    uDim: { value: 1 },
  },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform vec2 uStep; uniform float uDim; varying vec2 vUv;
    void main(){
      vec4 c = texture2D(tDiffuse, vUv) * 0.227;
      c += (texture2D(tDiffuse, vUv + uStep * 1.385) + texture2D(tDiffuse, vUv - uStep * 1.385)) * 0.316;
      c += (texture2D(tDiffuse, vUv + uStep * 3.231) + texture2D(tDiffuse, vUv - uStep * 3.231)) * 0.0705;
      gl_FragColor = vec4(c.rgb * uDim, 1.0);
    }`,
};

export function createEngine(
  host: HTMLElement,
  opts: { reduced: boolean; onAct: (act: number) => void; onFrame: (f: FrameInfo) => void },
): IntroEngine {
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
  let maxRatio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(maxRatio);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.domElement.className = "intro-canvas";
  host.appendChild(renderer.domElement);

  const env = studioEnvironment(renderer);
  const grain = grainTexture();

  const makeScene = () => {
    const scene = new THREE.Scene();
    scene.environment = env.texture;
    const light = (color: string, power: number, x: number, y: number, z: number) => {
      const l = new THREE.DirectionalLight(color, power);
      l.position.set(x, y, z);
      scene.add(l);
    };
    light("#ffffff", 1.25, -6, 10, 4);
    light("#cfdbe6", 1.15, 3, 7, -9);
    light(LIME, 0.25, 8, -2, 6);
    return scene;
  };

  const scene = makeScene();
  scene.background = new THREE.Color("#070907");
  const keyboard = buildKeyboard(grain);
  scene.add(keyboard.root);

  const heroScene = makeScene();
  const hero = buildSwitch(grain);
  const heroPivot = new THREE.Group();
  heroPivot.add(hero.root);
  heroScene.add(heroPivot);
  const haloTexture = new THREE.CanvasTexture(
    (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const g = c.getContext("2d")!;
      const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, "rgba(204,255,0,0.055)");
      grad.addColorStop(0.5, "rgba(204,255,0,0.018)");
      grad.addColorStop(1, "rgba(204,255,0,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 128, 128);
      return c;
    })(),
  );
  haloTexture.colorSpace = THREE.SRGBColorSpace;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.position.z = -1.5;
  halo.scale.set(7, 7, 1);
  heroScene.add(halo);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 400);
  const heroCamera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);

  /* ── Post processing ── */
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  const blurs = [0, 1, 2, 3].map(() => new ShaderPass(BlurShader));
  blurs.forEach((b) => composer.addPass(b));
  const heroPass = new RenderPass(heroScene, heroCamera);
  heroPass.clear = false;
  heroPass.clearDepth = true;
  composer.addPass(heroPass);
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.34, 0.4, 0.86);
  composer.addPass(bloom);
  const output = new OutputPass();
  composer.addPass(output);

  let width = 1;
  let height = 1;
  const resize = () => {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(width, height);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  /* ── Camera poses ── */
  const fit = (fitW: number, fitH: number, fov: number) => {
    const t = Math.tan(rad(fov) / 2);
    return Math.max(fitW / (2 * t * (width / height)), fitH / (2 * t));
  };
  const pose = (
    at: [number, number, number],
    az: number,
    el: number,
    roll: number,
    fitW: number,
    fitH: number,
    shiftX = 0,
    shiftY = 0,
    fov = 30,
  ): Pose => ({ target: new THREE.Vector3(...at), az, el, roll, fov, dist: fit(fitW, fitH, fov), shiftX, shiftY });

  const macro = (): Pose => {
    const c = keyboard.escCorner;
    return { target: c.clone().add(new THREE.Vector3(0.55, -0.1, 0.25)), az: -32, el: 36, roll: -3, fov: 30, dist: isNarrow(width, height) ? 9 : 5.6, shiftX: 0, shiftY: 0 };
  };

  const poseFor = (act: number): Pose => {
    if (isNarrow(width, height)) {
      return [
        () => pose([0, 0, 0], -58, 50, 0, 12.5, 29, 0, 0.18),
        () => pose([0, 0.8, 0], 56, 50, 0, 12.5, 27, 0, 0),
        () => pose([0, 0, 0], -55, 56, 0, 9, 16),
        () => pose([-1, 0, 0], -54, 24, -4, 11.5, 24, 0, -0.14),
      ][act]();
    }
    return [
      () => pose([0, 0, 0], -23, 44, -5, 32, 15.5, 0.15, 0.01),
      () => pose([0, 0.7, 0], 20, 43, 5, 26, 15.5, -0.02, -0.13),
      () => pose([0, 0, 0], -12, 54, -9, 15, 8),
      () => pose([-0.5, 0, 0], -32, 18, -6, 21, 9.5, -0.02, -0.2),
    ][act]();
  };

  /* ── State ── */
  let time = 0;
  let act = -1;
  let tweenStart = 0;
  let tweenDur = 1;
  let clock = 0;
  let dim = 0;
  let explode = 0;
  let from = macro();
  const current: Pose = { ...macro() };
  const pointer = new THREE.Vector2();
  const smooth = new THREE.Vector2();

  const enter = (next: number) => {
    const first = act === -1;
    act = next;
    from = { ...current, target: current.target.clone() };
    // المشهد الأول يبدأ بلقطة ماكرو ثم يبتعد
    tweenStart = clock + (first && !opts.reduced ? 1.1 : 0);
    tweenDur = opts.reduced ? 0.001 : first ? 2.6 : 1.9;
    opts.onAct(next);
  };

  const goTo = (next: number) => {
    const n = clamp(next, 0, 3);
    time = STARTS[n] + 0.001;
    if (n !== act) enter(n);
  };

  const onPointer = (e: PointerEvent) => {
    pointer.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
  };
  window.addEventListener("pointermove", onPointer, { passive: true });

  const v = new THREE.Vector3();
  const anchors = {} as FrameInfo["anchors"];

  const orbit = (cam: THREE.PerspectiveCamera, p: Pose, az: number, el: number) => {
    const a = rad(az);
    const e = rad(el);
    cam.fov = p.fov;
    cam.aspect = width / height;
    cam.position.set(
      p.target.x + p.dist * Math.sin(a) * Math.cos(e),
      p.target.y + p.dist * Math.sin(e),
      p.target.z + p.dist * Math.cos(a) * Math.cos(e),
    );
    cam.lookAt(p.target);
    cam.rotateZ(rad(p.roll));
    cam.setViewOffset(width, height, p.shiftX * width, p.shiftY * height, width, height);
  };

  let raf = 0;
  let last = performance.now();
  let slow = 0;
  let frames = 0;

  const render = (now: number) => {
    raf = requestAnimationFrame(render);
    const raw = (now - last) / 1000;
    const dt = Math.min(raw, 0.2);
    last = now;
    clock += dt;

    // تخفيض الدقة تلقائياً على الأجهزة الضعيفة
    if (frames++ > 20 && maxRatio > 1) {
      slow = raw > 1 / 40 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 30) {
        slow = 0;
        maxRatio = Math.max(1, maxRatio - 0.35);
        renderer.setPixelRatio(maxRatio);
        resize();
      }
    }

    if (!opts.reduced) time = Math.min(TOTAL, time + dt);
    const timed = time >= STARTS[3] ? 3 : time >= STARTS[2] ? 2 : time >= STARTS[1] ? 1 : 0;
    if (timed !== act) enter(timed);
    const local = time - STARTS[act];

    /* الكاميرا */
    const to = poseFor(act);
    const k = ease(clamp((clock - tweenStart) / tweenDur, 0, 1));
    current.target.lerpVectors(from.target, to.target, k);
    current.az = lerp(from.az, to.az, k);
    current.el = lerp(from.el, to.el, k);
    current.roll = lerp(from.roll, to.roll, k);
    current.fov = lerp(from.fov, to.fov, k);
    current.dist = Math.exp(lerp(Math.log(from.dist), Math.log(to.dist), k));
    current.shiftX = lerp(from.shiftX, to.shiftX, k);
    current.shiftY = lerp(from.shiftY, to.shiftY, k);

    smooth.lerp(opts.reduced ? v.set(0, 0, 0) as unknown as THREE.Vector2 : pointer, 1 - Math.exp(-dt * 4));
    const drift = opts.reduced ? 0 : Math.sin(clock * 0.45) * 0.8;
    orbit(camera, current, current.az + smooth.x * 2.6 + drift, current.el - smooth.y * 1.8);

    keyboard.root.position.y = opts.reduced ? 0 : Math.sin(clock * 0.9) * 0.07;

    /* المشهد الثاني: المفاتيح تنفصل وتطفو */
    for (const f of keyboard.floaters) {
      const up = act === 1;
      f.wait = up ? f.wait + dt : 0;
      const goal = up && (f.wait > f.delay || opts.reduced) ? 1 : 0;
      f.progress = opts.reduced ? goal : clamp(f.progress + (goal ? dt / 1.5 : -dt / 0.9), 0, 1);
      const p = ease(f.progress);
      const bob = opts.reduced ? 0 : Math.sin(clock * 1.4 + f.seed);
      f.group.position.set(
        f.home.x * (1 + 0.09 * p),
        f.home.y + p * (f.height + bob * 0.16),
        f.home.z * (1 + 0.28 * p),
      );
      f.group.rotation.set(
        p * (Math.sin(f.seed * 2.1) * 0.42 + bob * 0.07),
        p * Math.sin(f.seed * 1.3) * 0.45,
        p * (Math.cos(f.seed * 1.7) * 0.38 + Math.cos(clock * 1.1 + f.seed) * 0.07),
      );
      f.halo.material.opacity = p * 0.45;
    }

    /* المشهد الثالث: تعتيم الخلفية + تفكيك السويتش */
    const rate = opts.reduced ? 1 : 1 - Math.exp(-dt * 4.5);
    dim = lerp(dim, act === 2 ? 1 : 0, rate);
    const wantExplode = act !== 2 ? 0 : opts.reduced ? 1 : span(local, 0.7, 2) * (1 - span(local, 4, 4.7));
    explode = act === 2 ? wantExplode : lerp(explode, 0, rate);

    const blurring = dim > 0.01;
    const texel = 2.4 * dim;
    blurs.forEach((pass, i) => {
      pass.enabled = blurring;
      const radius = texel * (i < 2 ? 1 : 0.55);
      pass.uniforms.uStep.value.set(i % 2 ? 0 : radius / width, i % 2 ? radius / height : 0);
      pass.uniforms.uDim.value = i === 3 ? 1 - 0.72 * dim : 1;
    });

    heroPass.enabled = blurring;
    if (blurring) {
      const narrow = isNarrow(width, height);
      const appear = ease(clamp(dim, 0, 1));
      const tilt = rad(narrow ? 16 : 26);
      heroPivot.scale.setScalar(Math.max(0.001, appear));
      halo.material.opacity = appear;
      heroPivot.position.y = (1 - appear) * -3.5;
      heroPivot.rotation.z = tilt;
      hero.root.rotation.y = -0.6 + (opts.reduced ? 0 : Math.sin(clock * 0.5) * 0.16) + local * 0.04;
      // الحجم وهو مغلق أكبر، ويبتعد قليلاً مع التفكيك
      const zoom = lerp(1.35, 1, explode);
      heroPivot.scale.multiplyScalar(zoom);
      hero.parts.forEach((part) => (part.group.position.y = lerp(part.closed, part.open, explode)));
      hero.spring.scale.y = lerp(0.6, 1, explode);

      const fitH = narrow ? 11.6 : 7.3;
      const fitW = narrow ? 4.6 : 9;
      orbit(
        heroCamera,
        {
          target: v.set(0, 0, 0).clone(),
          az: 0,
          el: 0,
          roll: 0,
          fov: 28,
          dist: fit(fitW, fitH, 28),
          shiftX: narrow ? 0 : 0.11,
          shiftY: narrow ? 0.0 : -0.025,
        },
        smooth.x * 5,
        21 - smooth.y * 3,
      );
      heroScene.updateMatrixWorld();
      heroCamera.updateMatrixWorld();
      for (const part of hero.parts) {
        v.copy(part.anchor);
        // نقطة التثبيت تتبع جانب القطعة على الشاشة بغض النظر عن دوران السويتش
        v.applyAxisAngle(THREE.Object3D.DEFAULT_UP, -hero.root.rotation.y);
        hero.root.localToWorld(v.add(part.group.position)).project(heroCamera);
        anchors[part.id] = { x: (v.x * 0.5 + 0.5) * width, y: (-v.y * 0.5 + 0.5) * height };
      }
    }

    composer.render();
    opts.onFrame({ progress: time / TOTAL, explode: act === 2 ? explode : 0, anchors });
  };

  enter(0);
  if (opts.reduced) time = 0;
  raf = requestAnimationFrame(render);

  let disposed = false;
  document.fonts?.ready.then(() => {
    if (!disposed) keyboard.textures.forEach((t) => t.userData.redraw());
  });

  return {
    goTo,
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointer);
      disposeScene(scene);
      disposeScene(heroScene);
      grain.dispose();
      env.dispose();
      blurs.forEach((b) => b.dispose());
      bloom.dispose();
      output.dispose();
      composer.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

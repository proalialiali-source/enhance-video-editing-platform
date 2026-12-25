import * as THREE from "three";

export const LIME = "#CCFF00";

/* ───────────────────────── Geometry ───────────────────────── */

type Ring = { w: number; d: number; r: number; y: number; z?: number };

const CORNER = 6;
const EDGE = 4;

/** نقاط مستطيل بزوايا دائرية — نفس العدد والترتيب لكل المقاسات */
function ringPoints({ w, d, r, y, z = 0 }: Ring) {
  const pts: THREE.Vector3[] = [];
  const hx = w / 2;
  const hz = d / 2;
  const rr = Math.min(r, hx, hz);
  const corners = [
    [hx - rr, hz - rr, 0],
    [-hx + rr, hz - rr, Math.PI / 2],
    [-hx + rr, -hz + rr, Math.PI],
    [hx - rr, -hz + rr, Math.PI * 1.5],
  ];
  corners.forEach(([cx, cz, start], i) => {
    for (let s = 0; s <= CORNER; s++) {
      const a = start + (s / CORNER) * (Math.PI / 2);
      pts.push(new THREE.Vector3(cx + Math.cos(a) * rr, y, cz + Math.sin(a) * rr + z));
    }
    // نقاط وسيطة على الضلع المستقيم حتى لا تتشوه المثلثات الطويلة
    const [nx, nz, ns] = corners[(i + 1) % 4];
    const from = pts[pts.length - 1].clone();
    const to = new THREE.Vector3(nx + Math.cos(ns) * rr, y, nz + Math.sin(ns) * rr + z);
    for (let s = 1; s < EDGE; s++) pts.push(from.clone().lerp(to, s / EDGE));
  });
  return pts;
}

/**
 * سطح ممتد بين حلقات متتالية. كل مجموعة حلقات ناعمة فيما بينها،
 * والمجسم يقبل غطاء علوي (cap) بنقطة مركزية.
 */
export function loft(rings: Ring[], capY?: number) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let n = 0;
  rings.forEach((ring) => {
    const pts = ringPoints(ring);
    n = pts.length;
    pts.forEach((p) => {
      positions.push(p.x, p.y, p.z);
      uvs.push(p.x * 0.5 + 0.5, p.z * 0.5 + 0.5 + p.y * 0.5);
    });
  });
  for (let k = 0; k < rings.length - 1; k++) {
    for (let i = 0; i < n; i++) {
      const a = k * n + i;
      const b = k * n + ((i + 1) % n);
      indices.push(a, a + n, b, b, a + n, b + n);
    }
  }
  if (capY !== undefined) {
    const last = rings.length - 1;
    const center = positions.length / 3;
    const z = rings[last].z ?? 0;
    positions.push(0, capY, z);
    uvs.push(0.5, z * 0.5 + 0.5 + capY * 0.5);
    for (let i = 0; i < n; i++) indices.push(last * n + i, center, last * n + ((i + 1) % n));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

export const KEY_H = 0.46;

/** غطاء زر منحوت: قاعدة، جوانب مائلة، حافة مشطوفة، وسطح مقعّر خفيف */
export function keycapGeometry(w: number, d = 1) {
  const bw = w - 0.09;
  const bd = d - 0.09;
  const tw = w - 0.27;
  const td = d - 0.25;
  const h = KEY_H;
  const z = -0.035;
  return loft(
    [
      { w: bw - 0.04, d: bd - 0.04, r: 0.09, y: 0 },
      { w: bw, d: bd, r: 0.11, y: 0.045 },
      { w: tw + 0.075, d: td + 0.075, r: 0.14, y: h - 0.06, z },
      { w: tw + 0.035, d: td + 0.035, r: 0.13, y: h - 0.015, z },
      { w: tw, d: td, r: 0.12, y: h, z },
      { w: tw - 0.1, d: td - 0.1, r: 0.11, y: h - 0.022, z },
      { w: tw * 0.55, d: td * 0.55, r: 0.1, y: h - 0.034, z },
    ],
    h - 0.038,
  );
}

/* ───────────────────────── Textures ───────────────────────── */

export function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  draw(ctx);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.userData.redraw = () => {
    ctx.clearRect(0, 0, w, h);
    draw(ctx);
    t.needsUpdate = true;
  };
  return t;
}

const FONT = '"IBM Plex Sans Arabic", "Segoe UI", Arial, sans-serif';

function chevron(c: CanvasRenderingContext2D, x: number, y: number, s: number) {
  c.lineWidth = s * 0.22;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.strokeStyle = LIME;
  c.shadowColor = LIME;
  c.shadowBlur = s * 0.35;
  for (const dx of [0, s * 0.45]) {
    c.beginPath();
    c.moveTo(x + dx, y - s * 0.4);
    c.lineTo(x + dx + s * 0.38, y);
    c.lineTo(x + dx, y + s * 0.4);
    c.stroke();
  }
  c.shadowBlur = 0;
}

/** حروف الأزرار: w و d بوحدة الزر */
export function legendTexture(label: string, sub: string | undefined, w: number, d = 1) {
  const PX = 192;
  const cw = Math.round((w - 0.34) * PX);
  const ch = Math.round((d - 0.32) * PX);
  return canvasTexture(cw, ch, (c) => {
    c.textBaseline = "middle";
    c.fillStyle = "#dfe4dc";
    if (label === "Esc") {
      c.fillStyle = LIME;
      c.shadowColor = LIME;
      c.shadowBlur = 14;
      c.textAlign = "left";
      c.font = `700 40px ${FONT}`;
      c.fillText("Esc", 10, 30);
      chevron(c, cw * 0.34, ch * 0.66, 56);
      return;
    }
    if (label === "▶▶") {
      chevron(c, cw * 0.27, ch * 0.5, 84);
      return;
    }
    const single = label.length <= 1;
    c.font = `700 ${single ? 66 : label.length > 4 ? 33 : 37}px ${FONT}`;
    if (single && !sub) {
      c.textAlign = "center";
      c.fillText(label, cw / 2, ch / 2);
    } else {
      c.textAlign = "left";
      c.fillText(label, 10, single ? 40 : 32);
    }
    if (sub) {
      c.textAlign = "right";
      c.font = `700 27px ${FONT}`;
      c.fillStyle = LIME;
      c.fillText(sub, cw - 8, ch - 20);
    }
  });
}

/** حبيبات خشنة خفيفة لملمس PBT */
export function grainTexture() {
  const t = canvasTexture(128, 128, (c) => {
    const img = c.createImageData(128, 128);
    let seed = 7;
    for (let i = 0; i < img.data.length; i += 4) {
      seed = (seed * 16807) % 2147483647;
      const v = 100 + (seed % 100);
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
  });
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  return t;
}

/** خطوط ألمنيوم مصقول (roughness map) */
export function brushedTexture() {
  const t = canvasTexture(512, 512, (c) => {
    c.fillStyle = "#c8c8c8";
    c.fillRect(0, 0, 512, 512);
    let seed = 3;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 2600; i++) {
      const v = Math.floor(130 + rnd() * 125);
      c.fillStyle = `rgba(${v},${v},${v},0.45)`;
      c.fillRect(rnd() * 512 - 60, rnd() * 512, 40 + rnd() * 180, 1);
    }
  });
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function radialTexture(inner: string, outer = "rgba(0,0,0,0)") {
  return canvasTexture(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}

/* ───────────────────────── Materials ───────────────────────── */

/** إضاءة الـ PCB المنعكسة على أسفل جوانب الأزرار */
export function addUnderglow(material: THREE.MeshStandardMaterial, strength: number) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uGlow = { value: new THREE.Color(LIME).multiplyScalar(strength) };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vLocalY;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLocalY = position.y;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 uGlow;\nvarying float vLocalY;")
      .replace(
        "#include <emissivemap_fragment>",
        "#include <emissivemap_fragment>\ntotalEmissiveRadiance += uGlow * pow(1.0 - smoothstep(0.0, 0.25, vLocalY), 2.5);",
      );
  };
  material.customProgramCacheKey = () => `underglow-${strength}`;
  return material;
}

/** بيئة استوديو: سوفت بوكس أبيض/فضي ولمسة لايم — مصدر كل اللمعات المعدنية */
export function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#030403");
  const geo = new THREE.PlaneGeometry(1, 1);
  const mats: THREE.Material[] = [];
  const panel = (color: string, power: number, pos: [number, number, number], size: [number, number]) => {
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide });
    mats.push(m);
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(...pos);
    mesh.scale.set(size[0], size[1], 1);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  };
  panel("#ffffff", 2.4, [-6, 8, 3], [6, 3]);
  panel("#dfe8f0", 4.2, [0, 7.5, -8], [16, 0.7]);
  panel("#cfd8dc", 3, [10, 3, 1], [1, 8]);
  panel("#ffffff", 1.6, [-10, 1.5, -2], [0.8, 6]);
  panel("#ffffff", 0.5, [2, 10, 0], [9, 9]);
  panel(LIME, 0.6, [5, -1, 8], [8, 0.8]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(scene, 0.02);
  pmrem.dispose();
  geo.dispose();
  mats.forEach((m) => m.dispose());
  return target;
}

/* ───────────────────────── Hero switch ───────────────────────── */

export type PartId = "cap" | "stem" | "housing" | "spring" | "base";

export interface SwitchPart {
  id: PartId;
  group: THREE.Group;
  closed: number;
  open: number;
  /** نقطة تثبيت خط الشرح (إحداثيات محلية) */
  anchor: THREE.Vector3;
}

export function buildSwitch(grain: THREE.Texture) {
  const root = new THREE.Group();
  const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);
  const matte = std({ color: "#1b1e1c", roughness: 0.42, metalness: 0.2, bumpMap: grain, bumpScale: 0.6, side: THREE.DoubleSide });
  const lime = std({ color: "#86a800", emissive: LIME, emissiveIntensity: 0.75, roughness: 0.22, metalness: 0.05, transparent: true, opacity: 0.93 });
  const smoke = new THREE.MeshPhysicalMaterial({
    color: "#56625c",
    roughness: 0.07,
    metalness: 0.1,
    transparent: true,
    opacity: 0.42,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    envMapIntensity: 2.2,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const steel = std({ color: "#d9c58f", roughness: 0.24, metalness: 1, envMapIntensity: 1.5 });
  const gold = std({ color: "#d8a93e", roughness: 0.28, metalness: 1, envMapIntensity: 1.4 });
  const rim = std({ color: "#aeb6b9", roughness: 0.2, metalness: 1 });

  const make = (geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const box = (w: number, h: number, d: number) => loft(
    [
      { w: w - 0.03, d: d - 0.03, r: 0.012, y: -h / 2 },
      { w, d, r: 0.02, y: -h / 2 + 0.015 },
      { w, d, r: 0.02, y: h / 2 - 0.015 },
      { w: w - 0.03, d: d - 0.03, r: 0.012, y: h / 2 },
    ],
    h / 2,
  );

  // ١) الغطاء
  const cap = new THREE.Group();
  const capBody = keycapGeometry(1.32, 1.32);
  make(capBody, addUnderglow(matte.clone(), 0.9), cap);
  const legend = make(
    new THREE.PlaneGeometry(0.9, 0.9),
    new THREE.MeshBasicMaterial({ map: legendTexture("▶▶", undefined, 1.25, 1.23), transparent: true, depthWrite: false, color: new THREE.Color(1.5, 1.5, 1.5) }),
    cap,
    0,
    KEY_H + 0.004,
    -0.035,
  );
  legend.rotation.x = -Math.PI / 2;

  // ٢) الساق الصليبية المضيئة
  const stem = new THREE.Group();
  make(box(0.5, 0.42, 0.14), lime, stem, 0, 0.2, 0);
  make(box(0.14, 0.419, 0.5), lime, stem, 0, 0.2, 0);
  make(box(0.72, 0.2, 0.62), lime, stem, 0, -0.09, 0);
  make(box(0.1, 0.34, 0.2), lime, stem, -0.41, -0.16, 0);
  make(box(0.1, 0.34, 0.2), lime, stem, 0.41, -0.16, 0);
  make(new THREE.CylinderGeometry(0.11, 0.09, 0.45, 24), lime, stem, 0, -0.4, 0);

  // ٣) الغلاف العلوي المدخّن
  const housing = new THREE.Group();
  const shell = loft([
    { w: 1.5, d: 1.5, r: 0.14, y: -0.26 },
    { w: 1.5, d: 1.5, r: 0.14, y: -0.1 },
    { w: 1.36, d: 1.36, r: 0.16, y: -0.06 },
    { w: 1.06, d: 1.06, r: 0.16, y: 0.3 },
    { w: 0.98, d: 0.98, r: 0.14, y: 0.33 },
    { w: 0.8, d: 0.7, r: 0.08, y: 0.32 },
    { w: 0.8, d: 0.7, r: 0.08, y: 0.12 },
  ]);
  const shellMesh = make(shell, smoke, housing);
  shellMesh.renderOrder = 3;
  const edgeMat = new THREE.LineBasicMaterial({ color: "#dbe4e6", transparent: true, opacity: 0.45 });
  for (const [w, y, r] of [[1.5, -0.26, 0.14], [1.5, -0.1, 0.14], [1.02, 0.33, 0.15], [0.8, 0.325, 0.08]]) {
    const pts = ringPoints({ w, d: w === 0.8 ? 0.7 : w, r, y });
    housing.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), edgeMat));
  }

  // ٤) الزنبرك الحلزوني
  const spring = new THREE.Group();
  class Helix extends THREE.Curve<THREE.Vector3> {
    getPoint(t: number, out = new THREE.Vector3()) {
      const turns = 7.5;
      // تقارب اللفات عند الطرفين كما في الزنبرك الحقيقي
      const eased = t + Math.sin(t * Math.PI * 2) * -0.06;
      const a = t * turns * Math.PI * 2;
      return out.set(Math.cos(a) * 0.3, (eased - 0.5) * 0.95, Math.sin(a) * 0.3);
    }
  }
  make(new THREE.TubeGeometry(new Helix(), 520, 0.036, 12, false), steel, spring);

  // ٥) القاعدة والملامسات الذهبية
  const base = new THREE.Group();
  make(
    loft([
      { w: 0.9, d: 0.9, r: 0.1, y: -0.34 },
      { w: 1.3, d: 1.3, r: 0.12, y: -0.27 },
      { w: 1.38, d: 1.38, r: 0.12, y: 0.1 },
      { w: 1.6, d: 1.6, r: 0.14, y: 0.12 },
      { w: 1.6, d: 1.6, r: 0.14, y: 0.21 },
      { w: 1.52, d: 1.52, r: 0.12, y: 0.24 },
      { w: 1.12, d: 1.12, r: 0.1, y: 0.23 },
      { w: 1.02, d: 1.02, r: 0.1, y: -0.08 },
    ], -0.08),
    matte,
    base,
  );
  make(loft([{ w: 0.9, d: 0.9, r: 0.1, y: -0.34 }, { w: 0.3, d: 0.3, r: 0.1, y: -0.341 }], -0.341), matte, base);
  const post = new THREE.CylinderGeometry(0.17, 0.14, 0.34, 24);
  make(post, matte, base, 0, -0.5, 0);
  make(new THREE.TorusGeometry(0.2, 0.025, 10, 32), rim, base, 0, -0.06, 0).rotation.x = Math.PI / 2;
  const pin = new THREE.CylinderGeometry(0.045, 0.045, 0.5, 12);
  make(pin, gold, base, -0.34, -0.57, 0.14);
  make(pin, gold, base, 0.24, -0.57, -0.3);
  make(box(0.2, 0.05, 0.1), gold, base, -0.34, -0.33, 0.14);
  make(box(0.2, 0.05, 0.1), gold, base, 0.24, -0.33, -0.3);

  const parts: SwitchPart[] = [
    { id: "cap", group: cap, closed: 0.58, open: 2.45, anchor: new THREE.Vector3(-0.62, 0.2, 0.3) },
    { id: "stem", group: stem, closed: 0.42, open: 1.3, anchor: new THREE.Vector3(0.38, 0.1, 0.2) },
    { id: "housing", group: housing, closed: 0.22, open: 0.1, anchor: new THREE.Vector3(-0.74, -0.14, 0.4) },
    { id: "spring", group: spring, closed: 0.1, open: -1.12, anchor: new THREE.Vector3(0.32, 0, 0.1) },
    { id: "base", group: base, closed: -0.2, open: -2.2, anchor: new THREE.Vector3(0.78, 0.1, 0.3) },
  ];
  parts.forEach((p) => root.add(p.group));
  return { root, parts, spring };
}

export function disposeScene(scene: THREE.Object3D) {
  scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    mesh.geometry?.dispose();
    const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
    materials.forEach((m) => {
      Object.values(m).forEach((v) => v instanceof THREE.Texture && v.dispose());
      m.dispose();
    });
    if (o instanceof THREE.InstancedMesh) o.dispose();
  });
}

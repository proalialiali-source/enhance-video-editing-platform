import * as THREE from "three";
import {
  LIME,
  KEY_H,
  addUnderglow,
  brushedTexture,
  canvasTexture,
  keycapGeometry,
  legendTexture,
  loft,
  radialTexture,
} from "./builders";

/* تخطيط TKL: [النص، العرض، الموضع الأفقي (اختياري)] */
type Def = [string, number?, number?];
const ROWS: { z: number; keys: Def[] }[] = [
  {
    z: 0,
    keys: [
      ["Esc"], ["F1", 1, 2], ["F2"], ["F3"], ["F4"], ["F5", 1, 6.5], ["F6"], ["F7"], ["F8"],
      ["F9", 1, 11], ["F10"], ["F11"], ["F12"], ["PrtSc", 1, 15.25], ["ScrLk"], ["Pause"],
    ],
  },
  {
    z: 1.35,
    keys: [["`"], ["1"], ["2"], ["3"], ["4"], ["5"], ["6"], ["7"], ["8"], ["9"], ["0"], ["-"], ["="], ["⌫", 2], ["Ins", 1, 15.25], ["Home"], ["PgUp"]],
  },
  {
    z: 2.35,
    keys: [["Tab", 1.5], ["Q"], ["W"], ["E"], ["R"], ["T"], ["Y"], ["U"], ["I"], ["O"], ["P"], ["["], ["]"], ["\\", 1.5], ["Del", 1, 15.25], ["End"], ["PgDn"]],
  },
  {
    z: 3.35,
    keys: [["Caps", 1.75], ["A"], ["S"], ["D"], ["F"], ["G"], ["H"], ["J"], ["K"], ["L"], [";"], ["'"], ["Enter ↵", 2.25]],
  },
  {
    z: 4.35,
    keys: [["⇧ Shift", 2.25], ["Z"], ["X"], ["C"], ["V"], ["B"], ["N"], ["M"], [","], ["."], ["/"], ["Shift ⇧", 2.75], ["↑", 1, 16.25]],
  },
  {
    z: 5.35,
    keys: [["Ctrl", 1.25], ["Win", 1.25], ["Alt", 1.25], ["Space", 6.25], ["Alt Gr", 1.25], ["Fn", 1.25], ["Menu", 1.25], ["Ctrl ", 1.25], ["←", 1, 15.25], ["↓"], ["→"]],
  },
];

/** اختصارات المونتاج */
const SUBS: Record<string, string> = { C: "CUT", V: "SELECT", J: "REW", K: "STOP", L: "FWD", M: "MARK", I: "IN", O: "OUT", Space: "PLAY", Ctrl: "⌘" };

const WIDTH = 18.25;
const DEPTH = 6.35;
export const KEY_BASE_Y = 0.1;

/** المفاتيح الطائرة في المشهد الثاني: [الارتفاع، التأخير] */
const FLOATERS: Record<string, [number, number]> = {
  Esc: [2.5, 0],
  F2: [1.5, 0.3],
  F7: [2.2, 0.15],
  F12: [1.3, 0.45],
  "3": [2.9, 0.2],
  "8": [1.8, 0.38],
  W: [1.6, 0.05],
  R: [3.3, 0.28],
  I: [2.0, 0.5],
  K: [3.1, 0.1],
  J: [1.9, 0.22],
  L: [2.4, 0.34],
  C: [2.7, 0.08],
  V: [1.7, 0.42],
  M: [3.0, 0.18],
  Ctrl: [2.1, 0.12],
  Home: [2.6, 0.32],
  "Enter ↵": [1.6, 0.25],
};

export interface Floater {
  group: THREE.Group;
  home: THREE.Vector3;
  height: number;
  delay: number;
  progress: number;
  wait: number;
  seed: number;
  halo: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
}

export function buildKeyboard(grain: THREE.Texture) {
  const root = new THREE.Group();
  const textures: THREE.Texture[] = [];
  const floaters: Floater[] = [];

  const keyMat = addUnderglow(
    new THREE.MeshStandardMaterial({ color: "#151716", roughness: 0.5, metalness: 0.18, bumpMap: grain, bumpScale: 0.7, envMapIntensity: 1.15 }),
    0.55,
  );
  const modMat = addUnderglow(
    new THREE.MeshStandardMaterial({ color: "#0f1110", roughness: 0.52, metalness: 0.18, bumpMap: grain, bumpScale: 0.7, envMapIntensity: 1.15 }),
    0.55,
  );

  const geos = new Map<number, THREE.BufferGeometry>();
  const haloMap = radialTexture("rgba(204,255,0,0.95)");
  const haloGeo = new THREE.PlaneGeometry(2, 2);
  const slots: { x: number; z: number; w: number }[] = [];

  for (const row of ROWS) {
    let cursor = 0;
    for (const [label, w = 1, at] of row.keys) {
      const left = at ?? cursor;
      cursor = left + w;
      const x = left + w / 2 - WIDTH / 2;
      const z = row.z + 0.5 - DEPTH / 2;
      slots.push({ x, z, w });

      let geo = geos.get(w);
      if (!geo) geos.set(w, (geo = keycapGeometry(w)));
      const group = new THREE.Group();
      group.position.set(x, KEY_BASE_Y, z);
      const text = label.trim();
      const isMod = text.length > 1 && !FLOATERS[label];
      group.add(new THREE.Mesh(geo, isMod ? modMat : keyMat));

      const map = legendTexture(text, SUBS[label], w);
      textures.push(map);
      const legend = new THREE.Mesh(
        new THREE.PlaneGeometry(w - 0.34, 0.68),
        new THREE.MeshBasicMaterial({
          map,
          transparent: true,
          depthWrite: false,
          color: new THREE.Color().setScalar(text === "Esc" ? 1 : 0.82),
        }),
      );
      legend.rotation.x = -Math.PI / 2;
      legend.position.set(0, KEY_H + 0.004, -0.035);
      group.add(legend);
      root.add(group);

      const float = FLOATERS[label];
      if (float) {
        const halo = new THREE.Mesh(
          haloGeo,
          new THREE.MeshBasicMaterial({ map: haloMap, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }),
        );
        halo.rotation.x = -Math.PI / 2;
        halo.position.set(x, 0.24, z);
        halo.scale.set(w * 0.72, 0.72, 1);
        root.add(halo);
        floaters.push({ group, home: group.position.clone(), height: float[0], delay: float[1], progress: 0, wait: 0, seed: floaters.length * 1.73, halo });
      }
    }
  }

  /* مقابس المفاتيح + السيقان الصليبية المضيئة */
  const socketMat = new THREE.MeshStandardMaterial({ color: "#0b0d0c", roughness: 0.3, metalness: 0.5 });
  const stemMat = new THREE.MeshStandardMaterial({ color: "#6f8c00", emissive: LIME, emissiveIntensity: 1.1, roughness: 0.3 });
  const socketGeo = loft(
    [
      { w: 0.64, d: 0.64, r: 0.08, y: 0 },
      { w: 0.58, d: 0.58, r: 0.08, y: 0.12 },
      { w: 0.4, d: 0.4, r: 0.08, y: 0.12 },
      { w: 0.36, d: 0.36, r: 0.08, y: 0.06 },
    ],
    0.06,
  );
  const instanced = (geo: THREE.BufferGeometry, mat: THREE.Material, y: number) => {
    const mesh = new THREE.InstancedMesh(geo, mat, slots.length);
    const m = new THREE.Matrix4();
    slots.forEach((s, i) => mesh.setMatrixAt(i, m.makeTranslation(s.x, y, s.z)));
    root.add(mesh);
  };
  instanced(socketGeo, socketMat, -0.02);
  instanced(new THREE.BoxGeometry(0.3, 0.2, 0.085), stemMat, 0.17);
  instanced(new THREE.BoxGeometry(0.085, 0.199, 0.3), stemMat, 0.17);

  /* لوحة الـ PCB: الإضاءة اللي بتتسرب بين الصفوف */
  const PX = 56;
  const glow = canvasTexture(Math.round((WIDTH + 0.12) * PX), Math.round((DEPTH + 0.12) * PX), (c) => {
    c.fillStyle = "#050700";
    c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.shadowColor = LIME;
    c.shadowBlur = 11;
    c.fillStyle = "rgba(204,255,0,0.5)";
    for (const s of slots) {
      const x = (s.x - s.w / 2 + WIDTH / 2 + 0.06) * PX;
      const y = (s.z - 0.5 + DEPTH / 2 + 0.06) * PX;
      c.beginPath();
      c.roundRect(x + 2, y + 2, s.w * PX - 4, PX - 4, 8);
      c.fill();
    }
  });
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(WIDTH + 0.12, DEPTH + 0.12),
    new THREE.MeshBasicMaterial({ map: glow, color: new THREE.Color().setScalar(0.82) }),
  );
  plate.rotation.x = -Math.PI / 2;
  plate.position.y = -0.03;
  root.add(plate);

  /* الهيكل: ألمنيوم رصاصي داكن بحافة فضية مشطوفة */
  const brushed = brushedTexture();
  const body = new THREE.MeshStandardMaterial({ color: "#1b1e1d", metalness: 0.8, roughness: 0.4, roughnessMap: brushed, envMapIntensity: 1.1 });
  const silver = new THREE.MeshStandardMaterial({ color: "#b4bcc0", metalness: 1, roughness: 0.24, envMapIntensity: 1.2 });
  const OW = WIDTH + 1.05;
  const OD = DEPTH + 1.05;
  const top = 0.26;
  const rect = (w: number, d: number, r: number, y: number) => ({ w, d, r, y });
  const band = (a: ReturnType<typeof rect>, b: ReturnType<typeof rect>, mat: THREE.Material) => root.add(new THREE.Mesh(loft([a, b]), mat));

  band(rect(OW - 0.7, OD - 0.7, 0.3, -0.82), rect(OW, OD, 0.46, -0.52), body); // أسفل
  band(rect(OW, OD, 0.46, -0.52), rect(OW, OD, 0.46, top - 0.11), body); // الجانب
  band(rect(OW, OD, 0.46, top - 0.11), rect(OW - 0.2, OD - 0.2, 0.37, top), silver); // الشطفة
  band(rect(OW - 0.2, OD - 0.2, 0.37, top), rect(WIDTH + 0.22, DEPTH + 0.22, 0.14, top), body); // الإطار العلوي
  band(rect(WIDTH + 0.22, DEPTH + 0.22, 0.14, top), rect(WIDTH + 0.12, DEPTH + 0.12, 0.1, top - 0.04), silver); // شطفة داخلية
  band(rect(WIDTH + 0.12, DEPTH + 0.12, 0.1, top - 0.04), rect(WIDTH + 0.12, DEPTH + 0.12, 0.1, -0.05), body);
  root.add(new THREE.Mesh(loft([rect(OW - 0.7, OD - 0.7, 0.3, -0.82), rect(1, 1, 0.2, -0.821)], -0.821), body));

  // شريط LED جانبي + خط فضي
  const ledMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(LIME).multiplyScalar(1.4) });
  band(rect(OW + 0.012, OD + 0.012, 0.466, -0.385), rect(OW + 0.012, OD + 0.012, 0.466, -0.34), ledMat);
  band(rect(OW + 0.008, OD + 0.008, 0.464, -0.535), rect(OW + 0.008, OD + 0.008, 0.464, -0.515), silver);

  // لمبات المؤشرات فوق الأسهم
  const dot = new THREE.CylinderGeometry(0.07, 0.07, 0.03, 16);
  for (let i = 0; i < 3; i++) {
    const led = new THREE.Mesh(dot, i === 0 ? ledMat : silver);
    led.position.set(WIDTH / 2 - 2.3 + i * 0.75, KEY_BASE_Y + 0.02, 1.35 * 3 + 0.5 - DEPTH / 2);
    root.add(led);
  }

  // إضاءة ساقطة تحت الكيبورد الطائر
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(OW * 1.5, OD * 2.4),
    new THREE.MeshBasicMaterial({ map: radialTexture("rgba(204,255,0,0.11)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.7;
  root.add(floor);

  const escCorner = new THREE.Vector3(-WIDTH / 2 + 0.55, 0.4, -DEPTH / 2 + 0.6);
  return { root, floaters, textures, escCorner };
}

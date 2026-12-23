/**
 * A small 3D still life for the hero: a laptop, a gamepad or an arcade
 * cabinet on a hinoki plinth, ringed by an open ink circle (enso).
 *
 * Adapted from the `design3d` preview, recoloured to the Japandi palette and
 * slowed down. It is loaded lazily by Hero.astro, renders only while the hero
 * is on screen, and stays still for people who ask for reduced motion.
 */
import {
  ACESFilmicToneMapping,
  CanvasTexture,
  CircleGeometry,
  Clock,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  WebGLRenderer,
  type Material,
  type Object3D,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export type ModelKey = 'laptop' | 'controller' | 'arcade';

export interface Stage {
  show(key: ModelKey): void;
  destroy(): void;
}

/* The site's own colours (src/styles/global.css). */
const C = {
  washi: 0xf5efe6,
  card: 0xede3d5,
  paper: 0xe4d8c7,
  pewter: 0xcfc4b6,
  sumi: 0x2c2420,
  sumiSoft: 0x4a3c34,
  ink: 0x9a4f38,
  sakura: 0xd4907a,
  moss: 0x8b9e7e,
  hinoki: 0xcaa47f,
  hinokiDark: 0xa98463,
  stone: 0xb5aca1,
};

const HEX = {
  sumi: '#2C2420',
  sumiDeep: '#221c19',
  washi: '#F5EFE6',
  muted: '#9b8a7e',
  sakura: '#D4907A',
  moss: '#A9BA9C',
  ink: '#9A4F38',
};

function mat(color: number, roughness = 0.7, metalness = 0, emissive = 0, emissiveIntensity = 0) {
  return new MeshStandardMaterial({ color, roughness, metalness, emissive, emissiveIntensity });
}

function shade<T extends Mesh>(mesh: T, cast = true): T {
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  return mesh;
}

const RB = (w: number, h: number, d: number, r: number, m: Material) =>
  shade(new Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m));
const CYL = (rt: number, rb: number, h: number, m: Material, seg = 32) =>
  shade(new Mesh(new CylinderGeometry(rt, rb, h, seg), m));
const SPH = (r: number, m: Material) => shade(new Mesh(new SphereGeometry(r, 24, 18), m));

function put<T extends Object3D>(parent: Object3D, obj: T, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0): T {
  obj.position.set(x, y, z);
  obj.rotation.set(rx, ry, rz);
  parent.add(obj);
  return obj;
}

function canvasTex(w: number, h: number, draw: (x: CanvasRenderingContext2D, w: number, h: number) => void) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) draw(ctx, w, h);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const MONO = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';
const SERIF = '"Cormorant Garamond", Georgia, serif';

/* ---------- screens, drawn on canvas in sumi and washi ---------- */
function codeScreen() {
  return canvasTex(640, 420, (x, w, h) => {
    x.fillStyle = HEX.sumiDeep;
    x.fillRect(0, 0, w, h);
    x.fillStyle = HEX.sumi;
    x.fillRect(0, 0, w, 44);
    [HEX.ink, HEX.muted, HEX.moss].forEach((c, i) => {
      x.fillStyle = c;
      x.beginPath();
      x.arc(26 + i * 26, 22, 7, 0, Math.PI * 2);
      x.fill();
    });
    x.fillStyle = HEX.muted;
    x.font = `500 19px ${MONO}`;
    x.fillText('warid.web.id / hero.ts', 116, 29);
    const lines: [string, string][] = [
      ['const warid = {', HEX.washi],
      ["  city: 'Magelang',", HEX.moss],
      ['  projects: 26,', HEX.washi],
      ["  makes: ['web', 'games'],", HEX.moss],
      ['};', HEX.washi],
      ['', HEX.washi],
      ['function ship(idea) {', HEX.sakura],
      ['  return build(idea).quietly();', HEX.washi],
      ['}', HEX.sakura],
      ['', HEX.washi],
      ['// less, but better', HEX.muted],
    ];
    x.font = `20px ${MONO}`;
    lines.forEach(([text, color], i) => {
      x.fillStyle = '#5c4d44';
      x.fillText(String(i + 1).padStart(2, ' '), 18, 86 + i * 30);
      x.fillStyle = color;
      x.fillText(text, 62, 86 + i * 30);
    });
  });
}

function gameScreen() {
  return canvasTex(512, 420, (x, w, h) => {
    x.fillStyle = HEX.sumiDeep;
    x.fillRect(0, 0, w, h);
    x.fillStyle = HEX.muted;
    for (let i = 0; i < 40; i++) x.fillRect((i * 73) % w, (i * 41) % h, 2, 2);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const px = 92 + c * 70;
        const py = 70 + r * 56;
        x.fillStyle = r === 1 ? HEX.sakura : HEX.moss;
        x.fillRect(px, py, 36, 10);
        x.fillRect(px + 6, py + 10, 24, 12);
        x.fillRect(px, py + 22, 10, 10);
        x.fillRect(px + 26, py + 22, 10, 10);
        x.fillStyle = HEX.sumiDeep;
        x.fillRect(px + 9, py + 12, 5, 5);
        x.fillRect(px + 22, py + 12, 5, 5);
      }
    }
    x.fillStyle = HEX.washi;
    x.beginPath();
    x.moveTo(256, 322);
    x.lineTo(286, 362);
    x.lineTo(226, 362);
    x.closePath();
    x.fill();
    x.fillStyle = HEX.washi;
    x.font = `600 26px ${MONO}`;
    x.textAlign = 'center';
    x.fillText('26000', w / 2, 40);
  });
}

function marquee() {
  return canvasTex(640, 130, (x, w, h) => {
    x.fillStyle = HEX.washi;
    x.fillRect(0, 0, w, h);
    x.fillStyle = HEX.sumi;
    x.font = `italic 600 64px ${SERIF}`;
    x.textAlign = 'center';
    x.fillText('Warid Arcade', w / 2, 84);
    x.fillStyle = HEX.ink;
    x.beginPath();
    x.arc(w - 56, h / 2, 16, 0, Math.PI * 2);
    x.fill();
  });
}

/* ---------- models ---------- */
function buildLaptop(screen: CanvasTexture) {
  const g = new Group();
  put(g, RB(3.7, 0.22, 2.55, 0.09, mat(C.pewter, 0.5, 0.25)), 0, -1.55, 0.25);
  put(g, RB(3.45, 0.06, 2.3, 0.04, mat(C.card, 0.75)), 0, -1.41, 0.25);
  const key = mat(C.sumiSoft, 0.8);
  const keyInk = mat(C.ink, 0.7);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 11; c++) {
      put(g, RB(0.24, 0.05, 0.24, 0.02, r === 0 && c === 0 ? keyInk : key), -1.42 + c * 0.285, -1.36, -0.52 + r * 0.31);
    }
  }
  put(g, RB(1.15, 0.04, 0.62, 0.03, mat(C.paper, 0.6)), 0, -1.37, 0.98);
  put(g, CYL(0.1, 0.1, 3.3, mat(C.sumiSoft, 0.6)), 0, -1.43, -0.98, 0, 0, Math.PI / 2);

  const lid = put(g, new Group(), 0, -1.43, -0.98, -0.24);
  put(lid, RB(3.7, 2.55, 0.14, 0.08, mat(C.sumi, 0.6)), 0, 1.32, 0);
  const display = new Mesh(
    new PlaneGeometry(3.38, 2.24),
    new MeshStandardMaterial({ map: screen, roughness: 0.4, emissive: 0xffffff, emissiveMap: screen, emissiveIntensity: 0.42 }),
  );
  put(lid, display, 0, 1.32, 0.085);
  // A hanko seal on the back of the lid, in place of a logo.
  put(lid, RB(0.42, 0.42, 0.03, 0.05, mat(C.ink, 0.6)), 0, 1.32, -0.085);

  // A small cup of tea beside it.
  const cup = put(g, new Group(), 2.45, -1.66, 0.95);
  put(cup, CYL(0.3, 0.24, 0.5, mat(C.washi, 0.45)), 0, 0.25, 0);
  put(cup, CYL(0.27, 0.27, 0.02, mat(C.moss, 0.3), 32), 0, 0.46, 0);
  return g;
}

function buildController(screen: CanvasTexture) {
  const g = new Group();
  const body = put(g, new Group(), 0, -0.35, 0, 0.5);
  put(body, RB(3.6, 1.0, 2.1, 0.42, mat(C.card, 0.65)), 0, 0, 0);
  put(body, RB(3.3, 0.46, 1.8, 0.28, mat(C.washi, 0.6)), 0, 0.32, 0);
  for (const s of [-1, 1]) {
    put(body, RB(0.95, 1.65, 1.1, 0.4, mat(C.pewter, 0.7)), s * 1.72, -0.7, 0.32, 0, 0, s * -0.34);
    put(body, RB(0.8, 0.3, 0.48, 0.13, mat(C.sumiSoft, 0.7)), s * 1.25, 0.5, -1.0);
  }
  const dpad = put(body, new Group(), -1.05, 0.6, -0.28);
  put(dpad, RB(0.72, 0.15, 0.25, 0.05, mat(C.sumi, 0.7)));
  put(dpad, RB(0.25, 0.15, 0.72, 0.05, mat(C.sumi, 0.7)));
  ([
    [1.08, -0.62, C.sumi],
    [1.48, -0.24, C.ink],
    [1.08, 0.14, C.moss],
    [0.68, -0.24, C.sakura],
  ] as const).forEach(([bx, bz, color]) => put(body, CYL(0.17, 0.18, 0.15, mat(color, 0.6)), bx, 0.6, bz));
  for (const sx of [-0.48, 0.42]) {
    put(body, CYL(0.3, 0.33, 0.12, mat(C.sumiSoft, 0.7)), sx, 0.56, 0.42);
    put(body, CYL(0.23, 0.2, 0.15, mat(C.sumi, 0.8)), sx, 0.74, 0.42);
  }
  const mini = new Mesh(
    new PlaneGeometry(0.95, 0.6),
    new MeshStandardMaterial({ map: screen, roughness: 0.4, emissive: 0xffffff, emissiveMap: screen, emissiveIntensity: 0.4 }),
  );
  put(body, mini, 0, 0.59, -0.55, -Math.PI / 2);
  return g;
}

function buildArcade(screen: CanvasTexture, sign: CanvasTexture) {
  const g = new Group();
  const wood = mat(C.hinoki, 0.75);
  put(g, RB(2.3, 3.6, 1.65, 0.1, wood), 0, 0.05, -0.15);
  put(g, RB(2.02, 3.3, 0.12, 0.05, mat(C.washi, 0.7)), 0, 0.05, 0.7);
  const signMesh = new Mesh(
    new PlaneGeometry(1.94, 0.42),
    new MeshStandardMaterial({ map: sign, roughness: 0.6, emissive: 0xffffff, emissiveMap: sign, emissiveIntensity: 0.2 }),
  );
  signMesh.name = 'sign';
  put(g, signMesh, 0, 1.5, 0.77);
  put(g, RB(1.78, 1.45, 0.08, 0.04, mat(C.sumi, 0.6)), 0, 0.55, 0.75);
  const display = new Mesh(
    new PlaneGeometry(1.58, 1.26),
    new MeshStandardMaterial({ map: screen, roughness: 0.4, emissive: 0xffffff, emissiveMap: screen, emissiveIntensity: 0.45 }),
  );
  put(g, display, 0, 0.55, 0.8);
  const deck = put(g, new Group(), 0, -0.38, 0.76, 0.42);
  put(deck, RB(2.05, 0.15, 0.92, 0.05, mat(C.card, 0.7)), 0, 0, 0.3);
  put(deck, CYL(0.03, 0.04, 0.44, mat(C.sumiSoft, 0.6)), -0.58, 0.27, 0.32, 0.16, 0, 0.1);
  put(deck, SPH(0.13, mat(C.ink, 0.55)), -0.62, 0.5, 0.36);
  ([
    [0.18, 0.16, C.sumi],
    [0.48, 0.3, C.moss],
    [0.18, 0.46, C.sakura],
    [0.48, 0.6, C.sumi],
  ] as const).forEach(([bx, bz, color]) => put(deck, CYL(0.1, 0.11, 0.08, mat(color, 0.6)), bx, 0.11, bz));
  put(g, RB(1.5, 0.8, 0.08, 0.04, mat(C.hinokiDark, 0.8)), 0, -1.22, 0.72);
  put(g, RB(2.4, 0.22, 1.9, 0.06, mat(C.hinokiDark, 0.8)), 0, -1.78, -0.05);
  return g;
}

/* ---------- stage ---------- */
export function createStage(canvas: HTMLCanvasElement, opts: { still: boolean; small: boolean }): Stage {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.small ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 2.4, 12.4);
  camera.lookAt(0, -0.65, 0);

  scene.add(new HemisphereLight(0xfff6ea, 0x8a7666, 1.6));
  const sun = new DirectionalLight(0xfff1de, 1.9);
  sun.position.set(-5, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(opts.small ? 512 : 1024, opts.small ? 512 : 1024);
  sun.shadow.radius = 6;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  scene.add(sun);

  // Plinth: a low hinoki disc, three river stones, and an open ink circle.
  const ground = new Group();
  scene.add(ground);
  put(ground, CYL(3.15, 3.25, 0.26, mat(C.hinoki, 0.8), 64), 0, -1.93, 0);
  put(ground, CYL(3.0, 3.0, 0.02, mat(C.card, 0.9), 64), 0, -1.79, 0);
  const shadow = new Mesh(new CircleGeometry(5, 48), new ShadowMaterial({ opacity: 0.16 }));
  shadow.receiveShadow = true;
  put(ground, shadow, 0, -2.07, 0, -Math.PI / 2);
  ([
    [-2.55, 1.2, 0.26, C.stone],
    [-2.15, 1.75, 0.17, C.sumiSoft],
    [2.6, -1.25, 0.21, C.moss],
  ] as const).forEach(([sx, sz, r, color]) => {
    const pebble = put(ground, SPH(r, mat(color, 0.9)), sx, -1.78 + r * 0.45, sz);
    pebble.scale.set(1.25, 0.55, 1);
  });
  const enso = new Mesh(new TorusGeometry(3.55, 0.04, 10, 160, Math.PI * 1.82), mat(C.sumi, 0.9));
  put(ground, enso, 0, -1.6, 0, Math.PI / 2 + 0.05, 0, 0.6);

  const tilt = put(scene, new Group(), 0, 0, 0, 0.04);
  const spin = put(tilt, new Group());
  const bob = put(spin, new Group());
  spin.rotation.y = -0.6;

  const screen = codeScreen();
  const game = gameScreen();
  const models: Record<ModelKey, Group> = {
    laptop: buildLaptop(screen),
    controller: buildController(game),
    arcade: buildArcade(game, marquee()),
  };
  for (const [k, m] of Object.entries(models)) {
    m.visible = k === 'laptop';
    bob.add(m);
  }
  let current: ModelKey = 'laptop';
  let growFrom = 0; // time a model was swapped in, for a short settle

  /* size */
  const fit = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = camera.aspect < 1.1 ? 13.4 : 12.4;
    camera.updateProjectionMatrix();
    requestFrame();
  };
  const ro = new ResizeObserver(fit);
  ro.observe(canvas);

  /* drag to turn */
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let vel = 0;
  let tiltTarget = 0.04;
  let resumeAt = 0;
  const down = (e: PointerEvent) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    vel = 0;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('is-grabbing');
    requestFrame();
  };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    spin.rotation.y += dx * 0.01;
    vel = dx * 0.01;
    tiltTarget = Math.max(-0.2, Math.min(0.4, tiltTarget + dy * 0.003));
    requestFrame();
  };
  const up = () => {
    if (!dragging) return;
    dragging = false;
    resumeAt = performance.now() + 1200;
    canvas.classList.remove('is-grabbing');
    requestFrame();
  };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);

  /* render only while visible */
  let onScreen = true;
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) requestFrame();
  });
  io.observe(canvas);
  const onVisibility = () => !document.hidden && requestFrame();
  document.addEventListener('visibilitychange', onVisibility);

  const clock = new Clock();
  let raf = 0;
  let pending = false;
  function requestFrame() {
    if (pending) return;
    pending = true;
    raf = requestAnimationFrame(frame);
  }
  function frame() {
    pending = false;
    if (!onScreen || document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    let moving = dragging;

    if (!dragging) {
      if (Math.abs(vel) > 0.0004) {
        spin.rotation.y += vel;
        vel *= 0.93;
        moving = true;
      } else if (!opts.still && performance.now() >= resumeAt) {
        spin.rotation.y += dt * 0.2;
        moving = true;
      }
    }
    const dTilt = tiltTarget - tilt.rotation.x;
    tilt.rotation.x += dTilt * 0.08;
    if (Math.abs(dTilt) > 0.001) moving = true;

    if (!opts.still) {
      bob.position.y = Math.sin(t * 0.9) * 0.05;
      enso.rotation.z = 0.6 - t * 0.03;
    }
    if (growFrom) {
      const p = Math.min((performance.now() - growFrom) / 600, 1);
      const s = 0.9 + 0.1 * (1 - Math.pow(1 - p, 3));
      models[current].scale.setScalar(s);
      if (p >= 1) growFrom = 0;
      else moving = true;
    }

    renderer.render(scene, camera);
    if (moving || !opts.still) requestFrame();
  }

  const fontsReady = (document as Document & { fonts?: FontFaceSet }).fonts?.ready;
  fontsReady?.then(() => {
    // Redraw the arcade sign once the serif has loaded.
    const sign = models.arcade.getObjectByName('sign') as Mesh | undefined;
    if (sign) {
      const m = sign.material as MeshStandardMaterial;
      const fresh = marquee();
      m.map?.dispose();
      m.map = fresh;
      m.emissiveMap = fresh;
      m.needsUpdate = true;
    }
    requestFrame();
  });

  fit();
  requestFrame();

  return {
    show(key) {
      if (key === current) return;
      models[current].visible = false;
      current = key;
      models[current].visible = true;
      models[current].scale.setScalar(opts.still ? 1 : 0.9);
      growFrom = opts.still ? 0 : performance.now();
      requestFrame();
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      renderer.dispose();
    },
  };
}

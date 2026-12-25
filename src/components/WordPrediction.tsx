import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Hero scene: the headline is written the way a language model writes. For each
 * word three candidates float in as glass blocks; the picked one flies into its
 * place in the real <h1>, the others drift back and stay as the backdrop.
 *
 * It plays once and then stops rendering until the pointer moves. World units
 * are CSS pixels / 100 at z = 0, so DOM positions map straight into the scene.
 */

export interface Step {
  /** Candidate words; the first one is the word in the headline. */
  words: [string, string, string];
  /** Illustrative probabilities, in percent. */
  odds: [number, number, number];
}

type Theme = 'dark' | 'light';
type Lang = 'tr' | 'en';

const PX = 0.01;
const FOV = 35;
const FONT_PX = 44; // word size on a block, before it grows into the headline
const TEX_PX = 176;
const DEPTH = 0.24;

const START = 0.35;
/** Time for all words to be picked; longer headlines go faster, not longer. */
const WRITING = 4.9;
const FLIGHT = 0.6;

const PICKED_SLOT = [1, 0, 2, 1, 0];

const COLORS = {
  dark: { tint: '#8b7fd0', picked: '#7c4df0', ink: '#f1eff8', rim: '#d9d0ff', base: 0.13, rimPower: 0.75 },
  light: { tint: '#8f7fe0', picked: '#7444e8', ink: '#15122a', rim: '#6a4fd0', base: 0.12, rimPower: 0.5 },
} as const;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const vertexShader = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  varying vec2 vP;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    vP = position.xy;
    gl_Position = projectionMatrix * mv;
  }
`;

// Glass without an environment map: a rim that lights up at grazing angles plus
// one soft band of light that slides across the face as the block turns.
const fragmentShader = /* glsl */ `
  uniform vec3 uTint;
  uniform vec3 uPicked;
  uniform vec3 uRim;
  uniform float uBase;
  uniform float uRimPower;
  uniform float uPick;
  uniform float uOpacity;
  varying vec3 vN;
  varying vec3 vV;
  varying vec2 vP;
  void main() {
    vec3 n = normalize(vN);
    vec3 r = reflect(-normalize(vV), n);
    float rim = pow(1.0 - abs(dot(n, normalize(vV))), 1.6);
    float edge = smoothstep(0.05, 0.6, 1.0 - n.z);
    float band = smoothstep(0.16, 0.0, abs(r.x + r.y * 0.5 - 0.22 + vP.x * 0.08));
    float top = smoothstep(0.1, 0.9, r.y) * edge;
    vec3 color = mix(uTint, uPicked, uPick);
    float light = clamp(rim * 0.8 + top * 0.9 + edge * 0.25, 0.0, 1.0);
    color = mix(color, uRim, light * (1.0 - uPick * 0.5));
    float alpha = mix(uBase, 0.94, uPick) + light * uRimPower + band * 0.1;
    gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0) * uOpacity);
    #include <colorspace_fragment>
  }
`;

interface Label {
  texture: THREE.CanvasTexture;
  width: number;
  height: number;
}

/** White text on transparent, sized in world units; tinted by its material. */
function makeLabel(text: string, font: string, sizePx: number, scale: number, tracking = 0): Label {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const setup = () => {
    ctx.font = font;
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${tracking * sizePx}px`;
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#fff';
  };
  setup();
  const m = ctx.measureText(text);
  const pad = Math.ceil(sizePx * 0.12);
  canvas.width = Math.ceil(m.width) + pad * 2;
  canvas.height = Math.ceil((m.fontBoundingBoxAscent + m.fontBoundingBoxDescent) * 1.1);
  setup();
  // Centred on the font's content box, which is also what getClientRects() reports.
  ctx.fillText(text, pad, canvas.height / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return { texture, width: canvas.width * scale, height: canvas.height * scale };
}

function blockGeometry(w: number, h: number): THREE.ExtrudeGeometry {
  const bevel = 0.035;
  const x = w / 2 - bevel;
  const y = h / 2 - bevel;
  const r = 0.13;
  const s = new THREE.Shape();
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: DEPTH - bevel * 2,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 8,
  });
  g.translate(0, 0, -DEPTH + bevel);
  return g;
}

interface Block {
  step: number;
  cand: number;
  slot: number;
  /** Resting place: fractions of the free area, and depth. */
  home: { x: number; y: number; z: number };
  phase: number;
  /** Reach of the block to either side of the word's centre. */
  reach: { left: number; right: number };
  group: THREE.Group;
  glass: THREE.ShaderMaterial;
  word: THREE.MeshBasicMaterial;
  odds: THREE.MeshBasicMaterial;
  pos: THREE.Vector3;
  rot: THREE.Vector2;
  scale: number;
  opacity: number;
  from: { pos: THREE.Vector3; rot: THREE.Vector2; scale: number } | null;
  dispose: () => void;
}

function buildBlocks(steps: Step[], lang: Lang): Block[] {
  let rest = 0;
  return steps.flatMap((step, si) =>
    step.words.map((text, ci) => {
      const scale = (FONT_PX * PX) / TEX_PX;
      const word = makeLabel(text, `800 ${TEX_PX}px "Bricolage Grotesque Variable"`, TEX_PX, scale, -0.04);
      const odds = makeLabel(lang === 'tr' ? `%${step.odds[ci]}` : `${step.odds[ci]}%`, `500 72px "Instrument Sans Variable"`, 72, (17 * PX) / 72);

      const padX = 0.24;
      const gap = 0.14;
      const w = padX * 2 + word.width + gap + odds.width;
      const h = 0.74;
      const geometry = blockGeometry(w, h);
      const glass = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTint: { value: new THREE.Color() },
          uPicked: { value: new THREE.Color() },
          uRim: { value: new THREE.Color() },
          uBase: { value: 0 },
          uRimPower: { value: 0 },
          uPick: { value: 0 },
          uOpacity: { value: 0 },
        },
      });
      const text3d = (l: Label) =>
        new THREE.MeshBasicMaterial({ map: l.texture, transparent: true, depthWrite: false, toneMapped: false });
      const wordMat = text3d(word);
      const oddsMat = text3d(odds);
      const plane = new THREE.PlaneGeometry(1, 1);

      // The word sits at the group's origin, so landing in the headline is one position.
      const group = new THREE.Group();
      const body = new THREE.Mesh(geometry, glass);
      body.position.set((gap + odds.width) / 2, 0, 0);
      const wordMesh = new THREE.Mesh(plane, wordMat);
      wordMesh.scale.set(word.width, word.height, 1);
      wordMesh.position.z = 0.012;
      const oddsMesh = new THREE.Mesh(plane, oddsMat);
      oddsMesh.scale.set(odds.width, odds.height, 1);
      oddsMesh.position.set(word.width / 2 + gap + odds.width / 2, -0.02, 0.012);
      group.add(body, wordMesh, oddsMesh);
      group.visible = false;

      const picked = PICKED_SLOT[si % PICKED_SLOT.length];
      const others = [0, 1, 2].filter((s) => s !== picked);
      const n = ci === 0 ? 0 : rest++;
      const total = steps.length * 2;
      return {
        step: si,
        cand: ci,
        slot: ci === 0 ? picked : others[ci - 1],
        home: {
          x: (n % 2 ? 0.86 : 0.14) + Math.sin(n * 2.4) * 0.14,
          y: (n + 0.5) / total,
          z: -1.6 - (((n * 3) % total) / total) * 6.2,
        },
        phase: n * 1.7,
        reach: { left: word.width / 2 + padX, right: word.width / 2 + gap + odds.width + padX },
        group,
        glass,
        word: wordMat,
        odds: oddsMat,
        pos: new THREE.Vector3(),
        rot: new THREE.Vector2(),
        scale: 1,
        opacity: 0,
        from: null,
        dispose: () => {
          geometry.dispose();
          plane.dispose();
          glass.dispose();
          wordMat.dispose();
          oddsMat.dispose();
          word.texture.dispose();
          odds.texture.dispose();
        },
      };
    }),
  );
}

interface SceneProps {
  steps: Step[];
  lang: Lang;
  theme: Theme;
  still: boolean;
  slots: HTMLElement[];
}

function Scene({ steps, lang, theme, still, slots }: SceneProps) {
  const blocks = useMemo(() => buildBlocks(steps, lang), [steps, lang]);
  const invalidate = useThree((s) => s.invalidate);
  const clock = useRef(0);
  const fresh = useRef(true);
  const hovered = useRef(-1);
  const pointer = useRef(new THREE.Vector2());
  const eased = useRef(new THREE.Vector2());
  const order = useMemo(() => [...blocks], [blocks]);
  const goal = useMemo(() => new THREE.Vector3(), []);
  const ink = useMemo(() => new THREE.Color(), []);
  const white = useMemo(() => new THREE.Color('#ffffff'), []);
  const period = WRITING / (steps.length - 0.35);
  const pickDelay = period * 0.65;
  const end = START + period * (steps.length - 1) + pickDelay + FLIGHT;

  useEffect(() => () => blocks.forEach((b) => b.dispose()), [blocks]);

  useEffect(() => {
    const c = COLORS[theme];
    for (const b of blocks) {
      b.glass.uniforms.uTint.value.set(c.tint);
      b.glass.uniforms.uPicked.value.set(c.picked);
      b.glass.uniforms.uRim.value.set(c.rim);
      b.glass.uniforms.uBase.value = c.base;
      b.glass.uniforms.uRimPower.value = c.rimPower;
    }
    ink.set(c.ink);
    invalidate();
  }, [theme, blocks, ink, invalidate]);

  // Start. Without motion, go straight to the finished picture.
  useEffect(() => {
    clock.current = still ? end + 1 : 0;
    fresh.current = true;
    slots.forEach((el) => (el.style.opacity = still ? '1' : '0'));
    for (const b of blocks) {
      b.opacity = 0;
      b.from = null;
    }
    invalidate();
  }, [still, blocks, slots, end, invalidate]);

  useEffect(() => {
    if (still) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || window.scrollY > window.innerHeight) return;
      pointer.current.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
      invalidate();
    };
    window.addEventListener('pointermove', move, { passive: true });
    const off = slots.map((el, i) => {
      const enter = () => {
        hovered.current = i;
        invalidate();
      };
      const leave = () => {
        hovered.current = -1;
        invalidate();
      };
      el.addEventListener('pointerenter', enter);
      el.addEventListener('pointerleave', leave);
      return () => {
        el.removeEventListener('pointerenter', enter);
        el.removeEventListener('pointerleave', leave);
      };
    });
    return () => {
      window.removeEventListener('pointermove', move);
      off.forEach((f) => f());
    };
  }, [slots, still, invalidate]);

  useFrame((state, delta) => {
    const { width, height } = state.size;
    const cam = state.camera as THREE.PerspectiveCamera;
    const dist = (height * PX) / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    if (Math.abs(cam.position.z - dist) > 1e-4) {
      cam.position.set(0, 0, dist);
      cam.updateProjectionMatrix();
    }

    const snap = still || fresh.current;
    // While it plays, follow real time even at a few frames per second, so a slow
    // phone gets a choppier animation and not a later headline.
    const dt = Math.min(delta, clock.current < end ? 1 : 0.05);
    if (!still && !fresh.current) clock.current += dt;
    fresh.current = false;
    const T = clock.current;
    const done = T >= end;
    const small = width <= 760;
    const size = small ? 0.62 : 1;
    const area = small
      ? { x: width * 0.06, y: 22, w: width * 0.88, h: Math.min(262, height * 0.4) }
      : { x: width * 0.69, y: height * 0.04, w: width * 0.29, h: height * 0.88 };

    // Screen pixels to world, at any depth.
    const place = (px: number, py: number, z: number) => {
      const k = (dist - z) / dist;
      goal.set((px - width / 2) * PX * k, (height / 2 - py) * PX * k, z);
    };

    const canvasBox = state.gl.domElement.getBoundingClientRect();
    const damp = snap ? 1 : 1 - Math.exp(-7 * dt);
    let moving = !done && !still;

    if (!still) {
      eased.current.lerp(pointer.current, 1 - Math.exp(-5 * dt));
      if (eased.current.distanceTo(pointer.current) > 0.002) moving = true;
    }
    const px = eased.current.x;
    const py = eased.current.y;

    for (const b of blocks) {
      const begin = START + b.step * period + b.slot * 0.07;
      const pickAt = START + b.step * period + pickDelay;
      const chosen = b.cand === 0;
      let pick = 0;
      let visible = T >= begin;

      if (chosen && T >= pickAt) {
        // Flight into the headline.
        const el = slots[b.step];
        const t = clamp01((T - pickAt) / FLIGHT);
        const e = easeInOut(t);
        if (!b.from) b.from = { pos: b.pos.clone(), rot: b.rot.clone(), scale: b.scale };
        if (el) {
          const box = el.getBoundingClientRect();
          place(box.left - canvasBox.left + box.width / 2, box.top - canvasBox.top + box.height / 2, 0);
          const full = parseFloat(getComputedStyle(el).fontSize) / FONT_PX;
          b.pos.lerpVectors(b.from.pos, goal, e);
          b.pos.z += Math.sin(Math.PI * e) * 1.1;
          b.rot.set(b.from.rot.x * (1 - e), b.from.rot.y * (1 - e));
          b.scale = b.from.scale + (full - b.from.scale) * e;
          const land = clamp01((t - 0.86) / 0.14);
          el.style.opacity = String(land);
          b.opacity = 1;
          b.word.opacity = 1 - land;
          visible = t < 1;
        }
        pick = clamp01(t / 0.18) * (1 - clamp01((t - 0.5) / 0.4));
        b.glass.uniforms.uOpacity.value = 1 - clamp01((t - 0.5) / 0.4);
        b.odds.opacity = 1 - clamp01(t / 0.25);
        b.word.color.copy(ink).lerp(white, pick);
      } else {
        const recall = done && hovered.current === b.step;
        const front = (!chosen && T < pickAt) || chosen || recall;
        let alpha: number;
        if (front) {
          const off = b.slot - 1;
          place(
            area.x + area.w / 2 + (off === 0 ? 14 : -14) * size,
            area.y + area.h * (small ? 0.5 : 0.46) + off * (small ? 74 : 118),
            0.35 - b.slot * 0.3,
          );
          alpha = 1;
        } else {
          // Keep the whole block inside the free area.
          const k = (size / PX) * (dist / (dist - b.home.z));
          const min = area.x + b.reach.left * k;
          const max = area.x + area.w - b.reach.right * k;
          place(min + Math.max(0, max - min) * b.home.x, area.y + area.h * b.home.y, b.home.z);
          alpha = (done ? 0.78 : 0.34) * (1 + b.home.z * 0.06);
          if (done && hovered.current >= 0) alpha *= 0.35;
        }
        // Nearer blocks react more to the pointer.
        const near = 1 + b.home.z * 0.08;
        goal.x += px * 0.14 * near;
        goal.y -= py * 0.1 * near;
        const ry = -0.42 + px * 0.3 + (front ? 0 : Math.sin(b.phase) * 0.22);
        const rx = 0.1 + py * 0.2 + (front ? 0 : Math.cos(b.phase) * 0.12);

        if (visible && b.opacity === 0 && !snap) {
          // Enter from the depth, a little lower than the slot.
          b.pos.copy(goal);
          b.pos.z -= 5;
          b.pos.y -= 0.7;
          b.rot.set(0.5, -0.9);
          b.scale = size;
        }
        if (visible) {
          const left = b.pos.distanceTo(goal) + Math.abs(alpha - b.opacity);
          if (left > 0.003 && !snap) moving = true;
          b.pos.lerp(goal, damp);
          b.rot.set(b.rot.x + (rx - b.rot.x) * damp, b.rot.y + (ry - b.rot.y) * damp);
          b.scale = size;
          b.opacity += (alpha - b.opacity) * damp;
        }
        if (chosen && T > pickAt - 0.14) pick = clamp01((T - pickAt + 0.14) / 0.14) * 0.6;
        b.glass.uniforms.uOpacity.value = b.opacity;
        b.word.opacity = b.opacity;
        b.odds.opacity = b.opacity * 0.75;
        b.word.color.copy(ink).lerp(white, pick);
      }

      b.odds.color.copy(b.word.color);
      b.glass.uniforms.uPick.value = pick;
      b.group.visible = visible;
      b.group.position.copy(b.pos);
      b.group.rotation.set(b.rot.x, b.rot.y, 0);
      b.group.scale.setScalar(b.scale);
    }

    // Everything is transparent: draw back to front, each block right before its own text.
    order.sort((a, b) => a.pos.z - b.pos.z);
    order.forEach((b, i) => b.group.children.forEach((m, j) => (m.renderOrder = i * 3 + j)));

    if (moving) invalidate();
  });

  return (
    <>
      {blocks.map((b, i) => (
        <primitive key={i} object={b.group} />
      ))}
    </>
  );
}

class Boundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function hasWebGL(): boolean {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

/** `target` is the id of the headline whose words carry `data-word`. */
export default function WordPrediction({ steps, lang, target }: { steps: Step[]; lang: Lang; target: string }) {
  const [slots, setSlots] = useState<HTMLElement[] | null>(null);
  const [still, setStill] = useState(false);
  const [theme, setTheme] = useState<Theme>('dark');

  const showAll = () => {
    document.documentElement.classList.remove('words-pending');
    document.querySelectorAll<HTMLElement>(`#${target} [data-word]`).forEach((el) => (el.style.opacity = '1'));
  };

  useEffect(() => {
    if (!hasWebGL()) {
      showAll();
      return;
    }
    let alive = true;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setStill(motion.matches);
    const readTheme = () => setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
    sync();
    readTheme();
    motion.addEventListener('change', sync);
    document.addEventListener('themechange', readTheme);

    // The blocks are drawn with the site fonts, so those have to be there first.
    const sample = steps.flatMap((s) => s.words).join('');
    Promise.all([
      document.fonts.load(`800 ${TEX_PX}px "Bricolage Grotesque Variable"`, sample),
      document.fonts.load('500 72px "Instrument Sans Variable"', '%0123456789'),
    ])
      .catch(() => {})
      .then(() => {
        if (alive) setSlots([...document.querySelectorAll<HTMLElement>(`#${target} [data-word]`)]);
      });

    return () => {
      alive = false;
      motion.removeEventListener('change', sync);
      document.removeEventListener('themechange', readTheme);
    };
  }, []);

  if (!slots) return null;
  return (
    <Boundary onFail={showAll}>
      <Canvas
        flat
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 12], fov: FOV }}
        frameloop="demand"
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        onCreated={({ gl }) => {
          document.documentElement.classList.remove('words-pending');
          gl.domElement.addEventListener('webglcontextlost', showAll);
        }}
        style={{ pointerEvents: 'none' }}
      >
        <Scene steps={steps} lang={lang} theme={theme} still={still} slots={slots} />
      </Canvas>
    </Boundary>
  );
}

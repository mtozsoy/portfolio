import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Hero scene: a small multilayer perceptron in 3D. Each layer is a ring of
 * nodes; signals start at the input layer and propagate forward edge by edge,
 * lighting up the nodes they reach.
 */

type Theme = 'dark' | 'light';

/** Same values as --violet / --cyan in global.css. */
const PALETTE: Record<Theme, [THREE.Color, THREE.Color]> = {
  dark: [new THREE.Color('#8b5cf6'), new THREE.Color('#22d3ee')],
  light: [new THREE.Color('#7444e8'), new THREE.Color('#0b86a3')],
};

interface Graph {
  nodes: THREE.Vector3[];
  layerOf: number[];
  layerStart: number[];
  layerSizes: number[];
  edges: [number, number][];
  outgoing: number[][];
}

function buildGraph(layerSizes: number[], seed = 7): Graph {
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  const spacing = 2.1;
  const nodes: THREE.Vector3[] = [];
  const layerOf: number[] = [];
  const layerStart: number[] = [];
  layerSizes.forEach((size, li) => {
    layerStart.push(nodes.length);
    const x = (li - (layerSizes.length - 1) / 2) * spacing;
    const radius = 0.45 + Math.sqrt(size) * 0.48;
    for (let i = 0; i < size; i++) {
      const a = (i / size) * Math.PI * 2 + li * 0.6;
      nodes.push(new THREE.Vector3(x + (rand() - 0.5) * 0.25, Math.sin(a) * radius, Math.cos(a) * radius));
      layerOf.push(li);
    }
  });

  const edges: [number, number][] = [];
  const outgoing: number[][] = nodes.map(() => []);
  for (let li = 0; li < layerSizes.length - 1; li++) {
    for (let a = 0; a < layerSizes[li]; a++) {
      const from = layerStart[li] + a;
      let made = 0;
      for (let b = 0; b < layerSizes[li + 1]; b++) {
        if (rand() < 0.5) {
          outgoing[from].push(edges.length);
          edges.push([from, layerStart[li + 1] + b]);
          made++;
        }
      }
      if (!made) {
        const to = layerStart[li + 1] + Math.floor(rand() * layerSizes[li + 1]);
        outgoing[from].push(edges.length);
        edges.push([from, to]);
      }
    }
  }
  return { nodes, layerOf, layerStart, layerSizes, edges, outgoing };
}

function glowTexture(): THREE.Texture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.8)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface Pulse {
  edge: number;
  t: number;
  speed: number;
}

function Network({ compact, still, theme }: { compact: boolean; still: boolean; theme: Theme }) {
  const graph = useMemo(() => buildGraph(compact ? [4, 7, 8, 6, 3] : [5, 9, 12, 9, 4]), [compact]);
  const group = useRef<THREE.Group>(null);
  const nodesRef = useRef<THREE.InstancedMesh>(null);
  const pulsesRef = useRef<THREE.Points>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const maxPulses = compact ? 40 : 90;

  const [from, to] = PALETTE[theme];
  const layerColor = (li: number) => from.clone().lerp(to, li / (graph.layerSizes.length - 1));

  // Edges as one LineSegments with per-vertex gradient colour.
  const edgeGeom = useMemo(() => {
    const pos = new Float32Array(graph.edges.length * 6);
    const col = new Float32Array(graph.edges.length * 6);
    graph.edges.forEach(([a, b], i) => {
      const A = graph.nodes[a];
      const B = graph.nodes[b];
      pos.set([A.x, A.y, A.z, B.x, B.y, B.z], i * 6);
      const ca = layerColor(graph.layerOf[a]);
      const cb = layerColor(graph.layerOf[b]);
      col.set([ca.r, ca.g, ca.b, cb.r, cb.g, cb.b], i * 6);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }, [graph, theme]);

  const pulseGeom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(maxPulses * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(maxPulses * 3), 3));
    g.setDrawRange(0, 0);
    return g;
  }, [maxPulses]);

  const sprite = useMemo(() => glowTexture(), []);
  const activation = useMemo(() => new Float32Array(graph.nodes.length), [graph]);
  const pulses = useRef<Pulse[]>([]);
  const sinceWave = useRef(0);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  // Node colours, again whenever the theme changes.
  useEffect(() => {
    const mesh = nodesRef.current;
    if (!mesh) return;
    graph.nodes.forEach((p, i) => {
      tmp.position.copy(p);
      tmp.scale.setScalar(1);
      tmp.updateMatrix();
      mesh.setMatrixAt(i, tmp.matrix);
      mesh.setColorAt(i, layerColor(graph.layerOf[i]));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [graph, theme]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const { invalidate } = useThree();
  useEffect(() => {
    invalidate();
  }, [theme, still, invalidate]);

  const startWave = () => {
    const inputs = graph.layerSizes[0];
    const count = 1 + Math.floor(Math.random() * 2);
    for (let k = 0; k < count; k++) {
      const node = graph.layerStart[0] + Math.floor(Math.random() * inputs);
      activation[node] = 1;
      fire(node);
    }
  };

  const fire = (node: number) => {
    const out = graph.outgoing[node];
    if (!out.length) return;
    const branches = Math.random() < 0.35 ? 2 : 1;
    for (let k = 0; k < branches && pulses.current.length < maxPulses; k++) {
      pulses.current.push({
        edge: out[Math.floor(Math.random() * out.length)],
        t: 0,
        speed: 0.9 + Math.random() * 0.6,
      });
    }
  };

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const g = group.current;
    if (!g) return;

    // Slow spin plus pointer tilt.
    if (!still) g.rotation.y += dt * 0.12;
    const tx = pointer.current.y * 0.25;
    const tz = -pointer.current.x * 0.12;
    g.rotation.x += (tx - g.rotation.x) * 0.04;
    g.rotation.z += (tz - g.rotation.z) * 0.04;
    if (still) {
      g.rotation.y = -0.55;
      g.rotation.x = 0.18;
      g.rotation.z = 0;
    }

    // Pulses.
    if (!still) {
      sinceWave.current += dt;
      if (sinceWave.current > 0.55) {
        sinceWave.current = 0;
        startWave();
      }
      // Survivors first, then pulses spawned by arrivals this frame.
      const previous = pulses.current;
      pulses.current = [];
      const arrived: number[] = [];
      for (const p of previous) {
        p.t += dt * p.speed;
        if (p.t >= 1) arrived.push(graph.edges[p.edge][1]);
        else pulses.current.push(p);
      }
      for (const to of arrived) {
        activation[to] = 1;
        fire(to);
      }
    }

    const pos = pulseGeom.getAttribute('position') as THREE.BufferAttribute;
    const col = pulseGeom.getAttribute('color') as THREE.BufferAttribute;
    const list = pulses.current.slice(0, maxPulses);
    list.forEach((p, i) => {
      const [a, b] = graph.edges[p.edge];
      const A = graph.nodes[a];
      const B = graph.nodes[b];
      pos.setXYZ(i, A.x + (B.x - A.x) * p.t, A.y + (B.y - A.y) * p.t, A.z + (B.z - A.z) * p.t);
      tmpColor.copy(layerColor(graph.layerOf[a])).lerp(layerColor(graph.layerOf[b]), p.t);
      col.setXYZ(i, tmpColor.r, tmpColor.g, tmpColor.b);
    });
    pos.needsUpdate = true;
    col.needsUpdate = true;
    pulseGeom.setDrawRange(0, list.length);

    // Node flashes.
    const mesh = nodesRef.current;
    if (mesh) {
      for (let i = 0; i < graph.nodes.length; i++) {
        activation[i] = Math.max(0, activation[i] - dt * 1.6);
        tmp.position.copy(graph.nodes[i]);
        tmp.scale.setScalar(1 + activation[i] * 0.9);
        tmp.updateMatrix();
        mesh.setMatrixAt(i, tmp.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  const light = theme === 'light';

  return (
    <group ref={group} rotation={[0.18, -0.55, 0]}>
      <lineSegments geometry={edgeGeom}>
        <lineBasicMaterial vertexColors transparent opacity={light ? 0.32 : 0.22} depthWrite={false} />
      </lineSegments>
      <instancedMesh ref={nodesRef} args={[undefined, undefined, graph.nodes.length]}>
        <sphereGeometry args={[0.085, 16, 16]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <points ref={pulsesRef} geometry={pulseGeom}>
        <pointsMaterial
          map={sprite}
          size={light ? 0.32 : 0.42}
          vertexColors
          transparent
          depthWrite={false}
          blending={light ? THREE.NormalBlending : THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>
    </group>
  );
}

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function NeuralNet() {
  const wrap = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const [still, setStill] = useState(false);
  const [compact, setCompact] = useState(false);
  const [theme, setTheme] = useState<Theme>('dark');

  useEffect(() => {
    if (!hasWebGL()) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const small = window.matchMedia('(max-width: 760px)');
    const sync = () => {
      setStill(motion.matches);
      setCompact(small.matches);
    };
    sync();
    motion.addEventListener('change', sync);
    small.addEventListener('change', sync);

    const readTheme = () => setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
    readTheme();
    document.addEventListener('themechange', readTheme);

    // Render only while the scene is on screen and the tab is in front.
    let onScreen = true;
    const syncVisible = () => setVisible(onScreen && !document.hidden);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      syncVisible();
    });
    if (wrap.current) io.observe(wrap.current);
    document.addEventListener('visibilitychange', syncVisible);

    setReady(true);
    return () => {
      motion.removeEventListener('change', sync);
      small.removeEventListener('change', sync);
      document.removeEventListener('themechange', readTheme);
      document.removeEventListener('visibilitychange', syncVisible);
      io.disconnect();
    };
  }, []);

  return (
    <div ref={wrap} className="nn" style={{ width: '100%', height: '100%' }}>
      {ready && (
        <Boundary>
          <Canvas
            // Crossing the breakpoint swaps the graph: start over with a matching camera and no stale pulses.
            key={compact ? 'compact' : 'full'}
            dpr={[1, 1.75]}
            camera={{ position: [0, 0, compact ? 11.5 : 12], fov: 45 }}
            frameloop={still ? 'demand' : visible ? 'always' : 'never'}
            gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
            style={{ opacity: 0, animation: 'nn-in 1.4s ease forwards' }}
          >
            <Network compact={compact} still={still} theme={theme} />
          </Canvas>
          <style>{'@keyframes nn-in { to { opacity: 1 } }'}</style>
        </Boundary>
      )}
    </div>
  );
}

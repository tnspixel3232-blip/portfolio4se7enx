import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { StudioEnvironment } from '../shared';
import { damp, hasWebGL } from '../../lib/scroll';
import { SceneLoader } from '../../components/ui';
import { useInView } from '../../hooks/useInView';
import { useMotion } from '../../lib/motion';
import { useIsCompact } from '../../hooks/useMediaQuery';

export type HandGesture = 'open' | 'point' | 'pinch' | 'fist';

const FINGERS = [
  { name: 'index', x: -0.27, width: 0.115, lengths: [0.22, 0.15, 0.11] },
  { name: 'middle', x: -0.09, width: 0.12, lengths: [0.24, 0.16, 0.12] },
  { name: 'ring', x: 0.09, width: 0.112, lengths: [0.22, 0.15, 0.11] },
  { name: 'pinky', x: 0.26, width: 0.095, lengths: [0.18, 0.13, 0.1] },
] as const;

type Curl = [number, number, number];

const CURLS: Record<HandGesture, { fingers: Curl[]; thumb: Curl; spread: number }> = {
  open: {
    fingers: [
      [0.06, 0.05, 0.04],
      [0.05, 0.04, 0.03],
      [0.06, 0.05, 0.04],
      [0.07, 0.06, 0.05],
    ],
    thumb: [0.2, 0.15, 0.1],
    spread: 1,
  },
  point: {
    fingers: [
      [0.02, 0.02, 0.02],
      [1.5, 1.5, 1.15],
      [1.55, 1.5, 1.2],
      [1.6, 1.55, 1.2],
    ],
    thumb: [0.95, 0.7, 0.5],
    spread: 0.35,
  },
  pinch: {
    fingers: [
      [0.85, 0.95, 0.55],
      [0.9, 1.0, 0.6],
      [0.3, 0.25, 0.2],
      [0.35, 0.3, 0.25],
    ],
    thumb: [0.35, 0.5, 0.45],
    spread: 0.55,
  },
  fist: {
    fingers: [
      [1.55, 1.5, 1.2],
      [1.6, 1.55, 1.25],
      [1.6, 1.55, 1.25],
      [1.65, 1.6, 1.3],
    ],
    thumb: [1.1, 0.9, 0.7],
    spread: 0.2,
  },
};

const GRAPHITE = '#262624';
const DARK = '#121212';
const ACCENT = '#8f8f89';

function Finger({
  finger,
  index,
  gesture,
  handRef,
}: {
  finger: (typeof FINGERS)[number];
  index: number;
  gesture: HandGesture;
  handRef: RefObject<THREE.Group | null>;
}) {
  const base = useRef<THREE.Group>(null);
  const mid = useRef<THREE.Group>(null);
  const tip = useRef<THREE.Group>(null);
  const [mcp, pip, dip] = CURLS[gesture].fingers[index];

  const materials = useMemo(
    () => ({
      body: new THREE.MeshStandardMaterial({ color: GRAPHITE, metalness: 0.92, roughness: 0.3 }),
      joint: new THREE.MeshStandardMaterial({ color: ACCENT, metalness: 1, roughness: 0.24 }),
      dark: new THREE.MeshStandardMaterial({ color: DARK, metalness: 0.7, roughness: 0.45 }),
    }),
    [],
  );

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05);
    if (base.current) base.current.rotation.x = damp(base.current.rotation.x, mcp, 7, step);
    if (mid.current) mid.current.rotation.x = damp(mid.current.rotation.x, pip, 7, step);
    if (tip.current) tip.current.rotation.x = damp(tip.current.rotation.x, dip, 7, step);
    if (handRef.current) {
      // nothing to do here; hand transform is animated by the parent
    }
  });

  const [l1, l2, l3] = finger.lengths;
  const w = finger.width;
  const spread = (index - 1.5) * 0.055 * CURLS[gesture].spread;

  return (
    <group position={[finger.x, 0.26, 0]} rotation={[0, 0, -spread]}>
      <group ref={base}>
        <mesh position={[0, l1 / 2, 0]} material={materials.body}>
          <boxGeometry args={[w, l1, w * 0.95]} />
        </mesh>
        <mesh position={[0, l1, 0]} material={materials.joint}>
          <cylinderGeometry args={[w * 0.56, w * 0.56, w * 0.92, 16]} />
        </mesh>
        <mesh position={[0, l1, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.joint}>
          <torusGeometry args={[w * 0.45, 0.008, 6, 20]} />
        </mesh>
        <group ref={mid} position={[0, l1 + w * 0.1, 0]}>
          <mesh position={[0, l2 / 2, 0]} material={materials.body}>
            <boxGeometry args={[w * 0.9, l2, w * 0.85]} />
          </mesh>
          <mesh position={[0, l2, 0]} material={materials.joint}>
            <cylinderGeometry args={[w * 0.5, w * 0.5, w * 0.82, 16]} />
          </mesh>
          <group ref={tip} position={[0, l2 + w * 0.1, 0]}>
            <mesh position={[0, l3 / 2, 0]} material={materials.body}>
              <boxGeometry args={[w * 0.78, l3, w * 0.72]} />
            </mesh>
            <mesh position={[0, l3 * 0.72, 0]} material={materials.dark}>
              <boxGeometry args={[w * 0.74, l3 * 0.55, w * 0.68]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

function Thumb({ gesture }: { gesture: HandGesture }) {
  const base = useRef<THREE.Group>(null);
  const mid = useRef<THREE.Group>(null);
  const tip = useRef<THREE.Group>(null);
  const [mcp, pip, dip] = CURLS[gesture].thumb;
  const materials = useMemo(
    () => ({
      body: new THREE.MeshStandardMaterial({ color: GRAPHITE, metalness: 0.92, roughness: 0.3 }),
      joint: new THREE.MeshStandardMaterial({ color: ACCENT, metalness: 1, roughness: 0.24 }),
      dark: new THREE.MeshStandardMaterial({ color: DARK, metalness: 0.7, roughness: 0.45 }),
    }),
    [],
  );

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05);
    if (base.current) base.current.rotation.z = damp(base.current.rotation.z, 0.95 - mcp * 0.35, 7, step);
    if (mid.current) mid.current.rotation.z = damp(mid.current.rotation.z, -0.55 - pip * 0.3, 7, step);
    if (tip.current) tip.current.rotation.z = damp(tip.current.rotation.z, -0.3 - dip * 0.2, 7, step);
  });

  return (
    <group position={[-0.48, -0.02, 0.02]} rotation={[0.35, 0, 0]}>
      <group ref={base}>
        <mesh position={[0, 0.13, 0]} material={materials.body}>
          <boxGeometry args={[0.13, 0.26, 0.13]} />
        </mesh>
        <mesh position={[0, 0.26, 0]} material={materials.joint}>
          <sphereGeometry args={[0.062, 18, 18]} />
        </mesh>
        <group ref={mid} position={[0, 0.27, 0]}>
          <mesh position={[0, 0.1, 0]} material={materials.body}>
            <boxGeometry args={[0.115, 0.2, 0.115]} />
          </mesh>
          <group ref={tip} position={[0, 0.2, 0]}>
            <mesh position={[0, 0.075, 0]} material={materials.body}>
              <boxGeometry args={[0.1, 0.15, 0.1]} />
            </mesh>
            <mesh position={[0, 0.15, 0]} material={materials.dark}>
              <boxGeometry args={[0.095, 0.06, 0.095]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

function HandModel({ gesture, active, followPointer }: { gesture: HandGesture; active: boolean; followPointer: boolean }) {
  const hand = useRef<THREE.Group>(null);
  const pointer = useThree((state) => state.pointer);
  const materials = useMemo(
    () => ({
      body: new THREE.MeshStandardMaterial({ color: GRAPHITE, metalness: 0.92, roughness: 0.3 }),
      joint: new THREE.MeshStandardMaterial({ color: ACCENT, metalness: 1, roughness: 0.22 }),
      dark: new THREE.MeshStandardMaterial({ color: DARK, metalness: 0.7, roughness: 0.42 }),
    }),
    [],
  );

  useFrame((state, delta) => {
    const step = Math.min(delta, 0.05);
    if (!hand.current) return;
    const time = state.clock.elapsedTime;
    const targetY = (followPointer && active ? pointer.x * 0.45 : 0) + (active ? Math.sin(time * 0.25) * 0.16 : 0);
    const targetX = followPointer && active ? pointer.y * 0.3 : 0.05;
    hand.current.rotation.y = damp(hand.current.rotation.y, targetY, 2.6, step);
    hand.current.rotation.x = damp(hand.current.rotation.x, -targetX, 2.6, step);
    hand.current.position.y = damp(hand.current.position.y, active ? Math.sin(time * 0.8) * 0.018 : 0, 3, step);
  });

  return (
    <group ref={hand} position={[0, 0, 0]} scale={1.05}>
      {/* palm */}
      <mesh material={materials.body}>
        <boxGeometry args={[0.74, 0.5, 0.2]} />
      </mesh>
      <mesh position={[0, 0.01, 0.105]} material={materials.dark}>
        <boxGeometry args={[0.6, 0.38, 0.02]} />
      </mesh>
      {[0.1, -0.02, -0.14].map((y) => (
        <mesh key={y} position={[0, y, 0.118]} material={materials.joint}>
          <boxGeometry args={[0.5, 0.008, 0.004]} />
        </mesh>
      ))}
      {/* wrist */}
      <mesh position={[0, -0.34, 0]} material={materials.body}>
        <cylinderGeometry args={[0.17, 0.2, 0.2, 24]} />
      </mesh>
      <mesh position={[0, -0.44, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.joint}>
        <torusGeometry args={[0.19, 0.012, 8, 32]} />
      </mesh>
      <mesh position={[0, -0.26, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.dark}>
        <torusGeometry args={[0.175, 0.02, 8, 32]} />
      </mesh>

      {FINGERS.map((finger, index) => (
        <Finger key={finger.name} finger={finger} index={index} gesture={gesture} handRef={hand} />
      ))}
      <Thumb gesture={gesture} />

      {/* knuckle bar */}
      <mesh position={[0, 0.26, 0.02]} material={materials.joint}>
        <boxGeometry args={[0.68, 0.05, 0.16]} />
      </mesh>
    </group>
  );
}

function StaticHand() {
  return (
    <div className="scene__fallback" aria-hidden="true">
      <svg viewBox="0 0 220 260" width="200">
        <g fill="none" stroke="#8a8a84">
          <rect x="66" y="120" width="90" height="72" rx="4" />
          <rect x="86" y="66" width="18" height="58" />
          <rect x="108" y="54" width="18" height="70" />
          <rect x="130" y="66" width="16" height="58" />
          <rect x="150" y="84" width="14" height="40" />
          <path d="M66 150 l-26 24" />
          <path d="M78 192 v26 M144 192 v26" />
        </g>
        <circle cx="95" cy="98" r="3" fill="#f5f5f2" />
        <circle cx="117" cy="86" r="3" fill="#f5f5f2" />
        <circle cx="138" cy="98" r="3" fill="#f5f5f2" />
      </svg>
      <p className="mono">GESTURE MODEL — STATIC MODE</p>
    </div>
  );
}

export default function HandScene({
  gesture,
  className,
  followPointer = true,
}: {
  gesture: HandGesture;
  className?: string;
  followPointer?: boolean;
}) {
  const [webgl] = useState(() => hasWebGL());
  const compact = useIsCompact();
  const { ambient } = useMotion();
  const [ref, inView] = useInView<HTMLDivElement>({ rootMargin: '140px' });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!inView) return;
    const timer = window.setTimeout(() => setMounted(true), 80);
    return () => window.clearTimeout(timer);
  }, [inView]);

  return (
    <div ref={ref} className={className} aria-hidden="true">
      {!webgl ? (
        <StaticHand />
      ) : !mounted ? (
        <SceneLoader label="Loading gesture model" />
      ) : (
        <Canvas
          dpr={compact ? [1, 1.4] : [1, 1.8]}
          frameloop={inView && ambient ? 'always' : 'demand'}
          camera={{ fov: 30, position: [0, 0.15, 3.4], near: 0.1, far: 20 }}
          gl={{ antialias: true, alpha: true }}
          onCreated={({ gl, camera }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.06;
            gl.setClearAlpha(0);
            camera.lookAt(0, 0.05, 0);
          }}
        >
          <StudioEnvironment />
          <ambientLight intensity={0.45} />
          <directionalLight position={[1.6, 3, 3]} intensity={2.8} color="#fffdf7" />
          <directionalLight position={[-3, 1.5, 1]} intensity={1.2} color="#cdd0d4" />
          <pointLight position={[0, -1.4, 1.6]} intensity={1.1} distance={5} decay={2} />
          <HandModel gesture={gesture} active={inView} followPointer={followPointer} />
        </Canvas>
      )}
    </div>
  );
}

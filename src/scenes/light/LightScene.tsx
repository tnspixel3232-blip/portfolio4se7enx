import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { StudioEnvironment } from '../shared';
import { fitModel, directionFromAngles } from '../building/framing';
import { hasWebGL } from '../../lib/scroll';
import { useInView } from '../../hooks/useInView';
import { useMotion } from '../../lib/motion';
import { SceneBoundary, SceneLoader } from '../../components/ui';

type Props = { on: boolean; onToggle: () => void; className?: string };

const ROOM = { width: 5, depth: 4.2, height: 3.4 };
const BOX = new THREE.Box3(new THREE.Vector3(-2.5, 0, -2.1), new THREE.Vector3(2.5, 3.4, 2.1));

/** Soft radial sprite used for the lamp halo and the pool of light. */
function makeGlow() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255, 232, 196, 1)');
  gradient.addColorStop(0.32, 'rgba(255, 208, 148, 0.5)');
  gradient.addColorStop(1, 'rgba(255, 190, 120, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function Room({ on, onToggle, still }: { on: boolean; onToggle: () => void; still: boolean }) {
  const glow = useMemo(makeGlow, []);
  const plateEdges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(0.4, 0.52, 0.03)), []);
  const light = useRef<THREE.PointLight>(null);
  const ambient = useRef<THREE.AmbientLight>(null);
  const bulb = useRef<THREE.MeshStandardMaterial>(null);
  const inner = useRef<THREE.MeshStandardMaterial>(null);
  const pool = useRef<THREE.MeshBasicMaterial>(null);
  const halo = useRef<THREE.SpriteMaterial>(null);
  const rocker = useRef<THREE.Group>(null);
  const level = useRef(0);
  const [hover, setHover] = useState<string | null>(null);

  const materials = useMemo(
    () => ({
      wall: new THREE.MeshStandardMaterial({ color: '#232323', roughness: 0.92, metalness: 0.04 }),
      floor: new THREE.MeshStandardMaterial({ color: '#1b1b1b', roughness: 0.86, metalness: 0.06 }),
      rug: new THREE.MeshStandardMaterial({ color: '#2b2b2b', roughness: 0.98, metalness: 0 }),
      shade: new THREE.MeshStandardMaterial({
        color: '#d7d7d7',
        roughness: 0.5,
        metalness: 0.25,
        side: THREE.DoubleSide,
      }),
      cord: new THREE.MeshStandardMaterial({ color: '#0d0d0d', roughness: 0.7 }),
      plate: new THREE.MeshStandardMaterial({ color: '#e6e6e6', roughness: 0.55, metalness: 0.05 }),
      rocker: new THREE.MeshStandardMaterial({ color: '#c9c9c9', roughness: 0.5, metalness: 0.1 }),
      frame: new THREE.MeshStandardMaterial({ color: '#2c2c2c', roughness: 0.7 }),
      outline: new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.28 }),
      window: new THREE.MeshStandardMaterial({ color: '#0b0b0b', roughness: 0.35, metalness: 0.3 }),
    }),
    [],
  );

  useEffect(() => () => Object.values(materials).forEach((material) => material.dispose()), [materials]);
  useEffect(() => () => glow?.dispose(), [glow]);
  useEffect(() => () => plateEdges.dispose(), [plateEdges]);

  useEffect(() => {
    document.body.style.cursor = hover ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hover]);

  useFrame((state, delta) => {
    const step = Math.min(delta, 0.05);
    const target = on ? 1 : 0;
    level.current = still ? target : THREE.MathUtils.damp(level.current, target, 7, step);
    const k = still ? target : level.current;

    if (light.current) light.current.intensity = k * 30;
    if (ambient.current) ambient.current.intensity = 0.4 - k * 0.18;
    if (bulb.current) bulb.current.emissiveIntensity = k * 3.4;
    if (inner.current) inner.current.emissiveIntensity = k * 2.2;
    if (pool.current) pool.current.opacity = k * 0.7;
    if (halo.current) halo.current.opacity = k * 0.6;
    if (rocker.current) {
      rocker.current.rotation.x = THREE.MathUtils.damp(rocker.current.rotation.x, on ? 0.2 : -0.2, 12, step);
    }
    void state;
  });

  const interactive = (id: string) => ({
    onPointerOver: (event: { stopPropagation: () => void }) => {
      event.stopPropagation();
      setHover(id);
    },
    onPointerOut: () => setHover(null),
    onClick: (event: { stopPropagation: () => void }) => {
      event.stopPropagation();
      onToggle();
    },
  });

  return (
    <>
      <StudioEnvironment />
      <ambientLight ref={ambient} intensity={0.4} />

      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={materials.floor}>
        <planeGeometry args={[ROOM.width, ROOM.depth]} />
      </mesh>

      {/* back wall */}
      <mesh position={[0, ROOM.height / 2, -ROOM.depth / 2]} receiveShadow material={materials.wall}>
        <planeGeometry args={[ROOM.width, ROOM.height]} />
      </mesh>

      {/* left wall */}
      <mesh
        position={[-ROOM.width / 2, ROOM.height / 2, 0]}
        rotation={[0, Math.PI / 2, 0]}
        receiveShadow
        material={materials.wall}
      >
        <planeGeometry args={[ROOM.depth, ROOM.height]} />
      </mesh>

      {/* narrow ceiling beam that carries the pendant */}
      <mesh position={[0, ROOM.height - 0.03, -1.55]} material={materials.wall}>
        <boxGeometry args={[ROOM.width, 0.06, 1.5]} />
      </mesh>

      {/* window on the back wall */}
      <group position={[1.2, 1.95, -ROOM.depth / 2 + 0.03]}>
        <mesh material={materials.window}>
          <planeGeometry args={[2, 1.55]} />
        </mesh>
        <mesh position={[0, 0.78, 0.01]} material={materials.frame}>
          <boxGeometry args={[2.08, 0.05, 0.04]} />
        </mesh>
        <mesh position={[0, -0.78, 0.01]} material={materials.frame}>
          <boxGeometry args={[2.08, 0.05, 0.04]} />
        </mesh>
        <mesh position={[-1.02, 0, 0.01]} material={materials.frame}>
          <boxGeometry args={[0.05, 1.6, 0.04]} />
        </mesh>
        <mesh position={[1.02, 0, 0.01]} material={materials.frame}>
          <boxGeometry args={[0.05, 1.6, 0.04]} />
        </mesh>
      </group>

      {/* rug — its surface shows the light arriving */}
      <mesh position={[0, 0.012, -0.85]} receiveShadow material={materials.rug}>
        <boxGeometry args={[2.6, 0.02, 1.9]} />
      </mesh>

      {/* pendant */}
      <group position={[0, 2.34, -0.85]}>
        <mesh position={[0, 0.53, 0]} material={materials.cord}>
          <cylinderGeometry args={[0.012, 0.012, 1.06, 8]} />
        </mesh>
        <mesh
          castShadow
          material={materials.shade}
          onPointerOver={(event) => {
            event.stopPropagation();
            setHover('lamp');
          }}
          onPointerOut={() => setHover(null)}
          onClick={(event) => {
            event.stopPropagation();
            onToggle();
          }}
        >
          <coneGeometry args={[0.38, 0.34, 40, 1, true]} />
        </mesh>
        <mesh position={[0, -0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.33, 32]} />
          <meshStandardMaterial ref={inner} color="#2a1f11" emissive="#ffd79a" emissiveIntensity={0} roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <sphereGeometry args={[0.07, 20, 20]} />
          <meshStandardMaterial ref={bulb} color="#3a2c18" emissive="#ffd79a" emissiveIntensity={0} toneMapped={false} />
        </mesh>
      </group>

      {/* lamp light + halo */}
      <pointLight
        ref={light}
        position={[0, 2.12, -0.85]}
        color="#ffd79a"
        intensity={0}
        distance={11}
        decay={2}
        castShadow
        shadow-mapSize={[512, 512]}
        shadow-camera-near={0.1}
        shadow-camera-far={12}
        shadow-bias={-0.0015}
        shadow-normalBias={0.02}
      />
      {glow ? (
        <sprite position={[0, 2.16, -0.85]} scale={[2.6, 2.6, 1]}>
          <spriteMaterial
            ref={halo}
            map={glow}
            color="#ffd79a"
            transparent
            opacity={0}
            depthWrite={false}
            depthTest={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </sprite>
      ) : null}

      {/* pool of light on the floor */}
      {glow ? (
        <mesh position={[0, 0.02, -0.9]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[2.1, 48]} />
          <meshBasicMaterial
            ref={pool}
            map={glow}
            color="#ffcf8a"
            transparent
            opacity={0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
      ) : null}

      {/* physical switch on the back wall, beside the window */}
      <group position={[-1.95, 1.42, -ROOM.depth / 2 + 0.02]}>
        <mesh material={materials.plate} castShadow {...interactive('switch')}>
          <boxGeometry args={[0.4, 0.52, 0.03]} />
        </mesh>
        <lineSegments geometry={plateEdges} material={materials.outline} />
        <group ref={rocker} position={[0, 0, 0.034]}>
          <mesh material={materials.rocker} {...interactive('switch')}>
            <boxGeometry args={[0.2, 0.28, 0.035]} />
          </mesh>
        </group>
        {/* generous, invisible hit area so the switch stays easy to tap */}
        <mesh position={[0, 0, 0.08]} {...interactive('switch')}>
          <planeGeometry args={[0.95, 1.15]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        {hover === 'switch' || hover === 'lamp' ? (
          <pointLight position={[0.3, 0.2, 0.3]} intensity={0.6} distance={1.6} color="#ffffff" />
        ) : null}
      </group>
    </>
  );
}

function CameraRig() {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const size = useThree((state) => state.size);
  const last = useRef(0);

  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    if (Math.abs(aspect - last.current) < 0.02) return;
    last.current = aspect;
    const direction = directionFromAngles(0.5, 0.1);
    const { distance, center } = fitModel(BOX, {
      fov: 34,
      aspect,
      direction,
      marginX: 0.93,
      marginY: 0.86,
    });
    // A slightly tighter framing than the strict fit: the room reads as an
    // architectural section and may run off the left edge.
    camera.position.copy(center).addScaledVector(direction, distance * 0.86);
    camera.lookAt(0, 1.46, -0.3);
    camera.updateProjectionMatrix();
  }, [camera, size]);

  return null;
}

/** CSS/SVG room used when WebGL is unavailable — still fully interactive. */
function LightFallback({ on }: { on: boolean }) {
  return (
    <div className="lightfallback" data-on={on} aria-hidden="true">
      <div className="lightfallback__glow" />
      <svg viewBox="0 0 640 420" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="lb-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={on ? '#3a3025' : '#1b1b1b'} />
            <stop offset="1" stopColor={on ? '#241c13' : '#131313'} />
          </linearGradient>
          <linearGradient id="lb-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={on ? '#33291d' : '#171717'} />
            <stop offset="1" stopColor={on ? '#1d1710' : '#101010'} />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="640" height="420" fill="#0b0b0b" />
        <polygon points="70,70 570,70 570,300 70,300" fill="url(#lb-wall)" stroke="rgba(255,255,255,0.12)" />
        <polygon points="70,300 570,300 630,390 10,390" fill="url(#lb-floor)" stroke="rgba(255,255,255,0.12)" />
        <rect x="380" y="120" width="150" height="112" fill="#0a0a0a" stroke="rgba(255,255,255,0.16)" />
        <line x1="455" y1="120" x2="455" y2="232" stroke="rgba(255,255,255,0.12)" />
        <line x1="290" y1="70" x2="290" y2="120" stroke="rgba(255,255,255,0.35)" />
        <polygon points="250,120 330,120 306,158 274,158" fill={on ? '#efe6d6' : '#d0d0d0'} stroke="rgba(0,0,0,0.35)" />
        <ellipse cx="290" cy="196" rx="86" ry="22" fill={on ? 'rgba(255,215,154,0.55)' : 'rgba(255,255,255,0.04)'} />
        <rect x="82" y="150" width="18" height="30" rx="3" fill="#e6e6e6" />
        <rect x="86" y={on ? 154 : 162} width="10" height="9" rx="2" fill="#bdbdbd" />
      </svg>
      <span className="lightfallback__note">STATIC ROOM · WEBGL UNAVAILABLE</span>
    </div>
  );
}

export default function LightScene({ on, onToggle, className }: Props) {
  const [webgl] = useState(() => hasWebGL());
  const { ambient } = useMotion();
  const [ref, inView] = useInView<HTMLDivElement>({ rootMargin: '100px' });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!inView) return;
    const timer = window.setTimeout(() => setMounted(true), 60);
    return () => window.clearTimeout(timer);
  }, [inView]);

  return (
    <div ref={ref} className={className}>
      <SceneBoundary fallback={<LightFallback on={on} />}>
        {!webgl ? (
          <LightFallback on={on} />
        ) : !mounted ? (
          <SceneLoader label="Loading the room" />
        ) : (
          <Canvas
            dpr={[1, 1.8]}
            shadows
            frameloop={inView ? 'always' : 'demand'}
            camera={{ fov: 34, position: [4, 3, 6], near: 0.1, far: 40 }}
            gl={{ antialias: true, alpha: true }}
            onCreated={({ gl }) => {
              gl.toneMapping = THREE.ACESFilmicToneMapping;
              gl.toneMappingExposure = 1.05;
              gl.setClearAlpha(0);
              gl.shadowMap.type = THREE.PCFSoftShadowMap;
            }}
          >
            <Suspense fallback={null}>
              <Room on={on} onToggle={onToggle} still={!ambient} />
              <CameraRig />
            </Suspense>
          </Canvas>
        )}
      </SceneBoundary>
    </div>
  );
}

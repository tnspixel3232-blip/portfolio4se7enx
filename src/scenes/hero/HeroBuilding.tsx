import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getLevels, getCore, LEVEL } from '../building/geometry';
import { fitModel, directionFromAngles } from '../building/framing';
import { StudioEnvironment } from '../shared';
import { hasWebGL } from '../../lib/scroll';
import { useInView } from '../../hooks/useInView';
import { useMotion } from '../../lib/motion';
import { SceneBoundary, SceneLoader } from '../../components/ui';

const BOX = new THREE.Box3(new THREE.Vector3(-1.95, 0, -1.55), new THREE.Vector3(1.95, 4.95, 1.55));

function Building({ still }: { still: boolean }) {
  const levels = getLevels();
  const core = getCore();
  const group = useRef<THREE.Group>(null);

  const materials = useMemo(
    () => ({
      body: new THREE.MeshStandardMaterial({ color: '#1c1c1c', metalness: 0.45, roughness: 0.45 }),
      core: new THREE.MeshStandardMaterial({ color: '#141414', metalness: 0.5, roughness: 0.5 }),
      edge: new THREE.LineBasicMaterial({ color: '#bdbdbd', transparent: true, opacity: 0.55 }),
      coreEdge: new THREE.LineBasicMaterial({ color: '#6f6f6f', transparent: true, opacity: 0.4 }),
      node: new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
    }),
    [],
  );

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    const targetY = still ? 0.55 : 0.6 + Math.sin(t * 0.16) * 0.18 + state.pointer.x * 0.16;
    const targetX = still ? 0 : 0.02 + state.pointer.y * 0.04;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetY, 2.2, 1 / 60);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, targetX, 2.2, 1 / 60);
    group.current.position.y = still ? 0 : Math.sin(t * 0.6) * 0.015;
  });

  return (
    <group ref={group}>
      {levels.map((level, index) => (
        <group key={index} position={[0, index * (LEVEL.height + LEVEL.gap), 0]}>
          <mesh geometry={level.body} material={materials.body} />
          <lineSegments geometry={level.edges} material={materials.edge} />
          {level.nodes.map((node) => (
            <mesh key={node.label} position={node.position} material={materials.node}>
              <sphereGeometry args={[0.018, 6, 6]} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh geometry={core.body} material={materials.core} />
      <lineSegments geometry={core.edges} material={materials.coreEdge} />
    </group>
  );
}

/** Fits the model into the frame on every aspect ratio. */
function CameraRig() {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const size = useThree((state) => state.size);
  const last = useRef(0);

  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    if (Math.abs(aspect - last.current) < 0.02) return;
    last.current = aspect;
    const direction = directionFromAngles(0.55, 0.18);
    const { distance, center } = fitModel(BOX, {
      fov: 30,
      aspect,
      direction,
      marginX: aspect < 0.9 ? 0.82 : 0.8,
      marginY: 0.86,
    });
    camera.position.copy(center).addScaledVector(direction, distance);
    camera.lookAt(center.x, center.y - 0.1, center.z);
    camera.updateProjectionMatrix();
  }, [camera, size]);

  return null;
}

function StaticBuilding() {
  return (
    <div className="scene__fallback" aria-hidden="true">
      <svg viewBox="0 0 320 340" width="220">
        {[0, 1, 2, 3, 4].map((level) => {
          const y = 250 - level * 38;
          return (
            <g key={level} fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.45)" strokeWidth="1">
              <polygon points={`100,${y - 32} 160,${y - 16} 100,${y} 40,${y - 16}`} />
              <polygon points={`40,${y - 16} 100,${y} 100,${y + 14} 40,${y - 2}`} />
              <polygon points={`100,${y} 160,${y - 16} 160,${y - 2} 100,${y + 14}`} />
              <circle cx="128" cy={y - 6} r="1.6" fill="#fff" stroke="none" />
            </g>
          );
        })}
      </svg>
      <span className="scene__label">FIVE-LEVEL MODEL</span>
    </div>
  );
}

export default function HeroBuilding({ className }: { className?: string }) {
  const [webgl] = useState(() => hasWebGL());
  const { ambient } = useMotion();
  const [ref, inView] = useInView<HTMLDivElement>({ rootMargin: '120px' });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!inView) return;
    const timer = window.setTimeout(() => setMounted(true), 60);
    return () => window.clearTimeout(timer);
  }, [inView]);

  return (
    <div ref={ref} className={className} aria-hidden="true">
      <SceneBoundary fallback={<StaticBuilding />}>
        {!webgl ? (
          <StaticBuilding />
        ) : !mounted ? (
          <SceneLoader label="Loading model" />
        ) : (
          <Canvas
            dpr={[1, 1.7]}
            frameloop={inView ? 'always' : 'demand'}
            camera={{ fov: 30, position: [4, 3, 6], near: 0.1, far: 40 }}
            gl={{ antialias: true, alpha: true }}
            onCreated={({ gl }) => {
              gl.toneMapping = THREE.ACESFilmicToneMapping;
              gl.toneMappingExposure = 1.05;
              gl.setClearAlpha(0);
            }}
          >
            <Suspense fallback={null}>
              <StudioEnvironment />
              <ambientLight intensity={0.55} />
              <directionalLight position={[4, 7, 5]} intensity={2.1} color="#ffffff" />
              <directionalLight position={[-5, 2, -4]} intensity={0.7} color="#c9c9c9" />
              <Building still={!ambient} />
              <CameraRig />
            </Suspense>
          </Canvas>
        )}
      </SceneBoundary>
    </div>
  );
}

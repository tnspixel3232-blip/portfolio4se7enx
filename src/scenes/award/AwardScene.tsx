import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { StudioEnvironment } from '../shared';
import { damp, hasWebGL } from '../../lib/scroll';
import { SceneLoader } from '../../components/ui';
import { useInView } from '../../hooks/useInView';
import { useMotion } from '../../lib/motion';
import { useIsCompact } from '../../hooks/useMediaQuery';

function Emblem({ ambient }: { ambient: boolean }) {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);

  const materials = useMemo(
    () => ({
      steel: new THREE.MeshStandardMaterial({ color: '#9a8f78', metalness: 1, roughness: 0.26 }),
      dark: new THREE.MeshStandardMaterial({ color: '#1b1a17', metalness: 0.95, roughness: 0.34 }),
      bright: new THREE.MeshStandardMaterial({ color: '#e8d9b8', metalness: 1, roughness: 0.16 }),
    }),
    [],
  );

  useFrame((state, delta) => {
    const step = Math.min(delta, 0.05);
    const time = state.clock.elapsedTime;
    if (group.current) {
      const targetY = ambient ? time * 0.28 : 0.4;
      group.current.rotation.y = damp(group.current.rotation.y, targetY, 1.6, step);
      group.current.rotation.x = 0.22 + (ambient ? Math.sin(time * 0.32) * 0.05 : 0);
      group.current.position.y = ambient ? Math.sin(time * 0.7) * 0.02 : 0;
    }
    if (inner.current) {
      inner.current.rotation.z = damp(inner.current.rotation.z, ambient ? Math.sin(time * 0.18) * 0.06 : 0, 2, step);
    }
  });

  return (
    <group ref={group}>
      {/* octagonal medallion */}
      <mesh material={materials.dark} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.02, 1.02, 0.1, 8]} />
      </mesh>
      <mesh material={materials.steel} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.055]}>
        <cylinderGeometry args={[0.98, 0.98, 0.03, 8]} />
      </mesh>
      <mesh material={materials.dark} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.07]}>
        <cylinderGeometry args={[0.9, 0.9, 0.06, 8]} />
      </mesh>

      {/* engraved rings */}
      {[0.86, 0.72, 0.46].map((radius, index) => (
        <mesh
          key={radius}
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, 0, 0.075 + index * 0.002]}
          material={index === 1 ? materials.steel : materials.bright}
        >
          <torusGeometry args={[radius, index === 2 ? 0.012 : 0.008, 6, 64]} />
        </mesh>
      ))}

      {/* perimeter studs */}
      {Array.from({ length: 8 }, (_, index) => {
        const angle = (index / 8) * Math.PI * 2 + Math.PI / 8;
        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * 0.9, Math.sin(angle) * 0.9, 0.09]}
            material={materials.bright}
          >
            <sphereGeometry args={[0.026, 12, 12]} />
          </mesh>
        );
      })}

      {/* architectural monolith in the middle */}
      <group ref={inner} position={[0, 0, 0.12]}>
        <mesh material={materials.steel} position={[0, -0.3, 0]}>
          <boxGeometry args={[0.56, 0.035, 0.18]} />
        </mesh>
        <mesh material={materials.bright} position={[0, 0.06, 0]}>
          <boxGeometry args={[0.1, 0.66, 0.09]} />
        </mesh>
        <mesh material={materials.steel} position={[0.13, -0.06, 0]}>
          <boxGeometry args={[0.14, 0.48, 0.07]} />
        </mesh>
        <mesh material={materials.steel} position={[-0.15, -0.14, 0]}>
          <boxGeometry args={[0.11, 0.32, 0.06]} />
        </mesh>
        {[0.2, 0.02, -0.16].map((y, index) => (
          <mesh key={y} position={[0.055 * (index % 2 ? -1 : 1), y, 0.05]} material={materials.bright}>
            <boxGeometry args={[0.012, 0.012, 0.012]} />
          </mesh>
        ))}
      </group>

      {/* shadow plate */}
      <mesh position={[0, -1.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.85, 8]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.55} depthWrite={false} />
      </mesh>
    </group>
  );
}

function StaticEmblem() {
  return (
    <div className="scene__fallback" aria-hidden="true">
      <svg viewBox="0 0 240 240" width="200">
        <g fill="none" stroke="#8a8a84">
          <polygon points="120,18 190,46 218,116 190,186 120,214 50,186 22,116 50,46" />
          <circle cx="120" cy="116" r="62" opacity="0.6" />
          <circle cx="120" cy="116" r="40" opacity="0.4" />
        </g>
        <g fill="#f5f5f2">
          <rect x="115" y="76" width="10" height="60" />
          <rect x="132" y="96" width="10" height="40" opacity="0.6" />
          <rect x="99" y="104" width="9" height="32" opacity="0.4" />
        </g>
        <rect x="88" y="138" width="62" height="4" fill="#8a8a84" />
      </svg>
      <p className="mono">AWARD EMBLEM — STATIC MODE</p>
    </div>
  );
}

export default function AwardScene({ className }: { className?: string }) {
  const [webgl] = useState(() => hasWebGL());
  const compact = useIsCompact();
  const { ambient } = useMotion();
  const [ref, inView] = useInView<HTMLDivElement>({ rootMargin: '120px' });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!inView) return;
    const timer = window.setTimeout(() => setMounted(true), 80);
    return () => window.clearTimeout(timer);
  }, [inView]);

  return (
    <div ref={ref} className={className} aria-hidden="true">
      {!webgl ? (
        <StaticEmblem />
      ) : !mounted ? (
        <SceneLoader label="Loading emblem" />
      ) : (
        <Canvas
          dpr={compact ? [1, 1.4] : [1, 1.8]}
          frameloop={inView && ambient ? 'always' : 'demand'}
          camera={{ fov: 32, position: [0, 0, 4.6], near: 0.1, far: 20 }}
          gl={{ antialias: true, alpha: true }}
          onCreated={({ gl, camera }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.1;
            gl.setClearAlpha(0);
            camera.lookAt(0, 0, 0);
          }}
        >
          <StudioEnvironment />
          <ambientLight intensity={0.34} />
          <spotLight position={[2.4, 3.4, 3.2]} angle={0.6} penumbra={0.9} intensity={9} color="#ffe9c4" />
          <directionalLight position={[-3, -1, 2]} intensity={1.1} color="#7f96d8" />
          <pointLight position={[0, -2, 1.5]} intensity={2.2} distance={7} decay={2} color="#fff6e6" />
          <Emblem ambient={ambient && inView} />
        </Canvas>
      )}
    </div>
  );
}

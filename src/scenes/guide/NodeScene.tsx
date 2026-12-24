import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { NodeModel, type NodePose } from './NodeModel';
import { StudioEnvironment } from '../shared';
import { useEffect } from 'react';
import { useInView } from '../../hooks/useInView';
import { useMotion } from '../../lib/motion';
import { useIsCompact } from '../../hooks/useMediaQuery';
import { hasWebGL } from '../../lib/scroll';
import { SceneLoader } from '../../components/ui';

type Props = {
  pose: NodePose;
  className?: string;
  compact?: boolean;
  /** Small companion framing: head and shoulders, lower cost. */
  mini?: boolean;
};

function StaticNode() {
  return (
    <div className="scene__fallback" aria-hidden="true">
      <svg viewBox="0 0 200 240" width="160">
        <rect x="62" y="52" width="76" height="62" rx="4" fill="none" stroke="#8a8a84" />
        <rect x="70" y="74" width="60" height="20" fill="#0f0f0f" stroke="#4a4a46" />
        <rect x="78" y="81" width="14" height="6" fill="#f5f5f2" />
        <rect x="108" y="81" width="14" height="6" fill="#f5f5f2" />
        <path d="M84 104 h32" stroke="#6a6a64" />
        <path d="M100 52 v-14" stroke="#6a6a64" />
        <circle cx="100" cy="34" r="3" fill="#f5f5f2" />
        <path d="M74 118 h52 l-6 44 h-40 z" fill="none" stroke="#8a8a84" />
        <circle cx="100" cy="140" r="5" stroke="#f5f5f2" fill="none" />
        <path d="M74 122 l-16 34 M126 122 l16 34" stroke="#6a6a64" />
        <ellipse cx="100" cy="182" rx="30" ry="5" fill="none" stroke="#4a4a46" />
      </svg>
      <p className="mono">NODE — STATIC MODE</p>
    </div>
  );
}

export default function NodeScene({ pose, className, compact = false, mini = false }: Props) {
  const [webgl] = useState(() => hasWebGL());
  const isCompact = useIsCompact();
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
        <StaticNode />
      ) : !mounted ? (
        <SceneLoader label="Loading NODE" />
      ) : (
        <Canvas
          dpr={mini ? [1, 1.5] : isCompact || compact ? [1, 1.4] : [1, 1.8]}
          frameloop={inView && ambient ? 'always' : 'demand'}
          camera={
            mini
              ? { fov: 30, position: [0.34, 1.22, 2.15], near: 0.1, far: 20 }
              : { fov: 26, position: [0.62, 1.06, 3.9], near: 0.1, far: 20 }
          }
          gl={{ antialias: true, alpha: true }}
          onCreated={({ gl, camera }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.05;
            gl.setClearAlpha(0);
            camera.lookAt(0, mini ? 1.0 : 0.8, 0);
          }}
        >
          <StudioEnvironment />
          <ambientLight intensity={0.5} />
          <directionalLight position={[2, 4, 3]} intensity={2.6} color="#fffdf6" />
          <directionalLight position={[-3, 2, -2]} intensity={mini ? 1.6 : 1.1} color={mini ? '#8ea6ff' : '#c9ccd0'} />
          <pointLight position={[0, 1.4, 1.4]} intensity={1.4} distance={4} decay={2} />
          <NodeModel pose={pose} ambient={ambient && inView} />
        </Canvas>
      )}
    </div>
  );
}

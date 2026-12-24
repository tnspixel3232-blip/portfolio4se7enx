import { Suspense, lazy, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { damp, hasWebGL } from '../../lib/scroll';
import { StudioEnvironment } from '../shared';
import { useInView } from '../../hooks/useInView';
import { useMotion } from '../../lib/motion';
import { useIsCompact } from '../../hooks/useMediaQuery';
import { LEVEL, getLevels, getCore, getGroundGrid, getConduits } from './geometry';
import { fitModel, directionFromAngles, type Framing } from './framing';

type Props = {
  progress?: { current: number };
  variant?: 'hero' | 'finale';
  activeLevel?: number | null;
  onHoverLevel?: (index: number | null) => void;
  onSelectLevel?: (index: number) => void;
  label?: string;
  className?: string;
};

const LEVEL_COUNT = 5;

function useMaterials(highlight: number | null) {
  const materials = useMemo(() => {
    return Array.from({ length: LEVEL_COUNT }, () => ({
      body: new THREE.MeshStandardMaterial({
        color: new THREE.Color('#212120'),
        metalness: 0.82,
        roughness: 0.4,
        envMapIntensity: 0.9,
      }),
      edge: new THREE.LineBasicMaterial({
        color: new THREE.Color('#55554f'),
        transparent: true,
        opacity: 0.9,
      }),
    }));
  }, []);

  useEffect(() => {
    materials.forEach((pair, index) => {
      const active = highlight === index;
      const dimmed = highlight !== null && !active;
      pair.body.color.set(active ? '#33332f' : dimmed ? '#1a1a19' : '#212120');
      pair.body.emissive.set(active ? '#151513' : '#000000');
      pair.edge.color.set(active ? '#f5f5f2' : dimmed ? '#3c3c38' : '#55554f');
      pair.edge.opacity = active ? 1 : dimmed ? 0.55 : 0.9;
    });
  }, [highlight, materials]);

  return materials;
}

function Particles({ quality, active }: { quality: 'high' | 'low'; active: boolean }) {
  const count = quality === 'high' ? 96 : 34;
  const conduits = useMemo(() => getConduits(), []);
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const data = Array.from({ length: count }, (_, index) => ({
      conduit: index % conduits.length,
      t: Math.random(),
      speed: 0.12 + Math.random() * 0.24,
      offset: Math.random(),
    }));
    return { positions, data, buffer: new THREE.BufferAttribute(positions, 3) };
  }, [count, conduits]);

  const pointsRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.PointsMaterial>(null);

  const place = (advance: number) => {
    const { positions, data, buffer } = geometry;
    data.forEach((particle, index) => {
      const conduit = conduits[particle.conduit];
      const t = (particle.t + advance) % 1;
      const sway = Math.sin((t + particle.offset) * Math.PI) * 0.05;
      positions[index * 3] = conduit.start.x + (conduit.end.x - conduit.start.x) * t + sway;
      positions[index * 3 + 1] = conduit.start.y + (conduit.end.y - conduit.start.y) * t;
      positions[index * 3 + 2] = conduit.start.z + (conduit.end.z - conduit.start.z) * t;
    });
    buffer.needsUpdate = true;
  };

  useEffect(() => {
    const points = pointsRef.current;
    if (!points) return;
    points.geometry.setAttribute('position', geometry.buffer);
    // Place the particles even when ambient motion is paused, otherwise they
    // would all render as a single cluster at the origin.
    place(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geometry]);

  useFrame((_, delta) => {
    if (!active) return;
    const step = Math.min(delta, 0.05);
    const { data } = geometry;
    data.forEach((particle) => {
      particle.t += step * particle.speed;
      if (particle.t > 1) particle.t -= 1;
    });
    place(0);
  });

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry />
      <pointsMaterial
        ref={materialRef}
        size={quality === 'high' ? 0.028 : 0.034}
        color="#f5f5f2"
        transparent
        opacity={0.85}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

function Conduits() {
  const geometry = useMemo(() => {
    const conduits = getConduits();
    const positions: number[] = [];
    conduits.forEach(({ start, end }) => {
      positions.push(start.x, start.y, start.z, end.x, end.y, end.z);
    });
    const buffer = new THREE.BufferGeometry();
    buffer.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    return buffer;
  }, []);

  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color="#f5f5f2" transparent opacity={0.12} depthWrite={false} />
    </lineSegments>
  );
}

type RigProps = {
  progress?: { current: number };
  variant: 'hero' | 'finale';
  activeLevel?: number | null;
  onHoverLevel?: (index: number | null) => void;
  onSelectLevel?: (index: number) => void;
  rotation: { current: number };
  quality: 'high' | 'low';
  active: boolean;
  ambient: boolean;
};

function BuildingRig({
  progress,
  variant,
  activeLevel,
  onHoverLevel,
  onSelectLevel,
  rotation,
  quality,
  active,
  ambient,
}: RigProps) {
  const levels = useMemo(() => getLevels(), []);
  const core = useMemo(() => getCore(), []);
  const grid = useMemo(() => getGroundGrid(), []);
  const [hovered, setHovered] = useState<number | null>(null);
  const highlight = hovered ?? activeLevel ?? null;
  const materials = useMaterials(highlight);

  const groupRef = useRef<THREE.Group>(null);
  const levelRefs = useRef<(THREE.Group | null)[]>([]);
  const explode = useRef(0);
  const spin = useRef(0);
  const nodeMaterials = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const camera = useThree((state) => state.camera);

  const boxes = useMemo(() => {
    const build = (explode: number) => {
      const box = new THREE.Box3();
      levels.forEach((level, index) => {
        const geometry = level.body.clone();
        const base = index * (LEVEL.height + LEVEL.gap);
        const offset = (index - (LEVEL_COUNT - 1) / 2) * 0.62 * explode;
        geometry.translate((index - 2) * -0.045 * explode, base + offset, 0);
        geometry.computeBoundingBox();
        if (geometry.boundingBox) box.union(geometry.boundingBox);
        geometry.dispose();
      });
      const coreBox = core.body.clone();
      coreBox.computeBoundingBox();
      if (coreBox.boundingBox) box.union(coreBox.boundingBox);
      coreBox.dispose();
      return box;
    };
    return { assembled: build(0), separated: build(1) };
  }, [levels, core]);

  const framing = useRef<{ aspect: number; assembled: Framing; separated: Framing } | null>(null);
  const smoothDirection = useRef(new THREE.Vector3(0.34, 0.2, 1).normalize());

  useEffect(() => {
    document.body.style.cursor = hovered !== null ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  useFrame((state, delta) => {
    const step = Math.min(delta, 0.05);
    const time = state.clock.elapsedTime;
    const p = progress?.current ?? 0;

    // Separation curve: assemble → inspect → separate → reassemble.
    let explodeTarget = 0;
    if (variant === 'hero') {
      if (p > 0.26 && p < 0.82) {
        const rising = Math.min(1, (p - 0.26) / 0.24);
        const falling = Math.min(1, (0.82 - p) / 0.16);
        explodeTarget = Math.min(rising, falling);
        explodeTarget = explodeTarget * explodeTarget * (3 - 2 * explodeTarget);
      }
    }
    explode.current = damp(explode.current, explodeTarget, 3.4, step);

    if (ambient) spin.current += step * 0.045;

    if (groupRef.current) {
      const drag = rotation.current;
      groupRef.current.rotation.y = damp(
        groupRef.current.rotation.y,
        drag - 0.24 + spin.current * 0.6 + state.pointer.x * 0.06,
        2.4,
        step,
      );
      groupRef.current.rotation.x = damp(groupRef.current.rotation.x, -0.02 + state.pointer.y * -0.015, 2, step);
    }

    levelRefs.current.forEach((level, index) => {
      if (!level) return;
      const base = index * (LEVEL.height + LEVEL.gap);
      const offset = (index - (LEVEL_COUNT - 1) / 2) * 0.62 * explode.current;
      level.position.y = damp(level.position.y, base + offset, 6, step);
      level.position.x = damp(level.position.x, explode.current * (index - 2) * -0.045, 6, step);
      level.rotation.y = damp(level.rotation.y, explode.current * (index - 2) * 0.03, 6, step);
    });

    nodeMaterials.current.forEach((material, index) => {
      if (!material) return;
      const pulse = ambient ? 0.72 + Math.sin(time * 1.6 + index * 1.3) * 0.26 : 0.9;
      material.opacity = pulse;
    });

    // Camera choreography — distance is fitted numerically to the model so the
    // building is framed on every aspect ratio without breakpoint guesswork.
    const compactView = state.size.width / state.size.height < 0.85;
    const aspect = state.size.width / Math.max(1, state.size.height);
    if (!framing.current || Math.abs(framing.current.aspect - aspect) > 0.02) {
      const probe = directionFromAngles(0.4, 0.22);
      const margin = compactView ? { marginX: 0.74, marginY: 0.66 } : { marginX: 0.86, marginY: 0.8 };
      framing.current = {
        aspect,
        assembled: fitModel(boxes.assembled, { fov: 30, aspect, direction: probe, ...margin }),
        separated: fitModel(boxes.separated, { fov: 30, aspect, direction: probe, ...margin }),
      };
    }

    const framingData = framing.current;
    const center = framingData.assembled.center;
    const offsetY = compactView ? -1.05 : variant === 'finale' ? -0.3 : -0.16;
    const target = new THREE.Vector3(center.x, center.y + offsetY, center.z);

    let azimuth: number;
    let elevation: number;
    let distance: number;

    if (variant === 'finale') {
      azimuth = 0.62 + state.pointer.x * 0.12;
      elevation = 0.24 + state.pointer.y * 0.05;
      distance = framingData.assembled.distance * 0.96;
    } else {
      const azimuths = [0.36, 0.98, 0.2];
      const elevations = [0.14, 0.26, 0.6];
      const t1 = THREE.MathUtils.smoothstep(p, 0.02, 0.5);
      const t2 = THREE.MathUtils.smoothstep(p, 0.5, 0.94);
      azimuth = THREE.MathUtils.lerp(THREE.MathUtils.lerp(azimuths[0], azimuths[1], t1), azimuths[2], t2);
      elevation = THREE.MathUtils.lerp(THREE.MathUtils.lerp(elevations[0], elevations[1], t1), elevations[2], t2);
      distance = THREE.MathUtils.lerp(framingData.assembled.distance, framingData.separated.distance, explode.current);
    }

    azimuth += state.pointer.x * 0.055;
    elevation += state.pointer.y * -0.03;

    const direction = directionFromAngles(azimuth, elevation);
    smoothDirection.current.lerp(direction, 1 - Math.exp(-2.2 * step)).normalize();

    const cameraTarget = new THREE.Vector3()
      .copy(target)
      .addScaledVector(directionFromAngles(azimuth + Math.PI / 2, 0), state.pointer.x * 0.22)
      .add(new THREE.Vector3(0, state.pointer.y * 0.14, 0));

    camera.position.copy(cameraTarget).addScaledVector(smoothDirection.current, distance);
    camera.lookAt(cameraTarget);
  });

  let nodeIndex = 0;

  return (
    <>
      <StudioEnvironment />
      <fog attach="fog" args={['#080808', 11, 26]} />
      <ambientLight intensity={0.42} />
      <directionalLight position={[5, 8, 6]} intensity={2.2} color="#fffdf7" />
      <directionalLight position={[-7, 3, -4]} intensity={0.8} color="#cfd2d6" />
      <pointLight position={[0, 4.2, 0]} intensity={2.4} distance={9} decay={2} color="#e9e9e4" />
      <pointLight position={[-2.4, 1.4, 2.2]} intensity={0.9} distance={7} decay={2} color="#ffffff" />

      <group ref={groupRef} position={[0, 0, 0]}>
        <lineSegments geometry={grid} position={[0, -0.09, 0]} rotation={[0, 0.18, 0]}>
          <lineBasicMaterial color="#f5f5f2" transparent opacity={0.055} depthWrite={false} />
        </lineSegments>

        <Conduits />

        {levels.map((level, index) => (
          <group
            key={index}
            ref={(node) => {
              levelRefs.current[index] = node;
            }}
            onPointerOver={(event) => {
              event.stopPropagation();
              setHovered(index);
              onHoverLevel?.(index);
            }}
            onPointerOut={() => {
              setHovered(null);
              onHoverLevel?.(null);
            }}
            onClick={(event) => {
              event.stopPropagation();
              onSelectLevel?.(index);
            }}
          >
            <mesh geometry={level.body} material={materials[index].body} castShadow={false} receiveShadow={false} />
            <lineSegments geometry={level.edges} material={materials[index].edge} />
            {level.nodes.map((node) => {
              const current = nodeIndex;
              nodeIndex += 1;
              return (
                <group key={node.label} position={node.position}>
                  <mesh>
                    <sphereGeometry args={[0.021, 10, 10]} />
                    <meshBasicMaterial
                      ref={(material) => {
                        nodeMaterials.current[current] = material;
                      }}
                      color="#f5f5f2"
                      transparent
                      opacity={0.85}
                      toneMapped={false}
                    />
                  </mesh>
                  <mesh rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[0.042, 0.047, 20]} />
                    <meshBasicMaterial color="#f5f5f2" transparent opacity={0.28} depthWrite={false} />
                  </mesh>
                  <mesh>
                    <sphereGeometry args={[0.09, 8, 8]} />
                    <meshBasicMaterial color="#f5f5f2" transparent opacity={0.05} depthWrite={false} />
                  </mesh>
                </group>
              );
            })}
          </group>
        ))}

        <mesh geometry={core.body}>
          <meshStandardMaterial color="#1a1a19" metalness={0.9} roughness={0.42} envMapIntensity={0.8} />
        </mesh>
        <lineSegments geometry={core.edges}>
          <lineBasicMaterial color="#6c6c66" transparent opacity={0.55} />
        </lineSegments>
      </group>

      <Particles quality={quality} active={active && ambient} />
    </>
  );
}

function StaticFallback() {
  return (
    <div className="scene__fallback">
      <svg viewBox="0 0 320 300" aria-hidden="true">
        <g fill="none" stroke="#4a4a46" strokeWidth="1">
          {[0, 1, 2, 3, 4].map((index) => (
            <g key={index} transform={`translate(0 ${220 - index * 42})`}>
              <path d="M60 0 L260 0 L260 32 L60 32 Z" opacity="0.7" />
              <path d="M76 32 L76 0 M244 32 L244 0 M160 32 L160 0" opacity="0.25" />
            </g>
          ))}
          <path d="M60 220 L260 220" opacity="0.4" />
          <path d="M160 28 L160 220" opacity="0.2" />
        </g>
        <g fill="#f5f5f2">
          {[
            [110, 190],
            [210, 148],
            [96, 106],
            [198, 64],
            [140, 22],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2" opacity="0.8" />
          ))}
        </g>
      </svg>
      <p className="mono">STATIC VIEW — WEBGL UNAVAILABLE</p>
    </div>
  );
}

const RigLoader = lazy(async () => ({ default: BuildingRig }));

export default function BuildingCanvas({
  progress,
  variant = 'hero',
  activeLevel = null,
  onHoverLevel,
  onSelectLevel,
  label = 'Five-level smart building, monochrome architectural cutaway',
  className,
}: Props) {
  const [webgl] = useState(() => hasWebGL());
  const compact = useIsCompact();
  const { ambient } = useMotion();
  const [ref, inView] = useInView<HTMLDivElement>({ rootMargin: '120px' });
  const rotation = useRef(0);
  const dragState = useRef<{ active: boolean; startX: number; base: number; pointerId: number | null }>({
    active: false,
    startX: 0,
    base: 0,
    pointerId: null,
  });
  const [ready, setReady] = useState(false);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (compact) return;
    dragState.current = { active: true, startX: event.clientX, base: rotation.current, pointerId: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    const delta = (event.clientX - dragState.current.startX) / window.innerWidth;
    rotation.current = Math.max(-0.7, Math.min(0.7, dragState.current.base - delta * 1.6));
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    dragState.current.active = false;
    if (dragState.current.pointerId !== null && event.currentTarget.hasPointerCapture(dragState.current.pointerId)) {
      event.currentTarget.releasePointerCapture(dragState.current.pointerId);
    }
  };

  useEffect(() => {
    if (!inView) return;
    const timer = window.setTimeout(() => setReady(true), 120);
    return () => window.clearTimeout(timer);
  }, [inView]);

  const active = inView && ambient;

  return (
    <div
      ref={ref}
      className={className}
      role="img"
      aria-label={label}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={endDrag}
    >
      {webgl ? (
        <>
          {ready ? (
          <Canvas
            dpr={compact ? [1, 1.4] : [1, 1.85]}
            frameloop={active ? 'always' : 'demand'}
            camera={{ fov: 30, position: [5.2, 3.1, 8.6], near: 0.1, far: 60 }}
            gl={{ antialias: !compact, alpha: true, powerPreference: 'high-performance' }}
            onCreated={({ gl }) => {
              gl.toneMapping = THREE.ACESFilmicToneMapping;
              gl.toneMappingExposure = 1.08;
              gl.setClearAlpha(0);
            }}
          >
            <Suspense fallback={null}>
              {ready ? (
                <RigLoader
                  progress={progress}
                  variant={variant}
                  activeLevel={activeLevel}
                  onHoverLevel={onHoverLevel}
                  onSelectLevel={onSelectLevel}
                  rotation={rotation}
                  quality={compact ? 'low' : 'high'}
                  active={active}
                  ambient={ambient}
                />
              ) : null}
            </Suspense>
          </Canvas>
          ) : null}
          {!ready ? (
            <div className="scene__fallback" aria-hidden="true">
              <span className="loader">
                <span className="loader__bar" />
                BUILDING SCENE
              </span>
            </div>
          ) : null}
        </>
      ) : (
        <StaticFallback />
      )}
    </div>
  );
}

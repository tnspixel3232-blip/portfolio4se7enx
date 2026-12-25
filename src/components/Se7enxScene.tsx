import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Abstract SE7ENX concept scene — a stylized smart building surrounded by floating
 * devices and animated connection lines with travelling pulses. Monochrome only.
 * Lightweight: ~25 meshes, no post-processing beyond tone mapping.
 */

/* ---------- helpers ---------- */

interface PulseProps {
  curve: THREE.QuadraticBezierCurve3;
  speed?: number;
  size?: number;
  offset?: number;
  reducedMotion?: boolean;
}

function Pulse({ curve, speed = 0.22, size = 0.05, offset = 0, reducedMotion }: PulseProps) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    const p = (t * speed + offset) % 1;
    const pos = curve.getPoint(p);
    if (ref.current) {
      ref.current.position.copy(pos);
      const fade = Math.sin(p * Math.PI);
      (ref.current.material as THREE.MeshBasicMaterial).opacity = 0.25 + 0.75 * fade;
      ref.current.scale.setScalar(0.7 + 0.6 * fade);
    }
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[size, 10, 10]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.9} toneMapped={false} />
    </mesh>
  );
}

function Connection({ from, to, bow = 0.6, opacity = 0.3, pulseSize = 0.05, reducedMotion }: { from: [number, number, number]; to: [number, number, number]; bow?: number; opacity?: number; pulseSize?: number; reducedMotion?: boolean }) {
  const curve = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const mid = a.clone().lerp(b, 0.5);
    mid.y += bow;
    mid.x += (Math.random() - 0.5) * 0.3;
    return new THREE.QuadraticBezierCurve3(a, mid, b);
  }, [from, to, bow]);

  const tube = useMemo(() => new THREE.TubeGeometry(curve, 32, 0.012, 6, false), [curve]);

  return (
    <group>
      <mesh geometry={tube}>
        <meshBasicMaterial color="#ffffff" transparent opacity={opacity} />
      </mesh>
      {!reducedMotion && (
        <>
          <Pulse curve={curve} size={pulseSize} speed={0.16 + Math.random() * 0.12} offset={Math.random()} />
          <Pulse curve={curve} size={pulseSize * 0.7} speed={0.1 + Math.random() * 0.09} offset={Math.random()} />
        </>
      )}
    </group>
  );
}

/* ---------- abstract smart building ---------- */
function SmartBuilding({ reducedMotion }: { reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!reducedMotion && group.current) group.current.rotation.y = t * 0.14;
    if (!reducedMotion && glowRef.current) {
      (glowRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.6 + Math.sin(t * 3) * 1.2;
    }
  });

  const slabs = [
    { y: 0.85, w: 2.15, h: 0.62, d: 1.7 },
    { y: 1.52, w: 1.75, h: 0.58, d: 1.42 },
    { y: 2.12, w: 1.34, h: 0.56, d: 1.16 },
    { y: 2.68, w: 0.95, h: 0.54, d: 0.86 },
  ];

  return (
    <group ref={group}>
      {/* base */}
      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[2.9, 0.12, 2.3]} />
        <meshStandardMaterial color="#161616" roughness={0.5} metalness={0.4} />
        <mesh position={[0, 0.075, 0]}>
          <boxGeometry args={[2.94, 0.02, 2.34]} />
          <meshStandardMaterial color="#e6e6e6" emissive="#ffffff" emissiveIntensity={0.35} roughness={0.4} />
        </mesh>
      </mesh>

      {slabs.map((s, i) => (
        <group key={i} position={[0, s.y, 0]}>
          <mesh>
            <boxGeometry args={[s.w, s.h, s.d]} />
            <meshStandardMaterial color="#141414" roughness={0.32} metalness={0.55} />
          </mesh>
          <lineSegments geometry={new THREE.EdgesGeometry(new THREE.BoxGeometry(s.w, s.h, s.d), 25)}>
            <lineBasicMaterial color="#ffffff" transparent opacity={0.42} />
          </lineSegments>
          {/* lit band */}
          <mesh position={[0, 0, s.d / 2 + 0.012]}>
            <boxGeometry args={[s.w * 0.72, s.h * 0.3, 0.02]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.85} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* antenna + beacon */}
      <mesh position={[0.34, 3.12, 0]}>
        <cylinderGeometry args={[0.02, 0.035, 0.62, 6]} />
        <meshStandardMaterial color="#c9c9c9" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh ref={glowRef} position={[0.34, 3.5, 0]}>
        <sphereGeometry args={[0.07, 10, 10]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={2} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ---------- floating devices ---------- */
interface DeviceProps {
  position: [number, number, number];
  speed: number;
  phase: number;
  reducedMotion?: boolean;
  children: React.ReactNode;
}

function Device({ position, speed, phase, reducedMotion, children }: DeviceProps) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (ref.current) {
      ref.current.position.y = position[1] + Math.sin(t * speed + phase) * 0.24;
      ref.current.rotation.y = t * 0.35 + phase;
    }
  });
  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  );
}

function DeviceChip({ position, speed, phase, reducedMotion }: { position: [number, number, number]; speed: number; phase: number; reducedMotion?: boolean }) {
  return (
    <Device position={position} speed={speed} phase={phase} reducedMotion={reducedMotion}>
      <mesh>
        <boxGeometry args={[0.52, 0.36, 0.52]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.35} metalness={0.55} />
      </mesh>
      <lineSegments geometry={new THREE.EdgesGeometry(new THREE.BoxGeometry(0.52, 0.36, 0.52), 25)}>
        <lineBasicMaterial color="#ffffff" transparent opacity={0.8} />
      </lineSegments>
      <mesh>
        <boxGeometry args={[0.2, 0.2, 0.54]} />
        <meshStandardMaterial color="#f0f0f0" emissive="#ffffff" emissiveIntensity={0.9} toneMapped={false} />
      </mesh>
    </Device>
  );
}

function DeviceBulb({ position, speed, phase, reducedMotion }: { position: [number, number, number]; speed: number; phase: number; reducedMotion?: boolean }) {
  const glow = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (glow.current) {
      (glow.current.material as THREE.MeshBasicMaterial).opacity = 0.55 + 0.45 * Math.sin(t * 2.2 + phase);
    }
  });
  return (
    <Device position={position} speed={speed} phase={phase} reducedMotion={reducedMotion}>
      <mesh>
        <sphereGeometry args={[0.26, 18, 18]} />
        <meshStandardMaterial color="#1c1c1c" roughness={0.2} metalness={0.4} wireframe transparent opacity={0.9} />
      </mesh>
      <mesh ref={glow}>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.8} toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.32, 0]}>
        <cylinderGeometry args={[0.1, 0.13, 0.1, 10]} />
        <meshStandardMaterial color="#bdbdbd" metalness={0.6} roughness={0.4} />
      </mesh>
    </Device>
  );
}

function DeviceDisplay({ position, speed, phase, reducedMotion }: { position: [number, number, number]; speed: number; phase: number; reducedMotion?: boolean }) {
  return (
    <Device position={position} speed={speed} phase={phase} reducedMotion={reducedMotion}>
      <mesh>
        <boxGeometry args={[0.62, 0.46, 0.06]} />
        <meshStandardMaterial color="#101010" roughness={0.3} metalness={0.5} />
      </mesh>
      <lineSegments geometry={new THREE.EdgesGeometry(new THREE.BoxGeometry(0.62, 0.46, 0.06), 25)}>
        <lineBasicMaterial color="#ffffff" transparent opacity={0.75} />
      </lineSegments>
      {/* animated screen lines */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.1 - i * 0.1, 0.035]}>
          <boxGeometry args={[0.4 - i * 0.08, 0.024, 0.01]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.9 - i * 0.22} toneMapped={false} />
        </mesh>
      ))}
    </Device>
  );
}

function DeviceSensor({ position, speed, phase, reducedMotion }: { position: [number, number, number]; speed: number; phase: number; reducedMotion?: boolean }) {
  return (
    <Device position={position} speed={speed} phase={phase} reducedMotion={reducedMotion}>
      <mesh>
        <octahedronGeometry args={[0.26, 0]} />
        <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.75} />
      </mesh>
      <mesh>
        <octahedronGeometry args={[0.12, 0]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.9} toneMapped={false} />
      </mesh>
    </Device>
  );
}

/* ---------- in-canvas scene ---------- */
function Scene({ reducedMotion }: { reducedMotion: boolean }) {
  const root = useRef<THREE.Group>(null);

  useFrame(({ pointer }) => {
    if (reducedMotion) return;
    if (root.current) {
      root.current.rotation.x = THREE.MathUtils.lerp(root.current.rotation.x, pointer.y * 0.08, 0.05);
      root.current.rotation.z = THREE.MathUtils.lerp(root.current.rotation.z, -pointer.x * 0.06, 0.05);
    }
  });

  return (
    <group ref={root}>
      <SmartBuilding reducedMotion={reducedMotion} />

      <DeviceChip position={[-2.35, 1.7, 0.9]} speed={1.15} phase={0.4} reducedMotion={reducedMotion} />
      <DeviceBulb position={[2.4, 2.35, 0.7]} speed={1.35} phase={2.1} reducedMotion={reducedMotion} />
      <DeviceDisplay position={[-2.15, 2.9, -0.7]} speed={0.95} phase={1.25} reducedMotion={reducedMotion} />
      <DeviceSensor position={[2.15, 0.85, -0.9]} speed={1.5} phase={3.4} reducedMotion={reducedMotion} />

      {/* connection lines with travelling pulses */}
      <Connection from={[-2.35, 1.7, 0.9]} to={[0, 1.5, 0]} bow={0.85} reducedMotion={reducedMotion} />
      <Connection from={[2.4, 2.35, 0.7]} to={[0, 2.1, 0]} bow={0.5} reducedMotion={reducedMotion} />
      <Connection from={[-2.15, 2.9, -0.7]} to={[0, 2.35, 0]} bow={0.9} opacity={0.3} reducedMotion={reducedMotion} />
      <Connection from={[2.15, 0.85, -0.9]} to={[0, 1.0, 0]} bow={0.45} opacity={0.22} reducedMotion={reducedMotion} />

      {/* orbit ring */}
      <mesh position={[0, 1.15, 0]} rotation={[Math.PI / 2.35, 0, 0]}>
        <torusGeometry args={[3.35, 0.012, 8, 96]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.22} />
      </mesh>
      <mesh position={[0, 1.15, 0]} rotation={[Math.PI / 2.35, 0, 0]}>
        <torusGeometry args={[2.75, 0.006, 8, 96]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.13} />
      </mesh>
    </group>
  );
}

/* ---------- scene wrapper ---------- */
export default function Se7enxScene({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.6]}
      camera={{ position: [4.4, 3.4, 5.6], fov: 38, near: 0.1, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => gl.setClearColor('#000000', 0)}
      aria-label="Abstract 3D visualization of the SE7ENX smart-building concept"
    >
      <ambientLight intensity={0.55} />
      <hemisphereLight args={['#ffffff', '#0a0a0a', 0.5]} />
      <directionalLight position={[6, 9, 6]} intensity={2.1} color="#ffffff" />
      <directionalLight position={[-5, 4, -5]} intensity={0.6} color="#e5e5e5" />
      <pointLight position={[0, 4.6, 0]} intensity={5} distance={8} color="#ffffff" />

      <Scene reducedMotion={reducedMotion} />
    </Canvas>
  );
}

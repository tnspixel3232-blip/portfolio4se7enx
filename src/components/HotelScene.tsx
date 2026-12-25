import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Html } from '@react-three/drei';
import * as THREE from 'three';
import { ROOMS, type RoomId } from '../data/content';

/* ---------------- dimensions ---------------- */
export const FLOOR_HEIGHT = 1.5;
export const SLAB = 0.22;
export const TOWER_W = 3.4;
export const TOWER_D = 2.9;
export const PODIUM_H = 0.4;
export const BASE_Y = PODIUM_H + 0.14;

export const floorCenterY = (floor: number) =>
  BASE_Y + SLAB / 2 + floor * (FLOOR_HEIGHT + SLAB) + FLOOR_HEIGHT / 2;

export const OVERVIEW_POS = new THREE.Vector3(9.8, 7.2, 11.4);
export const OVERVIEW_TARGET = new THREE.Vector3(0, 3.5, 0);

const roomView = (floor: number) => {
  const y = floorCenterY(floor);
  return {
    position: new THREE.Vector3(5.4, y + 1.6, 5.6),
    target: new THREE.Vector3(0, y, 0),
  };
};

/* ---------------- window texture ---------------- */
function makeWindowTexture(seed: number, litRatio = 0.62): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0b0b0b';
  ctx.fillRect(0, 0, 96, 64);

  let s = seed * 7919 + 13;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };

  const cols = 8;
  const rows = 5;
  const cw = 96 / cols;
  const ch = 64 / rows;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const lit = rand() < litRatio;
      const v = lit ? 0.72 + rand() * 0.28 : 0.04;
      const g = 12 + Math.floor(rand() * 8);
      ctx.fillStyle = lit
        ? `rgba(${Math.floor(230 * v)},${Math.floor(232 * v)},${Math.floor(235 * v)},${0.55 + 0.4 * v})`
        : `rgba(${g},${g},${g},1)`;
      ctx.fillRect(i * cw + 2, j * ch + 2.5, cw - 4, ch - 5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* ---------------- hotspot marker ---------------- */
interface HotspotProps {
  roomId: RoomId;
  label: string;
  title: string;
  position: [number, number, number];
  active: boolean;
  onSelect: (id: RoomId) => void;
  onHover: (id: RoomId | null) => void;
}

function Hotspot({ roomId, label, title, position, active, onSelect, onHover }: HotspotProps) {
  return (
    <Html position={position} center zIndexRange={[30, 0]}>
      <button
        type="button"
        className={`hotspot ${active ? 'active' : ''}`}
        aria-label={`Open ${title}`}
        aria-pressed={active}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(roomId);
        }}
        onMouseEnter={() => onHover(roomId)}
        onMouseLeave={() => onHover(null)}
        onFocus={() => onHover(roomId)}
        onBlur={() => onHover(null)}
      >
        {label}
        <span className="hotspot-label">{title}</span>
      </button>
    </Html>
  );
}

/* ---------------- room (floor) ---------------- */
interface RoomFloorProps {
  id: RoomId;
  floor: number;
  hovered: boolean;
  selected: boolean;
  anySelected: boolean;
  onSelect: (id: RoomId) => void;
  onHover: (id: RoomId | null) => void;
}

function RoomFloor({ id, floor, hovered, selected, anySelected, onSelect, onHover }: RoomFloorProps) {
  const tex = useMemo(() => makeWindowTexture(floor + 1), [floor]);
  const y = floorCenterY(floor);
  const active = hovered || selected;

  const dim = anySelected && !selected;

  const bind = {
    onClick: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      onSelect(id);
    },
    onPointerOver: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      onHover(id);
      document.body.style.cursor = 'pointer';
    },
    onPointerOut: () => {
      onHover(null);
      document.body.style.cursor = '';
    },
  };

  return (
    <group position={[0, y, 0]}>
      {/* invisible hit area for the whole floor */}
      <mesh {...bind} position={[0, 0, 0]}>
        <boxGeometry args={[TOWER_W + 0.3, FLOOR_HEIGHT - SLAB + 0.14, TOWER_D + 0.3]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* slab */}
      <mesh position={[0, -FLOOR_HEIGHT / 2 + SLAB / 2, 0]}>
        <boxGeometry args={[TOWER_W + 0.24, SLAB, TOWER_D + 0.24]} />
        <meshStandardMaterial color="#dcdcdc" roughness={0.42} metalness={0.25} />
      </mesh>

      {/* core */}
      <mesh>
        <boxGeometry args={[TOWER_W, FLOOR_HEIGHT - SLAB, TOWER_D]} />
        <meshStandardMaterial
          color={active ? '#2a2a2a' : '#161616'}
          roughness={0.5}
          metalness={0.35}
        />
        {/* clickable core (front face hit area) */}
        <mesh position={[0, 0, TOWER_D / 2 + 0.012]}>
          <boxGeometry args={[TOWER_W * 0.98, FLOOR_HEIGHT - SLAB - 0.05, 0.03]} />
          <meshStandardMaterial
            color="#0e0e0e"
            roughness={0.2}
            metalness={0.55}
            emissiveMap={tex}
            emissive="#ffffff"
            emissiveIntensity={active ? 1.35 : dim ? 0.35 : 0.75}
          />
        </mesh>
      </mesh>

      {/* side glass bands (subtle) */}
      <mesh position={[TOWER_W / 2 + 0.015, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[TOWER_D * 0.92, (FLOOR_HEIGHT - SLAB) * 0.66, 0.03]} />
        <meshStandardMaterial
          color="#101010"
          roughness={0.18}
          metalness={0.6}
          emissiveMap={tex}
          emissive="#ffffff"
          emissiveIntensity={hovered || selected ? 0.85 : 0.42}
        />
      </mesh>
      <mesh position={[-TOWER_W / 2 - 0.015, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <boxGeometry args={[TOWER_D * 0.92, (FLOOR_HEIGHT - SLAB) * 0.66, 0.03]} />
        <meshStandardMaterial
          color="#101010"
          roughness={0.18}
          metalness={0.6}
          emissiveMap={tex}
          emissive="#ffffff"
          emissiveIntensity={hovered || selected ? 0.7 : 0.34}
        />
      </mesh>

      {/* selection outline */}
      {(hovered || selected) && (
        <mesh position={[0, 0.01, 0]}>
          <boxGeometry args={[TOWER_W + 0.34, FLOOR_HEIGHT - SLAB + 0.06, TOWER_D + 0.34]} />
          <meshBasicMaterial color="#ffffff" wireframe transparent opacity={selected ? 0.85 : 0.35} />
        </mesh>
      )}
    </group>
  );
}

/* ---------------- building ---------------- */
interface BuildingProps {
  selected: RoomId | null;
  hovered: RoomId | null;
  onSelect: (id: RoomId | null) => void;
  onHover: (id: RoomId | null) => void;
}

function Building({ selected, hovered, onSelect, onHover }: BuildingProps) {
  const holo = useRef<THREE.Group>(null);
  const beacon = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (holo.current) {
      holo.current.rotation.y = t * 0.45;
      holo.current.position.y = 8.55 + Math.sin(t * 1.1) * 0.12;
    }
    if (beacon.current) {
      const m = beacon.current.material as THREE.MeshStandardMaterial;
      m.emissiveIntensity = 1.4 + Math.sin(t * 4) * 1.3;
    }
  });

  return (
    <group>
      {/* podium */}
      <mesh position={[0, PODIUM_H / 2, 0]}>
        <boxGeometry args={[5.6, PODIUM_H, 4.6]} />
        <meshStandardMaterial color="#1b1b1b" roughness={0.55} metalness={0.3} />
      </mesh>
      {/* podium crown line */}
      <mesh position={[0, PODIUM_H + 0.02, 0]}>
        <boxGeometry args={[5.66, 0.035, 4.66]} />
        <meshStandardMaterial color="#e8e8e8" roughness={0.35} metalness={0.3} emissive="#ffffff" emissiveIntensity={0.28} />
      </mesh>

      {/* corner columns */}
      {[
        [TOWER_W / 2, TOWER_D / 2],
        [TOWER_W / 2, -TOWER_D / 2],
        [-TOWER_W / 2, TOWER_D / 2],
        [-TOWER_W / 2, -TOWER_D / 2],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, BASE_Y + (ROOMS.length * (FLOOR_HEIGHT + SLAB)) / 2, z]}>
          <boxGeometry args={[0.16, ROOMS.length * (FLOOR_HEIGHT + SLAB), 0.16]} />
          <meshStandardMaterial color="#d6d6d6" roughness={0.4} metalness={0.35} />
        </mesh>
      ))}

      {/* floors */}
      {ROOMS.map((room) => (
        <RoomFloor
          key={room.id}
          id={room.id}
          floor={room.floor}
          hovered={hovered === room.id}
          selected={selected === room.id}
          anySelected={selected !== null}
          onSelect={onSelect}
          onHover={onHover}
        />
      ))}

      {/* roof */}
      <mesh position={[0, BASE_Y + ROOMS.length * (FLOOR_HEIGHT + SLAB) + 0.09, 0]}>
        <boxGeometry args={[TOWER_W + 0.42, 0.18, TOWER_D + 0.42]} />
        <meshStandardMaterial color="#1c1c1c" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[0, BASE_Y + ROOMS.length * (FLOOR_HEIGHT + SLAB) + 0.2, 0]}>
        <boxGeometry args={[TOWER_W + 0.5, 0.05, TOWER_D + 0.5]} />
        <meshStandardMaterial color="#e8e8e8" roughness={0.4} emissive="#ffffff" emissiveIntensity={0.24} />
      </mesh>

      {/* antenna mast + beacon */}
      <mesh position={[TOWER_W / 2 - 0.55, BASE_Y + ROOMS.length * (FLOOR_HEIGHT + SLAB) + 0.78, TOWER_D / 2 - 0.5]}>
        <cylinderGeometry args={[0.028, 0.055, 1.15, 8]} />
        <meshStandardMaterial color="#c9c9c9" roughness={0.4} metalness={0.7} />
      </mesh>
      <mesh ref={beacon} position={[TOWER_W / 2 - 0.55, BASE_Y + ROOMS.length * (FLOOR_HEIGHT + SLAB) + 1.38, TOWER_D / 2 - 0.5]}>
        <sphereGeometry args={[0.075, 12, 12]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={2.2} toneMapped={false} />
      </mesh>

      {/* holographic digital-twin badge */}
      <group ref={holo} position={[0, 8.55, 0]}>
        <mesh>
          <octahedronGeometry args={[0.42, 0]} />
          <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.5} />
        </mesh>
        <mesh>
          <octahedronGeometry args={[0.22, 0]} />
          <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.85} />
        </mesh>
        <pointLight color="#ffffff" intensity={0.9} distance={4} />
      </group>

      {/* hotspots */}
      {ROOMS.map((room) => (
        <Hotspot
          key={room.id}
          roomId={room.id}
          label={room.num}
          title={room.title}
          position={[TOWER_W / 2 + 0.85, floorCenterY(room.floor), 0.35]}
          active={selected === room.id}
          onSelect={onSelect}
          onHover={onHover}
        />
      ))}
    </group>
  );
}

/* ---------------- camera rig ---------------- */
interface CameraRigProps {
  selected: RoomId | null;
  reducedMotion: boolean;
}

interface ControlsRef {
  target: THREE.Vector3;
  enabled: boolean;
  update: () => void;
}

function CameraRig({ selected, reducedMotion }: CameraRigProps) {
  const controlsRef = useRef<ControlsRef | null>(null);
  const transition = useRef({ active: false });
  const prev = useRef<RoomId | null>(null);

  useEffect(() => {
    if (prev.current !== selected) {
      prev.current = selected;
      transition.current.active = true;
      const c = controlsRef.current;
      if (c) c.enabled = false;
    }
  }, [selected]);

  useFrame(({ camera }, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    if (transition.current.active) {
      const room = selected ? ROOMS.find((r) => r.id === selected)! : null;
      const view = room
        ? roomView(room.floor)
        : { position: OVERVIEW_POS.clone(), target: OVERVIEW_TARGET.clone() };
      const k = reducedMotion ? 1 : 1 - Math.exp(-delta * 3.1);
      camera.position.lerp(view.position, k);
      controls.target.lerp(view.target, k);
      camera.lookAt(controls.target);
      if (camera.position.distanceTo(view.position) < 0.06 && controls.target.distanceTo(view.target) < 0.06) {
        transition.current.active = false;
        controls.enabled = true;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef as never}
      makeDefault
      enableDamping
      dampingFactor={0.09}
      enablePan={false}
      minDistance={4.2}
      maxDistance={24}
      minPolarAngle={0.15}
      maxPolarAngle={Math.PI / 2.04}
      autoRotate={selected === null && !reducedMotion}
      autoRotateSpeed={0.55}
      target={[0, 3.5, 0]}
    />
  );
}

/* ---------------- scene ---------------- */
interface HotelSceneProps {
  selected: RoomId | null;
  hovered: RoomId | null;
  reducedMotion: boolean;
  onSelect: (id: RoomId | null) => void;
  onHover: (id: RoomId | null) => void;
  onReady: () => void;
}

export default function HotelScene({ selected, hovered, reducedMotion, onSelect, onHover, onReady }: HotelSceneProps) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [9.8, 7.2, 11.4], fov: 40, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={() => onReady()}
      onPointerMissed={() => onSelect(null)}
      aria-label="Interactive 3D smart hotel"
    >
      <color attach="background" args={['#050505']} />
      <fog attach="fog" args={['#050505', 20, 42]} />

      {/* lighting */}
      <ambientLight intensity={0.28} />
      <hemisphereLight args={['#ffffff', '#0a0a0a', 0.55]} />
      <directionalLight position={[8, 14, 9]} intensity={2.1} color="#ffffff" />
      <directionalLight position={[-9, 6, -6]} intensity={0.7} color="#e8e8e8" />
      <pointLight position={[0, 11.5, 0]} intensity={6} distance={9} color="#ffffff" />

      {/* ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <circleGeometry args={[14, 64]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.9} metalness={0.05} />
      </mesh>
      <gridHelper args={[30, 30, '#202020', '#161616']} position={[0, 0.002, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <ringGeometry args={[4.05, 4.1, 96]} />
        <meshBasicMaterial color="#2e2e2e" transparent opacity={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0]}>
        <ringGeometry args={[3.6, 3.62, 96]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.55} />
      </mesh>

      <Building selected={selected} hovered={hovered} onSelect={onSelect} onHover={onHover} />

      <ContactShadows position={[0, 0.005, 0]} opacity={0.72} scale={16} blur={2.6} far={9} resolution={512} color="#000000" />

      <CameraRig selected={selected} reducedMotion={reducedMotion} />
    </Canvas>
  );
}

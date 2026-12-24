import { useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { damp } from '../../lib/scroll';

export type NodePose = 'idle' | 'greet' | 'point' | 'think' | 'talk' | 'look';

type PoseTarget = {
  head: [number, number, number];
  rShoulder: [number, number, number];
  rElbow: [number, number, number];
  lShoulder: [number, number, number];
  lElbow: [number, number, number];
  lean: number;
};

const POSES: Record<NodePose, PoseTarget> = {
  idle: {
    head: [0, 0, 0],
    rShoulder: [0.06, 0, 0.16],
    rElbow: [-0.22, 0, 0],
    lShoulder: [0.06, 0, -0.16],
    lElbow: [-0.22, 0, 0],
    lean: 0,
  },
  greet: {
    head: [-0.04, 0.08, 0.05],
    rShoulder: [-0.1, 0, 1.62],
    rElbow: [-0.35, 0, 0.1],
    lShoulder: [0.05, 0, -0.14],
    lElbow: [-0.3, 0, 0],
    lean: 0.02,
  },
  point: {
    head: [0, -0.22, 0.02],
    rShoulder: [-1.18, -0.15, 0.5],
    rElbow: [-0.18, 0, 0],
    lShoulder: [0.1, 0, -0.12],
    lElbow: [-0.32, 0, 0],
    lean: 0.04,
  },
  think: {
    head: [0.12, 0.18, 0.12],
    rShoulder: [0.05, 0, 0.12],
    rElbow: [-0.2, 0, 0],
    lShoulder: [-0.82, 0.1, -0.42],
    lElbow: [-1.75, 0, 0.1],
    lean: -0.03,
  },
  talk: {
    head: [0.02, 0, 0],
    rShoulder: [-0.42, 0, 0.34],
    rElbow: [-0.85, 0, 0],
    lShoulder: [-0.28, 0, -0.26],
    lElbow: [-0.62, 0, 0],
    lean: 0.01,
  },
  look: {
    head: [0, 0, 0],
    rShoulder: [0.06, 0, 0.16],
    rElbow: [-0.22, 0, 0],
    lShoulder: [0.06, 0, -0.16],
    lElbow: [-0.22, 0, 0],
    lean: 0,
  },
};

type Props = {
  pose: NodePose;
  ambient: boolean;
  pointerLook?: boolean;
};

const BODY = '#383834';
const DARK = '#0f0f0f';
const EDGE = '#6a6a64';

export function NodeModel({ pose, ambient, pointerLook = true }: Props) {
  const root = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const rShoulder = useRef<THREE.Group>(null);
  const rElbow = useRef<THREE.Group>(null);
  const lShoulder = useRef<THREE.Group>(null);
  const lElbow = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const mouth = useRef<THREE.Group>(null);
  const glow = useRef<THREE.Mesh>(null);
  const pointer = useThree((state) => state.pointer);

  const materials = useMemo(
    () => ({
      body: new THREE.MeshStandardMaterial({ color: BODY, metalness: 0.9, roughness: 0.32 }),
      dark: new THREE.MeshStandardMaterial({ color: DARK, metalness: 0.72, roughness: 0.44 }),
      trim: new THREE.MeshBasicMaterial({ color: EDGE, transparent: true, opacity: 0.6 }),
      eye: new THREE.MeshStandardMaterial({
        color: '#f5f5f2',
        emissive: new THREE.Color('#f5f5f2'),
        emissiveIntensity: 2.6,
        toneMapped: false,
      }),
      accent: new THREE.MeshStandardMaterial({
        color: '#f5f5f2',
        emissive: new THREE.Color('#e9e9e4'),
        emissiveIntensity: 1.6,
        toneMapped: false,
      }),
    }),
    [],
  );

  useFrame((state, delta) => {
    const step = Math.min(delta, 0.05);
    const time = state.clock.elapsedTime;
    const target = POSES[pose];

    if (root.current) {
      const bob = ambient ? Math.sin(time * 1.15) * 0.022 : 0;
      root.current.position.y = damp(root.current.position.y, bob, 4, step);
      root.current.rotation.y = damp(
        root.current.rotation.y,
        pointerLook ? pointer.x * 0.22 + (pose === 'idle' ? Math.sin(time * 0.32) * 0.1 : 0) : 0,
        2.4,
        step,
      );
    }

    if (head.current) {
      const lookYaw = pose === 'look' ? pointer.x * 0.55 : 0;
      const lookPitch = pose === 'look' ? pointer.y * -0.3 : 0;
      const idleYaw = pose === 'idle' && ambient ? Math.sin(time * 0.36) * 0.22 : 0;
      const idlePitch = pose === 'idle' && ambient ? Math.sin(time * 0.27 + 1) * 0.06 : 0;
      head.current.rotation.y = damp(head.current.rotation.y, target.head[1] + lookYaw + idleYaw, 3.6, step);
      head.current.rotation.x = damp(head.current.rotation.x, target.head[0] + lookPitch + idlePitch, 3.6, step);
      head.current.rotation.z = damp(head.current.rotation.z, target.head[2], 3.6, step);
    }

    const apply = (ref: RefObject<THREE.Group | null>, values: [number, number, number], speed = 4.2) => {
      if (!ref.current) return;
      ref.current.rotation.x = damp(ref.current.rotation.x, values[0], speed, step);
      ref.current.rotation.y = damp(ref.current.rotation.y, values[1], speed, step);
      ref.current.rotation.z = damp(ref.current.rotation.z, values[2], speed, step);
    };

    const wave = pose === 'greet' && ambient ? Math.sin(time * 7.4) * 0.22 : 0;
    apply(rShoulder, [target.rShoulder[0], target.rShoulder[1], target.rShoulder[2] + wave]);
    apply(rElbow, target.rElbow);
    apply(lShoulder, target.lShoulder);
    apply(lElbow, target.lElbow);

    if (eyes.current) {
      // Deliberate blink every ~4.6s, never during reduced motion.
      const cycle = time % 4.6;
      const blinking = ambient && cycle > 4.44;
      const scale = blinking ? 0.12 : 1;
      eyes.current.scale.y = damp(eyes.current.scale.y, scale, 18, step);
    }

    if (mouth.current) {
      const talking = pose === 'talk' && ambient;
      const openness = talking ? 0.55 + Math.abs(Math.sin(time * 8.6)) * 0.9 : 0.18;
      mouth.current.children.forEach((child, index) => {
        const phase = Math.abs(Math.sin(time * 8.6 - index * 0.5));
        child.scale.y = damp(child.scale.y, talking ? 0.5 + phase * 1.5 : 0.35, 12, step);
        child.scale.x = damp(child.scale.x, talking ? 0.8 + openness * 0.25 : 1, 10, step);
      });
    }

    if (glow.current) {
      const material = glow.current.material as THREE.MeshBasicMaterial;
      material.opacity = ambient ? 0.05 + Math.sin(time * 1.4) * 0.02 : 0.05;
    }
  });

  return (
    <group ref={root} position={[0, 0, 0]}>
      {/* hover pad + glow */}
      <mesh ref={glow} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.44, 40]} />
        <meshBasicMaterial color="#f5f5f2" transparent opacity={0.06} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh position={[0, 0.12, 0]} material={materials.dark}>
        <cylinderGeometry args={[0.155, 0.125, 0.05, 28]} />
      </mesh>
      <mesh position={[0, 0.148, 0]} rotation={[-Math.PI / 2, 0, 0]} material={materials.accent}>
        <ringGeometry args={[0.105, 0.128, 40]} />
      </mesh>

      {/* lower body */}
      <mesh position={[0, 0.3, 0]} material={materials.body}>
        <cylinderGeometry args={[0.15, 0.115, 0.26, 24]} />
      </mesh>
      <mesh position={[0, 0.44, 0]} material={materials.dark}>
        <cylinderGeometry args={[0.17, 0.155, 0.06, 24]} />
      </mesh>

      {/* torso */}
      <mesh position={[0, 0.77, 0]} material={materials.body}>
        <boxGeometry args={[0.38, 0.38, 0.24]} />
      </mesh>
      {/* chest plate */}
      <mesh position={[0, 0.79, 0.115]} material={materials.dark}>
        <boxGeometry args={[0.3, 0.26, 0.03]} />
      </mesh>
      <mesh position={[0, 0.8, 0.135]} material={materials.accent}>
        <circleGeometry args={[0.032, 28]} />
      </mesh>
      <mesh position={[0, 0.8, 0.132]} rotation={[0, 0, 0]} material={materials.trim}>
        <ringGeometry args={[0.052, 0.056, 32]} />
      </mesh>
      {/* shoulder yoke */}
      <mesh position={[0, 0.96, 0]} material={materials.body}>
        <boxGeometry args={[0.46, 0.055, 0.2]} />
      </mesh>
      {/* vents */}
      {[-0.09, -0.045, 0, 0.045, 0.09].map((x) => (
        <mesh key={x} position={[x, 0.63, 0.118]} material={materials.dark}>
          <boxGeometry args={[0.012, 0.05, 0.01]} />
        </mesh>
      ))}

      {/* neck */}
      <mesh position={[0, 1.04, 0]} material={materials.dark}>
        <cylinderGeometry args={[0.048, 0.056, 0.09, 20]} />
      </mesh>

      {/* head */}
      <group ref={head} position={[0, 1.24, 0]}>
        <mesh material={materials.body}>
          <boxGeometry args={[0.36, 0.29, 0.3]} />
        </mesh>
        {/* crown plate */}
        <mesh position={[0, 0.152, 0]} material={materials.dark}>
          <boxGeometry args={[0.3, 0.02, 0.24]} />
        </mesh>
        {/* visor */}
        <mesh position={[0, 0.012, 0.152]} material={materials.dark}>
          <boxGeometry args={[0.32, 0.13, 0.03]} />
        </mesh>
        <mesh position={[0, 0.012, 0.168]} material={materials.trim}>
          <boxGeometry args={[0.3, 0.112, 0.001]} />
        </mesh>
        {/* eyes */}
        <group ref={eyes}>
          <mesh position={[-0.072, 0.022, 0.172]} material={materials.eye}>
            <boxGeometry args={[0.07, 0.032, 0.012]} />
          </mesh>
          <mesh position={[0.072, 0.022, 0.172]} material={materials.eye}>
            <boxGeometry args={[0.07, 0.032, 0.012]} />
          </mesh>
        </group>
        {/* mouth bars */}
        <group ref={mouth} position={[0, -0.082, 0.152]}>
          {[-0.042, 0, 0.042].map((x) => (
            <mesh key={x} position={[x, 0, 0]} material={materials.trim}>
              <boxGeometry args={[0.03, 0.01, 0.008]} />
            </mesh>
          ))}
        </group>
        {/* ears / sensors */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.186, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
            <mesh material={materials.dark}>
              <cylinderGeometry args={[0.042, 0.042, 0.026, 18]} />
            </mesh>
            <mesh position={[0, 0.016, 0]} material={materials.accent}>
              <ringGeometry args={[0.016, 0.026, 20]} />
            </mesh>
          </group>
        ))}
        {/* antenna */}
        <mesh position={[0.11, 0.24, -0.04]} material={materials.dark}>
          <cylinderGeometry args={[0.005, 0.005, 0.14, 8]} />
        </mesh>
        <mesh position={[0.11, 0.32, -0.04]} material={materials.eye}>
          <sphereGeometry args={[0.014, 12, 12]} />
        </mesh>
      </group>

      {/* right arm (gesture arm) */}
      <group ref={rShoulder} position={[0.235, 0.95, 0]}>
        <mesh material={materials.dark}>
          <sphereGeometry args={[0.062, 20, 20]} />
        </mesh>
        <mesh position={[0, -0.12, 0]} material={materials.body}>
          <capsuleGeometry args={[0.045, 0.15, 6, 14]} />
        </mesh>
        <group ref={rElbow} position={[0, -0.225, 0]}>
          <mesh material={materials.dark}>
            <sphereGeometry args={[0.048, 16, 16]} />
          </mesh>
          <mesh position={[0, -0.09, 0]} material={materials.body}>
            <capsuleGeometry args={[0.037, 0.1, 6, 14]} />
          </mesh>
          <mesh position={[0, -0.185, 0]} material={materials.dark}>
            <boxGeometry args={[0.075, 0.085, 0.05]} />
          </mesh>
        </group>
      </group>

      {/* left arm */}
      <group ref={lShoulder} position={[-0.235, 0.95, 0]}>
        <mesh material={materials.dark}>
          <sphereGeometry args={[0.062, 20, 20]} />
        </mesh>
        <mesh position={[0, -0.12, 0]} material={materials.body}>
          <capsuleGeometry args={[0.045, 0.15, 6, 14]} />
        </mesh>
        <group ref={lElbow} position={[0, -0.225, 0]}>
          <mesh material={materials.dark}>
            <sphereGeometry args={[0.048, 16, 16]} />
          </mesh>
          <mesh position={[0, -0.09, 0]} material={materials.body}>
            <capsuleGeometry args={[0.037, 0.1, 6, 14]} />
          </mesh>
          <mesh position={[0, -0.185, 0]} material={materials.dark}>
            <boxGeometry args={[0.075, 0.085, 0.05]} />
          </mesh>
        </group>
      </group>

      {/* base ring detail */}
      <mesh position={[0, 0.148, 0]} rotation={[-Math.PI / 2, 0, 0]} material={materials.trim}>
        <ringGeometry args={[0.17, 0.172, 40]} />
      </mesh>
    </group>
  );
}

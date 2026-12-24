import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const LEVEL = {
  width: 3.7,
  depth: 2.9,
  height: 0.94,
  slab: 0.075,
  gap: 0.05,
};

type Box = [w: number, h: number, d: number, x: number, y: number, z: number];

function geometryFromBoxes(boxes: Box[]) {
  const parts = boxes.map(([w, h, d, x, y, z]) => {
    const geometry = new THREE.BoxGeometry(w, h, d);
    geometry.translate(x, y, z);
    return geometry;
  });
  const merged = mergeGeometries(parts, false);
  parts.forEach((part) => part.dispose());
  if (!merged) throw new Error('Unable to merge building geometry');
  merged.computeBoundingSphere();
  return merged;
}

export type LevelSpec = {
  boxes: Box[];
  lights: Box[];
  nodes: { position: [number, number, number]; label: string; sub: string }[];
};

const W = LEVEL.width;
const D = LEVEL.depth;
const H = LEVEL.height;

/** Column helper: four corner columns plus mid mullions on the long facades. */
function frameColumns(): Box[] {
  const boxes: Box[] = [];
  const t = 0.055;
  const xs = [-W / 2 + 0.05, 0, W / 2 - 0.05];
  const zs = [-D / 2 + 0.05, D / 2 - 0.05];
  for (const x of xs) {
    for (const z of zs) {
      boxes.push([t, H, t, x, H / 2, z]);
    }
  }
  return boxes;
}

function facadeMullions(): Box[] {
  const boxes: Box[] = [];
  const t = 0.028;
  for (let i = 1; i < 5; i += 1) {
    const x = -W / 2 + (W / 5) * i;
    boxes.push([t, H * 0.92, t, x, H * 0.46, -D / 2 + 0.05]);
    boxes.push([t, H * 0.92, t, x, H * 0.46, D / 2 - 0.05]);
  }
  return boxes;
}

function slabBase(factor = 1): Box[] {
  return [[W * factor, LEVEL.slab, D * factor, 0, LEVEL.slab / 2, 0]];
}

function ceiling(): Box[] {
  return [[W, 0.045, D, 0, H - 0.0225, 0]];
}

function lightStrip(): Box {
  // thin emissive strip under the ceiling slab
  return [W * 0.72, 0.012, 0.035, 0, H - 0.085, -D * 0.12];
}

function specL0(): LevelSpec {
  const nodes: LevelSpec['nodes'] = [
    { position: [-W * 0.3, 0.32, D * 0.26], label: 'POWER / MAIN', sub: 'L0 · 08 nodes' },
    { position: [W * 0.28, 0.6, -D * 0.2], label: 'FIELD WIRING', sub: 'L0 · 08 nodes' },
  ];
  return {
    boxes: [
      ...slabBase(1.06),
      ...frameColumns(),
      [W * 0.34, H * 0.62, D * 0.3, -W * 0.24, H * 0.31, -D * 0.16],
      [W * 0.28, H * 0.5, D * 0.24, W * 0.22, H * 0.25, D * 0.1],
      [W * 0.62, 0.08, 0.16, W * 0.04, H * 0.68, -D * 0.3],
      [0.06, H * 0.86, 0.06, -W * 0.1, H * 0.43, D * 0.32],
      ...ceiling(),
    ],
    lights: [lightStrip()],
    nodes,
  };
}

function specL1(): LevelSpec {
  const nodes: LevelSpec['nodes'] = [
    { position: [-W * 0.26, 0.5, -D * 0.24], label: 'VOICE INTERFACE', sub: 'L1 · 12 nodes' },
    { position: [W * 0.3, 0.42, D * 0.2], label: 'GESTURE INPUT', sub: 'L1 · 12 nodes' },
  ];
  return {
    boxes: [
      ...slabBase(1.02),
      ...frameColumns(),
      ...facadeMullions(),
      // glass curtain wall
      [W * 0.9, H * 0.78, 0.02, 0, H * 0.44, D / 2 - 0.09],
      // interior counter and partition
      [W * 0.3, 0.32, D * 0.22, -W * 0.22, 0.18, -D * 0.16],
      [0.04, H * 0.7, D * 0.62, W * 0.08, H * 0.36, -D * 0.05],
      [W * 0.24, 0.06, D * 0.2, W * 0.26, 0.42, D * 0.18],
      ...ceiling(),
    ],
    lights: [lightStrip()],
    nodes,
  };
}

function specL2(): LevelSpec {
  const nodes: LevelSpec['nodes'] = [
    { position: [-W * 0.3, 0.36, D * 0.18], label: 'KNX / GROUP ADDRESSES', sub: 'L2 · 16 nodes' },
    { position: [W * 0.2, 0.66, -D * 0.22], label: 'MQTT BROKER', sub: 'L2 · 16 nodes' },
    { position: [W * 0.34, 0.3, D * 0.24], label: 'SHELLY RELAY', sub: 'L2 · 16 nodes' },
  ];
  const racks: Box[] = [0, 1, 2].map((i) => [0.22, H * 0.66, 0.24, -W * 0.34 + i * 0.28, H * 0.34, -D * 0.22] as Box);
  return {
    boxes: [
      ...slabBase(1.0),
      ...frameColumns(),
      ...facadeMullions(),
      ...racks,
      [W * 0.42, 0.05, D * 0.34, W * 0.2, 0.52, D * 0.14],
      [0.04, H * 0.72, D * 0.8, -W * 0.04, H * 0.36, 0],
      [W * 0.2, 0.3, D * 0.24, W * 0.26, 0.16, D * 0.26],
      ...ceiling(),
    ],
    lights: [lightStrip()],
    nodes,
  };
}

function specL3(): LevelSpec {
  const nodes: LevelSpec['nodes'] = [
    { position: [-W * 0.18, 0.52, D * 0.26], label: 'SPATIAL TWIN', sub: 'L3 · 21 nodes' },
    { position: [W * 0.3, 0.68, -D * 0.18], label: 'SYSTEM STATE', sub: 'L3 · 21 nodes' },
  ];
  const rooms: Box[] = [];
  for (let i = 0; i < 3; i += 1) {
    rooms.push([0.03, H * 0.66, D * 0.52, -W * 0.34 + i * 0.34, H * 0.33, D * 0.22]);
  }
  return {
    boxes: [
      ...slabBase(0.98),
      ...frameColumns(),
      ...facadeMullions(),
      ...rooms,
      [W * 0.5, 0.05, D * 0.2, -W * 0.06, 0.44, -D * 0.16],
      [0.05, H * 0.8, 0.05, W * 0.4, H * 0.4, D * 0.36],
      ...ceiling(),
    ],
    lights: [lightStrip(), [W * 0.3, 0.012, 0.035, -W * 0.2, H - 0.085, D * 0.2]],
    nodes,
  };
}

function specL4(): LevelSpec {
  const nodes: LevelSpec['nodes'] = [
    { position: [-W * 0.26, 0.42, -D * 0.1], label: 'ENERGY MONITORING', sub: 'L4 · 09 nodes' },
    { position: [W * 0.26, 0.62, D * 0.16], label: 'PLANT / HVAC', sub: 'L4 · 09 nodes' },
  ];
  return {
    boxes: [
      ...slabBase(0.94),
      ...frameColumns(),
      // rooftop plant
      [W * 0.34, 0.34, D * 0.36, -W * 0.22, 0.24, -D * 0.12],
      [W * 0.2, 0.24, D * 0.2, W * 0.24, 0.19, D * 0.18],
      // mast
      [0.035, 0.95, 0.035, W * 0.34, 0.52, -D * 0.24],
      [0.42, 0.02, 0.42, W * 0.34, 0.86, -D * 0.24],
      [0.02, 0.02, D * 1.0, -W * 0.2, 1.02, 0],
      // canopy
      [W * 0.86, 0.04, D * 0.5, -W * 0.04, 1.06, -D * 0.1],
    ],
    lights: [[W * 0.6, 0.012, 0.03, 0, 0.95, D * 0.42]],
    nodes,
  };
}

const SPECS = [specL0, specL1, specL2, specL3, specL4];

export type BuiltLevel = {
  body: THREE.BufferGeometry;
  edges: THREE.BufferGeometry;
  nodes: LevelSpec['nodes'];
};

let cache: BuiltLevel[] | null = null;

export function getLevels(): BuiltLevel[] {
  if (cache) return cache;
  cache = SPECS.map((spec) => {
    const { boxes, nodes } = spec();
    const body = geometryFromBoxes(boxes);
    const edges = new THREE.EdgesGeometry(body, 22);
    return { body, edges, nodes };
  });
  return cache;
}

/** Central service core, built once. */
let coreCache: { body: THREE.BufferGeometry; edges: THREE.BufferGeometry } | null = null;

export function getCore() {
  if (coreCache) return coreCache;
  const height = LEVEL.height * 5 + LEVEL.gap * 4;
  const body = geometryFromBoxes([
    [0.5, height, 0.34, 0.55, height / 2, -0.45],
    [0.06, height, 0.06, -0.55, height / 2, 0.5],
    [0.06, height, 0.06, 1.1, height / 2, 0.5],
  ]);
  coreCache = { body, edges: new THREE.EdgesGeometry(body, 24) };
  return coreCache;
}

/** Technical ground grid: thin lines fading into darkness. */
let gridCache: THREE.BufferGeometry | null = null;

export function getGroundGrid() {
  if (gridCache) return gridCache;
  const positions: number[] = [];
  const size = 22;
  const step = 1.1;
  for (let i = -size; i <= size; i += step) {
    positions.push(-size, 0, i, size, 0, i);
    positions.push(i, 0, -size, i, 0, size);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  gridCache = geometry;
  return geometry;
}

/** Particle path definitions: node → core conduit. */
export function getConduits() {
  const levels = getLevels();
  const lines: { start: THREE.Vector3; end: THREE.Vector3 }[] = [];
  levels.forEach((level, index) => {
    const baseY = index * (LEVEL.height + LEVEL.gap);
    level.nodes.forEach((node) => {
      const start = new THREE.Vector3(node.position[0], node.position[1] + baseY, node.position[2]);
      const end = new THREE.Vector3(0.55, baseY + LEVEL.height * 0.5, -0.45);
      lines.push({ start, end });
    });
  });
  return lines;
}

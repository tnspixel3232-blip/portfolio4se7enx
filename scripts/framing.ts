/**
 * Camera framing audit.
 *
 * Mirrors the camera code of both scenes and measures, numerically, what the
 * visitor actually sees at every target breakpoint: whether the hero model is
 * fully inside its canvas, whether the room's key features stay in frame, and
 * how large the physical switch is on screen (it must stay tappable).
 *
 *   npm run check:framing
 */
import * as THREE from 'three';
import { getLevels, getCore, LEVEL } from '../src/scenes/building/geometry';
import { fitModel, directionFromAngles } from '../src/scenes/building/framing';

type View = { label: string; width: number; aspect: number };

/** Canvas boxes measured from the CSS (width × height in px). */
const heroViews: View[] = [
  { label: '1440 desktop', width: 120, aspect: 120 / 118 },
  { label: '1280 laptop', width: 116, aspect: 116 / 118 },
  { label: '1024 laptop', width: 110, aspect: 110 / 118 },
  { label: '768 tablet', width: 120, aspect: 120 / 118 },
  { label: '430 phone', width: 96, aspect: 1 },
  { label: '360 phone', width: 96, aspect: 1 },
];

const lightViews: View[] = [
  { label: '1440 desktop', width: 700, aspect: 16 / 10 },
  { label: '1280 laptop', width: 620, aspect: 16 / 10 },
  { label: '1024 laptop', width: 560, aspect: 16 / 10 },
  { label: '768 tablet', width: 688, aspect: 16 / 10 },
  { label: '430 phone', width: 390, aspect: 4 / 3 },
  { label: '390 phone', width: 350, aspect: 4 / 3 },
  { label: '360 phone', width: 320, aspect: 4 / 3 },
];

function buildHeroBox() {
  const box = new THREE.Box3();
  getLevels().forEach((level, index) => {
    const geometry = level.body.clone();
    geometry.translate(0, index * (LEVEL.height + LEVEL.gap), 0);
    geometry.computeBoundingBox();
    if (geometry.boundingBox) box.union(geometry.boundingBox);
    geometry.dispose();
  });
  const core = getCore().body.clone();
  core.computeBoundingBox();
  if (core.boundingBox) box.union(core.boundingBox);
  core.dispose();
  return box;
}

function measure(
  camera: THREE.PerspectiveCamera,
  points: THREE.Vector3[],
) {
  const projected = points.map((point) => point.clone().project(camera));
  const xs = projected.map((value) => value.x);
  const ys = projected.map((value) => value.y);
  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minY: Math.min(...ys),
    maxY: Math.max(...ys),
  };
}

const failures: string[] = [];
const report = (label: string, detail: string) => console.log(`${label.padEnd(16)} ${detail}`);

// ---------- hero model ----------
console.log('\nHERO MODEL — must stay fully inside its canvas');
const heroBox = buildHeroBox();
const heroDirection = directionFromAngles(0.55, 0.18);

for (const view of heroViews) {
  const { distance, center } = fitModel(heroBox, {
    fov: 30,
    aspect: view.aspect,
    direction: heroDirection,
    marginX: view.aspect < 0.9 ? 0.82 : 0.8,
    marginY: 0.86,
  });
  const camera = new THREE.PerspectiveCamera(30, view.aspect, 0.1, 60);
  camera.position.copy(center).addScaledVector(heroDirection, distance);
  camera.lookAt(center.x, center.y - 0.1, center.z);
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();

  const corners: THREE.Vector3[] = [];
  for (const x of [heroBox.min.x, heroBox.max.x])
    for (const y of [heroBox.min.y, heroBox.max.y])
      for (const z of [heroBox.min.z, heroBox.max.z]) corners.push(new THREE.Vector3(x, y, z));

  const bounds = measure(camera, corners);
  const inside = bounds.minX >= -1 && bounds.maxX <= 1 && bounds.minY >= -1 && bounds.maxY <= 1;
  if (!inside) failures.push(`hero model clipped at ${view.label}`);
  const fill = ((bounds.maxY - bounds.minY) / 2) * 100;
  report(view.label, `d=${distance.toFixed(1)} y[${bounds.minY.toFixed(2)}, ${bounds.maxY.toFixed(2)}] fill=${fill.toFixed(0)}% ${inside ? 'ok' : 'CLIPPED'}`);
}

// ---------- light room ----------
console.log('\nLIGHT ROOM — key features must stay in frame, the switch must stay tappable');
const roomBox = new THREE.Box3(new THREE.Vector3(-2.5, 0, -2.1), new THREE.Vector3(2.5, 3.4, 2.1));
const roomDirection = directionFromAngles(0.5, 0.1);
const features: Record<string, THREE.Vector3> = {
  lamp: new THREE.Vector3(0, 2.16, -0.85),
  shadeTop: new THREE.Vector3(0, 2.51, -0.85),
  switch: new THREE.Vector3(-1.95, 1.42, -2.08),
  window: new THREE.Vector3(1.2, 1.95, -2.07),
  wallTop: new THREE.Vector3(-2.5, 3.4, -2.1),
  wallFloorLine: new THREE.Vector3(2.5, 0, -2.1),
};

for (const view of lightViews) {
  const { distance, center } = fitModel(roomBox, {
    fov: 34,
    aspect: view.aspect,
    direction: roomDirection,
    marginX: 0.93,
    marginY: 0.86,
  });
  const camera = new THREE.PerspectiveCamera(34, view.aspect, 0.1, 80);
  camera.position.copy(center).addScaledVector(roomDirection, distance * 0.86);
  camera.lookAt(0, 1.46, -0.3);
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();

  const bounds = measure(camera, Object.values(features));
  const offscreen = Object.entries(features)
    .filter(([, point]) => {
      const projected = point.clone().project(camera);
      return Math.abs(projected.x) > 0.98 || Math.abs(projected.y) > 0.98;
    })
    .map(([name]) => name);
  if (offscreen.length) failures.push(`room feature off frame at ${view.label}: ${offscreen.join(', ')}`);

  // Visible plate (0.4 m) versus the invisible tap area (0.95 m).
  const widthInPx = (metres: number) => {
    const left = new THREE.Vector3(-1.95 - metres / 2, 1.42, -2.08).project(camera);
    const right = new THREE.Vector3(-1.95 + metres / 2, 1.42, -2.08).project(camera);
    return (Math.abs(right.x - left.x) * view.width) / 2;
  };
  const platePx = widthInPx(0.4);
  const hitPx = widthInPx(0.95);
  if (hitPx < 24) failures.push(`switch tap area too small at ${view.label} (${hitPx.toFixed(0)}px)`);

  const heightFill = ((bounds.maxY - bounds.minY) / 2) * 100;
  report(
    view.label,
    `d=${(distance * 0.86).toFixed(1)} features y[${bounds.minY.toFixed(2)}, ${bounds.maxY.toFixed(2)}] fill=${heightFill.toFixed(0)}% plate=${platePx.toFixed(0)}px hit=${hitPx.toFixed(0)}px ${offscreen.length ? 'OUT ' + offscreen.join(',') : 'ok'}`,
  );
}

if (failures.length) {
  console.error(`\nFRAMING FAILED — ${failures.length} issue(s)`);
  failures.forEach((failure) => console.error(`  · ${failure}`));
  process.exitCode = 1;
} else {
  console.log('\nFRAMING OK');
}

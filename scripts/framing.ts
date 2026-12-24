import * as THREE from 'three';
import { getLevels, getCore, LEVEL } from '../src/scenes/building/geometry';
import { fitModel, directionFromAngles } from '../src/scenes/building/framing';

const levels = getLevels();
const core = getCore();

function build(explode: number) {
  const box = new THREE.Box3();
  levels.forEach((level, index) => {
    const g = level.body.clone();
    const base = index * (LEVEL.height + LEVEL.gap);
    const offset = (index - 2) * 0.62 * explode;
    g.translate((index - 2) * -0.045 * explode, base + offset, 0);
    g.computeBoundingBox();
    if (g.boundingBox) box.union(g.boundingBox);
    g.dispose();
  });
  const c = core.body.clone();
  c.computeBoundingBox();
  if (c.boundingBox) box.union(c.boundingBox);
  c.dispose();
  return box;
}

const states = { assembled: build(0), separated: build(1) };

function coverage(box: THREE.Box3, aspect: number, dir: THREE.Vector3, distance: number, target: THREE.Vector3) {
  const camera = new THREE.PerspectiveCamera(30, aspect, 0.1, 200);
  camera.position.copy(target).addScaledVector(dir, distance);
  camera.lookAt(target);
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  let minX = 9, maxX = -9, minY = 9, maxY = -9;
  for (const x of [box.min.x, box.max.x])
    for (const y of [box.min.y, box.max.y])
      for (const z of [box.min.z, box.max.z]) {
        const v = new THREE.Vector3(x, y, z).project(camera);
        minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x);
        minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y);
      }
  return `x[${minX.toFixed(2)}, ${maxX.toFixed(2)}] y[${minY.toFixed(2)}, ${maxY.toFixed(2)}]`;
}

const viewports: [string, number][] = [
  ['1440 desktop', 1440 / 900],
  ['1280 laptop', 1280 / 800],
  ['1024 laptop', 1024 / 768],
  ['768 tablet', 768 / 1024],
  ['430 phone', 430 / 932],
  ['390 mobile', 390 / 844],
  ['375 mobile', 375 / 812],
  ['360 mobile', 360 / 780],
];

for (const [label, aspect] of viewports) {
  const compact = aspect < 0.85;
  const margin = compact ? { marginX: 0.84, marginY: 0.6 } : { marginX: 0.86, marginY: 0.8 };
  const probe = directionFromAngles(0.4, 0.22);
  const a = fitModel(states.assembled, { fov: 30, aspect, direction: probe, ...margin });
  const s = fitModel(states.separated, { fov: 30, aspect, direction: probe, ...margin });
  const offsetY = compact ? -1.05 : -0.16;
  const target = new THREE.Vector3(a.center.x, a.center.y + offsetY, a.center.z);
  const dir = directionFromAngles(0.36, 0.14);
  console.log(
    `${label.padEnd(14)} assembled d=${a.distance.toFixed(1)}  ${coverage(states.assembled, aspect, dir, a.distance, target)}`,
  );
  console.log(
    `${''.padEnd(14)} separated d=${s.distance.toFixed(1)}  ${coverage(states.separated, aspect, dir, s.distance, target)}`,
  );
}

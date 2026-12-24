import * as THREE from 'three';

export type Framing = {
  /** Camera distance that keeps the whole model inside the frame. */
  distance: number;
  /** Centre of the model, used as the look-at target. */
  center: THREE.Vector3;
};

/**
 * Numeric camera fitting: find the smallest distance at which every corner of
 * the model projects inside a safe area of the viewport. This keeps the
 * building correctly framed on every aspect ratio without hand-tuned magic
 * numbers per breakpoint.
 */
export function fitModel(
  box: THREE.Box3,
  options: { fov: number; aspect: number; direction: THREE.Vector3; marginX?: number; marginY?: number },
): Framing {
  const { fov, aspect, direction } = options;
  const marginX = options.marginX ?? 0.86;
  const marginY = options.marginY ?? 0.82;

  const center = box.getCenter(new THREE.Vector3());
  const camera = new THREE.PerspectiveCamera(fov, aspect, 0.1, 200);
  const corners: THREE.Vector3[] = [];
  for (const x of [box.min.x, box.max.x]) {
    for (const y of [box.min.y, box.max.y]) {
      for (const z of [box.min.z, box.max.z]) {
        corners.push(new THREE.Vector3(x, y, z));
      }
    }
  }
  const projected = new THREE.Vector3();

  let low = 2;
  let high = 80;
  for (let iteration = 0; iteration < 26; iteration += 1) {
    const distance = (low + high) / 2;
    camera.position.copy(center).addScaledVector(direction, distance);
    camera.lookAt(center);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();

    let fits = true;
    for (const corner of corners) {
      projected.copy(corner).project(camera);
      if (Math.abs(projected.x) > marginX || Math.abs(projected.y) > marginY || projected.z > 1) {
        fits = false;
        break;
      }
    }
    if (fits) high = distance;
    else low = distance;
  }

  return { distance: high, center };
}

export function directionFromAngles(azimuth: number, elevation: number) {
  return new THREE.Vector3(
    Math.sin(azimuth) * Math.cos(elevation),
    Math.sin(elevation),
    Math.cos(azimuth) * Math.cos(elevation),
  ).normalize();
}

import { useEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';

/**
 * Studio lighting with no external assets: a small equirectangular gradient is
 * converted to a PMREM environment map at runtime. Used by all 3D scenes so the
 * metal reads consistently across the site.
 */
export function StudioEnvironment({ intensity = 1 }: { intensity?: number }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);

  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 32;
    const context = canvas.getContext('2d');
    if (!context) return;
    const gradient = context.createLinearGradient(0, 0, 0, 32);
    gradient.addColorStop(0, '#f4f4f0');
    gradient.addColorStop(0.42, '#8a8a86');
    gradient.addColorStop(0.56, '#1b1b1b');
    gradient.addColorStop(1, '#040404');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 32);
    context.fillStyle = '#ffffff';
    context.fillRect(10, 4, 9, 5);
    context.fillRect(40, 6, 6, 4);
    context.fillStyle = 'rgba(255,255,255,0.5)';
    context.fillRect(0, 15, 64, 1);

    const texture = new THREE.CanvasTexture(canvas);
    texture.mapping = THREE.EquirectangularReflectionMapping;
    texture.colorSpace = THREE.SRGBColorSpace;
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromEquirectangular(texture).texture;
    scene.environment = env;
    texture.dispose();
    pmrem.dispose();
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene, intensity]);

  return null;
}

export function metalProps() {
  return { metalness: 0.88, roughness: 0.34, envMapIntensity: 1.05 };
}

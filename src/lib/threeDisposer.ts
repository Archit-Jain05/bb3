import * as THREE from 'three';

export function disposeSceneObjects(object: THREE.Object3D | null) {
  if (!object) return;

  object.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      (child as THREE.Mesh).geometry?.dispose();
    }

    if ((child as THREE.Mesh).material) {
      const material = (child as THREE.Mesh).material;
      if (Array.isArray(material)) {
        material.forEach(disposeMaterial);
      } else {
        disposeMaterial(material);
      }
    }
  });
}

function disposeMaterial(material: THREE.Material) {
  material.dispose();

  for (const key of Object.keys(material)) {
    const value = (material as any)[key];
    if (value && value.isTexture) {
      (value as THREE.Texture).dispose();
    }
  }
}
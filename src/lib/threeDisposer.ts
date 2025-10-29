import * as THREE from 'three';

export function disposeSceneObjects(object: THREE.Object3D | null) {
  if (!object) return;

  object.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;

      mesh.geometry?.dispose();

      const material = mesh.material;
      if (Array.isArray(material)) {
        material.forEach(disposeMaterial);
      } else if (material) {
        disposeMaterial(material);
      }
    }
  });
}

function disposeMaterial(material: THREE.Material) {
  material.dispose();

  const typedMaterial = material as unknown as Record<string, unknown>;

  for (const key in typedMaterial) {
    const value = typedMaterial[key];

    if (value && typeof value === 'object' && 'isTexture' in value) {
      (value as THREE.Texture).dispose();
    }
  }
}
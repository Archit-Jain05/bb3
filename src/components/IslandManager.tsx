'use client';

import * as THREE from 'three';
import { useEffect, useMemo, useRef } from 'react';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { disposeSceneObjects } from '@/lib/threeDisposer';

const islandData = [
  { 
    id: 'Cryptography', 
    modelPath: '/models/islands/island1.glb',
    position: new THREE.Vector3(100, -130, -3000), 
    scale: 800,
    rotation: new THREE.Euler(-1.58, 0, -0.22),
    text: { position: new THREE.Vector3(500, 200, -3000), size: { width: 450, height: 70 } }
  },
  { 
    id: 'Web Exploitation', 
    modelPath: '/models/islands/island2.glb',
    position: new THREE.Vector3(2800, 40, -2000), 
    scale: 30,
    rotation: new THREE.Euler(0, 10, 0),
    text: { position: new THREE.Vector3(2800, 275, -2000), size: { width: 400, height: 70 } }
  },
  { 
    id: 'Ohsint', 
    modelPath: '/models/islands/island3.glb',
    position: new THREE.Vector3(3800, 0.5, 1100), 
    scale: 10,
    rotation: new THREE.Euler(0, 0, 0),
    text: { position: new THREE.Vector3(3800, 425, 1100), size: { width: 600, height: 70 } }
  },
  { 
    id: 'General', 
    modelPath: '/models/islands/island4.glb',
    position: new THREE.Vector3(1800, 0.5, 4800), 
    scale: 200,
    rotation: new THREE.Euler(0, 0, 0),
    text: { position: new THREE.Vector3(2100, 400, 4800), size: { width: 600, height: 75 } }
  },
  { 
    id: 'Reverse', 
    modelPath: "/models/islands/island2.glb",
    position: new THREE.Vector3(-1200, 0.5, 4000), 
    scale: 30,
    rotation: new THREE.Euler(0,-10,0),
    text: { position: new THREE.Vector3(-1100, 275, 4000), size: { width: 400, height: 50 } }
  },
  { 
    id: 'Steganography', 
    modelPath: "/models/islands/island3.glb",
    position: new THREE.Vector3(-2000, 0.5, 1000), 
    scale: 10,
    rotation: new THREE.Euler(0,0,0),
    text: { position: new THREE.Vector3(-2000, 400, 1000), size: { width: 350, height: 50 } }
  },
  { 
    id: 'Forensic', 
    modelPath: '/models/islands/island1.glb',
    position: new THREE.Vector3(-1400, -130, -1300), 
    scale: 900,
    rotation: new THREE.Euler(-1.58, 0, -0.22),
    text: { position: new THREE.Vector3(-1050, 225, -1300), size: { width: 400, height: 45 } }
  },
];

function createTextSprite(message: string, size: { width: number, height: number }) {
  const fontface = 'Pirata_One';
  const fontsize = 100; 
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d')!;
  
  context.font = `Bold ${fontsize}px ${fontface}`;
  const metrics = context.measureText(message);
  canvas.width = metrics.width;
  canvas.height = fontsize * 1.2;

  context.font = `Bold ${fontsize}px ${fontface}`;
  context.fillStyle = 'rgba(255, 255, 255, 1.0)';
  context.fillText(message, 0, fontsize);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;

  const spriteMaterial = new THREE.SpriteMaterial({ 
    map: texture,
    color: 0xffffff 
  });

  const sprite = new THREE.Sprite(spriteMaterial);

  sprite.scale.set(size.width, size.height, 1.0);
  return sprite;
}


interface IslandManagerProps {
  scene: THREE.Scene | null;
  loadingManager: THREE.LoadingManager | null;
}

const IslandManager = ({ scene, loadingManager }: IslandManagerProps) => {
  const addedObjectsRef = useRef<THREE.Object3D[]>([]);

  const { gltfLoader, dracoLoader } = useMemo(() => {
    const gltfLoader = new GLTFLoader(loadingManager ?? undefined);
    const dracoLoader = new DRACOLoader(loadingManager ?? undefined);
    dracoLoader.setDecoderPath('/draco/'); 
    gltfLoader.setDRACOLoader(dracoLoader);
    return { gltfLoader, dracoLoader };
  }, [loadingManager]);
  
  useEffect(() => {
    if (!scene) return;

    islandData.forEach(island => {
      gltfLoader.load(island.modelPath, (gltf) => {
      const model = gltf.scene;
      model.position.copy(island.position);
      if (island.scale) {
        model.scale.setScalar(island.scale);
      }
      if (island.rotation) {
        model.rotation.copy(island.rotation);
      }

      model.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
        if (child instanceof THREE.Light) {
        child.parent?.remove(child);
      }
      });
        
        scene.add(model);
        addedObjectsRef.current.push(model);

        const modelBoundingBox = new THREE.Box3().setFromObject(model);

        // const greenBox = modelBoundingBox.clone().expandByScalar(1);
        // const greenHelper = new THREE.Box3Helper(greenBox, 0x00ff00); 
        // scene.add(greenHelper);

        // const redBox = modelBoundingBox.clone().expandByScalar(200);
        // const redHelper = new THREE.Box3Helper(redBox, 0xff0000); 
        // scene.add(redHelper);

        const greenBox = modelBoundingBox.clone().expandByScalar(1);
        const greenHelper = new THREE.Box3Helper(greenBox, 0x00ff00); 
        // "Tag" the green helper
        greenHelper.name = "green_zone";
        greenHelper.userData = {
          box: greenBox,
          // Sanitize the ID to create a valid URL path
          path: `/${island.id.replace(/\s+/g, '')}` // "Web Exploitation" -> "/WebExploitation"
        };
        greenHelper.visible = false;
        greenHelper.visible = false;
        scene.add(greenHelper);
        
        const redBox = modelBoundingBox.clone().expandByScalar(300);
        const redHelper = new THREE.Box3Helper(redBox, 0xff0000); 
        // "Tag" the red helper
        redHelper.name = "red_zone";
        redHelper.userData = {
          box: redBox,
          islandName: island.id // Store the full name for the message
        };
        redHelper.visible = false;
        scene.add(redHelper);
        addedObjectsRef.current.push(greenHelper);
        addedObjectsRef.current.push(redHelper);

        const boxSize = new THREE.Vector3();
        redBox.getSize(boxSize);
        const boxCenter = new THREE.Vector3();
        redBox.getCenter(boxCenter);

        const waterCutGeometry = new THREE.PlaneGeometry(boxSize.x, boxSize.z);
        const waterCutMaterial = new THREE.MeshBasicMaterial({
          color: 0x00ffff,
          transparent: true,
          opacity: 0.4,
          side: THREE.DoubleSide 
        });
        const waterCutPlane = new THREE.Mesh(waterCutGeometry, waterCutMaterial);
        
        waterCutPlane.position.x = boxCenter.x;
        waterCutPlane.position.z = boxCenter.z;
        waterCutPlane.position.y = 0; 
        
        waterCutPlane.rotation.x = -Math.PI / 2;
        
        // scene.add(waterCutPlane);
      }); 

      const textSprite = createTextSprite(island.id.toUpperCase(), island.text.size);
      textSprite.position.copy(island.text.position);
      textSprite.name = 'island_text_sprite';
      scene.add(textSprite);
      addedObjectsRef.current.push(textSprite);
  });
    return () => {
      if (scene) {
        addedObjectsRef.current.forEach(object => {
          disposeSceneObjects(object);
          scene.remove(object);
        });
      }
      addedObjectsRef.current = [];
    };
  }, [scene, islandData, gltfLoader]);
  return null;
};

export default IslandManager;
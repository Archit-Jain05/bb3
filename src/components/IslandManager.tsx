'use client';

import { useEffect } from 'react';
import * as THREE from 'three';
import { createNoise2D } from 'simplex-noise';

// THE CUSTOM SHADER CODE (GLSL)
const vertexShader = `
  varying vec3 vPosition;
  varying vec3 vNormal;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vPosition = (modelMatrix * vec4(position, 1.0)).xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  varying vec3 vPosition;
  varying vec3 vNormal;
  varying vec2 vUv;

  uniform sampler2D uTextureGreen;
  uniform sampler2D uTextureBrown;
  uniform sampler2D uTextureBlue;

  void main() {
    vec4 greenColor = texture2D(uTextureGreen, vUv);
    vec4 brownColor = texture2D(uTextureBrown, vUv);
    vec4 blueColor = texture2D(uTextureBlue, vUv);

    float slope = 1.0 - dot(vNormal, vec3(0.0, 1.0, 0.0));
    float height = vPosition.y;
    
    vec4 baseColor = greenColor;

    float greenMixAmount = smoothstep(8.0, 20.0, height);
    greenMixAmount *= (1.0 - smoothstep(0.3, 0.5, slope));
    baseColor = mix(baseColor, greenColor, greenMixAmount);

    float rockMixAmount = smoothstep(0.35, 0.2, slope);
    vec4 finalColor = mix(baseColor, brownColor, rockMixAmount);

    gl_FragColor = finalColor;
  }
`;

function createTextSprite(message: string, size: { width: number, height: number }) {
  const fontface = 'Arial';
  const fontsize = 100; // High resolution for the canvas texture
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

  const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
  const sprite = new THREE.Sprite(spriteMaterial);
  
  sprite.scale.set(size.width, size.height, 1.0);
  return sprite;
}


interface IslandManagerProps {
  scene: THREE.Scene | null;
}

const IslandManager = ({ scene }: IslandManagerProps) => {
  const islandData = [
    { 
      id: 'EmeraldIsle', 
      position: new THREE.Vector3(100, 0.5, -3000), 
      size: 400,
      text: { 
        position: new THREE.Vector3(100, 25, -2600), 
        size: { width: 500, height: 70 } 
      }
    },
    { 
      id: 'SapphireCay', 
      position: new THREE.Vector3(1200, 0.5, -1000), 
      size: 300,
      text: { 
        position: new THREE.Vector3(800, 25, -550), 
        size: { width: 400, height: 70 } 
      }
    },
    { 
      id: 'OchreRock', 
      position: new THREE.Vector3(3000, 0.5, 2500), 
      size: 500,
      text: { 
        position: new THREE.Vector3(2400, 20, 2050), 
        size: { width: 450, height: 60 } 
      }
    },
    { 
      id: 'VerdantReef', 
      position: new THREE.Vector3(900, 0.5, 4200), 
      size: 700,
      text: { 
        position: new THREE.Vector3(675, 25, 3000), 
        size: { width: 600, height: 75 } 
      }
    },
    { 
      id: 'JadePinnacle', 
      position: new THREE.Vector3(-1400, 0.5, -1300), 
      size: 500,
      text: { 
        position: new THREE.Vector3(-950, 25, -875), 
        size: { width: 550, height: 65 } 
      }
    },
    { 
      id: 'SunkenAtoll', 
      position: new THREE.Vector3(-300, 0.5, 1400), 
      size: 250,
      text: { 
        position: new THREE.Vector3(-225, 20, 1075), 
        size: { width: 400, height: 50 } 
      }
    },
    { 
      id: 'ClayMound', 
      position: new THREE.Vector3(-2000, 0.5, 1000), 
      size: 700,
      text: { 
        position: new THREE.Vector3(-850, 22, 500), 
        size: { width: 350, height: 50 } 
      }
    },
  ];

  useEffect(() => {
    if (!scene) return;

    const textureLoader = new THREE.TextureLoader();

    const greenTexture = textureLoader.load('/textures/green.png');
    const brownTexture = textureLoader.load('/textures/brown.png');
    const blueTexture = textureLoader.load('/textures/blue.png');

    [greenTexture, brownTexture, blueTexture].forEach(t => {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
    });

    const topShaderMaterial = new THREE.ShaderMaterial({
      vertexShader: vertexShader,
      fragmentShader: fragmentShader,
      uniforms: {
        uTextureGreen: { value: greenTexture },
        uTextureBrown: { value: brownTexture },
        uTextureBlue: { value: blueTexture },
      },
    });
    const sideMaterial = new THREE.MeshStandardMaterial({ color: 0x654321, roughness: 1 });

    islandData.forEach(islandConfig => {
      const islandBaseHeight = 40;
      const segments = 100;
      const islandGeometry = new THREE.BoxGeometry(islandConfig.size, islandBaseHeight, islandConfig.size, segments, 1, segments);
      
      const seedMap: Record<string, number> = {
        EmeraldIsle: 0.1,
        SapphireCay: 0.2,
        OchreRock: 0.3,
        VerdantReef: 0.4,
        SunkenAtoll: 0.5,
        ClayMound: 0.6,
        JadePinnacle: 0.7,
        };
      const noise2D = createNoise2D(() => seedMap[islandConfig.id]);

      const positionAttribute = islandGeometry.attributes.position;
      const halfSize = islandConfig.size / 2;

      for (let i = 0; i < positionAttribute.count; i++) {
        if (positionAttribute.getY(i) > (islandBaseHeight / 2) - 0.1) {
          const x = positionAttribute.getX(i);
          const z = positionAttribute.getZ(i);
          
          const distanceFromCenterX = Math.abs(x / halfSize);
          const distanceFromCenterZ = Math.abs(z / halfSize);
          const falloffEdge = Math.max(distanceFromCenterX, distanceFromCenterZ);

          const falloff = Math.pow(1.0 - falloffEdge, 2.0);

          const noiseFrequency = 0.005;
          const noiseAmplitude = 450; 
          const noise = noise2D(x * noiseFrequency, z * noiseFrequency);

          const terrainHeight = noise * noiseAmplitude * falloff;
          
          positionAttribute.setY(i, positionAttribute.getY(i) + terrainHeight);
        }
      }
      
      islandGeometry.attributes.position.needsUpdate = true;
      islandGeometry.computeVertexNormals();

      const islandMesh = new THREE.Mesh(islandGeometry, [
        sideMaterial, sideMaterial, topShaderMaterial, sideMaterial, sideMaterial, sideMaterial,
      ]);

      islandMesh.position.copy(islandConfig.position);

      const textSprite = createTextSprite(islandConfig.id.toUpperCase(), islandConfig.text.size);
      textSprite.position.copy(islandConfig.text.position);

        // console.log(`Text Sprite Position for ${islandConfig.id}:`, {
        //     x: textSprite.position.x,
        //     y: textSprite.position.y,
        //     z: textSprite.position.z,
        // });

        scene.add(islandMesh);
        scene.add(textSprite);
    });

  }, [scene]);

  return null;
};

export default IslandManager;
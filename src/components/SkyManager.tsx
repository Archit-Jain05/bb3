'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { Water } from 'three/examples/jsm/objects/Water.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';

type WeatherState = 'morning' | 'sunset' | 'night';

interface SkyManagerProps {
  scene: THREE.Scene | null;
  water: Water | null;
  ambientLight: THREE.AmbientLight | null; 
  directionalLight: THREE.DirectionalLight | null; 
  sky: Sky | null;
  renderer: THREE.WebGLRenderer | null;
  loadingManager: THREE.LoadingManager | null;
}

// Helper function for linear change of sky
const lerp = (start: number, end: number, amt: number) => {
  return (1 - amt) * start + amt * end;
};

const SkyManager = ({ scene, water, ambientLight, directionalLight, sky, renderer, loadingManager }: SkyManagerProps) => {

const weatherConfig = useMemo(() => ({
  morning: { turbidity: 8, rayleigh: 2, mieCoefficient: 0.005, mieDirectionalG: 0.9, elevation: 8, azimuth: 180, sunColor: 0xffffff, ambientIntensity: 0.5, directionalIntensity: 0.8, exposure: 0.5, textColor: 0x673A2F },
  sunset: { turbidity: 22, rayleigh: 15, mieCoefficient: 0.01, mieDirectionalG: 0.7, elevation: 1.5, azimuth: 180, sunColor: 0xff0000 , ambientIntensity: 0.3, directionalIntensity: 0.6, exposure: 0.4, textColor: 0xffffff },
  night: { turbidity: 4, rayleigh: 3, mieCoefficient: 0, mieDirectionalG: 0, elevation: -90, azimuth: 180, sunColor: 0x222222, ambientIntensity: 0.25, directionalIntensity: 0.4, exposure: 0.45, textColor: 0xffffff },
}), []);


  // State and refs for managing transitions of sky
  const [sourceState, setSourceState] = useState<WeatherState | null>(null);
  const [targetState, setTargetState] = useState<WeatherState | null>(null);
  const transitionProgress = useRef(1);
  const transitionDuration = 10; // Transition will take 10 seconds
  
  const sunRef = useRef<THREE.Vector3 | null>(null);
  const starsRef = useRef<THREE.Points | null>(null);
  const moonRef = useRef<THREE.Sprite | null>(null);

  const textureLoader = useMemo(() => {
    return new THREE.TextureLoader(loadingManager ?? undefined);
  }, [loadingManager]);

  // Function to determine the state based on the current time
  const getStateForCurrentTime = (): WeatherState => {
    const hour = new Date().getHours();
    if (hour >= 8 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 16) return 'sunset';
    return 'night';
  };

  // Effect to set up sky, stars, and other related objects
  useEffect(() => {
    if (!scene) return;

    // Initialize sun position vector
    const sun = new THREE.Vector3();
    sunRef.current = sun;
    
    const moonTexture = textureLoader.load('/textures/moon.png');
    const moonMaterial = new THREE.SpriteMaterial({ map: moonTexture, transparent: true, depthWrite: false });
    
    const moon = new THREE.Sprite(moonMaterial);
    moon.visible = false;
    scene.add(moon);
    moonRef.current = moon;
    
    const starsCount = 50;
    const starsGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starsCount * 3);
    const starColors = new Float32Array(starsCount * 3);
    const starSizes = new Float32Array(starsCount);
    const color = new THREE.Color();

    for (let i = 0; i < starsCount; i++) {
      const i3 = i * 3;
      const vertex = new THREE.Vector3();
      vertex.setFromSphericalCoords(
        6000 + Math.random() * 1000,
        Math.acos(Math.random()),
        2 * Math.PI * Math.random()
      );
      starPositions[i3] = vertex.x;
      starPositions[i3 + 1] = vertex.y;
      starPositions[i3 + 2] = vertex.z;
      starSizes[i] = 0.5 + Math.random() * 2.5;
      const intensity = Math.random() * 0.7 + 0.3;
      const tint = Math.random() < 0.1 ? 0xccccff : (Math.random() < 0.05 ? 0xffcccc : 0xffffff);
      color.set(tint).multiplyScalar(intensity);
      starColors[i3] = color.r;
      starColors[i3 + 1] = color.g;
      starColors[i3 + 2] = color.b;
    }
    starsGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starsGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    starsGeo.setAttribute('size', new THREE.BufferAttribute(starSizes, 1));

    const starsMaterial = new THREE.PointsMaterial({
      size: 1.0,
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
    });
    const stars = new THREE.Points(starsGeo, starsMaterial);
    stars.visible = false;
    scene.add(stars);
    starsRef.current = stars;
    
    return () => {
      if (moon) scene.remove(moon);
      if (stars) scene.remove(stars);
      starsGeo.dispose();
      starsMaterial.dispose();
      moonMaterial.map?.dispose();
      moonMaterial.dispose();
    };
  }, [scene, textureLoader]);

  // Effect for animating the transition between states
  useEffect(() => {
    const sun = sunRef.current;
    const stars = starsRef.current;

    if (!sky || !sun || !water || !sourceState || !targetState) return;

    let lastTime = 0;
    let animationFrameId: number;

    const animateTransition = (timestamp: number) => {
      if (lastTime > 0) {
        const deltaTime = (timestamp - lastTime) / 1000;
        if (transitionProgress.current < 1) {
          transitionProgress.current += deltaTime / transitionDuration;
          transitionProgress.current = Math.min(transitionProgress.current, 1);
        }

        const progress = transitionProgress.current;
        const sourceParams = weatherConfig[sourceState];
        const targetParams = weatherConfig[targetState];

        const skyUniforms = sky.material.uniforms;
        skyUniforms['turbidity'].value = lerp(sourceParams.turbidity, targetParams.turbidity, progress);
        skyUniforms['rayleigh'].value = lerp(sourceParams.rayleigh, targetParams.rayleigh, progress);
        skyUniforms['mieCoefficient'].value = lerp(sourceParams.mieCoefficient, targetParams.mieCoefficient, progress);
        skyUniforms['mieDirectionalG'].value = lerp(sourceParams.mieDirectionalG, targetParams.mieDirectionalG, progress);

        const elevation = lerp(sourceParams.elevation, targetParams.elevation, progress);
        const azimuth = lerp(sourceParams.azimuth, targetParams.azimuth, progress);
        const phi = THREE.MathUtils.degToRad(90 - elevation);
        const theta = THREE.MathUtils.degToRad(azimuth);

        if (sky) sky.visible = elevation > -2;
        sun.setFromSphericalCoords(1, phi, theta);
        sky.material.uniforms['sunPosition'].value.copy(sun);
        water.material.uniforms['sunDirection'].value.copy(sun).normalize();

        const sunColor = new THREE.Color().lerpColors(new THREE.Color(sourceParams.sunColor), new THREE.Color(targetParams.sunColor), progress);
        water.material.uniforms['sunColor'].value.copy(sunColor);

        if (ambientLight) {
          ambientLight.intensity = lerp(sourceParams.ambientIntensity, targetParams.ambientIntensity, progress);
        }
        if (directionalLight) {
          directionalLight.intensity = lerp(sourceParams.directionalIntensity, targetParams.directionalIntensity, progress);
          directionalLight.position.copy(sun).multiplyScalar(500);
        }
        if (renderer) {
            renderer.toneMappingExposure = lerp(sourceParams.exposure, targetParams.exposure, progress);
        }

        const sourceTextColor = new THREE.Color(sourceParams.textColor);
        const targetTextColor = new THREE.Color(targetParams.textColor);
        const currentTextColor = new THREE.Color().lerpColors(sourceTextColor, targetTextColor, progress);

        if (scene) {
          scene.traverse((child) => {
            if (child.name === 'island_text_sprite' && child instanceof THREE.Sprite) {
              if (child.material instanceof THREE.SpriteMaterial) {
                child.material.color.copy(currentTextColor);
              }
            }
          });
        }

        if (scene) {
          const bgColor = new THREE.Color().lerpColors(
            new THREE.Color(sourceParams.sunColor),
            new THREE.Color(targetParams.sunColor),
            progress
          );
          scene.background = bgColor;
        }


        if (stars) {
          stars.visible = targetParams.elevation < 0 || sourceParams.elevation < 0;
          if (stars.visible) {
            (stars.material as THREE.PointsMaterial).opacity = Math.min(
              lerp(sourceParams.elevation < 0 ? 1 : 0, targetParams.elevation < 0 ? 1 : 0, progress),
              1
            );
          }
        }
        const moon = moonRef.current;
        if (moon) {
            moon.position.set(2000, 2000, -4000);
            moon.scale.set(400, 400, 1);
            moon.visible = targetParams.elevation < 0 || sourceParams.elevation < 0;

            // Fade it in and out along with the stars
            if (moon.visible) {
                const opacity = Math.min(
                    lerp(sourceParams.elevation < 0 ? 1 : 0, targetParams.elevation < 0 ? 1 : 0, progress),
                    1
                );
                moon.material.opacity = opacity;
            }
        }
      }
      lastTime = timestamp;
      animationFrameId = requestAnimationFrame(animateTransition);
    };

    animateTransition(0);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [sourceState, targetState, water, ambientLight, directionalLight, renderer, scene, sky, weatherConfig]); 

  // Effect for checking the time and triggering state changes
  useEffect(() => {
    const initialState = getStateForCurrentTime();
    setTargetState(initialState);
    setSourceState(initialState);
    transitionProgress.current = 1;

    const intervalId = setInterval(() => {
      const newState = getStateForCurrentTime();
      if (newState !== targetState) {
        setSourceState(targetState);
        setTargetState(newState);
        transitionProgress.current = 0;
      }
    }, 60000); 

    return () => clearInterval(intervalId);
  }, [targetState]);

  return null;
};

export default SkyManager;
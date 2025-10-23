'use client';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Water } from 'three/examples/jsm/objects/Water.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import SkyManager from './SkyManager';
import { DomainWiseLeaderBoard } from './DomainWiseLeaderBoard';
import NavIcon from './NavIcon';
import Leaderboard from './Leaderboard';
import IslandManager from './IslandManager';

const Ocean = ({ onLoaded }: { onLoaded: () => void }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isInitialized, setInitialized] = useState(false);
  const shipModelRef = useRef<THREE.Group | null>(null);
  const threeObjectsRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    water: Water;
    sky: Sky;
    ambientLight: THREE.AmbientLight;
    directionalLight: THREE.DirectionalLight;
    orbitControls: OrbitControls;
  } | null>(null);

  const controls = useRef({ forward: false, backward: false, left: false, right: false });

  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount || threeObjectsRef.current) {
      return;
    }

    // --- SCENE SETUP (No changes here) ---
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 20000);
    camera.position.set(0, 8, -16);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    currentMount.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.1);
    directionalLight.position.set(100, 120, 80);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    const sky = new Sky();
    sky.scale.setScalar(10000);
    scene.add(sky);
    
    const waterGeometry = new THREE.PlaneGeometry(10000, 10000);
    const water = new Water(waterGeometry, {
        textureWidth: 512,
        textureHeight: 512,
        waterNormals: new THREE.TextureLoader().load('/waternormals.jpg', (texture) => {
            texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        }),
        sunDirection: directionalLight.position.clone().normalize(),
        sunColor: 0xffffff,
        waterColor: 0x001e0f, // More realistic deep ocean color
        distortionScale: 3.7,
        fog: scene.fog !== undefined,
    });
    water.rotation.x = -Math.PI / 2;
    water.receiveShadow = true; // Allows the water to receive shadows
    scene.add(water);

    const orbitControls = new OrbitControls(camera, renderer.domElement);
    orbitControls.enableRotate = false;
    orbitControls.enableZoom = false;
    orbitControls.enablePan = false;
    orbitControls.enableDamping = true;
    orbitControls.dampingFactor = 0.08;
    orbitControls.enabled = false;
    
    threeObjectsRef.current = { scene, camera, renderer, water, sky, ambientLight, directionalLight, orbitControls };

    // --- ANIMATION LOOP DEFINITION ---
    // We define the loop and its constants here, but we DON'T start it yet.
    const clock = new THREE.Clock();
    let animationFrameId: number;
    const MOVE_SPEED = 100.0; 
    const TURN_SPEED = 1.2;
    const SHIP_BASE_Y = -1.5;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      let deltaTime = clock.getDelta();

      const three = threeObjectsRef.current;
      const ship = shipModelRef.current;
      if (!three || !ship) return;

      three.water.material.uniforms['time'].value += 0.2 * deltaTime;

      // Ship movement
      if (controls.current.forward) ship.translateZ(MOVE_SPEED * deltaTime);
      if (controls.current.backward) ship.translateZ(-MOVE_SPEED * 0.75 * deltaTime);
      if (controls.current.left) ship.rotateY(TURN_SPEED * deltaTime);
      if (controls.current.right) ship.rotateY(-TURN_SPEED * deltaTime);
      
      ship.position.y = SHIP_BASE_Y + Math.sin(clock.getElapsedTime() * 0.7) * 0.05;
      
      const shipWorldPos = new THREE.Vector3();
      ship.getWorldPosition(shipWorldPos);
      
      const followOffset = new THREE.Vector3(0, 20, -50);
      const desiredOffset = followOffset.clone().applyQuaternion(ship.quaternion);
      const desiredCamPos = shipWorldPos.clone().add(desiredOffset);
      const lookAtPos = shipWorldPos.clone().add(new THREE.Vector3(0, 10, 0));
 
      const offset = new THREE.Vector3();
      if (isDragging) offset.set(mouseX * 15, mouseY * 10, 0);

      const CAMERA_DAMPING = 5.0;
      const lerpFactor = 1.0 - Math.exp(-CAMERA_DAMPING * deltaTime);

      three.camera.position.lerp(desiredCamPos.clone().add(offset), lerpFactor);
      three.orbitControls.target.lerp(lookAtPos.clone().add(offset), lerpFactor);
      
      three.orbitControls.update();
      three.renderer.render(three.scene, three.camera);
    };

    function handleKeyDown (e: KeyboardEvent) {
      if (!shipModelRef.current) return;
      switch (e.key) {
        case 'ArrowUp': controls.current.forward = true; break;
        case 'ArrowDown': controls.current.backward = true; break;
        case 'ArrowLeft': controls.current.left = true; break;
        case 'ArrowRight': controls.current.right = true; break;
      }
    };
    function handleKeyUp (e: KeyboardEvent) {
      if (!shipModelRef.current) return;
      switch (e.key) {
        case 'ArrowUp': controls.current.forward = false; break;
        case 'ArrowDown': controls.current.backward = false; break;
        case 'ArrowLeft': controls.current.left = false; break;
        case 'ArrowRight': controls.current.right = false; break;
      }
    };

    // --- MODEL LOADING & STARTING THE APP ---
    const gltfLoader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/');
    gltfLoader.setDRACOLoader(dracoLoader);
    gltfLoader.load(
      '/models/nave_new.glb', 
      (gltf) => {
        const model = gltf.scene;
        model.position.set(0, SHIP_BASE_Y, 0);
        model.scale.set(2, 2, 2);
        model.rotation.y = Math.PI;
        model.traverse(child => {
          if ((child as THREE.Mesh).isMesh) {
            child.castShadow = true; child.receiveShadow = true;
          }
        });
        scene.add(model);
        shipModelRef.current = model;

        if (currentMount) {
            currentMount.focus();
        }

        threeObjectsRef.current!.orbitControls.enabled = true;

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        animate(); 
        
        setInitialized(true);
        if (onLoaded) onLoaded();
      },
      undefined,
      (error) => { console.error("FATAL ERROR: Failed to load ship model!", error); }
    );

    let isDragging = false;
    let mouseX = 0, mouseY = 0;
    const onMouseDown = (e: MouseEvent) => { isDragging = true; };
    const onMouseUp = (e: MouseEvent) => { isDragging = false; };
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const { innerWidth, innerHeight } = window; mouseX = (e.clientX / innerWidth - 0.5) * -10;
      const rawY = (e.clientY / innerHeight - 0.5) * 10; mouseY = Math.max(0, Math.min(rawY, 20));
    };

    currentMount.addEventListener('mousedown', onMouseDown);
    currentMount.addEventListener('mouseup', onMouseUp);
    currentMount.addEventListener('mousemove', onMouseMove);
    
    const onWindowResize = () => {
      const three = threeObjectsRef.current;
      if (!three) return;
      three.camera.aspect = window.innerWidth / window.innerHeight;
      three.camera.updateProjectionMatrix();
      three.renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onWindowResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', onWindowResize);
      currentMount.removeEventListener('mousedown', onMouseDown);
      currentMount.removeEventListener('mouseup', onMouseUp);
      currentMount.removeEventListener('mousemove', onMouseMove);
      
      if (currentMount && renderer.domElement) {
        currentMount.removeChild(renderer.domElement);
      }
      threeObjectsRef.current = null;
      shipModelRef.current = null;
    };
  }, [onLoaded]); 
  
  return (
    <div ref={mountRef} tabIndex={0} style={{ width: '100%', height: '100vh', overflow: 'hidden' }}>
      {isInitialized && threeObjectsRef.current && (
        <>
          <SkyManager 
            scene={threeObjectsRef.current.scene} 
            water={threeObjectsRef.current.water}
            ambientLight={threeObjectsRef.current.ambientLight} 
            directionalLight={threeObjectsRef.current.directionalLight} 
            sky={threeObjectsRef.current.sky}
            renderer={threeObjectsRef.current.renderer}
          />
          <IslandManager scene={threeObjectsRef.current.scene}/>
          <DomainWiseLeaderBoard />
          <Leaderboard />
          <NavIcon/>
        </>
      )}
    </div>
  );
};

export default Ocean;
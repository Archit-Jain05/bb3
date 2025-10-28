'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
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
import { useLoading } from '@/app/contexts/LoadingContext';
import { disposeSceneObjects } from '@/lib/threeDisposer';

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

  const [loadingManager] = useState(() => new THREE.LoadingManager());
  const isLoadingComplete = useRef(false);

  const { setLoading } = useLoading();
  const router = useRouter();
  const pathname = usePathname();

  const setLoadingRef = useRef(setLoading);
  const routerRef = useRef(router);
  const [showWarning, setShowWarning] = useState(false);
  const [warningText, setWarningText] = useState("");
  const isNavigating = useRef(false);

  useEffect(() => {
    setLoadingRef.current = setLoading;
  }, [setLoading]);

  useEffect(() => {
    routerRef.current = router;
  }, [router]);

  useEffect(() => {
    if (pathname === '/') {
      isNavigating.current = false;
    }
  }, [pathname]);

  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount || threeObjectsRef.current) {
      return;
    }

    loadingManager.onLoad = () => {
      console.log('--- ALL ASSETS ARE LOADED ---');
      isLoadingComplete.current = true;
      setInitialized(true);
      if (onLoaded) onLoaded();

      if (currentMount) {
        currentMount.focus();
      }
      if (threeObjectsRef.current) {
        threeObjectsRef.current.orbitControls.enabled = true;
      }
    };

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
        waterNormals: new THREE.TextureLoader(loadingManager).load('/waternormals.jpg', (texture) => {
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
    orbitControls.enableDamping = false;
    orbitControls.enabled = false;
    
    threeObjectsRef.current = { scene, camera, renderer, water, sky, ambientLight, directionalLight, orbitControls };

    const clock = new THREE.Clock();
    let animationFrameId: number;
    const MOVE_SPEED = 200.0; 
    const TURN_SPEED = 1.8;
    const SHIP_BASE_Y = -1.5;

    const boatPosition = new THREE.Vector3();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      
      if (!isLoadingComplete.current) {
        threeObjectsRef.current?.renderer.render(threeObjectsRef.current.scene, threeObjectsRef.current.camera);
        return;
      }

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
      
      ship.getWorldPosition(boatPosition);

      let inGreenZone = false;
      let inRedZone = false;
      let currentWarning = "";

      three.scene.traverse((child) => {
        // Stop checking if we're already navigating
        if (isNavigating.current) return;

        if (child.name === "green_zone" && child.userData.box) {
          if ((child.userData.box as THREE.Box3).containsPoint(boatPosition)) {
            inGreenZone = true;
            isNavigating.current = true; 
            setLoadingRef.current(true);
            routerRef.current.push(child.userData.path);
          }
        }

        if (child.name === "red_zone" && child.userData.box) {
          if ((child.userData.box as THREE.Box3).containsPoint(boatPosition)) {
            inRedZone = true;
            currentWarning = `Move a little more ahead to enter the ${child.userData.islandName} island.`;
          }
        }
      });

      // Show warning only if in red zone AND NOT also in green zone
      if (inRedZone && !inGreenZone) {
        setWarningText(currentWarning);
        setShowWarning(true);
      } else {
        setShowWarning(false);
      }
      
      const followOffset = new THREE.Vector3(0, 20, -50);
      const desiredOffset = followOffset.clone().applyQuaternion(ship.quaternion);
      const desiredCamPos = boatPosition.clone().add(desiredOffset);
      const lookAtPos = boatPosition.clone().add(new THREE.Vector3(0, 10, 0));
 
      // const offset = new THREE.Vector3();
      // if (isDragging) offset.set(mouseX * 15, mouseY * 10, 0);

      const CAMERA_DAMPING = 5.0;
      const lerpFactor = 1.0 - Math.exp(-CAMERA_DAMPING * deltaTime);

      // three.camera.position.lerp(desiredCamPos.clone().add(offset), lerpFactor);
      // three.orbitControls.target.lerp(lookAtPos.clone().add(offset), lerpFactor);
      three.camera.position.lerp(desiredCamPos.clone(), lerpFactor);
      three.orbitControls.target.lerp(lookAtPos.clone(), lerpFactor);
      
      three.orbitControls.update();
      three.renderer.render(three.scene, three.camera);
    };

    function handleKeyDown (e: KeyboardEvent) {
      if (!isLoadingComplete.current || !shipModelRef.current) return;
      switch (e.key) {
        case 'ArrowUp': controls.current.forward = true; break;
        case 'ArrowDown': controls.current.backward = true; break;
        case 'ArrowLeft': controls.current.left = true; break;
        case 'ArrowRight': controls.current.right = true; break;
      }
    };
    function handleKeyUp (e: KeyboardEvent) {
      if (!isLoadingComplete.current || !shipModelRef.current) return;
      switch (e.key) {
        case 'ArrowUp': controls.current.forward = false; break;
        case 'ArrowDown': controls.current.backward = false; break;
        case 'ArrowLeft': controls.current.left = false; break;
        case 'ArrowRight': controls.current.right = false; break;
      }
    };

    // --- MODEL LOADING & STARTING THE APP ---
    const gltfLoader = new GLTFLoader(loadingManager);
    const dracoLoader = new DRACOLoader(loadingManager);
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

        const three = threeObjectsRef.current; 
        if (three) {
            const initialShipPos = new THREE.Vector3();
            model.getWorldPosition(initialShipPos); 

            const followOffset = new THREE.Vector3(0, 20, -50); 
            const initialOffset = followOffset.clone().applyQuaternion(model.quaternion); 
            const initialCamPos = initialShipPos.clone().add(initialOffset);
            const initialLookAtPos = initialShipPos.clone().add(new THREE.Vector3(0, 10, 0));

            three.camera.position.copy(initialCamPos);
            three.orbitControls.target.copy(initialLookAtPos);
            three.orbitControls.update();
        }
      },
      undefined,
      (error) => { console.error("FATAL ERROR: Failed to load ship model!", error); }
    );

    // let isDragging = false;
    // let mouseX = 0, mouseY = 0;
    // const onMouseDown = (e: MouseEvent) => { isDragging = true; };
    // const onMouseUp = (e: MouseEvent) => { isDragging = false; };
    // const onMouseMove = (e: MouseEvent) => {
    //   if (!isDragging) return;
    //   const { innerWidth, innerHeight } = window; mouseX = (e.clientX / innerWidth - 0.5) * -10;
    //   const rawY = (e.clientY / innerHeight - 0.5) * 10; mouseY = Math.max(0, Math.min(rawY, 20));
    // };

    // currentMount.addEventListener('mousedown', onMouseDown);
    // currentMount.addEventListener('mouseup', onMouseUp);
    // currentMount.addEventListener('mousemove', onMouseMove);
    
    const onWindowResize = () => {
      const three = threeObjectsRef.current;
      if (!three) return;
      three.camera.aspect = window.innerWidth / window.innerHeight;
      three.camera.updateProjectionMatrix();
      three.renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onWindowResize);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    animate();

    return () => {
      console.log("--- CLEANING UP OCEAN SCENE ---");
      // 1. Stop the animation loop
      cancelAnimationFrame(animationFrameId);

      // 2. Remove event listeners
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', onWindowResize);

      // 3. Get all our Three.js objects
      const three = threeObjectsRef.current;
      const ship = shipModelRef.current;

      if (three && currentMount) {
        // 4. Dispose of the ship model
        disposeSceneObjects(ship);
        if (ship) {
          three.scene.remove(ship);
        }

        // 5. Dispose of water, sky, and scene contents
        // Note: IslandManager cleanup should have run, but this is a safeguard.
        three.water.geometry.dispose();
        three.water.material.dispose();
        three.sky.material.dispose();
        disposeSceneObjects(three.scene);
        
        // 6. Dispose of the WebGLRenderer
        three.renderer.dispose();
        three.renderer.forceContextLoss(); // Be extra sure

        // 7. Remove the canvas from the DOM
        if (three.renderer.domElement) {
          currentMount.removeChild(three.renderer.domElement);
        }
      }

      // 8. Clear all refs
      threeObjectsRef.current = null;
      shipModelRef.current = null;
    };
  }, [onLoaded, loadingManager, pathname]);
  
  return (
    <div ref={mountRef} tabIndex={0} style={{ width: '100%', height: '100vh', overflow: 'hidden' }}>
      {isInitialized && threeObjectsRef.current && (
        <>
          <SkyManager 
            loadingManager={loadingManager}
            scene={threeObjectsRef.current.scene} 
            water={threeObjectsRef.current.water}
            ambientLight={threeObjectsRef.current.ambientLight} 
            directionalLight={threeObjectsRef.current.directionalLight} 
            sky={threeObjectsRef.current.sky}
            renderer={threeObjectsRef.current.renderer}
          />
          <IslandManager scene={threeObjectsRef.current.scene} loadingManager={loadingManager}/>
          <DomainWiseLeaderBoard />
          <Leaderboard />
          <NavIcon/>

          <div style={{
            position: 'absolute',
            bottom: '10vh',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '12px 24px',
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            color: 'white',
            borderRadius: '8px',
            fontFamily: 'Arial, sans-serif',
            fontSize: '18px',
            opacity: showWarning ? 1 : 0,
            transition: 'opacity 0.3s ease-in-out',
            pointerEvents: 'none',
            zIndex: 100
          }}>
            {warningText}
          </div>
        </>
      )}
    </div>
  );
};

export default Ocean;
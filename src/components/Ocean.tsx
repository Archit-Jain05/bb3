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

    // --- 1. CALCULATE CORRECT INITIAL POSITIONS ---
    const SHIP_BASE_Y = -1.5;
    const initialShipPos = new THREE.Vector3(0, SHIP_BASE_Y, 0);
    const initialShipRotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI, 0));
    
    const followOffset = new THREE.Vector3(0, 20, -50); 
    const initialOffset = followOffset.clone().applyQuaternion(initialShipRotation); 
    const initialCamPos = initialShipPos.clone().add(initialOffset);
    const initialLookAtPos = initialShipPos.clone().add(new THREE.Vector3(0, 10, 0));


    // --- SCENE SETUP ---
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 20000);
    
    // --- 2. SET THE CAMERA'S STARTING POSITION ---
    camera.position.copy(initialCamPos); 

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    currentMount.appendChild(renderer.domElement);

    const orbitControls = new OrbitControls(camera, renderer.domElement);
    orbitControls.enableRotate = false;
    orbitControls.enableZoom = false;
    orbitControls.enablePan = false;
    orbitControls.enableDamping = false;
    orbitControls.enabled = false;
    
    // --- 3. SET THE CAMERA'S STARTING TARGET ---
    orbitControls.target.copy(initialLookAtPos); 
    orbitControls.update(); 

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.1);
    directionalLight.position.set(100, 120, 80);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    const sky = new Sky();
    sky.scale.setScalar(10000);
    scene.add(sky);
    
    const waterGeometry = new THREE.PlaneGeometry(15000, 15000);
    const water = new Water(waterGeometry, {
        textureWidth: 512,
        textureHeight: 512,
        waterNormals: new THREE.TextureLoader(loadingManager).load('/waternormals.jpg', (texture) => {
            texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        }),
        sunDirection: directionalLight.position.clone().normalize(),
        sunColor: 0xffffff,
        waterColor: 0x001e0f, 
        distortionScale: 3.7,
        fog: scene.fog !== undefined,
    });
    water.rotation.x = -Math.PI / 2;
    water.receiveShadow = true; 
    scene.add(water);
    
    threeObjectsRef.current = { scene, camera, renderer, water, sky, ambientLight, directionalLight, orbitControls };

    // --- ADD THIS ---
    // Define the playable area (e.g., 9000x9000 centered at origin)
    const playAreaBounds = new THREE.Box3(
      new THREE.Vector3(-7000, -Infinity, -7000),
      new THREE.Vector3(7000, Infinity, 7000)
    );

    const clock = new THREE.Clock();
    let animationFrameId: number;
    const MOVE_SPEED = 200.0; 
    const TURN_SPEED = 1.8;

    const boatPosition = new THREE.Vector3();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      
      if (!isLoadingComplete.current) {
        threeObjectsRef.current?.renderer.render(threeObjectsRef.current.scene, threeObjectsRef.current.camera);
        return;
      }

      const deltaTime = clock.getDelta();
      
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
      
      // --- ADD THIS LINE TO ENFORCE BOUNDARIES ---
      ship.position.clamp(playAreaBounds.min, playAreaBounds.max);
      // --- END OF ADDITION ---

      // --- THIS IS THE FIX ---
      boatPosition.copy(ship.position);
      let inGreenZone = false;
      let inRedZone = false;
      let currentWarning = "";

      three.scene.traverse((child) => {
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

      const CAMERA_DAMPING = 5.0;
      const lerpFactor = 1.0 - Math.exp(-CAMERA_DAMPING * deltaTime);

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
            child.castShadow = true; 
            child.receiveShadow = true;
            child.frustumCulled = false;
          }
        });

        scene.add(model);
        shipModelRef.current = model;

        controls.current = { forward: false, backward: false, left: false, right: false };

        if (threeObjectsRef.current) {
          // Ensure the camera target is precisely set to the ship's initial look-at position
          // This is crucial after remounting.
          const lookAtPos = model.position.clone().add(new THREE.Vector3(0, 10, 0));
          threeObjectsRef.current.orbitControls.target.copy(lookAtPos);
          threeObjectsRef.current.orbitControls.update();
        }
      },
      undefined,
      (error) => { console.error("FATAL ERROR: Failed to load ship model!", error); }
    );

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
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', onWindowResize);

      const three = threeObjectsRef.current;
      const ship = shipModelRef.current;

      if (three && currentMount) {
        disposeSceneObjects(ship);
        if (ship) {
          three.scene.remove(ship);
        }

        three.water.geometry.dispose();
        three.water.material.dispose();
        three.sky.material.dispose();
        disposeSceneObjects(three.scene);
        
        three.renderer.dispose();
        three.renderer.forceContextLoss(); 

        if (three.renderer.domElement) {
          currentMount.removeChild(three.renderer.domElement);
        }
      }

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
            zIndex: 9
          }}>
            {warningText}
          </div>
        </>
      )}
    </div>
  );
};

export default Ocean;
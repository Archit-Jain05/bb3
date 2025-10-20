'use client';
import React, { useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

// This component loads both the visible island and the invisible collision bounds
export default function Island({ scale = 5 }) {
  // Load the visible island model
  const { scene: islandScene } = useGLTF('/models/islands_new.glb');
  
  // Load the invisible collision bounds model
  const { scene: boundsScene } = useGLTF('/models/bounds.glb');

  // We can return both models wrapped in a group
  return (
    <group scale={[scale, scale, scale]} position={[0, 0, 0]}>
      <primitive object={islandScene} />
      {/* We make the bounds invisible but keep them for collision checks */}
      <primitive object={boundsScene} visible={false} />
    </group>
  );
}

useGLTF.preload('/models/islands_new.glb');
useGLTF.preload('/models/bounds_new.glb.glb');

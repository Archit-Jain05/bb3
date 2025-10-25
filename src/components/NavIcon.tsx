"use client";
import React from 'react';
import { useState } from 'react';
import Image from 'next/image';
import InteractiveMap from './InteractiveMap';

const NavIcon = () => {
  const [isMapVisible, setMapVisible] = useState(false);

  return (
    <>
      {/* Map Icon (Parrot) */}
      <div className="map-icon" onClick={() => setMapVisible(true)}>
        <Image src="/navmap.svg" alt="Open Map" width={200} height={200} />
      </div>

      {/* The Interactive Map Overlay */}
      <InteractiveMap 
        isVisible={isMapVisible} 
        onClose={() => setMapVisible(false)} 
      />
    </>
  );
};

export default NavIcon;
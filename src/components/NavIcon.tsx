"use client";
import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Pirata_One } from 'next/font/google';
import { useLoading } from '@/app/contexts/LoadingContext';

// --- Font Setup ---
const pirata = Pirata_One({
  subsets: ['latin'],
  weight: ['400'],
});

// --- Data & Types for Map ---
interface MapPoint {
  id: number;
  title: string;
  icon: string;
  position: { top: string; left: string };
  targetPage: string;
}

const mapPoints: MapPoint[] = [
  { id: 1, title: 'Cryptography ', icon: '/map-assets/kraken.svg', position: { top: '65%', left: '55%' }, targetPage: '/Cryptography' },
  { id: 2, title: 'Steganography', icon: '/map-assets/shipwreck.svg', position: { top: '35%', left: '80%' }, targetPage: '/Steganography' },
  { id: 3, title: 'Web Exploitation', icon: '/map-assets/treasure.svg', position: { top: '70%', left: '12%' }, targetPage: '/Web' },
  { id: 4, title: 'OSINT', icon: '/map-assets/mermaid.svg', position: { top: '35%', left: '45%' }, targetPage: '/Osint' },
  { id: 5, title: 'Reverse Engineering', icon: '/map-assets/volcano.svg', position: { top: '35%', left: '14%' }, targetPage: '/Reverse' },
  { id: 6, title: 'Digital Forensics', icon: '/map-assets/fort.svg', position: { top: '10%', left: '30%' }, targetPage: '/Forensic' },
  { id: 7, title: 'General', icon: '/map-assets/skull.svg', position: { top: '14%', left: '55%' }, targetPage: '/General' },
];

interface InteractiveMapProps {
  isVisible: boolean;
  onClose: () => void;
}

// --- InteractiveMap Component (Internal) ---
const InteractiveMap = ({ isVisible, onClose }: InteractiveMapProps) => {
  const router = useRouter();
  // Uncomment this when your context is ready
  const { setLoading } = useLoading();

 const handlePointClick = (pageUrl: string) => {
  setLoading(true);
  setTimeout(() => {
    router.push(pageUrl);
  }, 50);
};

  if (!isVisible) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-10 flex h-screen w-screen items-center justify-center bg-black/70">
      <button
        className="absolute top-[45px] right-[130px] z-50 h-[50px] w-[50px] cursor-pointer rounded-full border-2 border-white bg-red-800 text-[30px] text-white transition-all duration-200 ease-in-out"
        onClick={onClose}
      >
        &times;
      </button>

      <div className="relative h-[90%] w-[90%] max-w-7xl">
        <Image
          src="/map-assets/map.svg"
          alt="World Map"
          layout="fill"
          objectFit="cover"
          className="z-10"
          priority
        />

        {/* --- Decorative SVGs --- */}
        <div className="absolute z-10 pointer-events-none" style={{ top: '60%', left: '70%' }}>
          <Image src="/map-assets/boat1.svg" alt="Wandering Boat" width={80} height={80} />
        </div>
        <div className="absolute z-10 pointer-events-none" style={{ top: '80%', left: '36%' }}>
          <Image src="/map-assets/boat2.svg" alt="Wandering Boat" width={80} height={80} />
        </div>
        <div className="absolute z-10 pointer-events-none" style={{ top: '30%', left: '5%' }}>
          <Image src="/map-assets/Treasure casket.svg" alt="Sunken Treasure" width={60} height={60} />
        </div>
        <div className="absolute z-10 pointer-events-none" style={{ top: '25%', left: '78%' }}>
          <Image src="/map-assets/Treasure casket.svg" alt="Sunken Treasure" width={60} height={60} />
        </div>
        <div className="absolute z-10 pointer-events-none" style={{ top: '20%', left: '78%' }}>
          <Image src="/map-assets/skullface.svg" alt="skull" width={30} height={30} />
        </div>
        {/* ---------------------- */}

        {/* ===== THIS IS THE FIXED SECTION ===== */}
        {mapPoints.map(point => (
          <div
            key={point.id}
            // Removed w-[8%] and h-[8%]
            className="group absolute z-20 cursor-pointer transition-transform duration-200 ease-in-out hover:scale-125 hover:drop-shadow-[0_0_10px_gold]"
            style={{ top: point.position.top, left: point.position.left }}
            onClick={() => handlePointClick(point.targetPage)}
            title={point.title}
          >
            {/* Reverted from 'fill' to fixed width/height. Change 100 to any size you like. */}
            <Image
              src={point.icon}
              alt={point.title}
              width={100}
              height={100}
            />
            <span
              className={`${pirata.className} invisible absolute left-1/2 bottom-[-30px] -translate-x-1/2 whitespace-nowrap rounded-md bg-transparent px-3 py-1 text-base text-black opacity-0 transition-all duration-200 ease-in-out group-hover:visible group-hover:bottom-[-45px] group-hover:text-lg group-hover:opacity-100`}
            >
              {point.title}
            </span>
          </div>
        ))}
        {/* ===================================== */}

      </div>
    </div>
  );
};


// --- NavIcon Component (Default Export) ---
const NavIcon = () => {
  const [isMapVisible, setMapVisible] = useState(false);
  const { setLoading } = useLoading();

  return (
    <>
      {/* 1. Give the parent div the size */}
      <div
        className="fixed bottom-[-20px] right-0 z-[9] h-[200px] w-[200px] cursor-pointer transition-transform duration-300 ease-in-out hover:scale-110"
        onClick={() => {
          setLoading(true);
          setTimeout(() => {
            setMapVisible(true);
            setLoading(false);
          }, 200);
        }}

      >
        {/* 2. Use 'fill' on the Image and remove width/height */}
        <Image
          src="/navmap.svg"
          alt="Open Map"
          fill
          sizes="200px" // This helps Next.js optimize, but 'fill' does the work
          priority
        />
      </div>

      <InteractiveMap
        isVisible={isMapVisible}
        onClose={() => setMapVisible(false)}
      />
    </>
  );
};

export default NavIcon;
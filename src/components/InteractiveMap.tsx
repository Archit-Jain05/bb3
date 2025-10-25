"use client";
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Pirata_One } from 'next/font/google'; 
import { useState, useEffect } from 'react';
import { CloudFlyIn } from './Cloud';



const pirata = Pirata_One({
  subsets: ['latin'],
  weight: ['400'],
});

// --- Interface and Data ---
interface MapPoint {
  id: number;
  title: string;
  icon: string;
  position: { top: string; left: string };
  targetPage: string;
}


const mapPoints: MapPoint[] = [
    { id: 1, title: 'Cryptography ', icon: '/map-assets/kraken.svg', position: { top: '65%', left: '55%' }, targetPage: '/Crypto' },
    { id: 2, title: 'Steganography', icon: '/map-assets/shipwreck.svg', position: { top: '35%', left: '80%' }, targetPage: '/Stego' },
    { id: 3, title: 'Web Exploitation', icon: '/map-assets/treasure.svg', position: { top: '70%', left: '12%' }, targetPage: '/Web' },
    { id: 4, title: 'Open source intelligence (OSINT)', icon: '/map-assets/mermaid.svg', position: { top: '35%', left: '45%' }, targetPage: '/Osint' },
    { id: 5, title: 'Reverse Engineering', icon: '/map-assets/volcano.svg', position: { top: '35%', left: '14%' }, targetPage: '/Reverse' },
    { id: 6, title: 'Digital Forensics', icon: '/map-assets/fort.svg', position: { top: '10%', left: '30%' }, targetPage: '/Forensic' },
    { id: 7, title: 'General', icon: '/map-assets/skull.svg', position: { top: '14%', left: '55%' }, targetPage: '/General' },
];

// --- Component ---
interface InteractiveMapProps {
  isVisible: boolean;
  onClose: () => void;
}

const InteractiveMap = ({ isVisible, onClose }: InteractiveMapProps) => {
  const router = useRouter();
  const [isAnimating, setIsAnimating] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [targetPage,setTargetPage]=useState("");
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => setIsAnimating(true), 10);
      return () => clearTimeout(timer);
    } else {
      setIsAnimating(false);
    }
  }, [isVisible]);

  const handlePointClick = (pageUrl: string) => {
    setTargetPage(pageUrl);
    setIsTransitioning(true);
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div className="map-overlay">
      <button className="map-close-button" onClick={onClose}>
        &times;
      </button>
      
      <div className="map-container">
        <Image src="/map-assets/map.svg" alt="World Map" layout="fill" objectFit="cover" className="background-map" />
        
        {/* --- ADD YOUR DECORATIVE SVGS HERE --- */}
        <div className="map-decoration" style={{ top: '60%', left: '70%' }}>
          <Image src="/map-assets/boat1.svg" alt="Wandering Boat" width={80} height={80} />
        </div>

        <div className="map-decoration" style={{ top: '80%', left: '36%' }}>
          <Image src="/map-assets/boat2.svg" alt="Wandering Boat" width={80} height={80} />
        </div>
        
        
        <div className="map-decoration" style={{ top: '30%', left: '5%' }}>
          <Image src="/map-assets/Treasure casket.svg" alt="Sunken Treasure" width={60} height={60} />
        </div>

        <div className="map-decoration" style={{ top: '25%', left: '78%' }}>
          <Image src="/map-assets/Treasure casket.svg" alt="Sunken Treasure" width={60} height={60} />
        </div>

        <div className="map-decoration" style={{ top: '20%', left: '78%' }}>
          <Image src="/map-assets/skullface.svg" alt="skull" width={30} height={30} />
        </div>
        {/* ------------------------------------ */}

        {mapPoints.map(point => (
          <div
            key={point.id}
            className="map-point"
            style={{ top: point.position.top, left: point.position.left }}
            onClick={() => handlePointClick(point.targetPage)}
            title={point.title}
          >
            <Image 
              src={point.icon} 
              alt={point.title} 
              width={300}
              height={300}
            />
             <span className={`${pirata.className} point-title`}>
               {point.title}
             </span>
          </div>
        ))}
      </div>
      {isTransitioning&&<CloudFlyIn onComplete={()=>{
        localStorage.setItem('animation',"done");
        router.push(targetPage);
        }}/>}
    </div>
  );
};

export default InteractiveMap;
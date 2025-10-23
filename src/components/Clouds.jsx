"use client";
import React, { useEffect, useRef } from "react";
import gsap from "gsap";

// Cloud images (transparent background)
const cloudImages = [
  "https://i.ibb.co/HrWcHqL/clouda1.png",
  "https://i.ibb.co/jThXncF/clouda2.png",
  "https://i.ibb.co/hmPBGGh/clouda3.png",
  "https://i.ibb.co/YBwsL7S/clouda4.png",
  "https://i.ibb.co/K7jNJPr/clouda5.png",
  "https://i.ibb.co/K7jNJPr/clouda6.png",
];

const CloudTransition = ({ onComplete }) => {
  const containerRef = useRef(null);

  const NUM_CLOUDS = 12; // total clouds for denser effect

  // Generate clouds with random properties
  const cloudsArray = Array.from({ length: NUM_CLOUDS }).map(() => {
    const src = cloudImages[Math.floor(Math.random() * cloudImages.length)];
    const top = ${Math.floor(Math.random() * 90)}%; // vertical spread
    const width = ${Math.floor(Math.random() * 50) + 50}vw; // 50-100vw for bigger clouds
    const fromLeft = Math.random() > 0.5;
    const scale = 0.8 + Math.random() * 0.4; // 0.8-1.2
    const opacity = 0.5 + Math.random() * 0.5; // 0.5-1
    return { src, top, width, fromLeft, scale, opacity };
  });

  useEffect(() => {
    if (!containerRef.current) return;

    const cloudElements = containerRef.current.querySelectorAll(".cloud");

    cloudElements.forEach((cloud, i) => {
      const distance = window.innerWidth + cloud.offsetWidth;

      gsap.fromTo(
        cloud,
        {
          x: cloudsArray[i].fromLeft ? -distance : distance,
          scale: cloudsArray[i].scale,
          opacity: cloudsArray[i].opacity,
        },
        {
          x: cloudsArray[i].fromLeft ? distance : -distance,
          duration: 1.5 + Math.random(), // faster movement
          ease: "power1.inOut",
          delay: Math.random() * 0.3, // small stagger
          onComplete:
            i === cloudElements.length - 1
              ? onComplete
              : undefined, // trigger onComplete after last cloud
        }
      );
    });
  }, [cloudsArray, onComplete]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 overflow-hidden pointer-events-none z-50"
    >
      {cloudsArray.map((cloud, i) => (
        <img
          key={i}
          className="cloud absolute"
          style={{
            top: cloud.top,
            width: cloud.width,
            left: cloud.fromLeft ? "-100%" : "100%",
            transform: scale(${cloud.scale}),
            opacity: cloud.opacity,
          }}
          src={cloud.src}
          alt="cloud"
        />
      ))}
    </div>
  );
};

export default CloudTransition;



// export default function Home() {
//   const router = useRouter();
//   const [isTransitioning, setIsTransitioning] = useState(false);

//   const handleClick = () => setIsTransitioning(true);

//   return (
//     <div className="relative min-h-screen flex items-center justify-center bg-black text-white">
//       <button
//         onClick={handleClick}
//         className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded z-10 relative"
//       >
//         Go to Page
//       </button>

//       {isTransitioning && (
//         <CloudTransition
//           onComplete={() => {
//             router.push("/destination");
//           }}
//         />
//       )}
//     </div>
//   );
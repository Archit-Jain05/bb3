
// // src/components/DomainPageComponent.tsx
// 'use client';

// import { useState, useEffect, FC } from 'react';
// import Image from 'next/image';
// import { AnimatePresence, motion } from 'framer-motion';

// // --- CORRECTED IMPORTS ---
// import { domainData } from '@/data/domainData';
// import Challenge, { ChallengeData } from '@/components/Challenge';

// // Define the props the component will accept
// interface DomainPageComponentProps {
//   domainId: 'Crypto' | 'Forensic' | 'General' | 'Osint' | 'Reverse' | 'Stego' | 'Web';
// }

// const DomainPageComponent: FC<DomainPageComponentProps> = ({ domainId }) => {
//   const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null);
//   const [currentChallengeData, setCurrentChallengeData] = useState<ChallengeData | null>(null);
//   const [isLoading, setIsLoading] = useState(false);

//   const currentDomain = domainData.find(domain => domain.id === domainId);

//   // Effect to lock body scroll when modal is open
//   useEffect(() => {
//     if (selectedChallengeId) {
//       document.body.style.overflow = 'hidden';
//     } else {
//       document.body.style.overflow = 'unset';
//     }
//     return () => {
//       document.body.style.overflow = 'unset';
//     };
//   }, [selectedChallengeId]);

//   // Effect to fetch challenge data
//   useEffect(() => {
//     if (!selectedChallengeId) {
//       setCurrentChallengeData(null);
//       return;
//     }
//     setIsLoading(true);
//     fetch('/Question.json')
//       .then(res => res.json())
//       .then(data => {
//         if (!currentDomain) return;
//         const domainChallenges = data[currentDomain.id];
//         const challenge = domainChallenges.find((c: ChallengeData) => c.id === selectedChallengeId);
//         if (challenge) {
//           challenge.domain = currentDomain.name;
//           setCurrentChallengeData(challenge);
//         } else {
//           console.error(`Challenge not found: ${selectedChallengeId} in domain ${currentDomain.id}`);
//         }
//       })
//       .catch(error => console.error("Failed to fetch challenges:", error))
//       .finally(() => setIsLoading(false));
//   }, [selectedChallengeId, currentDomain]);

//   const handleElementClick = (challengeId: string) => {
//     setSelectedChallengeId(challengeId);
//   };

//   const handleCloseChallenge = () => {
//     setSelectedChallengeId(null);
//   };

//   const handleChallengeUpdate = (updatedChallenge: ChallengeData) => {
//     setCurrentChallengeData(updatedChallenge);
//     console.log(`Status of ${updatedChallenge.id} updated to ${updatedChallenge.status}`);
//   };

//   if (!currentDomain) {
//     return <div className="flex items-center justify-center h-screen bg-slate-900 text-red-500">Error: Configuration for domain "{domainId}" not found.</div>;
//   }

//   return (
//     <>
//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Pirata+One&family=IM+Fell+English+SC&display=swap');
//         .font-pirata { font-family: 'Pirata One', cursive; }
//         .font-im-fell { font-family: 'IM Fell English SC', serif; }
//       `}</style>
      
//       <div className="relative w-screen h-screen overflow-hidden">
//         <Image src={currentDomain.background} alt={`${currentDomain.name} Background`} layout="fill" objectFit="cover" priority />

//         {/* --- !!! FIX APPLIED HERE !!! --- */}
//         {currentDomain.elements.map(element => (
//           // 1. The Outer Div: Handles POSITIONING and CLICKING
//           <div
//             key={element.id}
//             className="absolute cursor-pointer"
//             style={{
//               top: element.position.top,
//               left: element.position.left,
//               transform: 'translate(-50%, -50%)'
//             }}
//             onClick={() => handleElementClick(element.challengeId)}
//           >
//             {/* 2. The Inner Div: Handles ANIMATION */}
//             <motion.div
//              whileHover={{
//                 scale: 1.1,
//                 // Add a drop-shadow filter to create the glow effect.
//                 // You can customize the color (rgba) and size (12px) of the glow.
//                 filter: 'drop-shadow(0px 0px 20px rgba(255, 255, 180, 0.9))'
//               }}
//               whileTap={{ scale: 0.95 }}
//             >
//               <Image 
//                 src={element.image} 
//                 alt={element.id} 
//                 width={element.width || 100} 
//                 height={element.height || 100} 
//               />
//             </motion.div>
//           </div>
//         ))}
//       </div>

//       <AnimatePresence>
//         {selectedChallengeId && (
//           <motion.div
//             className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//           >
//             {isLoading ? (
//               <div className="text-white text-2xl font-im-fell">Loading Challenge...</div>
//             ) : currentChallengeData ? (
//               <Challenge
//                 challengeData={currentChallengeData}
//                 onClose={handleCloseChallenge}
//                 onChallengeUpdate={handleChallengeUpdate}
//               />
//             ) : (
//               <div className="text-red-500 text-2xl font-im-fell">Challenge Data Not Found.</div>
//             )}
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </>
//   );
// };

// export default DomainPageComponent;




// src/components/DomainPageComponent.tsx
'use client';

import { useState, useEffect, FC } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';

import { domainData } from '@/data/domainData';
import Challenge, { ChallengeData } from '@/components/Challenge';

interface DomainPageComponentProps {
  domainId: 'Crypto' | 'Forensic' | 'General' | 'Osint' | 'Reverse' | 'Stego' | 'Web';
}

const DomainPageComponent: FC<DomainPageComponentProps> = ({ domainId }) => {
  // --- NEW STATE: To hold all challenges for this domain ---
  const [domainChallenges, setDomainChallenges] = useState<ChallengeData[] | null>(null);
  
  const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null);
  const [currentChallengeData, setCurrentChallengeData] = useState<ChallengeData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const currentDomain = domainData.find(domain => domain.id === domainId);

  // Effect to lock body scroll when modal is open
  useEffect(() => {
    if (selectedChallengeId) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [selectedChallengeId]);

  // --- MODIFIED EFFECT: Fetches ALL domain challenges on initial load ---
  useEffect(() => {
    if (!currentDomain) return;

    fetch('/Question.json')
      .then(res => res.json())
      .then(data => {
        const challenges = data[currentDomain.id];
        if (challenges) {
          setDomainChallenges(challenges);
        } else {
          console.error(`No challenges found for domain: ${currentDomain.id}`);
          setDomainChallenges([]); // Set to empty array to prevent errors
        }
      })
      .catch(error => console.error("Failed to fetch challenges:", error));
  }, [currentDomain]);


  // --- MODIFIED EFFECT: Now finds the challenge from the state instead of re-fetching ---
  useEffect(() => {
    if (!selectedChallengeId || !domainChallenges) {
      setCurrentChallengeData(null);
      return;
    }

    const challenge = domainChallenges.find(c => c.id === selectedChallengeId);
    if (challenge && challenge.questionContent) { // Ensure it's a valid, unlocked challenge
      challenge.domain = currentDomain?.name;
      setCurrentChallengeData(challenge);
    } else {
      setCurrentChallengeData(null); // Do not set data if challenge is locked or not found
    }
  }, [selectedChallengeId, domainChallenges, currentDomain]);

  const handleElementClick = (challengeId: string) => {
    // This will now only be called for unlocked elements
    setIsLoading(true); // Show loading state immediately
    setSelectedChallengeId(challengeId);
    // Hide loading state after a brief moment to allow the modal to find the data
    setTimeout(() => setIsLoading(false), 200); 
  };

  const handleCloseChallenge = () => {
    setSelectedChallengeId(null);
  };

  const handleChallengeUpdate = (updatedChallenge: ChallengeData) => {
    setCurrentChallengeData(updatedChallenge);
    // Update the main list of challenges as well to reflect the new status
    setDomainChallenges(prevChallenges => 
      prevChallenges?.map(c => c.id === updatedChallenge.id ? updatedChallenge : c) || null
    );
  };

  if (!currentDomain) {
    return <div className="flex items-center justify-center h-screen bg-slate-900 text-red-500">Error: Configuration for domain "{domainId}" not found.</div>;
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Pirata+One&family=IM+Fell+English+SC&display=swap');
        .font-pirata { font-family: 'Pirata One', cursive; }
        .font-im-fell { font-family: 'IM Fell English SC', serif; }
      `}</style>
      
      <div className="relative w-screen h-screen overflow-hidden">
        <Image src={currentDomain.background} alt={`${currentDomain.name} Background`} layout="fill" objectFit="cover" priority />

        {/* --- !!! UPDATED RENDERING LOGIC HERE !!! --- */}
        {domainChallenges && currentDomain.elements.map(element => {
          // Find the corresponding challenge info from the fetched data
          const challengeInfo = domainChallenges.find(c => c.id === element.challengeId);
          // An element is locked if its challenge data is missing or lacks a question
          const isLocked = !challengeInfo || !challengeInfo.questionContent;

          return (
            <div
              key={element.id}
              className="absolute"
              style={{
                top: element.position.top,
                left: element.position.left,
                transform: 'translate(-50%, -50%)',
                // Apply disabled styles if locked
                cursor: isLocked ? 'not-allowed' : 'pointer',
              }}
              onClick={isLocked ? undefined : () => handleElementClick(element.challengeId)}
            >
              <motion.div
                // Disable hover animation if locked
                whileHover={isLocked ? {} : {
                  scale: 1.15,
                  filter: `
                    drop-shadow(0 0 8px rgba(255, 230, 150, 0.9)) 
                    drop-shadow(0 0 20px rgba(255, 190, 0, 0.7))
                  `
                }}
                whileTap={isLocked ? {} : { scale: 0.95 }}
                transition={{ duration: 0.3 }}
                // Apply visual styles for the locked state
                style={{
                  filter: isLocked ? 'grayscale(100%)' : 'none',
                  opacity: isLocked ? 0.6 : 1,
                }}
              >
                <Image 
                  src={element.image} 
                  alt={element.id} 
                  width={element.width || 100} 
                  height={element.height || 100} 
                />
              </motion.div>
            </div>
          );
        })}
      </div>

      <AnimatePresence>
        {selectedChallengeId && (
          <motion.div
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {isLoading || !currentChallengeData ? (
              <div className="text-white text-2xl font-im-fell">Loading Challenge...</div>
            ) : (
              <Challenge
                challengeData={currentChallengeData}
                onClose={handleCloseChallenge}
                onChallengeUpdate={handleChallengeUpdate}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default DomainPageComponent;
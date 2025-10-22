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

  // Effect to fetch challenge data on initial load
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
          setDomainChallenges([]);
        }
      })
      .catch(error => console.error("Failed to fetch challenges:", error));
  }, [currentDomain]);

  // Effect to prepare data for the modal when an element is clicked
  useEffect(() => {
    if (!selectedChallengeId || !domainChallenges) {
      setCurrentChallengeData(null);
      return;
    }
    const challenge = domainChallenges.find(c => c.id === selectedChallengeId);
    if (challenge && challenge.questionContent) {
      challenge.domain = currentDomain?.name;
      setCurrentChallengeData(challenge);
    } else {
      setCurrentChallengeData(null);
    }
  }, [selectedChallengeId, domainChallenges, currentDomain]);

  const handleElementClick = (challengeId: string) => {
    setIsLoading(true);
    setSelectedChallengeId(challengeId);
    setTimeout(() => setIsLoading(false), 200); 
  };

  const handleCloseChallenge = () => {
    setSelectedChallengeId(null);
  };

  const handleChallengeUpdate = (updatedChallenge: ChallengeData) => {
    setCurrentChallengeData(updatedChallenge);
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

        {/* --- !!! FIX APPLIED HERE !!! --- */}
        {/* We now map over `currentDomain.elements` directly, which is always available. */}
        {currentDomain.elements.map(element => {
          // Find challenge info. It will be `undefined` until the fetch completes.
          const challengeInfo = domainChallenges?.find(c => c.id === element.challengeId);
          
          // An element is locked if the data hasn't loaded yet (`!domainChallenges`)
          // OR if the loaded challenge is missing its question content.
          const isLocked = !domainChallenges || !challengeInfo || !challengeInfo.questionContent;

          return (
            <div
              key={element.id}
              className="absolute"
              style={{
                top: element.position.top,
                left: element.position.left,
                transform: 'translate(-50%, -50%)',
                cursor: isLocked ? 'not-allowed' : 'pointer',
              }}
              onClick={isLocked ? undefined : () => handleElementClick(element.challengeId)}
            >
              <motion.div
                // This style prop sets the actual rendered size, preventing size issues.
                style={{
                  width: element.width || 100,
                  height: element.height || 100,
                  filter: isLocked ? 'grayscale(100%)' : 'none',
                  opacity: isLocked ? 0.6 : 1,
                }}
                whileHover={isLocked ? {} : {
                  scale: 1.15,
                  filter: `
                    drop-shadow(0 0 8px rgba(255, 230, 150, 0.9)) 
                    drop-shadow(0 0 20px rgba(255, 190, 0, 0.7))
                  `
                }}
                whileTap={isLocked ? {} : { scale: 0.95 }}
                transition={{ duration: 0.3 }}
              >
                <Image 
                  src={element.image} 
                  alt={element.id} 
                  // Pass width/height to Image for optimization, and style to fill the container.
                  width={element.width || 100} 
                  height={element.height || 100}
                  style={{ width: '100%', height: '100%' }}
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




// // src/components/DomainPageComponent.tsx
// 'use client';

// import { useState, useEffect, FC } from 'react';
// import Image from 'next/image';
// import { AnimatePresence, motion } from 'framer-motion';

// import { domainData } from '@/data/domainData';
// import Challenge, { ChallengeData } from '@/components/Challenge';

// interface DomainPageComponentProps {
//   domainId: 'Crypto' | 'Forensic' | 'General' | 'Osint' | 'Reverse' | 'Stego' | 'Web';
// }

// const DomainPageComponent: FC<DomainPageComponentProps> = ({ domainId }) => {
//   const [domainChallenges, setDomainChallenges] = useState<ChallengeData[] | null>(null);
//   const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null);
//   const [currentChallengeData, setCurrentChallengeData] = useState<ChallengeData | null>(null);
//   const [isLoading, setIsLoading] = useState(false);

//   const currentDomain = domainData.find(domain => domain.id === domainId);

//   // ... (useEffect hooks and handlers remain the same) ...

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

//   useEffect(() => {
//     if (!currentDomain) return;
//     fetch('/Question.json')
//       .then(res => res.json())
//       .then(data => {
//         const challenges = data[currentDomain.id];
//         if (challenges) {
//           setDomainChallenges(challenges);
//         } else {
//           console.error(`No challenges found for domain: ${currentDomain.id}`);
//           setDomainChallenges([]);
//         }
//       })
//       .catch(error => console.error("Failed to fetch challenges:", error));
//   }, [currentDomain]);

//   useEffect(() => {
//     if (!selectedChallengeId || !domainChallenges) {
//       setCurrentChallengeData(null);
//       return;
//     }
//     const challenge = domainChallenges.find(c => c.id === selectedChallengeId);
//     if (challenge && challenge.questionContent) {
//       challenge.domain = currentDomain?.name;
//       setCurrentChallengeData(challenge);
//     } else {
//       setCurrentChallengeData(null);
//     }
//   }, [selectedChallengeId, domainChallenges, currentDomain]);

//   const handleElementClick = (challengeId: string) => {
//     setIsLoading(true);
//     setSelectedChallengeId(challengeId);
//     setTimeout(() => setIsLoading(false), 200); 
//   };

//   const handleCloseChallenge = () => {
//     setSelectedChallengeId(null);
//   };

//   const handleChallengeUpdate = (updatedChallenge: ChallengeData) => {
//     setCurrentChallengeData(updatedChallenge);
//     setDomainChallenges(prevChallenges => 
//       prevChallenges?.map(c => c.id === updatedChallenge.id ? updatedChallenge : c) || null
//     );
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

//         {domainChallenges && currentDomain.elements.map(element => {
//           const challengeInfo = domainChallenges.find(c => c.id === element.challengeId);
//           const isLocked = !challengeInfo || !challengeInfo.questionContent;

//           return (
//             <div
//               key={element.id}
//               className="absolute"
//               style={{
//                 top: element.position.top,
//                 left: element.position.left,
//                 transform: 'translate(-50%, -50%)',
//                 cursor: isLocked ? 'not-allowed' : 'pointer',
//               }}
//               onClick={isLocked ? undefined : () => handleElementClick(element.challengeId)}
//             >
//               {/* --- !!! FIX APPLIED HERE: Added style to enforce size !!! --- */}
//               <motion.div
//                 // This style prop sets the actual rendered size of the container
//                 style={{
//                   width: element.width || 100,
//                   height: element.height || 100,
//                   filter: isLocked ? 'grayscale(100%)' : 'none',
//                   opacity: isLocked ? 0.6 : 1,
//                 }}
//                 whileHover={isLocked ? {} : {
//                   scale: 1.15,
//                   filter: `
//                     drop-shadow(0 0 8px rgba(255, 230, 150, 0.9)) 
//                     drop-shadow(0 0 20px rgba(255, 190, 0, 0.7))
//                   `
//                 }}
//                 whileTap={isLocked ? {} : { scale: 0.95 }}
//                 transition={{ duration: 0.3 }}
//               >
//                 <Image 
//                   src={element.image} 
//                   alt={element.id} 
//                   // These props are still needed for Next.js to optimize the image and set aspect ratio
//                   width={element.width || 100} 
//                   height={element.height || 100}
//                   // We can add a style of 100% to ensure it fills the parent div perfectly
//                   style={{ width: '100%', height: '100%' }}
//                 />
//               </motion.div>
//             </div>
//           );
//         })}
//       </div>

//       <AnimatePresence>
//         {selectedChallengeId && (
//           <motion.div
//             className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//           >
//             {isLoading || !currentChallengeData ? (
//               <div className="text-white text-2xl font-im-fell">Loading Challenge...</div>
//             ) : (
//               <Challenge
//                 challengeData={currentChallengeData}
//                 onClose={handleCloseChallenge}
//                 onChallengeUpdate={handleChallengeUpdate}
//               />
//             )}
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </>
//   );
// };

// export default DomainPageComponent;
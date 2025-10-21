// // // src/components/DomainPageComponent.tsx
// // 'use client';

// // import { useState, useEffect, FC } from 'react';
// // import Image from 'next/image';
// // import { AnimatePresence, motion } from 'framer-motion';

// // // --- CORRECTED IMPORTS ---
// // import { domainData } from '@/data/domaindata';
// // import Challenge, { ChallengeData } from '@/components/Challenge'; // <-- FIXED: Added ChallengeData import

// // // Define the props the component will accept
// // interface DomainPageComponentProps {
// //   domainId: 'Crypto' | 'Forensic' | 'General' | 'Osint' | 'Reverse' | 'Stego' | 'Web';
// // }

// // const DomainPageComponent: FC<DomainPageComponentProps> = ({ domainId }) => {
// //   const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null);
// //   const [currentChallengeData, setCurrentChallengeData] = useState<ChallengeData | null>(null);
// //   const [isLoading, setIsLoading] = useState(false);

// //   // This is the fully dynamic logic, which is correct
// //   const currentDomain = domainData.find(domain => domain.id === domainId);

// //   useEffect(() => {
// //     if (!selectedChallengeId) {
// //       setCurrentChallengeData(null);
// //       return;
// //     }

// //     setIsLoading(true);
// //     fetch('/Q.json')
// //       .then(res => res.json())
// //       .then(data => {
// //         if (!currentDomain) return;

// //         // This dynamic logic is correct
// //         const domainChallenges = data[currentDomain.id];
// //         const challenge = domainChallenges.find((c: ChallengeData) => c.id === selectedChallengeId);
        
// //         if (challenge) {
// //           // This dynamic logic is correct
// //           challenge.domain = currentDomain.name;
// //           setCurrentChallengeData(challenge);
// //         } else {
// //           console.error(`Challenge not found: ${selectedChallengeId} in domain ${currentDomain.id}`);
// //         }
// //       })
// //       .catch(error => console.error("Failed to fetch challenges:", error))
// //       .finally(() => setIsLoading(false));

// //   }, [selectedChallengeId, currentDomain]);

// //   const handleElementClick = (challengeId: string) => {
// //     setSelectedChallengeId(challengeId);
// //   };

// //   const handleCloseChallenge = () => {
// //     setSelectedChallengeId(null);
// //   };

// //   const handleChallengeUpdate = (updatedChallenge: ChallengeData) => {
// //     setCurrentChallengeData(updatedChallenge);
// //     console.log(`Status of ${updatedChallenge.id} updated to ${updatedChallenge.status}`);
// //   };

// //   if (!currentDomain) {
// //     return <div className="flex items-center justify-center h-screen bg-slate-900 text-red-500">Error: Configuration for domain "{domainId}" not found.</div>;
// //   }

// //   return (
// //     <>
// //       <style>{`
// //         @import url('https://fonts.googleapis.com/css2?family=Pirata+One&family=IM+Fell+English+SC&display=swap');
// //         .font-pirata { font-family: 'Pirata One', cursive; }
// //         .font-im-fell { font-family: 'IM Fell English SC', serif; }
// //       `}</style>
      
// //       <div className="relative w-screen h-screen overflow-hidden">
// //         <Image src={currentDomain.background} alt={`${currentDomain.name} Background`} layout="fill" objectFit="cover" priority />

// //         {currentDomain.elements.map(element => (
// //           <motion.div
// //             key={element.id}
// //             className="absolute cursor-pointer"
// //             style={{ top: element.position.top, left: element.position.left, transform: 'translate(-50%, -50%)' }}
// //             onClick={() => handleElementClick(element.challengeId)}
// //             whileHover={{ scale: 1.1 }}
// //             whileTap={{ scale: 0.95 }}
// //           >
// //             <Image src={element.image} alt={element.id} width={element.width || 100} height={element.height || 100} />
// //           </motion.div>
// //         ))}
// //       </div>

// //       <AnimatePresence>
// //         {selectedChallengeId && (
// //           <motion.div
// //             className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
// //             initial={{ opacity: 0 }}
// //             animate={{ opacity: 1 }}
// //             exit={{ opacity: 0 }}
// //           >
// //             {isLoading ? (
// //               <div className="text-white text-2xl font-im-fell">Loading Challenge...</div>
// //             ) : currentChallengeData ? (
// //               <Challenge
// //                 challengeData={currentChallengeData}
// //                 onClose={handleCloseChallenge}
// //                 onChallengeUpdate={handleChallengeUpdate}
// //               />
// //             ) : (
// //               <div className="text-red-500 text-2xl font-im-fell">Challenge Data Not Found.</div>
// //             )}
// //           </motion.div>
// //         )}
// //       </AnimatePresence>
// //     </>
// //   );
// // };

// // export default DomainPageComponent;




// // src/components/DomainPageComponent.tsx
// 'use client';

// import { useState, useEffect, FC } from 'react';
// import Image from 'next/image';
// import { AnimatePresence, motion } from 'framer-motion';

// // --- CORRECTED IMPORTS ---
// import { domainData } from '@/data/domaindata'; // Corrected filename case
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

//   // --- !!! FIX ADDED HERE !!! ---
//   // This effect locks and unlocks the body scroll to prevent layout shifts when the modal opens/closes.
//   useEffect(() => {
//     if (selectedChallengeId) {
//       // When modal is open, prevent the body from scrolling.
//       document.body.style.overflow = 'hidden';
//     } else {
//       // When modal is closed, restore the default scroll behavior.
//       document.body.style.overflow = 'unset';
//     }

//     // Cleanup function to ensure scroll is restored if the component unmounts while modal is open.
//     return () => {
//       document.body.style.overflow = 'unset';
//     };
//   }, [selectedChallengeId]); // This effect runs only when the modal's visibility changes.


//   // This effect fetches the challenge data
//   useEffect(() => {
//     if (!selectedChallengeId) {
//       setCurrentChallengeData(null);
//       return;
//     }

//     setIsLoading(true);
//     fetch('/Question.json') // Make sure this filename matches your actual file (Question.json)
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

//         {currentDomain.elements.map(element => (
//           <motion.div
//             key={element.id}
//             className="absolute cursor-pointer"
//             style={{ top: element.position.top, left: element.position.left, transform: 'translate(-50%, -50%)' }}
//             onClick={() => handleElementClick(element.challengeId)}
//             whileHover={{ scale: 1.1 }}
//             whileTap={{ scale: 0.95 }}
//           >
//             <Image src={element.image} alt={element.id} width={element.width || 100} height={element.height || 100} />
//           </motion.div>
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

// --- CORRECTED IMPORTS ---
import { domainData } from '@/data/domainData';
import Challenge, { ChallengeData } from '@/components/Challenge';

// Define the props the component will accept
interface DomainPageComponentProps {
  domainId: 'Crypto' | 'Forensic' | 'General' | 'Osint' | 'Reverse' | 'Stego' | 'Web';
}

const DomainPageComponent: FC<DomainPageComponentProps> = ({ domainId }) => {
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

  // Effect to fetch challenge data
  useEffect(() => {
    if (!selectedChallengeId) {
      setCurrentChallengeData(null);
      return;
    }
    setIsLoading(true);
    fetch('/Question.json')
      .then(res => res.json())
      .then(data => {
        if (!currentDomain) return;
        const domainChallenges = data[currentDomain.id];
        const challenge = domainChallenges.find((c: ChallengeData) => c.id === selectedChallengeId);
        if (challenge) {
          challenge.domain = currentDomain.name;
          setCurrentChallengeData(challenge);
        } else {
          console.error(`Challenge not found: ${selectedChallengeId} in domain ${currentDomain.id}`);
        }
      })
      .catch(error => console.error("Failed to fetch challenges:", error))
      .finally(() => setIsLoading(false));
  }, [selectedChallengeId, currentDomain]);

  const handleElementClick = (challengeId: string) => {
    setSelectedChallengeId(challengeId);
  };

  const handleCloseChallenge = () => {
    setSelectedChallengeId(null);
  };

  const handleChallengeUpdate = (updatedChallenge: ChallengeData) => {
    setCurrentChallengeData(updatedChallenge);
    console.log(`Status of ${updatedChallenge.id} updated to ${updatedChallenge.status}`);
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
        {currentDomain.elements.map(element => (
          // 1. The Outer Div: Handles POSITIONING and CLICKING
          <div
            key={element.id}
            className="absolute cursor-pointer"
            style={{
              top: element.position.top,
              left: element.position.left,
              transform: 'translate(-50%, -50%)'
            }}
            onClick={() => handleElementClick(element.challengeId)}
          >
            {/* 2. The Inner Div: Handles ANIMATION */}
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Image 
                src={element.image} 
                alt={element.id} 
                width={element.width || 100} 
                height={element.height || 100} 
              />
            </motion.div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {selectedChallengeId && (
          <motion.div
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {isLoading ? (
              <div className="text-white text-2xl font-im-fell">Loading Challenge...</div>
            ) : currentChallengeData ? (
              <Challenge
                challengeData={currentChallengeData}
                onClose={handleCloseChallenge}
                onChallengeUpdate={handleChallengeUpdate}
              />
            ) : (
              <div className="text-red-500 text-2xl font-im-fell">Challenge Data Not Found.</div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default DomainPageComponent;
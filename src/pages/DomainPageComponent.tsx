// 'use client';

// import { useState, useEffect, FC } from 'react';
// import Image from 'next/image';
// import { AnimatePresence, motion } from 'framer-motion';

// import { domainData } from '@/data/domainData';
// import Challenge, { ChallengeData } from '@/components/Challenge';

// interface DomainPageComponentProps {
//   domainId: 'Crypto' | 'Forensic' | 'General' | 'Osint' | 'Reverse' | 'Stego' | 'Web';
// }

// // A self-contained LockIcon component
// const LockIcon: FC = () => (
//   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1/3 h-1/3 text-white z-10 drop-shadow-lg">
//     <path fillRule="evenodd" d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3A5.25 5.25 0 0012 1.5zm-3.75 5.25v3h7.5v-3a3.75 3.75 0 00-7.5 0z" clipRule="evenodd" />
//   </svg>
// );

// const DomainPageComponent: FC<DomainPageComponentProps> = ({ domainId }) => {
//   const [domainChallenges, setDomainChallenges] = useState<ChallengeData[] | null>(null);
//   const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null);
//   const [currentChallengeData, setCurrentChallengeData] = useState<ChallengeData | null>(null);
//   const [isLoading, setIsLoading] = useState(false);

//   const currentDomain = domainData.find(domain => domain.id === domainId);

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

//         {currentDomain.elements.map(element => {
//           const challengeInfo = domainChallenges?.find(c => c.id === element.challengeId);
//           const isLocked = !domainChallenges || !challengeInfo || !challengeInfo.questionContent;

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
//               {isLocked && <LockIcon />}

//               {/* --- !!! FIX APPLIED HERE !!! --- */}
//               <motion.div
//                 // The style prop now ONLY controls size and opacity
//                 style={{
//                   width: element.width || 100,
//                   height: element.height || 100,
//                   opacity: isLocked ? 0.6 : 1,
//                 }}
//                 // `animate` controls the RESTING state of the filter
//                 animate={{
//                   filter: isLocked ? 'grayscale(100%)' : 'grayscale(0%)',
//                 }}
//                 // `whileHover` controls the HOVER state of the filter
//                 whileHover={isLocked ? {} : {
//                   scale: 1.15,
//                   filter: `
//                     grayscale(0%)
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
//                   width={element.width || 100} 
//                   height={element.height || 100}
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




'use client';

import { useState, useEffect, FC } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';

import { domainData } from '@/data/domainData';
import Challenge, { ChallengeData } from '@/components/Challenge';

interface DomainPageComponentProps {
  domainId: 'Crypto' | 'Forensic' | 'General' | 'Osint' | 'Reverse' | 'Stego' | 'Web';
}

// A self-contained LockIcon component
const LockIcon: FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1/3 h-1/3 text-white z-10 drop-shadow-lg">
    <path fillRule="evenodd" d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3A5.25 5.25 0 0012 1.5zm-3.75 5.25v3h7.5v-3a3.75 3.75 0 00-7.5 0z" clipRule="evenodd" />
  </svg>
);

const DomainPageComponent: FC<DomainPageComponentProps> = ({ domainId }) => {
  const [domainChallenges, setDomainChallenges] = useState<ChallengeData[] | null>(null);
  const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null);
  const [currentChallengeData, setCurrentChallengeData] = useState<ChallengeData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const currentDomain = domainData.find(domain => domain.id === domainId);

  // --- !!! FIX APPLIED HERE: This effect locks the ENTIRE page from scrolling !!! ---
  // It runs only once when the component mounts.
  useEffect(() => {
    // On mount, lock scroll for the entire page.
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    // This is a cleanup function that runs when the component unmounts.
    // It's crucial for restoring scroll on other pages of your site.
    return () => {
      document.documentElement.style.overflow = 'unset';
      document.body.style.overflow = 'unset';
    };
  }, []); // The empty array [] ensures this effect runs only once.

  // This effect fetches the challenge data on initial load.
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

  // This effect prepares data for the modal when an element is clicked.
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
      
      {/* The background image is fixed and behind everything. This is correct. */}
      <Image 
        src={currentDomain.background} 
        alt={`${currentDomain.name} Background`} 
        layout="fill" 
        objectFit="cover" 
        priority 
        className="fixed inset-0 -z-10"
      />

      {/* This main container is now just for positioning the elements. */}
      <div className="relative w-full h-full">
        {currentDomain.elements.map(element => {
          const challengeInfo = domainChallenges?.find(c => c.id === element.challengeId);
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
              {isLocked && <LockIcon />}

              <motion.div
                style={{
                  width: element.width || 100,
                  height: element.height || 100,
                  opacity: isLocked ? 0.6 : 1,
                }}
                animate={{
                  filter: isLocked ? 'grayscale(100%)' : 'grayscale(0%)',
                }}
                whileHover={isLocked ? {} : {
                  scale: 1.15,
                  filter: `
                    grayscale(0%)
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
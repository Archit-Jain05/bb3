'use client';

import { useState, useEffect, FC } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { CloudFlyIn,CloudFlyOut } from '@/components/Cloud';
import { domainData } from '@/data/domainData';
import Challenge, { ChallengeData } from '@/components/Challenge';
import {useRouter} from 'next/navigation';

interface DomainPageComponentProps {
  domainId: 'Crypto' | 'Forensic' | 'General' | 'Osint' | 'Reverse' | 'Stego' | 'Web';
}

const LockIcon: FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1/3 h-1/3 text-white z-10 drop-shadow-lg">
    <path fillRule="evenodd"
      d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3A5.25 5.25 0 0012 1.5zm-3.75 5.25v3h7.5v-3a3.75 3.75 0 00-7.5 0z"
      clipRule="evenodd" />
  </svg>
);

const DomainPageComponent: FC<DomainPageComponentProps> = ({ domainId }) => {
  const [domainChallenges, setDomainChallenges] = useState<ChallengeData[] | null>(null);
  const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null);
  const [currentChallengeData, setCurrentChallengeData] = useState<ChallengeData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isTransitioning1, setIsTransitioning1] = useState(false);
  const currentDomain = domainData.find(domain => domain.id === domainId);
  const router= useRouter();
  const islandTitles: Record<string, string> = {
    Crypto: "Cryptography",
    Stego: "Steganography ",
    Forensic: "Digital Forensics ",
    Osint: "OSINT",
    Reverse: "Reverse Engineering ",
    General: "General",
    Web: "Web Exploitation"
  };

  const islandTitle = islandTitles[domainId] || currentDomain?.name || '';

  useEffect(() => {
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = 'unset';
      document.body.style.overflow = 'unset';
    };
  }, []);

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
    setDomainChallenges(prev =>
      prev?.map(c => c.id === updatedChallenge.id ? updatedChallenge : c) || null
    );
  };

  if (!currentDomain) {
    return <div className="flex items-center justify-center h-screen bg-slate-900 text-red-500">
      Error: Configuration for domain "{domainId}" not found.
    </div>;
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Pirata+One&family=IM+Fell+English+SC&display=swap');
        .font-pirata { font-family: 'Pirata One', cursive; }
        .font-im-fell { font-family: 'IM Fell English SC', serif; }
      `}</style>
      {localStorage.getItem('animation') && <CloudFlyOut onComplete={() => {
        localStorage.removeItem('animation');
      } }/>}
      {isTransitioning1 && <CloudFlyIn onComplete={() => {
        localStorage.setItem('animation',"done");
        router.push('/');
        }} />}
      {//!isTransitioning && 
        <>
          <button onClick={() => { 
            setIsTransitioning1(true); 
            }} 
            className='fixed top-3 right-3 w-10 h-10 text-white border-white border-2 hover:bg-red-500 rounded-3xl cursor-pointer hover:scale-120 transition-all z-10'>
            &times;
          </button>
          <Image
            src={currentDomain.background}
            alt={`${currentDomain.name} Background`}
            layout="fill"
            objectFit="cover"
            priority
            className="fixed inset-0 -z-10"
          />

          {/* Static Island Title */}
          <div className="absolute top-6 left-6 z-40 text-white text-4xl font-pirata pointer-events-none drop-shadow-lg">
            {islandTitle}
          </div>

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
        </>}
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
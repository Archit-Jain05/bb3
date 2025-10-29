'use client';

import { useState, useEffect, FC } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { domainData } from '@/data/domaindata';
import Challenge, { ChallengeData } from '@/components/Challenge';
import { useRouter } from 'next/navigation';

interface DomainPageComponentProps {
  domainId: 'Cryptography' | 'Forensic' | 'General' | 'Osint' | 'Reverse' | 'Steganography' | 'Web';
}

interface BackendChallenge {
  id: number; // The *real* ID from CTFd
  name: string; // This is the title we will match against
  value: number; // Points
  category: string;
  solves: number;
  files: { url: string }[];
  solved_by_me: boolean;
}

interface BackendChallengeDetail {
  id: number;
  name: string; // Title
  value: number; // Points
  description: string;
  category: string;
  state: string;
  max_attempts: number;
  type: string;
  solves: number; // How many people solved it
  solved_by_me: boolean;
  attempts: number; // How many times the current user tried
  files: string[]; // Array of file URLs
  connection_info: string | null;
  hints: Hint[];
  tags: string[];
}

interface Hint {
  id: number;
  type: string;
  cost: number;
  content: string | null;
  requirements: string[];
  // CTFd sometimes returns redeemed info, sometimes we infer it later
  redeemed?: boolean;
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
  const router= useRouter();

  const islandTitle = currentDomain?.name || domainId;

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
    
    const fetchAndMergeChallenges = async () => {
      setIsLoading(true); // Show loading indicator while fetching
        try {
          const [localRes, backendRes] = await Promise.all([
            fetch('/Question.json'),
            fetch('/api/ctf/challenges', { credentials: 'include' }) // Calls your Next.js API route
          ]);

        if (!localRes.ok) throw new Error('Failed to fetch Question.json');
        if (!backendRes.ok) throw new Error('Failed to fetch backend challenges');

        const localData = await localRes.json();
        const backendResponse = await backendRes.json();
        const backendChallenges: BackendChallenge[] = backendResponse.data || [];

        // Log the received backend data
        console.log("Backend Challenges Received:", backendChallenges);

        // Get the correct category name (e.g., 'Crypto' -> 'Cryptography') for local lookup
        const localCategoryName = domainId;
        const localChallenges: { id: string; title: string }[] = localData[localCategoryName] || [];

        if (localChallenges.length === 0) {
            console.warn(`No challenges found for local category: ${localCategoryName} in Question.json`);
        }

        // 2. Create a Map of backend challenges for efficient lookup by title (name)
        const backendMap = new Map(backendChallenges.map(c => [c.name.trim().toLowerCase(), c])); // Use lowercase for robust matching
        
       const mergedChallenges = localChallenges.map(localChallenge => {
        const backendMatch = backendMap.get(localChallenge.title.trim().toLowerCase());
        if (backendMatch) {
          return {
            id: localChallenge.id,
            backendId: backendMatch.id,
            title: localChallenge.title,
            points: backendMatch.value,
            solves: backendMatch.solves,
            attachment: null, // We'll get this later
            status: (backendMatch.solved_by_me ? 'solved' : 'unsolved') as 'solved' | 'unsolved',
            // Other fields remain null/undefined until fetched on click
            questionContent: null,
            questionType: undefined,
            maxTries: undefined,
            correctAnswer: undefined,
          } as unknown as ChallengeData;
        } else {
          return {
            id: localChallenge.id,
            title: localChallenge.title,
            status: 'locked' as const,
            points: 0,
            solves: 0,
            attachment: null,
            questionContent: null,
            questionType: undefined,
            maxTries: undefined,
            correctAnswer: undefined,
          } as unknown as ChallengeData; // Cast to ChallengeData
        }
      });
        
        setDomainChallenges(mergedChallenges);
      } catch (error) {
        console.error("Failed to fetch and merge challenges:", error);
        setDomainChallenges([]); 
      } finally {
        setIsLoading(false); // Hide loading indicator
      }
    };
    fetchAndMergeChallenges();
  }, [currentDomain, domainId]);

  // This effect prepares data for the modal when an element is clicked.
  useEffect(() => {
    if (!selectedChallengeId) {
      setCurrentChallengeData(null);
      return;
    }

    const basicChallengeInfo = domainChallenges?.find(c => c.id === selectedChallengeId);
    if (!basicChallengeInfo || basicChallengeInfo.status === 'locked' || !basicChallengeInfo.backendId) {
      console.error("Cannot fetch details for locked or missing challenge:", selectedChallengeId);
      setCurrentChallengeData(null); // Clear data if invalid selection
      setSelectedChallengeId(null); // Close the modal if invalid
      return;
    }

    const fetchDetails = async () => {
      setIsLoading(true); // Show loading spinner in the modal
      setCurrentChallengeData(null); // Clear previous data while loading

      try {
        const response = await fetch(`/api/ctf/challenges/${basicChallengeInfo.backendId}`, {
         credentials: 'include' // Send cookie
        });

        if (!response.ok) {
         throw new Error(`Failed to fetch challenge details: ${response.statusText}`);
        }

        const detailsResponse = await response.json();
        const details: BackendChallengeDetail = detailsResponse.data;

        // Log the detailed data received
        console.log("Challenge Details Received:", details);

        // Merge the basic info with the detailed info
        const fullChallengeData: ChallengeData = {
          ...basicChallengeInfo,
          questionContent: details.description,
          questionType: 'text',
          maxTries: details.max_attempts,
          attempts: details.attempts,
          files: details.files || [],
          connection_info: details.connection_info || null,
          hints: (details.hints || []).map((h) => ({
            id: h.id,
            cost: h.cost,
            content: h.content,
            redeemed: Boolean(h.redeemed ?? (h.content && h.content !== ''))
          })),
        };


        console.log("2. HINTS IN fullChallengeData:", fullChallengeData.hints);

        setCurrentChallengeData(fullChallengeData); // Set the complete data for the modal

      } catch (error) {
        console.error("Error fetching challenge details:", error);
        setCurrentChallengeData(null); // Clear data on error
        setSelectedChallengeId(null); // Close modal on error
      } finally {
        setIsLoading(false); // Hide loading spinner
      }
    };

    fetchDetails();

  // This effect runs ONLY when selectedChallengeId changes, or if domainChallenges list updates
  }, [selectedChallengeId, domainChallenges]);

  const handleElementClick = (challengeId: string) => {
    setSelectedChallengeId(challengeId);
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
    return <div className="flex items-center justify-center h-screen bg-slate-900 text-red-500">Error: Configuration for domain &quot;{domainId}&quot; not found.
</div>;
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

      <div className="absolute top-6 left-6 z-40 text-white text-4xl font-pirata pointer-events-none drop-shadow-lg">
        {islandTitle}
      </div>

      <button
        onClick={() => router.push('/')}
        className="absolute top-[2%] right-[1%] bg-[rgba(152,2,2,0.7)] border-2 border-[rgba(255,255,255,0.7)] rounded-full 
                  w-[clamp(35px,4vw,50px)] h-[clamp(35px,4vw,50px)] flex items-center justify-center 
                  text-white text-[clamp(1.5rem,3vw,2.5rem)] cursor-pointer z-40 transition-transform hover:scale-110"
        aria-label="Go Back"
      >
        &times;
      </button>


      {/* This main container is now just for positioning the elements. */}
      <div className="relative w-full h-full">
        {currentDomain.elements.map(element => {
          const challengeInfo = domainChallenges?.find(c => c.id === element.challengeId);
          const isLocked = !domainChallenges || !challengeInfo || challengeInfo.status === 'locked';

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
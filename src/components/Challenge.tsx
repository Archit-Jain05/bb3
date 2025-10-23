// 'use client';

// import { useState, useEffect, FC } from 'react';
// import Image from 'next/image';
// import { motion } from 'framer-motion';

// export interface ChallengeData {
//   id: string;
//   domain?: string;
//   title: string;
//   questionType: 'text' | 'image';
//   questionContent: string;
//   maxTries: number;
//   attachment: string | null;
//   correctAnswer: string;
//   status: 'solved' | 'unsolved';
// }

// interface ChallengeProps {
//   challengeData: ChallengeData;
//   onClose: () => void;
//   onChallengeUpdate: (updatedChallenge: ChallengeData) => void;
// }

// const AnchorIcon: FC = () => (
//     <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 mr-2">
//       <path d="M10 2a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 2zM5.03 5.03a.75.75 0 010 1.06l-1.06 1.06a.75.75 0 01-1.06-1.06l1.06-1.06a.75.75 0 011.06 0zM14.97 5.03a.75.75 0 011.06 1.06l-1.06 1.06a.75.75 0 01-1.06-1.06l1.06-1.06a.75.75 0 010-1.06zM10 12.5a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 12.5zM3.5 10a.75.75 0 00-1.5 0v1.5a.75.75 0 001.5 0v-1.5zM16.5 10a.75.75 0 00-1.5 0v1.5a.75.75 0 001.5 0v-1.5zM10 5.5a4.5 4.5 0 100 9 4.5 4.5 0 000-9zM10 7a3 3 0 100 6 3 3 0 000-6z" />
//     </svg>
// );

// const popupVariants = {
//   hidden: { opacity: 0, scale: 0.9, transition: { duration: 0.2 }},
//   visible: { opacity: 1, scale: 1, transition: { duration: 0.3 }}
// };

// const Challenge: FC<ChallengeProps> = ({ challengeData, onClose, onChallengeUpdate }) => {
//   const [challenge, setChallenge] = useState<ChallengeData>(challengeData);
//   const [triesLeft, setTriesLeft] = useState(challengeData.maxTries);
//   const [answer, setAnswer] = useState('');

//   useEffect(() => {
//     setChallenge(challengeData);
//     setTriesLeft(challengeData.maxTries);
//     setAnswer('');
//   }, [challengeData]);

//   const handleSubmit = () => {
//     if (triesLeft > 0 && challenge.status !== 'solved') {
//       const isCorrect = answer.trim().toLowerCase() === challenge.correctAnswer.toLowerCase();
//       if (isCorrect) {
//         const updatedChallenge = { ...challenge, status: 'solved' as const };
//         setChallenge(updatedChallenge);
//         onChallengeUpdate(updatedChallenge);
//       } else {
//         setTriesLeft(triesLeft - 1);
//       }
//     }
//   };
  
//   const getTriesCounterClass = () => {
//     if (triesLeft === 0) return 'text-red-600';
//     if (triesLeft < challenge.maxTries) return 'text-yellow-500';
//     return 'text-green-800'; 
//   };

//   const isChallengeSolved = challenge.status === 'solved';

//   return (
//     <>
//       <style>{`
//         .challenge-content-scroll::-webkit-scrollbar { display: none; }
//         .challenge-content-scroll { -ms-overflow-style: none; scrollbar-width: none; }
//       `}</style>
      
//       <div className="relative">
//         <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20">
//           <Image src="/sbone.svg" alt="Skull Icon" width={80} height={80} className="drop-shadow-lg" />
//         </div>

//         {/* --- !!! FIX APPLIED HERE: Using CSS Grid for a fixed layout !!! --- */}
//         <motion.div
//           // 1. Define the grid layout: header (auto), content (1fr - takes up space), footer (auto)
//           className="w-[90vw] max-w-5xl h-[85vh] bg-[#F3EADF] rounded-lg shadow-2xl shadow-black/50 border-2 border-[#785A28] p-6 sm:p-10 relative z-10 grid grid-rows-[auto_1fr_auto]"
//           variants={popupVariants}
//           initial="hidden"
//           animate="visible"
//           exit="hidden"
//         >
//           <div className="absolute -top-2 -left-2 w-12 h-12 bg-[#785A28]" style={{clipPath: 'polygon(0 0, 100% 0, 0 100%)'}}></div>
//           <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-[#785A28]" style={{clipPath: 'polygon(100% 100%, 0 100%, 100% 0)'}}></div>
//           <button className="absolute top-4 right-5 bg-none border-none text-2xl text-[#785A28] cursor-pointer transition-transform hover:scale-125 z-30" onClick={onClose}>&times;</button>

//           {/* --- MODAL HEADER (Grid Row 1) --- */}
//           <div className="text-center pt-8">
//             <h1 className="text-4xl sm:text-5xl text-[#5C4033] font-pirata tracking-wider">{challenge.title}</h1>
//             {isChallengeSolved ? (
//               <p className="font-im-fell text-lg sm:text-xl font-bold text-green-600 mt-2 tracking-widest">SOLVED</p>
//             ) : (
//               <p className={`font-im-fell text-base sm:text-lg font-bold tracking-widest ${getTriesCounterClass()}`}>ATTEMPTS LEFT: {triesLeft}/{challenge.maxTries}</p>
//             )}
//             <div className="my-4 border-t-2 border-dashed border-[#C8BBA5]"></div>
//           </div>
          
//           {/* --- SCROLLABLE CONTENT (Grid Row 2) --- */}
//           {/* 2. Added `min-h-0` to prevent grid blowout and `flex flex-col` for internal alignment */}
//           <div className="overflow-y-auto min-h-0 challenge-content-scroll flex flex-col"> 
//             {challenge.domain && (
//               <div className="mb-4">
//                 <div className="w-full bg-[#EBE2D3] rounded-md px-4 py-3 text-[#5C4033] flex items-center justify-center text-lg font-bold font-im-fell">
//                   {challenge.domain}
//                 </div>
//               </div>
//             )}
            
//             {/* 3. The question container now fills the fixed height of this grid area */}
//             <div className="w-full bg-transparent rounded-md p-4 text-[#6B4F43] text-left text-lg border-2 border-[#C8BBA5] border-dashed flex-1">
//               {challenge.questionType === 'text' ? (
//                 <p>{challenge.questionContent}</p>
//               ) : (
//                 <div className="flex justify-center items-center h-full">
//                   <Image src={challenge.questionContent} alt="Challenge Image" width={400} height={300} className="question-image rounded-md object-contain" />
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* --- MODAL FOOTER (Grid Row 3) --- */}
//           <div className="pt-4">
//             <div className="mb-4">
//               <input
//                 type="text"
//                 value={answer}
//                 onChange={(e) => setAnswer(e.target.value)}
//                 placeholder={isChallengeSolved ? "This quest is complete!" : "Chart yer course here, matey..."}
//                 className="w-full h-[50px] bg-[#EBE2D3] border-2 border-[#C8BBA5] rounded-md px-4 text-[#5C4033] placeholder-[#A48A7B] focus:outline-none focus:ring-2 focus:ring-[#785A28] focus:border-[#785A28] transition-all duration-300 font-serif text-lg"
//                 disabled={isChallengeSolved}
//               />
//             </div>
            
//             <div className="flex flex-col sm:flex-row gap-4">
//               {challenge.attachment && (
//                 <a href={challenge.attachment} download className="flex-1 flex items-center justify-center bg-[#EBE2D3] hover:bg-[#DCD0BB] border-2 border-[#C8BBA5] text-[#5C4033] font-im-fell font-bold py-3 px-6 rounded-md transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 shadow-sm">
//                   <AnchorIcon /> Attach Map
//                 </a>
//               )}
//               <button 
//                 onClick={handleSubmit} 
//                 disabled={triesLeft === 0 || isChallengeSolved} 
//                 className="flex-1 bg-[#8C5A2B] hover:bg-[#785A28] border-2 border-[#5C4033]/50 text-white font-im-fell font-bold py-3 px-6 rounded-md transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
//               >
//                 {isChallengeSolved ? "Quest Complete" : "Send the Crow"}
//               </button>
//             </div>
//           </div>
//         </motion.div>
//       </div>
//     </>
//   );
// };

// export default Challenge;




'use client';

import { useState, useEffect, FC } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import TreasureChest from '@/components/TreasureChest'; // Import TreasureChest component

export interface ChallengeData {
  id: string;
  domain?: string;
  title: string;
  questionType: 'text' | 'image';
  questionContent: string;
  maxTries: number;
  attachment: string | null;
  correctAnswer: string;
  status: 'solved' | 'unsolved';
}

interface ChallengeProps {
  challengeData: ChallengeData;
  onClose: () => void;
  onChallengeUpdate: (updatedChallenge: ChallengeData) => void;
}

const AnchorIcon: FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 mr-2">
      <path d="M10 2a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 2zM5.03 5.03a.75.75 0 010 1.06l-1.06 1.06a.75.75 0 01-1.06-1.06l1.06-1.06a.75.75 0 011.06 0zM14.97 5.03a.75.75 0 011.06 1.06l-1.06 1.06a.75.75 0 01-1.06-1.06l1.06-1.06a.75.75 0 010-1.06zM10 12.5a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 12.5zM3.5 10a.75.75 0 00-1.5 0v1.5a.75.75 0 001.5 0v-1.5zM16.5 10a.75.75 0 00-1.5 0v1.5a.75.75 0 001.5 0v-1.5zM10 5.5a4.5 4.5 0 100 9 4.5 4.5 0 000-9zM10 7a3 3 0 100 6 3 3 0 000-6z" />
    </svg>
);

const popupVariants = {
  hidden: { opacity: 0, scale: 0.9, transition: { duration: 0.2 }},
  visible: { opacity: 1, scale: 1, transition: { duration: 0.3 }}
};

const Challenge: FC<ChallengeProps> = ({ challengeData, onClose, onChallengeUpdate }) => {
  const [challenge, setChallenge] = useState<ChallengeData>(challengeData);
  const [triesLeft, setTriesLeft] = useState(challengeData.maxTries);
  const [answer, setAnswer] = useState('');

  useEffect(() => {
    setChallenge(challengeData);
    setTriesLeft(challengeData.maxTries);
    setAnswer('');
  }, [challengeData]);

  const handleSubmit = () => {
    if (triesLeft > 0 && challenge.status !== 'solved') {
      const isCorrect = answer.trim().toLowerCase() === challenge.correctAnswer.toLowerCase();
      if (isCorrect) {
        const updatedChallenge = { ...challenge, status: 'solved' as const };
        setChallenge(updatedChallenge);
        onChallengeUpdate(updatedChallenge);
      } else {
        setTriesLeft(triesLeft - 1);
      }
    }
  };
  
  const getTriesCounterClass = () => {
    if (triesLeft === 0) return 'text-red-600';
    if (triesLeft < challenge.maxTries) return 'text-yellow-500';
    return 'text-green-800'; 
  };

  const isChallengeSolved = challenge.status === 'solved';

  return (
    <>
      <style>{`
        .challenge-content-scroll::-webkit-scrollbar { display: none; }
        .challenge-content-scroll { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
      
      <div className="relative">
        {/* Treasure Chest for all domains */}
        <div className="absolute top-4 left-4 z-30">
          <TreasureChest points={100} players={150} />
        </div>
        
        <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20">
          <Image src="/sbone.svg" alt="Skull Icon" width={80} height={80} className="drop-shadow-lg" />
        </div>

        {/* --- !!! FIX APPLIED HERE: Using CSS Grid for a fixed layout !!! --- */}
        <motion.div
          // 1. Define the grid layout: header (auto), content (1fr - takes up space), footer (auto)
          className="w-[90vw] max-w-5xl h-[85vh] bg-[#F3EADF] rounded-lg shadow-2xl shadow-black/50 border-2 border-[#785A28] p-6 sm:p-10 relative z-10 grid grid-rows-[auto_1fr_auto]"
          variants={popupVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
        >
          <div className="absolute -top-2 -left-2 w-12 h-12 bg-[#785A28]" style={{clipPath: 'polygon(0 0, 100% 0, 0 100%)'}}></div>
          <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-[#785A28]" style={{clipPath: 'polygon(100% 100%, 0 100%, 100% 0)'}}></div>
          <button className="absolute top-4 right-5 bg-none border-none text-2xl text-[#785A28] cursor-pointer transition-transform hover:scale-125 z-30" onClick={onClose}>&times;</button>

          {/* --- MODAL HEADER (Grid Row 1) --- */}
          <div className="text-center pt-8">
            <h1 className="text-4xl sm:text-5xl text-[#5C4033] font-pirata tracking-wider">{challenge.title}</h1>
            {isChallengeSolved ? (
              <p className="font-im-fell text-lg sm:text-xl font-bold text-green-600 mt-2 tracking-widest">SOLVED</p>
            ) : (
              <p className={`font-im-fell text-base sm:text-lg font-bold tracking-widest ${getTriesCounterClass()}`}>ATTEMPTS LEFT: {triesLeft}/{challenge.maxTries}</p>
            )}
            <div className="my-4 border-t-2 border-dashed border-[#C8BBA5]"></div>
          </div>
          
          {/* --- SCROLLABLE CONTENT (Grid Row 2) --- */}
          {/* 2. Added `min-h-0` to prevent grid blowout and `flex flex-col` for internal alignment */}
          <div className="overflow-y-auto min-h-0 challenge-content-scroll flex flex-col"> 
            {challenge.domain && (
              <div className="mb-4">
                <div className="w-full bg-[#EBE2D3] rounded-md px-4 py-3 text-[#5C4033] flex items-center justify-center text-lg font-bold font-im-fell">
                  {challenge.domain}
                </div>
              </div>
            )}
            
            {/* 3. The question container now fills the fixed height of this grid area */}
            <div className="w-full bg-transparent rounded-md p-4 text-[#6B4F43] text-left text-lg border-2 border-[#C8BBA5] border-dashed flex-1">
              {challenge.questionType === 'text' ? (
                <p>{challenge.questionContent}</p>
              ) : (
                <div className="flex justify-center items-center h-full">
                  {/* Check if questionContent is a valid image path */}
                  {challenge.questionContent && (challenge.questionContent.startsWith('/') || challenge.questionContent.startsWith('http')) ? (
                    <Image 
                      src={challenge.questionContent} 
                      alt="Challenge Image" 
                      width={400} 
                      height={300} 
                      className="question-image rounded-md object-contain" 
                    />
                  ) : (
                    <p>{challenge.questionContent}</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* --- MODAL FOOTER (Grid Row 3) --- */}
          <div className="pt-4">
            <div className="mb-4">
              <input
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder={isChallengeSolved ? "This quest is complete!" : "Chart yer course here, matey..."}
                className="w-full h-[50px] bg-[#EBE2D3] border-2 border-[#C8BBA5] rounded-md px-4 text-[#5C4033] placeholder-[#A48A7B] focus:outline-none focus:ring-2 focus:ring-[#785A28] focus:border-[#785A28] transition-all duration-300 font-serif text-lg"
                disabled={isChallengeSolved}
              />
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              {challenge.attachment && (
                <a href={challenge.attachment} download className="flex-1 flex items-center justify-center bg-[#EBE2D3] hover:bg-[#DCD0BB] border-2 border-[#C8BBA5] text-[#5C4033] font-im-fell font-bold py-3 px-6 rounded-md transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 shadow-sm">
                  <AnchorIcon /> Attach Map
                </a>
              )}
              <button 
                onClick={handleSubmit} 
                disabled={triesLeft === 0 || isChallengeSolved} 
                className="flex-1 bg-[#8C5A2B] hover:bg-[#785A28] border-2 border-[#5C4033]/50 text-white font-im-fell font-bold py-3 px-6 rounded-md transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isChallengeSolved ? "Quest Complete" : "Send the Crow"}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default Challenge;
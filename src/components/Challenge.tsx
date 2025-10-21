'use client';

import { useState, useEffect, FC } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';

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
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24" fill="currentColor" className="w-5 h-5 mr-2">
        <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v6.546l-1.01-1.01a.75.75 0 0 0-1.06 1.06l2.5 2.5a.75.75 0 0 0 1.06 0l2.5-2.5a.75.75 0 1 0-1.06-1.06l-1.01 1.01V6Z" clipRule="evenodd" />
    </svg>
);

const popupVariants = {
  hidden: { opacity: 0, scale: 0.85, y: 40, transition: { duration: 0.2 }},
  visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.3 }}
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
    if (triesLeft === 0) return 'text-red-700';
    if (triesLeft < challenge.maxTries) return 'text-yellow-700';
    return 'text-green-700';
  };

  const isChallengeSolved = challenge.status === 'solved';

  return (
    <>
      <style>{`
        .challenge-content-scroll {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .challenge-content-scroll::-webkit-scrollbar {
          display: none;
        }
      `}</style>
      
      <div className="relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20">
          <Image src="/sbone.svg" alt="Skull Icon" width={100} height={100} className="drop-shadow-lg" />
        </div>

        <motion.div
          className="w-full max-w-4xl bg-amber-50/90 backdrop-blur-sm rounded-lg shadow-2xl shadow-black/50 border-4 border-yellow-900/60 p-6 sm:p-10 relative z-10 flex flex-col max-h-[90vh]"
          variants={popupVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
        >
          <div className="absolute -top-2 -left-2 w-16 h-16 bg-yellow-900/60" style={{clipPath: 'polygon(0 0, 100% 0, 0 100%)'}}></div>
          <div className="absolute -bottom-2 -right-2 w-16 h-16 bg-yellow-900/60" style={{clipPath: 'polygon(100% 100%, 0 100%, 100% 0)'}}></div>
          <button className="absolute top-1 right-1.5 bg-none border-none text-4xl text-amber-900/80 cursor-pointer transition-transform hover:scale-125 z-30" onClick={onClose}>&times;</button>

          {/* --- MODAL HEADER (Fixed) --- */}
          <div className="text-center mb-4 pt-12">
            <h1 className="text-4xl sm:text-5xl text-amber-900/80 font-pirata tracking-wider">{challenge.title}</h1>
            {isChallengeSolved ? (
              <p className="font-im-fell text-lg sm:text-2xl font-bold text-green-600 mt-2 tracking-widest">SOLVED</p>
            ) : (
              <p className={`font-im-fell text-lg sm:text-xl font-bold ${getTriesCounterClass()}`}>Attempts Left: {triesLeft}/{challenge.maxTries}</p>
            )}
          </div>
          
          <div className="my-6 border-t-2 border-dashed border-amber-800/30"></div>
          
          {/* --- SCROLLABLE CONTENT (Only Domain and Question) --- */}
          <div className="flex-1 overflow-y-auto pr-4 -mr-4 challenge-content-scroll"> 
            {challenge.domain && (
              <div className="mb-6">
                <div className="w-full bg-amber-900/5 rounded-md px-4 py-4 text-amber-900 min-h-[60px] flex items-center justify-center text-2xl font-bold font-im-fell">
                  {challenge.domain}
                </div>
              </div>
            )}
            
            <div className="mb-6">
              {challenge.questionType === 'text' ? (
                <div className="w-full bg-transparent rounded-md p-4 text-amber-900/90 min-h-[100px] text-center italic text-xl border-2 border-amber-800/20 border-dashed">{challenge.questionContent}</div>
              ) : (
                <div className="w-full flex justify-center p-4 border-2 border-amber-800/20 border-dashed rounded-md">
                  <Image src={challenge.questionContent} alt="Challenge Image" width={400} height={300} className="question-image rounded-md" />
                </div>
              )}
            </div>
          </div>

          {/* --- MODAL FOOTER (Fixed: Contains Input and Buttons) --- */}
          <div className="mt-6">
            <div className="mb-4">
              <input
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder={isChallengeSolved ? "This quest is complete!" : "Chart yer course here, matey..."}
                className="w-full h-[60px] bg-amber-900/5 border-2 border-amber-800/30 rounded-md px-4 text-amber-900 placeholder-amber-800/40 focus:outline-none focus:ring-2 focus:ring-amber-700 focus:border-amber-700 transition-all duration-300 font-serif text-lg shadow-inner shadow-black/10 disabled:opacity-60 disabled:cursor-not-allowed"
                disabled={isChallengeSolved}
              />
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              {challenge.attachment && (
                <a href={challenge.attachment} download className="flex-1 flex items-center justify-center bg-transparent hover:bg-amber-800/10 border-2 border-amber-800/50 text-amber-900 font-im-fell font-bold py-3 px-6 rounded-md transition-all duration-300 transform hover:-translate-y-1 active:translate-y-0 shadow-md hover:shadow-lg shadow-black/20">
                  <AnchorIcon /> Attach Map
                </a>
              )}
              <button 
                onClick={handleSubmit} 
                disabled={triesLeft === 0 || isChallengeSolved} 
                className="flex-1 bg-gradient-to-r from-amber-800 to-amber-700 hover:from-amber-700 hover:to-amber-600 border-2 border-amber-900/50 text-amber-50 font-im-fell font-bold py-3 px-6 rounded-md transition-all duration-300 transform hover:-translate-y-1 active:translate-y-0 shadow-lg hover:shadow-xl shadow-black/30 disabled:opacity-50 disabled:cursor-not-allowed"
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
'use client';

import { useState, useEffect, FC } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import Hint from '@/components/Hint'

export interface HintData {
  id: number;
  cost: number;
  content?: string; // <-- Make optional
  title?: string;   // <-- Add optional
  redeemed: boolean; // You can keep this if your API sends it
}

export interface ChallengeData {
  id: string;
  backendId?: number;
  domain?: string;
  title: string;
  questionType: 'text' | 'image';
  questionContent: string;
  maxTries: number;
  attempts?: number;
  files: string[];
  connection_info: string | null;
  correctAnswer: string;
  status: 'solved' | 'unsolved' | 'locked';
  points?: number; 
  solves?: number;
  hints: HintData[];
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
  console.log("3. HINTS RECEIVED BY CHALLENGE:", challengeData.hints);
  const [challenge, setChallenge] = useState<ChallengeData>(challengeData);
  const initialTriesLeft = Math.max(0, (challengeData.maxTries ?? 0) - (challengeData.attempts ?? 0));
  const [triesLeft, setTriesLeft] = useState(initialTriesLeft);
  const [answer, setAnswer] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState<{ type: 'success' | 'error' | 'info', text: string } | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const hasFile = challenge.files && challenge.files.length > 0;
  const hasConnectionInfo = !!challenge.connection_info;
  const attachmentUrl = challenge.files?.length
  ? `/api/ctf/file?path=${encodeURIComponent(challenge.files[0])}`
  : challenge.connection_info;
  const showAttachmentButton = hasFile || hasConnectionInfo;

  useEffect(() => {
    setChallenge(challengeData);
    setTriesLeft(Math.max(0, (challengeData.maxTries ?? 0) - (challengeData.attempts ?? 0)));
    setAnswer('');
    setFeedbackMessage(null);
  }, [challengeData]);

  const handleSubmit = async () => {
    setFeedbackMessage(null);
    if (triesLeft > 0 && challenge.status !== 'solved' && challenge.backendId) {
      try {
        const response = await fetch('/api/ctf/submit', { // Call your new API route
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            challenge_id: challenge.backendId, // Send the REAL backend ID
            submission: answer.trim(), // Send the user's input
          }),
        });

        const result = await response.json();

        if (response.ok && result.data?.status === 'correct') {
          // --- CORRECT ---
          const updatedChallenge = { ...challenge, status: 'solved' as const };
          setChallenge(updatedChallenge);
          onChallengeUpdate(updatedChallenge);
          setFeedbackMessage({ type: 'success', text: result.data.message || 'Correct!' }); 
        } else if (response.ok && result.data?.status === 'already_solved') {
          const updatedChallenge = { ...challenge, status: 'solved' as const };
          setChallenge(updatedChallenge);
          onChallengeUpdate(updatedChallenge);
          setFeedbackMessage({ type: 'info', text: result.data.message || 'Already Solved!' });
        } else {
          setTriesLeft(prev => Math.max(0, prev - 1)); // Decrement tries safely
          setFeedbackMessage({ type: 'error', text: result.data?.message || 'Incorrect Flag!' });
        }

      } catch (error) {
        setFeedbackMessage({ type: 'error', text: 'Error submitting flag. Please try again.' });
      } finally {
        // Hide loading state here
      }
    }
  };
  
  const getTriesCounterClass = () => {
    if (triesLeft === 0) return 'text-red-600';
    if (triesLeft < challenge.maxTries) return 'text-yellow-500';
    return 'text-green-900'; 
  };

  const isChallengeSolved = challenge.status === 'solved';

  return (
    <>
      <style>{`
        .challenge-content-scroll::-webkit-scrollbar { display: none; }
        .challenge-content-scroll { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
      
      <div className="relative">

        <div className="absolute bottom-4 left-4 z-30">
          <Hint
            hints={challenge.hints}
            solved={challenge.status === "solved"}
            onRedeem={async (id: number) => {
              const redeemRes = await fetch(`/api/ctf/hints/redeem`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ hint_id: id })
              });

              if (redeemRes.ok) {
                const updatedRes = await fetch(`/api/ctf/challenges/${challenge.backendId}`, {
                  credentials: "include",
                });

                if (updatedRes.ok) {
                  const { data: updatedChallengeData } = await updatedRes.json();
                  setChallenge(updatedChallengeData);
                  onChallengeUpdate(updatedChallengeData);
                } else {
                  console.error("Failed to re-fetch challenge data after hint redeem.");
                }
              } else {
                console.error("Failed to redeem hint.");
              }
            }}
          />
        </div>

        <div className="absolute top-4 left-9 z-50">
          <div className="points-box border border-[#785A28] px-4 py-2 rounded-md shadow-md">
            Points: {challenge.points ?? 0}
          </div>
        </div>
        
        <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20">
          <Image src="/sbone.svg" alt="Skull Icon" width={80} height={80} className="drop-shadow-lg" />
        </div>

        <div className="absolute top-4 right-13 z-50">
          <div className="players-box border border-[#785A28] px-4 py-2 rounded-md shadow-md">
            Players Tried: {challenge.solves ?? 0}
          </div>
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

          <div className="text-center pt-8">
            <h1 className="text-4xl sm:text-5xl text-[#5C4033] font-pirata tracking-wider">{challenge.title}</h1>
            {isChallengeSolved ? (
              <p className="font-im-fell text-lg sm:text-xl font-bold text-green-700 mt-2 tracking-widest">
                SOLVED
              </p>
            ) : triesLeft === 0 ? (
              <p className="font-im-fell text-lg sm:text-xl font-extrabold text-red-700 mt-2 tracking-widest">
                NO ATTEMPTS LEFT
              </p>
            ) : (
              <p className={`font-im-fell text-lg font-bold tracking-widest ${getTriesCounterClass()}`}>
                ATTEMPTS LEFT: {triesLeft}/{challengeData.maxTries}
              </p>
            )}
            <div className="my-4 border-t-2 border-dashed border-[#C8BBA5]"></div>
          </div>
          
          {/* 2. Added `min-h-0` to prevent grid blowout and `flex flex-col` for internal alignment */}
          <div className="overflow-y-auto min-h-0 challenge-content-scroll flex flex-col"> 
            {challenge.domain && (
              <div className="mb-4">
                <div className="w-full bg-[#EBE2D3] rounded-md px-4 py-3 text-[#5C4033] flex items-center justify-center text-lg font-bold font-im-fell">
                  {challenge.domain}
                </div>
              </div>
            )}

            <div className="w-full bg-transparent rounded-md p-4 text-[#6B4F43] text-left text-lg border-2 border-[#C8BBA5] border-dashed flex-1 overflow-y-auto challenge-content-scroll">
              {challenge.questionType === 'text' ? (
                <pre className="whitespace-pre-wrap break-words font-inherit">{challenge.questionContent}</pre>
              ) : (
                <div className="flex justify-center items-center h-full min-h-[100px]">
                  {challenge.questionContent && (challenge.questionContent.startsWith('/') || challenge.questionContent.startsWith('http')) ? (
                    <Image
                      src={challenge.questionContent}
                      alt="Challenge Image"
                      width={400}
                      height={300}
                      style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto' }}
                      className="question-image rounded-md object-contain"
                    />
                  ) : (
                    <p>Image data unavailable or improperly formatted: {challenge.questionContent}</p>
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
                placeholder={isChallengeSolved ? "This quest is complete!" : "DJSISACA{enter_your_flag_here}"}
                className="w-full h-[50px] bg-[#EBE2D3] border-2 border-[#C8BBA5] rounded-md px-4 text-[#5C4033] placeholder-[#A48A7B] focus:outline-none focus:ring-2 focus:ring-[#785A28] focus:border-[#785A28] transition-all duration-300 font-serif text-lg placeholder:text-center"
                disabled={isChallengeSolved}
              />
              {feedbackMessage && (
                <div className={`mt-2 text-center font-bold ${
                    feedbackMessage.type === 'success' ? 'text-green-600' :
                    feedbackMessage.type === 'error' ? 'text-red-600' :
                    'text-blue-600' // For 'info' like already solved
                }`}>
                  {feedbackMessage.text}
                </div>
              )}
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              {showAttachmentButton && (
              <button
                onClick={async () => {
                  try {
                    setIsDownloading(true);

                    const res = await fetch(attachmentUrl!);
                    const blob = await res.blob();
                    const url = window.URL.createObjectURL(blob);

                    const a = document.createElement('a');
                    a.href = url;

                    // For files -> force download
                    if (hasFile) a.download = "challenge_file";

                    a.click();
                    window.URL.revokeObjectURL(url);
                  } finally {
                    setTimeout(() => setIsDownloading(false), 800); // Smooth UI reset
                  }
                }}
                disabled={isDownloading}
                className="flex-1 flex items-center justify-center bg-[#EBE2D3] hover:bg-[#DCD0BB] border-2 border-[#C8BBA5] text-[#5C4033] font-im-fell font-bold py-3 px-6 rounded-md transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 shadow-sm disabled:opacity-50 disabled:cursor-wait"
              >
                <AnchorIcon /> {isDownloading ? "Downloading..." : "Attach Map"}
              </button>

              )}
              <button 
                onClick={handleSubmit} 
                disabled={triesLeft === 0 || isChallengeSolved || answer.trim()===""} 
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
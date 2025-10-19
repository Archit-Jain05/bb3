// "use client";
// import { useState, useEffect, FC } from 'react';
// import Image from 'next/image';
// import { motion, AnimatePresence } from 'framer-motion';

// // Define the structure for a challenge
// interface Challenge {
//   domain: string;
//   title: string;
//   questionType: 'text' | 'image';
//   questionContent: string;
//   maxTries: number;
//   attachment: string | null;
// }

// // A simple SVG icon for the attachment anchor
// const AnchorIcon: FC = () => (
//     <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 mr-2">
//         <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v6.546l-1.01-1.01a.75.75 0 0 0-1.06 1.06l2.5 2.5a.75.75 0 0 0 1.06 0l2.5-2.5a.75.75 0 1 0-1.06-1.06l-1.01 1.01V6Z" clipRule="evenodd" />
//     </svg>
// );

// // Animation variants for the popup
// const popupVariants = {
//   hidden: {
//     opacity: 0,
//     scale: 0.85,
//     y: 40,
//     transition: { duration: 0.2, ease: "easeIn" }
//   },
//   visible: {
//     opacity: 1,
//     scale: 1,
//     y: 0,
//     transition: { duration: 0.3, ease: "easeOut" }
//   }
// };

// // Main Challenge Page Component
// const ChallengePage = ({ params }: { params: { id: string } }) => {
//   const [isPopupVisible, setPopupVisible] = useState(false);
//   const [challenge, setChallenge] = useState<Challenge | null>(null);
//   const [triesLeft, setTriesLeft] = useState(0);
//   const [answer, setAnswer] = useState('');
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   const challengeId = params.id;

//   useEffect(() => {
//     fetch('/Data.json')
//       .then(res => {
//         if (!res.ok) throw new Error('Failed to fetch Data.json.');
//         return res.json();
//       })
//       .then(data => {   
//         const specificChallenge = data.challenges[challengeId];
//         if (specificChallenge) {
//           setChallenge(specificChallenge);
//           setTriesLeft(specificChallenge.maxTries);
//         } else {
//           setError(`Challenge '${challengeId}' not found in Data.json.`);
//         }
//         setIsLoading(false);
//       })
//       .catch(err => {
//         console.error(err);
//         setError(err.message);
//         setIsLoading(false);
//       });
//   }, [challengeId]);

//   const togglePopup = () => {
//     if (challenge && !error) {
//       setPopupVisible(!isPopupVisible);
//     }
//   };

//   const handleSubmit = () => {
//     if (triesLeft > 0) {
//       console.log("Submitted Answer:", answer);
//       setTriesLeft(triesLeft - 1);
//     }
//   };

//   const getTriesCounterClass = () => {
//     if (!challenge) return 'text-amber-900/60';
//     if (triesLeft === 0) return 'text-red-700';
//     if (triesLeft < challenge.maxTries) return 'text-yellow-700';
//     return 'text-green-700';
//   };
  
//   const renderClickableChest = () => {
//     if (isLoading) {
//       return <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 text-white text-2xl font-im-fell bg-slate-900/50 p-4 rounded-lg">Loading Challenge...</div>;
//     }
//     if (error) {
//       return <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 text-red-400 text-xl font-im-fell bg-slate-900/50 p-4 rounded-lg text-center">{error}</div>;
//     }
//     return (
//       <motion.div 
//         className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 cursor-pointer"
//         whileHover={{ scale: 1.1, rotate: 2 }}
//         whileTap={{ scale: 0.95 }}
//         onClick={togglePopup}
//       >
//         <Image 
//           src="/clickable-chest.svg" 
//           alt="Click to open challenge" 
//           width={150} 
//           height={150} 
//         />
//       </motion.div>
//     );
//   }

//   return (
//     <>
//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Pirata+One&family=IM+Fell+English+SC&display=swap');
//         .font-pirata { font-family: 'Pirata One', cursive; }
//         .font-im-fell { font-family: 'IM Fell English SC', serif; }
//         .challenge-container { position: relative; width: 100vw; height: 100vh; overflow: hidden; }
//         .background-content { position: relative; width: 100%; height: 100%; transition: filter 0.3s ease-in-out; }
//         .content-blurred { filter: blur(8px); }
//         .popup-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background-color: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; z-index: 50; padding: 1rem;}
//         .popup-close-button { position: absolute; top: 1rem; right: 1.5rem; background: none; border: none; font-size: 2.5rem; color: #78350f; cursor: pointer; line-height: 1; transition: transform 0.2s; z-index: 30; }
//         .popup-close-button:hover { transform: scale(1.2); }
//       `}</style>

//       <div className="challenge-container bg-slate-900">
//         <div className={`background-content relative ${isPopupVisible ? 'content-blurred' : ''}`}>
//           <Image 
//             src="/top-view-map.svg" 
//             alt="Challenge Map" 
//             layout="fill" 
//             objectFit="cover" 
//             className="background-svg"
//           />
//           {renderClickableChest()}
//         </div>

//         <AnimatePresence>
//           {isPopupVisible && challenge && (
//             <motion.div
//               className="popup-overlay"
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               exit={{ opacity: 0 }}
//             >
//               {/* --- 1. NEW WRAPPER FOR POSITIONING --- */}
//               <div className="relative">
//                 {/* --- 2. SKULL MOVED OUTSIDE & POSITIONED ON TOP --- */}
//                 <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20">
//                   <Image
//                     src="/sbone.svg" 
//                     alt="Skull Icon"
//                     width={100}
//                     height={100}
//                     className="drop-shadow-lg"
//                   />
//                 </div>

//                 <motion.div
//                   className="w-full max-w-4xl bg-amber-50/90 backdrop-blur-sm rounded-lg shadow-2xl shadow-black/50 border-4 border-yellow-900/60 p-6 sm:p-10 relative z-10"
//                   variants={popupVariants}
//                   initial="hidden"
//                   animate="visible"
//                   exit="hidden"
//                 >
//                   <div className="absolute -top-2 -left-2 w-16 h-16 bg-yellow-900/60" style={{clipPath: 'polygon(0 0, 100% 0, 0 100%)'}}></div>
//                   <div className="absolute -bottom-2 -right-2 w-16 h-16 bg-yellow-900/60" style={{clipPath: 'polygon(100% 100%, 0 100%, 100% 0)'}}></div>
//                   <button className="popup-close-button" onClick={togglePopup}>&times;</button>

//                   {/* --- 3. HEADER PADDING ADJUSTED FOR NEW ICON PLACEMENT --- */}
//                   <div className="text-center mb-4 pt-12">
//                     <h1 className="text-4xl sm:text-5xl text-amber-900/80 font-pirata tracking-wider">{challenge.title}</h1>
//                     <p className={`font-im-fell text-lg sm:text-xl font-bold ${getTriesCounterClass()}`}>Attempts Left: {triesLeft}/{challenge.maxTries}</p>
//                   </div>
                  
//                   <div className="my-6 border-t-2 border-dashed border-amber-800/30"></div>

//                   <div className="mb-6">
//                     <div className="w-full bg-amber-900/5 rounded-md px-4 py-4 text-amber-900 min-h-[60px] flex items-center justify-center text-2xl font-bold font-im-fell">
//                       {challenge.domain}
//                     </div>
//                   </div>
                  
//                   <div className="mb-6">
//                     {challenge.questionType === 'text' ? (
//                       <div className="w-full bg-transparent rounded-md p-4 text-amber-900/90 min-h-[100px] text-center italic text-xl border-2 border-amber-800/20 border-dashed">{challenge.questionContent}</div>
//                     ) : (
//                       <div className="w-full flex justify-center p-4 border-2 border-amber-800/20 border-dashed rounded-md">
//                         <Image src={challenge.questionContent} alt="Challenge Image" width={400} height={300} className="question-image rounded-md" />
//                       </div>
//                     )}
//                   </div>
                  
//                   <div className="mb-8">
//                     <h2 className="font-im-fell text-lg text-amber-900/70 mb-2">Scribe Yer Reply:</h2>
//                     <input
//                       type="text"
//                       value={answer}
//                       onChange={(e) => setAnswer(e.target.value)}
//                       placeholder="Chart yer course here, matey..."
//                       className="w-full h-[60px] bg-amber-900/5 border-2 border-amber-800/30 rounded-md px-4 text-amber-900 placeholder-amber-800/40 focus:outline-none focus:ring-2 focus:ring-amber-700 focus:border-amber-700 transition-all duration-300 font-serif text-lg shadow-inner shadow-black/10"
//                     />
//                   </div>
                  
//                   <div className="flex flex-col sm:flex-row gap-4">
//                     {challenge.attachment && (
//                       <a href={challenge.attachment} download className="flex-1 flex items-center justify-center bg-transparent hover:bg-amber-800/10 border-2 border-amber-800/50 text-amber-900 font-im-fell font-bold py-3 px-6 rounded-md transition-all duration-300 transform hover:-translate-y-1 active:translate-y-0 shadow-md hover:shadow-lg shadow-black/20"><AnchorIcon /> Attach Map</a>
//                     )}
//                     <button onClick={handleSubmit} disabled={triesLeft === 0} aria-disabled={triesLeft === 0} className="flex-1 bg-gradient-to-r from-amber-800 to-amber-700 hover:from-amber-700 hover:to-amber-600 border-2 border-amber-900/50 text-amber-50 font-im-fell font-bold py-3 px-6 rounded-md transition-all duration-300 transform hover:-translate-y-1 active:translate-y-0 shadow-lg hover:shadow-xl shadow-black/30 hover:shadow-amber-900/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0">Send the Crow</button>
//                   </div>
//                 </motion.div>
//               </div>
//             </motion.div>
//           )}
//         </AnimatePresence>
//       </div>
//     </>
//   );
// };

// export default ChallengePage;



"use client";
import { useState, useEffect, FC } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';

// Define the structure for a challenge, now with status and correctAnswer
interface Challenge {
  domain: string;
  title: string;
  questionType: 'text' | 'image';
  questionContent: string;
  maxTries: number;
  attachment: string | null;
  correctAnswer: string; // The correct answer for validation
  status: 'solved' | 'unsolved'; // The current status of the challenge
}

// A simple SVG icon for the attachment anchor
const AnchorIcon: FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 mr-2">
        <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v6.546l-1.01-1.01a.75.75 0 0 0-1.06 1.06l2.5 2.5a.75.75 0 0 0 1.06 0l2.5-2.5a.75.75 0 1 0-1.06-1.06l-1.01 1.01V6Z" clipRule="evenodd" />
    </svg>
);

// Animation variants for the popup
const popupVariants = {
  hidden: { opacity: 0, scale: 0.85, y: 40, transition: { duration: 0.2, ease: "easeIn" }},
  visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" }}
};

// Main Challenge Page Component
const ChallengePage = ({ params }: { params: { id: string } }) => {
  const [isPopupVisible, setPopupVisible] = useState(false);
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [triesLeft, setTriesLeft] = useState(0);
  const [answer, setAnswer] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const challengeId = params.id;

  useEffect(() => {
    fetch('/Data.json')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch Data.json.');
        return res.json();
      })
      .then(data => {   
        const specificChallenge = data.challenges[challengeId];
        if (specificChallenge) {
          setChallenge(specificChallenge);
          setTriesLeft(specificChallenge.maxTries);
        } else {
          setError(`Challenge '${challengeId}' not found in Data.json.`);
        }
        setIsLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(err.message);
        setIsLoading(false);
      });
  }, [challengeId]);

  const togglePopup = () => {
    if (challenge && !error) {
      setPopupVisible(!isPopupVisible);
    }
  };

  const handleSubmit = () => {
    // Proceed only if there are tries left and the challenge isn't already solved
    if (triesLeft > 0 && challenge && challenge.status !== 'solved') {
      // Normalize answers for a case-insensitive comparison
      const isCorrect = answer.trim().toLowerCase() === challenge.correctAnswer.toLowerCase();

      if (isCorrect) {
        // On correct answer, update the challenge state to be 'solved'
        setChallenge({ ...challenge, status: 'solved' });
        // You could also add a success message here
      } else {
        // On incorrect answer, just decrement the tries
        setTriesLeft(triesLeft - 1);
        // You could add an incorrect answer message here
      }
    }
  };

  const getTriesCounterClass = () => {
    if (!challenge) return 'text-amber-900/60';
    if (triesLeft === 0) return 'text-red-700';
    if (triesLeft < challenge.maxTries) return 'text-yellow-700';
    return 'text-green-700';
  };
  
  const renderClickableChest = () => {
    if (isLoading) {
      return <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 text-white text-2xl font-im-fell bg-slate-900/50 p-4 rounded-lg">Loading Challenge...</div>;
    }
    if (error) {
      return <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 text-red-400 text-xl font-im-fell bg-slate-900/50 p-4 rounded-lg text-center">{error}</div>;
    }
    return (
      <motion.div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 cursor-pointer"
        whileHover={{ scale: 1.1, rotate: 2 }}
        whileTap={{ scale: 0.95 }}
        onClick={togglePopup}
      >
        <Image 
          src="/clickable-chest.svg" 
          alt="Click to open challenge" 
          width={150} 
          height={150} 
        />
      </motion.div>
    );
  }
  
  const isChallengeSolved = challenge?.status === 'solved';

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Pirata+One&family=IM+Fell+English+SC&display=swap');
        .font-pirata { font-family: 'Pirata One', cursive; }
        .font-im-fell { font-family: 'IM Fell English SC', serif; }
        .challenge-container { position: relative; width: 100vw; height: 100vh; overflow: hidden; }
        .background-content { position: relative; width: 100%; height: 100%; transition: filter 0.3s ease-in-out; }
        .content-blurred { filter: blur(8px); }
        .popup-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background-color: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; z-index: 50; padding: 1rem;}
        .popup-close-button { position: absolute; top: 1rem; right: 1.5rem; background: none; border: none; font-size: 2.5rem; color: #78350f; cursor: pointer; line-height: 1; transition: transform 0.2s; z-index: 30; }
        .popup-close-button:hover { transform: scale(1.2); }
      `}</style>

      <div className="challenge-container bg-slate-900">
        <div className={`background-content relative ${isPopupVisible ? 'content-blurred' : ''}`}>
          <Image 
            src="/top-view-map.svg" 
            alt="Challenge Map" 
            layout="fill" 
            objectFit="cover" 
            className="background-svg"
          />
          {renderClickableChest()}
        </div>

        <AnimatePresence>
          {isPopupVisible && challenge && (
            <motion.div
              className="popup-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="relative">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20">
                  <Image
                    src="/sbone.svg" 
                    alt="Skull Icon"
                    width={100}
                    height={100}
                    className="drop-shadow-lg"
                  />
                </div>

                <motion.div
                  className="w-full max-w-4xl bg-amber-50/90 backdrop-blur-sm rounded-lg shadow-2xl shadow-black/50 border-4 border-yellow-900/60 p-6 sm:p-10 relative z-10"
                  variants={popupVariants}
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                >
                  <div className="absolute -top-2 -left-2 w-16 h-16 bg-yellow-900/60" style={{clipPath: 'polygon(0 0, 100% 0, 0 100%)'}}></div>
                  <div className="absolute -bottom-2 -right-2 w-16 h-16 bg-yellow-900/60" style={{clipPath: 'polygon(100% 100%, 0 100%, 100% 0)'}}></div>
                  <button className="popup-close-button" onClick={togglePopup}>&times;</button>

                  <div className="text-center mb-4 pt-12">
                    <h1 className="text-4xl sm:text-5xl text-amber-900/80 font-pirata tracking-wider">{challenge.title}</h1>
                    {/* --- CONDITIONAL UI FOR SOLVED / ATTEMPTS --- */}
                    {isChallengeSolved ? (
                      <p className="font-im-fell text-lg sm:text-2xl font-bold text-green-600 mt-2 tracking-widest">
                        SOLVED
                      </p>
                    ) : (
                      <p className={`font-im-fell text-lg sm:text-xl font-bold ${getTriesCounterClass()}`}>
                        Attempts Left: {triesLeft}/{challenge.maxTries}
                      </p>
                    )}
                  </div>
                  
                  <div className="my-6 border-t-2 border-dashed border-amber-800/30"></div>

                  <div className="mb-6">
                    <div className="w-full bg-amber-900/5 rounded-md px-4 py-4 text-amber-900 min-h-[60px] flex items-center justify-center text-2xl font-bold font-im-fell">
                      {challenge.domain}
                    </div>
                  </div>
                  
                  <div className="mb-6">
                    {challenge.questionType === 'text' ? (
                      <div className="w-full bg-transparent rounded-md p-4 text-amber-900/90 min-h-[100px] text-center italic text-xl border-2 border-amber-800/20 border-dashed">{challenge.questionContent}</div>
                    ) : (
                      <div className="w-full flex justify-center p-4 border-2 border-amber-800/20 border-dashed rounded-md">
                        <Image src={challenge.questionContent} alt="Challenge Image" width={400} height={300} className="question-image rounded-md" />
                      </div>
                    )}
                  </div>
                  
                  <div className="mb-8">
                    <input
                      type="text"
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      placeholder={isChallengeSolved ? "This quest is complete!" : "Chart yer course here, matey..."}
                      className="w-full h-[60px] bg-amber-900/5 border-2 border-amber-800/30 rounded-md px-4 text-amber-900 placeholder-amber-800/40 focus:outline-none focus:ring-2 focus:ring-amber-700 focus:border-amber-700 transition-all duration-300 font-serif text-lg shadow-inner shadow-black/10 disabled:opacity-60 disabled:cursor-not-allowed"
                      // Disable input if the challenge is solved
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
                      // Disable button if no tries left OR challenge is solved
                      disabled={triesLeft === 0 || isChallengeSolved} 
                      aria-disabled={triesLeft === 0 || isChallengeSolved} 
                      className="flex-1 bg-gradient-to-r from-amber-800 to-amber-700 hover:from-amber-700 hover:to-amber-600 border-2 border-amber-900/50 text-amber-50 font-im-fell font-bold py-3 px-6 rounded-md transition-all duration-300 transform hover:-translate-y-1 active:translate-y-0 shadow-lg hover:shadow-xl shadow-black/30 hover:shadow-amber-900/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:from-gray-500 disabled:to-gray-400"
                    >
                      {isChallengeSolved ? "Quest Complete" : "Send the Crow"}
                    </button>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

export default ChallengePage;
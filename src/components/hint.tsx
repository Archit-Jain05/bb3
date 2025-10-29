"use client";

import { useState } from "react";
import Image from "next/image";
import { HintData } from '@/components/Challenge';

interface HintProps {
  hints: HintData[];
  solved: boolean;
  onRedeem: (id: number) => Promise<void>;
}

export default function Hint({ hints, solved, onRedeem }: HintProps) {
  console.log("4. HINTS RECEIVED BY HINT COMPONENT:", hints);
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [loading, setLoading] = useState(false);

  // 🚫 If no hints, do not render at all
  if (!hints || hints.length === 0) return null;

  const hint = hints[0]; // Assuming 1 hint per challenge

  const isUnlocked = !!hint.content;

  const handleRedeem = async () => {
    if (solved || loading) return;
    
    setLoading(true);
    try {
      await onRedeem(hint.id); // Call redeem action
    } catch (error) {
      console.error("Error during hint redeem process:", error);
    } finally {
      setLoading(false); // <-- This will now run even if 'await onRedeem' fails
    }
  };

  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => setIsHovered(false);

  return (
    <div className="fixed bottom-6 left-6 z-[9999] flex flex-col items-start pointer-events-auto">
      <button onClick={() => setIsOpen(v => !v)} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
        <Image
          src={(isHovered || isOpen) ? "/assets/bulb-on.png" : "/assets/bulb-off.png"}
          alt="Hint Icon"
          width={(isHovered || isOpen) ? 150 : 120}
          height={(isHovered || isOpen) ? 150 : 120}
          className="transition-all duration-300"
        />
      </button>

      {isOpen && (
        <div className="treasure-popup absolute bottom-[170px] left-0 w-[300px] bg-white rounded-xl shadow px-4 py-3">
          <div className="flex justify-between items-center">
            <strong className="text-amber-800 flex items-center gap-2 text-lg">💡 Hint</strong>
            <button className="text-xl" onClick={() => setIsOpen(false)}>×</button>
          </div>

          {/* If unlocked → show content */}
          {isUnlocked ? (
            <>
              <p className="text-sm text-gray-600">Cost: {hint.cost} points</p>
              <p className="text-[15px] font-semibold text-gray-800 mt-2">{hint.content}</p>
            </>
          ) : (
            <>
              <p className="text-sm text-gray-600">Cost: {hint.cost} points</p>
              <p className="text-[15px] font-semibold text-gray-800 mt-2">{hint.title}</p>

              <button
                onClick={handleRedeem}
                disabled={solved || loading}
                className={`mt-3 px-4 py-1 rounded-md text-white font-semibold ${
                  solved ? "bg-gray-400 cursor-not-allowed"
                  : "bg-orange-600 hover:bg-orange-700"
                }`}
              >
                {solved ? "Already Solved" : loading ? "Redeeming..." : "Redeem Hint"}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

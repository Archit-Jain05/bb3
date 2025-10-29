"use client";

import { useState } from "react";
import Image from "next/image";
import "./Hint.css";

interface HintProps {
  hint?: string;
}

export default function Hint({
  hint = "No hint available",
}: HintProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleToggle = () => setIsOpen((v) => !v);
  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => setIsHovered(false);

  return (
    <div className="treasure-chest-wrapper">
      <button
        onClick={handleToggle}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        aria-pressed={isOpen}
        title="Click for hint"
        className="treasure-chest-button"
      >
        <Image
          src={(isHovered || isOpen) ? "/assets/bulb-on.png" : "/assets/bulb-on.png"}
          alt={(isHovered || isOpen) ? "Bulb on" : "Bulb off"}
          width={(isHovered || isOpen) ? 150 : 120}
          height={(isHovered || isOpen) ? 150 : 120}
          className="treasure-chest-image"
        />
      </button>

      {isOpen && (
        <div className="treasure-popup">
          <div className="treasure-popup-content">
            <div className="treasure-popup-header">
              <div className="treasure-popup-points">
                <span className="sparkles-icon">💡</span>
                <strong>HINT</strong>
              </div>
              <button
                onClick={handleToggle}
                aria-label="Close"
                className="treasure-popup-close"
              >
                ×  
              </button>
            </div> 

            <div className="treasure-popup-info">
              <div className="treasure-popup-label">Hint Details</div>
              <div className="treasure-popup-value">{hint}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 
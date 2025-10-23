"use client";
import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import gsap from "gsap";

interface Cloud {
  src: string;
  top: string;
  width: string;
  fromLeft: boolean;
  scale: number;
  opacity: number;
  duration: number;
  delay: number;
}

interface CloudTransitionProps {
  onComplete?: () => void;
}

const _cloudImages: string[] = [
  "https://i.ibb.co/HrWcHqL/clouda1.png",
  "https://i.ibb.co/jThXncF/clouda2.png",
  "https://i.ibb.co/hmPBGGh/clouda3.png",
  "https://i.ibb.co/YBwsL7S/clouda4.png",
  "https://i.ibb.co/K7jNJPr/clouda5.png",
  "https://i.ibb.co/K7jNJPr/clouda6.png",
];

const CloudTransition: React.FC<CloudTransitionProps> = ({ onComplete }) => {
  const [cloudsArray, setCloudsArray] = useState<Cloud[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || cloudsArray.length === 0) return;

    const cloudElements = containerRef.current.querySelectorAll<HTMLImageElement>(".cloud");
    const tl = gsap.timeline({ onComplete });

    cloudElements.forEach((cloud, i) => {
      const rect = cloud.getBoundingClientRect();
      const startX = cloudsArray[i].fromLeft
        ? -rect.width - window.innerWidth * 0.3 // start off-screen (more buffer)
        : rect.width + window.innerWidth * 0.3; // start off right side
      const endX = cloudsArray[i].fromLeft
        ? window.innerWidth + rect.width * 1.5 // exit fully to the right
        : -window.innerWidth - rect.width * 1.5; // exit fully to the left

      tl.fromTo(
        cloud,
        {
          x: startX,
          scale: cloudsArray[i].scale,
          opacity: cloudsArray[i].opacity,
        },
        {
          x: endX,
          duration: 4 + Math.random() * 2, // 4–6 sec
          ease: "power1.inOut",
        },
        0
      );
    });

    return () => {
      tl.kill();
    }
  }, [cloudsArray, onComplete]);


  return (
    <div
      ref={containerRef}
      className="fixed inset-0 overflow-hidden pointer-events-none z-[100] bg-[rgba(0,0,0,0.85)] backdrop-blur-2xl"
      style={{
        opacity: 1,
        visibility: "visible",
        transition: "none",
      }}
    >
      {cloudsArray.map((cloud, i) => (
        <img
          key={i}
          src={cloud.src}
          alt="cloud"
          className="cloud absolute object-cover"
          style={{
            top: cloud.top,
            left: cloud.fromLeft ? "-150%" : "150%",
            width: cloud.width,
            transform: `scale(${cloud.scale})`,
            opacity: cloud.opacity,
            filter: "blur(1px)",
            willChange: "transform, opacity",
          }}
          loading="eager"
        />
      ))}
    </div>
  );
};

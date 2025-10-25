"use client";
import React, { useEffect, useRef } from "react";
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

const cloudImages: string[] = [
  "https://i.ibb.co/HrWcHqL/clouda1.png",
  "https://i.ibb.co/jThXncF/clouda2.png",
  "https://i.ibb.co/hmPBGGh/clouda3.png",
  "https://i.ibb.co/YBwsL7S/clouda4.png",
  "https://i.ibb.co/K7jNJPr/clouda5.png",
  "https://i.ibb.co/K7jNJPr/clouda6.png",
];

export const CloudTransition: React.FC<CloudTransitionProps> = ({ onComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const NUM_CLOUDS = 20;

  const cloudsArray: Cloud[] = Array.from({ length: NUM_CLOUDS }).map(() => ({
    src: cloudImages[Math.floor(Math.random() * cloudImages.length)],
    top: `${Math.random() * 100}%`,
    width: `${120 + Math.random() * 180}vw`,
    fromLeft: Math.random() > 0.5,
    scale: 1.3 + Math.random() * 1.3,
    opacity: 0.65 + Math.random() * 0.35,
    duration: 1.4 + Math.random() * 0.8,
    delay: Math.random() * 0.4,
  }));

  useEffect(() => {
    if (!containerRef.current) return;

    const ctx = gsap.context(() => {
      const clouds = gsap.utils.toArray<HTMLImageElement>(".cloud");

      // ✅ Instantly set initial positions before any frame is drawn
      clouds.forEach((cloud, i) => {
        const distance = window.innerWidth * 2.2;
        gsap.set(cloud, {
          x: cloudsArray[i].fromLeft ? -distance : distance,
          scale: cloudsArray[i].scale,
          opacity: 1,
        });
      });

      // ✅ Make sure the container is fully visible immediately
      gsap.set(containerRef.current, { opacity: 1, visibility: "visible" });

      // Create timeline
      const tl = gsap.timeline({
        onComplete,
        defaults: { ease: "power2.inOut" },
      });

      // Animate clouds moving instantly after mount
      clouds.forEach((cloud, i) => {
        const distance = window.innerWidth * 2.2;
        tl.to(
          cloud,
          {
            x: cloudsArray[i].fromLeft ? distance : -distance,
            opacity: cloudsArray[i].opacity,
            duration: cloudsArray[i].duration,
            delay: cloudsArray[i].delay,
          },
          i * 0.03 // slight staggering for realism
        );
      });

      // Fade out background at end
      tl.to(
        containerRef.current,
        { opacity: 0, duration: 0.4, ease: "power2.inOut" },
        "-=0.5"
      );
    }, containerRef);

    return () => ctx.revert();
  }, [onComplete]);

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

interface CloudFlyInProps {
  onComplete?: () => void;
}

export const CloudFlyIn: React.FC<CloudFlyInProps> = ({ onComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const NUM_CLOUDS = 18; // Even number so half can come from each side

  useEffect(() => {
    if (!containerRef.current) return;

    const clouds = gsap.utils.toArray<HTMLImageElement>(".cloud-flyin");
    const screenW = window.innerWidth * 2.5;

    // Half from left, half from right
    clouds.forEach((cloud, i) => {
      const fromLeft = i < clouds.length / 2;
      gsap.set(cloud, {
        x: fromLeft ? -screenW : screenW,
        y: gsap.utils.random(-100, 100),
        opacity: 0.6,
        scale: gsap.utils.random(2.5, 3),
      });
    });

    const tl = gsap.timeline({
      onComplete,
      defaults: { ease: "power2.out" },
    });

    // Animate all clouds flying *into* the center
    tl.to(clouds, {
      x: 0,
      opacity: 1,
      duration: 1,
      stagger: 0.05,
    });

    return () => gsap.killTweensOf(clouds);
  }, [onComplete]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 bg-[rgba(0,0,0,0.6)] overflow-hidden z-[300] pointer-events-none"
    >
      {[...Array(NUM_CLOUDS)].map((_, i) => (
        <img
          key={i}
          src={cloudImages[Math.floor(Math.random() * cloudImages.length)]}
          className="cloud-flyin absolute object-cover"
          style={{
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            width: `${130 + Math.random() * 150}vw`,
            filter: "blur(2px)",
          }}
          loading="eager"
        />
      ))}
    </div>
  );
};



interface CloudFlyOutProps {
  onComplete?: () => void;
}

export const CloudFlyOut: React.FC<CloudFlyOutProps> = ({ onComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const NUM_CLOUDS=18;
  useEffect(() => {
    if (!containerRef.current || !gsap) return;

    const ctx = gsap.context(() => {
      const clouds = gsap.utils.toArray<HTMLImageElement>(".cloud-flyout");

      // 🌥️ Start clouds already covering screen (as requested)
      gsap.set(clouds, {
        x: 0,
        y: 0,
        opacity: 1,
        // Make them huge to cover the whole screen initially
        scale: () => gsap.utils.random(2, 3), 
      });

      // ☁️ Animate clouds flying outward in random directions
      const tl = gsap.timeline({
        onComplete,
        defaults: { ease: "power2.inOut" },
      });

      tl.to(clouds, {
        x: () => {
          const dir = gsap.utils.random([-1, 1]); // left or right
          return dir * window.innerWidth * gsap.utils.random(1.2, 2);
        },
        y: 0,
        opacity: 0,
        // Shrink slightly but remain large during exit for a depth effect
        scale: () => gsap.utils.random(2, 3), 
        duration: 1,
        stagger: 0.05,
      });

      // 🌫️ Fade out background after clouds disperse
      tl.to(
        containerRef.current,
        { opacity: 0, duration: 0.5, ease: "power2.inOut" },
        "-=0.5"
      );

    }, containerRef);

    return () => ctx.revert();
  }, [onComplete]);

  return (
    <div
      ref={containerRef}
      // Increased z-index for dramatic cover
      className="fixed inset-0 bg-gradient-to-b from-gray-100 to-gray-300 overflow-hidden z-[400] pointer-events-none" 
    >
      {[...Array(NUM_CLOUDS)].map((_, i) => (
        <img
          key={i}
          src={cloudImages[Math.floor(Math.random() * cloudImages.length)]}
          alt="cloud"
          className="cloud-flyout absolute object-cover"
          style={{
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            width: `${140 + Math.random() * 160}vw`,
            filter: "blur(2px)",
            willChange: "transform, opacity",
          }}
          loading="eager"
        />
      ))}
    </div>
  );
};
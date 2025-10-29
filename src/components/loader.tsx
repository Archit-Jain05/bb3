"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"
import Image from "next/image"

interface PirateLoaderProps {
  onLoadComplete?: () => void
  duration?: number
}

export default function PirateLoader({ onLoadComplete, duration = 3 }: PirateLoaderProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const shipRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const tl = gsap.timeline()

    // Ship animation setup
    if (shipRef.current) {
      gsap.set(shipRef.current, { x: -500, opacity: 0 })
      tl.to(shipRef.current, { x: 500, opacity: 1, duration, ease: "power1.inOut" }, 0)
      tl.to(shipRef.current, { y: -20, duration: 0.8, repeat: -1, yoyo: true, ease: "sine.inOut" }, 0)
    }

    // Text animation
    if (textRef.current) {
      const textSpans = textRef.current.querySelectorAll("span")
      textSpans.forEach((span, index) => {
        tl.fromTo(span, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3 }, index * 0.05)
      })
      tl.to(textSpans, { opacity: 0.5, duration: 0.5 }, duration - 0.5)
    }

    tl.call(() => onLoadComplete && onLoadComplete())

    return () => {
      tl.kill()
    }
  }, [duration, onLoadComplete])

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 via-amber-900 to-black overflow-hidden font-[Pirata_One]"
    >
      {/* Decorative circles for "waves" */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-10 left-10 w-16 h-16 rounded-full border-4 border-amber-600 opacity-40"></div>
        <div className="absolute bottom-20 right-10 w-14 h-14 rounded-full border-4 border-amber-600 opacity-40"></div>
        <div className="absolute top-1/3 right-20 w-12 h-12 rounded-full border-4 border-amber-600 opacity-40"></div>
      </div>

      {/* Main loader content */}
      <div className="relative z-10 flex flex-col items-center gap-12 w-full">
        {/* Sailing ship */}
        <div className="relative w-full h-40 flex items-center justify-center">
          <div ref={shipRef} className="flex items-center justify-center drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]">
            <Image
              src="/assets/moving_ship.png"
              alt="Sailing Ship"
              width={300}
              height={300}
              priority
              className="object-contain h-48 w-auto"
            />
          </div>
        </div>

        {/* Loading text */}
        <div ref={textRef} className="text-center">
          <div className="flex gap-0 justify-center mb-6 flex-wrap text-yellow-300 text-5xl font-bold">
            {"SettingSail...".split("").map((char, idx) => (
              <span key={idx}>{char}</span>
            ))}
          </div>
          <p className="text-amber-200 text-xl font-semibold tracking-widest">Prepare the Vessel</p>
        </div>
      </div>

      {/* Bottom wave effect */}
      <div
        className="absolute bottom-0 left-0 right-0 h-32 opacity-30 pointer-events-none"
        style={{
          background: "linear-gradient(to top, rgba(217, 119, 6, 0.4), transparent)",
          backgroundImage:
            "repeating-linear-gradient(90deg, transparent, transparent 20px, rgba(217, 119, 6, 0.2) 20px, rgba(217, 119, 6, 0.2) 40px)",
          backgroundSize: "200% 100%",
          animation: "wave 3s linear infinite",
        }}
      ></div>
    </div>
  )
}
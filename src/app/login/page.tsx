"use client"

import type React from "react"

import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import PirateLoader from "@/components/loader"
import "./login.css"

export default function PirateLogin() {
  const containerRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const headerRef = useRef<HTMLHeadingElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const parrotRef = useRef<HTMLDivElement>(null)
  const [crewName, setCrewName] = useState("")
  const [codeOfSea, setCodeOfSea] = useState("")
  const [showLoader, setShowLoader] = useState(true)

  useEffect(() => {
    // Fade and slide-in animation for form
    if (formRef.current) {
      gsap.fromTo(
        formRef.current,
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 1.2, delay: 0.6, ease: "power2.out" }
      )
    }

    // Gentle floating parrot animation
    if (parrotRef.current) {
      gsap.to(parrotRef.current, {
        y: -15,
        duration: 4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      })
    }
  }, [])

  const handleSetSail = (e: React.FormEvent) => {
    e.preventDefault()

    // Pulse animation on button click
    gsap.to(buttonRef.current, {
      scale: 0.95,
      duration: 0.1,
      yoyo: true,
      repeat: 1,
    })

    // Simple validation feedback
    if (crewName && codeOfSea) {
      alert(`Ahoy! Welcome aboard, ${crewName}! ⚓`)
      setCrewName("")
      setCodeOfSea("")
    }
  }

  return (
    <>
      {showLoader && (
        <PirateLoader
          duration={3}
          onLoadComplete={() => setShowLoader(false)}
        />
      )}
      <div
        ref={containerRef}
        className={`parchment-bg pirate-login-container relative min-h-screen w-full overflow-hidden flex items-center justify-center p-4 transition-opacity duration-500 ${
          showLoader ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
        style={{
          backgroundImage: `url('/public/assets/ship.jpg')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* Blurred overlay for better readability */}
        <div className="absolute inset-0 bg-black/25 backdrop-blur-sm pointer-events-none"></div>

        {/* Decorative parrot icon - Top Left - Larger */}
        <div ref={parrotRef} className="parrot-icon absolute top-16 left-8 pointer-events-none">
          <img src="/assets/parrot.png" alt="parrot" className="h-40 w-40 object-contain opacity-90 drop-shadow-lg" />
        </div>

      {/* Main container */}
      <div className="relative z-10 w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-12 px-4">
          <h1
            ref={headerRef}
            className="pirate-title text-5xl md:text-6xl lg:text-7xl font-black text-yellow-300 mb-3 tracking-wider drop-shadow-lg leading-tight"
            style={{
              textShadow: "4px 4px 8px rgba(0, 0, 0, 0.9), 0 0 25px rgba(253, 224, 71, 0.6)",
              letterSpacing: "0.08em",
            }}
          >
            Ahoy, Matey!
          </h1>
          <p className="text-lg md:text-xl text-amber-200 mb-6 tracking-wide drop-shadow-md font-semibold"
            style={{
              textShadow: "2px 2px 4px rgba(0, 0, 0, 0.8)",
            }}
          >
            Enter yer Crew Name and Code o&apos; the Sea
          </p>
          <div className="h-1 w-40 bg-gradient-to-r from-yellow-300 via-amber-400 to-amber-600 mx-auto mt-6 rounded-full shadow-lg"></div>
        </div>

        {/* Form Card - Pirate Themed */}
        <form
          ref={formRef}
          onSubmit={handleSetSail}
          className="pirate-form-card bg-amber-900 bg-opacity-85 backdrop-blur-md border-4 border-amber-700 rounded-xl p-10 shadow-2xl relative"
          style={{
            boxShadow: `
              0 25px 50px rgba(0, 0, 0, 0.5),
              inset 0 1px 0 rgba(255, 255, 255, 0.2),
              0 0 30px rgba(217, 119, 6, 0.3)
            `,
            backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(0, 0, 0, 0.1) 10px, rgba(0, 0, 0, 0.1) 20px)`,
          }}
        >
          {/* Decorative skull and crossbones */}
          <div className="absolute top-3 right-4 text-2xl opacity-40">☠</div>
          <div className="absolute bottom-3 left-4 text-2xl opacity-40">⚓</div>

          {/* Crew Name Field */}
          <div className="mb-6">
            <label htmlFor="crewName" className="block text-sm font-bold text-amber-100 mb-3 uppercase tracking-wider">
              🏴 Crew Name
            </label>
            <input
              id="crewName"
              type="text"
              value={crewName}
              onChange={(e) => setCrewName(e.target.value)}
              placeholder="Enter yer crew name..."
              className="pirate-input w-full px-4 py-3 bg-amber-950 border-2 border-amber-600 rounded-lg text-amber-100 placeholder-amber-400 placeholder-opacity-60 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-500 focus:ring-opacity-50 transition-all duration-300 font-semibold"
            />
          </div>

          {/* Code of the Sea Field */}
          <div className="mb-8">
            <label htmlFor="codeOfSea" className="block text-sm font-bold text-amber-100 mb-3 uppercase tracking-wider">
              🔐 Code o&apos; the Sea
            </label>
            <input
              id="codeOfSea"
              type="password"
              value={codeOfSea}
              onChange={(e) => setCodeOfSea(e.target.value)}
              placeholder="Enter the secret code..."
              className="pirate-input w-full px-4 py-3 bg-amber-950 border-2 border-amber-600 rounded-lg text-amber-100 placeholder-amber-400 placeholder-opacity-60 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-500 focus:ring-opacity-50 transition-all duration-300 font-semibold"
            />
          </div>

          {/* Set Sail Button */}
          <button
            ref={buttonRef}
            type="submit"
            className="pirate-button w-full py-4 px-6 bg-gradient-to-r from-amber-600 via-amber-500 to-amber-700 text-amber-950 font-bold text-lg rounded-lg transition-all duration-300 hover:shadow-xl hover:shadow-amber-600/60 active:scale-95 uppercase tracking-widest border-2 border-amber-400"
            style={{
              textShadow: "0 2px 4px rgba(0, 0, 0, 0.3)",
              boxShadow: "0 10px 25px rgba(120, 53, 15, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.2)",
            }}
            onMouseEnter={(e) => {
              gsap.to(e.currentTarget, {
                boxShadow:
                  "0 0 30px rgba(217, 119, 6, 0.8), inset 0 0 20px rgba(255, 255, 255, 0.15), 0 10px 25px rgba(120, 53, 15, 0.4)",
                duration: 0.3,
              })
            }}
            onMouseLeave={(e) => {
              gsap.to(e.currentTarget, {
                boxShadow: "0 10px 25px rgba(120, 53, 15, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.2)",
                duration: 0.3,
              })
            }}
          >
            ⚓ Set Sail ⚓
          </button>
        </form>
      </div>
      </div>
    </>
  )
}
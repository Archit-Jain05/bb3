"use client"

import type React from "react"

import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import Image from "next/image"
import "./login.css"

export default function PirateLogin() {
  const containerRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const headerRef = useRef<HTMLHeadingElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const jackImageRef = useRef<HTMLDivElement>(null)
  const [crewName, setCrewName] = useState("")
  const [codeOfSea, setCodeOfSea] = useState("")

  useEffect(() => {
    // Animate background texture (subtle wave effect)
    const background = containerRef.current?.querySelector(".parchment-bg")
    if (background) {
      gsap.to(background, {
        backgroundPosition: "100% 0%",
        duration: 25,
        repeat: -1,
        ease: "none",
      })
    }

    // Text reveal animation for header with proper spacing for "Ahoy, Matey!"
    if (headerRef.current) {
      const text = headerRef.current.textContent || ""
      headerRef.current.textContent = ""

      const chars = text.split("")
      chars.forEach((char) => {
        const span = document.createElement("span")
        span.textContent = char === " " ? "\u00A0" : char
        span.style.opacity = "0"
        span.style.display = "inline-block"
        span.style.minWidth = char === " " ? "0.3em" : "auto"
        headerRef.current?.appendChild(span)
      })

      gsap.to(headerRef.current.querySelectorAll("span"), {
        opacity: 1,
        y: 0,
        duration: 0.04,
        stagger: 0.02,
        delay: 0.2,
        ease: "back.out",
      })
    }

    // Fade and slide-in animation for form
    if (formRef.current) {
      gsap.fromTo(
        formRef.current,
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 1.2, delay: 0.6, ease: "power2.out" },
      )
    }

    // Jack Sparrow image animation - floating and swaying
    if (jackImageRef.current) {
      gsap.to(jackImageRef.current, {
        y: -20,
        x: 15,
        duration: 6,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      })
    }

    // Floating parrot animation
    const parrot = containerRef.current?.querySelector(".parrot-icon")
    if (parrot) {
      gsap.to(parrot, {
        y: -30,
        x: -15,
        duration: 5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      })
    }

    // Drifting ship animation
    const ship = containerRef.current?.querySelector(".ship-icon")
    if (ship) {
      gsap.to(ship, {
        y: -20,
        x: 20,
        duration: 6,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      })
    }

    // Subtle wave animation
    const waves = containerRef.current?.querySelector(".wave-animation")
    if (waves) {
      gsap.to(waves, {
        backgroundPosition: "200% center",
        duration: 15,
        repeat: -1,
        ease: "none",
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
    <div
      ref={containerRef}
      className="parchment-bg pirate-login-container relative min-h-screen w-full overflow-hidden flex items-center justify-center p-4"
      style={{
        backgroundImage: `url('/scroll.jpg')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      }}
    >
      {/* Dark overlay for better readability */}
      <div className="absolute inset-0 bg-black/30 pointer-events-none"></div>

      {/* Jack Sparrow Image - Left Side */}
      <div
        ref={jackImageRef}
        className="jack-sparrow-image absolute left-8 top-1/2 transform -translate-y-1/2 pointer-events-none hidden lg:block"
      >
        <img
          src="/assets/jack.jpg"
          alt="Jack Sparrow"
          className="h-96 w-auto object-cover rounded-lg shadow-2xl border-4 border-amber-900 opacity-90"
        />
      </div>

      {/* Decorative parrot icon - Top Left */}
      <div className="parrot-icon absolute top-20 left-12 pointer-events-none text-5xl">
        <img src="/assets/parrot.png" alt="parrot" className="h-20 w-20 object-contain opacity-80" />
      </div>

      {/* Decorative ship icon - Bottom Right */}
      <div className="ship-icon absolute bottom-24 right-8 pointer-events-none text-6xl opacity-70">
        ⛵
      </div>

      {/* Main container */}
      <div className="relative z-10 w-full max-w-md lg:max-w-lg">
        {/* Header */}
        <div className="text-center mb-12">
          <h1
            ref={headerRef}
            className="pirate-title text-4xl md:text-5xl font-bold text-amber-100 mb-4 tracking-wider drop-shadow-lg"
            style={{
              textShadow: "3px 3px 6px rgba(0, 0, 0, 0.8), 0 0 20px rgba(217, 119, 6, 0.5)",
              letterSpacing: "0.08em",
            }}
          >
            Ahoy, Matey! Enter yer Crew Name and Code o' the Sea.
          </h1>
          <div className="h-1 w-32 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 mx-auto mt-6 rounded-full shadow-lg"></div>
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
          <div className="absolute top-3 right-4 text-2xl opacity-40">☠️</div>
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
              🔐 Code o' the Sea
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

      {/* Decorative wave elements with animation */}
      <div
        className="wave-animation absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-amber-900 via-amber-800 to-transparent opacity-40 pointer-events-none"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, transparent, transparent 20px, rgba(120, 53, 15, 0.3) 20px, rgba(120, 53, 15, 0.3) 40px)",
          backgroundSize: "200% 100%",
          backgroundPosition: "0 center",
        }}
      ></div>
    </div>
  )
}

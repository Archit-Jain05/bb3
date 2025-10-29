"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import PirateLoader from "@/components/loader";
import { useAuth } from "@/lib/auth-context"; 
import Image from "next/image";

interface PirateLoginProps {
  useLoader?: boolean; 
}

export default function PirateLogin({ useLoader = false }: PirateLoginProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const parrotRef = useRef<HTMLDivElement>(null);

  const { login } = useAuth();

  const [crewName, setCrewName] = useState("");
  const [codeOfSea, setCodeOfSea] = useState("");
  const [showLoader, setShowLoader] = useState(useLoader);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!showLoader) {
      gsap.fromTo(
        formRef.current,
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 1.2, delay: 0.6, ease: "power2.out" }
      );

      if (parrotRef.current) {
        gsap.to(parrotRef.current, {
          y: -15,
          duration: 4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
    }
  }, [showLoader]);

  const handleSetSail = async (e: React.FormEvent) => {
    e.preventDefault();
    gsap.to(buttonRef.current, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1 });

    if (!crewName || !codeOfSea) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/ctf/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: crewName, password: codeOfSea }),
      });

      setLoading(false);

      if (response.ok) {
        login();
        setCrewName("");
        setCodeOfSea("");
      } else {
        const data = await response.json();
        setError(data.error || "Invalid credentials or server error.");
      }
    } catch (err) {
      setLoading(false);
      setError("Network error: Could not connect to the server.");
      console.error(err);
    }
  };

  return (
    <>
      {showLoader && <PirateLoader onLoadComplete={() => setShowLoader(false)} />}

      <div
        className={`relative min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat p-6 transition-opacity duration-700 ${
          showLoader ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
        style={{ backgroundImage: `url('/assets/ship.jpg')` }}
      >
        <div className="absolute inset-0 bg-black/30 backdrop-blur-sm"></div>

        <div ref={parrotRef} className="absolute top-16 left-8 animate-parrot">
          <Image
            src="/assets/parrot.png"
            alt="Parrot"
            width={160}
            height={160}
            className="opacity-90 drop-shadow-lg"
            priority
          />
        </div>

        <div className="relative z-10 w-full max-w-2xl text-center font-serif">
          <h1 className="text-6xl md:text-7xl text-yellow-300 font-black drop-shadow-lg animate-pirateGlow">
            Ahoy, Matey!
          </h1>
          <p className="mt-3 text-lg md:text-xl text-amber-200 font-semibold drop-shadow-md">
            Enter your Name and Secret
          </p>
          <div className="h-1 w-40 mx-auto mt-6 bg-gradient-to-r from-yellow-300 via-amber-400 to-amber-600 rounded-full shadow-lg"></div>

          {error && <p className="text-white mt-4">{error}</p>}

          <form
            ref={formRef}
            onSubmit={handleSetSail}
            className="relative mt-12 bg-amber-900/90 border-4 border-amber-700 rounded-xl p-10 shadow-2xl backdrop-blur-md"
          >
            <div className="absolute top-3 right-4 text-2xl opacity-40">☠</div>

            <div className="mb-6 text-left">
              <label className="block text-sm font-bold text-amber-100 mb-3 uppercase tracking-wider">
                Pirate&apos;s Name
              </label>
              <input
                id="crewName"
                value={crewName}
                onChange={(e) => setCrewName(e.target.value)}
                placeholder="Enter your username..."
                disabled={loading}
                className="w-full px-4 py-3 bg-amber-950/70 border-2 border-amber-600 rounded-lg text-amber-100 placeholder-amber-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-500 focus:ring-opacity-50 transition-all font-semibold"
              />
            </div>

            <div className="mb-8 text-left">
              <label className="block text-sm font-bold text-amber-100 mb-3 uppercase tracking-wider">
                Pirate&apos;s Secret
              </label>
              <input
                id="codeOfSea"
                type="password"
                value={codeOfSea}
                onChange={(e) => setCodeOfSea(e.target.value)}
                placeholder="Enter the password..."
                disabled={loading}
                className="w-full px-4 py-3 bg-amber-950/70 border-2 border-amber-600 rounded-lg text-amber-100 placeholder-amber-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-500 focus:ring-opacity-50 transition-all font-semibold"
              />
            </div>

            <button
              ref={buttonRef}
              type="submit"
              disabled={loading}
              className="w-full py-4 px-6 bg-gradient-to-r from-amber-600 via-amber-500 to-amber-700 text-amber-950 font-bold text-lg rounded-lg uppercase tracking-widest border-2 border-amber-400 shadow-lg hover:shadow-amber-600/60 active:scale-95 transition-all"
            >
              {loading ? "Logging In..." : "Set Sail"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

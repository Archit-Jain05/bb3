"use client";
import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { useAuth } from "@/lib/auth-context";
import Login from "./Login";
import PirateLoader from "@/components/loader";

const OceanScene = dynamic(() => import("@/components/Ocean"), { ssr: false });

export default function Main() {
  const { isLoggedIn, loading } = useAuth();
  const [isSceneLoaded, setIsSceneLoaded] = useState(false);

  const handleSceneLoad = useCallback(() => {
    setIsSceneLoaded(true);
  }, []);

  if (loading) return <PirateLoader />;

  if (!isLoggedIn) return <Login useLoader />;

  return (
    <main className="h-full w-full relative">
      {!isSceneLoaded && <PirateLoader onLoadComplete={() => setIsSceneLoaded(true)} />}
      <OceanScene onLoaded={handleSceneLoad} />
    </main>
  );
}

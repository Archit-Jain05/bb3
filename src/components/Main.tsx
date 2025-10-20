// src/component/Main.tsx

"use client";
import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { useAuth } from '@/lib/auth-context'; 
import Login from './Login';

const OceanScene = dynamic(() => import("@/components/Ocean"), { ssr: false });

const AppLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-gray-900">
    <p className="text-white text-2xl">Initializing Session...</p>
  </div>
);

export default function Main() {
  const { isLoggedIn, loading } = useAuth(); 
  const [isSceneLoaded, setIsSceneLoaded] = useState(false);

  const handleSceneLoad = useCallback(() => {
    setIsSceneLoaded(true);
  }, []);

  if (loading) {
    return <AppLoader />;
  }

  if (!isLoggedIn) {
    return <Login />;
  }

  return (
    <main className="h-full w-full relative">
      <OceanScene onLoaded={handleSceneLoad} /> 

      {!isSceneLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <p className="text-white text-2xl">Loading Scene...</p>
        </div>
      )}

    </main>
  );
}
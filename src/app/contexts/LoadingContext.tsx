'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import '@/app/globals.css'; // make sure global styles load

// Import the font 
/* import { IM_Fell_English_SC } from 'next/font/google';

const pirateFont = IM_Fell_English_SC({
  subsets: ['latin'],
  weight: '400'
}); */

interface LoadingContextType {
  isLoading: boolean;
  setLoading: (isLoading: boolean) => void; 
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

export function LoadingProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    setIsLoading(false);
  }, [pathname, searchParams]);

  return (
    <div style={{fontFamily:'IM Fell English SC'}}>
      <LoadingContext.Provider value={{ isLoading, setLoading: setIsLoading }}>
        {children}
      </LoadingContext.Provider>
    </div>
  );
}

export function useLoading() {
  const context = useContext(LoadingContext);
  if (context === undefined) {
    throw new Error('useLoading must be used within a LoadingProvider');
  }
  return context;
}

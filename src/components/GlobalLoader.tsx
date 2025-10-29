'use client';

import { useLoading } from '@/app/contexts/LoadingContext';
import PirateLoader from './loader';

export default function GlobalLoader() {
  const { isLoading } = useLoading();

  if (!isLoading) {
    return null; // Don't show anything
  }

  // If loading is true, show your loader
  return <PirateLoader />;
} 
"use client";

import { AuthProvider } from "@/lib/auth-context";
import { LoadingProvider } from "./contexts/LoadingContext";
import GlobalLoader from "@/components/GlobalLoader";

export default function ClientProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LoadingProvider>
      <AuthProvider>
        {children}
      </AuthProvider>
      <GlobalLoader />
    </LoadingProvider>
  );
}

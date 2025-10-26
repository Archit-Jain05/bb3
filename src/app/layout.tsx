import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context"; 
import { LoadingProvider } from "./contexts/LoadingContext";
import GlobalLoader from "@/components/GlobalLoader";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "BreachBytes 3.0",
  description: "A 10 hours CTF Event",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
      <LoadingProvider>
        <AuthProvider>
          {children}
        </AuthProvider>

        <GlobalLoader />
      </LoadingProvider>
      </body>
    </html>
  );
}

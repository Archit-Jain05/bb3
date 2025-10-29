"use client";
import { Suspense } from "react";
import DomainPageComponent from "@/pages/DomainPageComponent";

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DomainPageComponent domainId="Steganography" />
    </Suspense>
  );
}

"use client";
import DomainPageComponent from '@/pages/DomainPageComponent';
import { Suspense } from 'react';
export default function Page() {
  return <>
    <Suspense fallback={<div>Loading challenges...</div>}>
    <DomainPageComponent domainId="Cryptography"/>
    </Suspense>
  </>
}

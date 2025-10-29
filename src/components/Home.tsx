'use client'
import Leaderboard from "@/components/Leaderboard";
import { DomainWiseLeaderBoard } from "@/components/DomainWiseLeaderBoard";
import dynamic from "next/dynamic";
import NavIcon from "./NavIcon";
const OceanScene = dynamic(() => import("@/components/Ocean"), { ssr: false });
export default function Homes() {
  return (
    <main className="h-full w-full relative">
      <OceanScene onLoaded={() => {}}/>
        <>
          <DomainWiseLeaderBoard />
          <Leaderboard />
          <NavIcon/>
        </>
    </main>
  );
}
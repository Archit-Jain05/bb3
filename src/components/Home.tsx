'use client'
import Leaderboard from "@/components/Leaderboard";
import { DomainWiseLeaderBoard } from "@/components/DomainWiseLeaderBoard";
import dynamic from "next/dynamic";
import NavIcon from "./NavIcon";
import {CloudFlyOut, CloudTransition} from "./Cloud";
const OceanScene = dynamic(() => import("@/components/Ocean"), { ssr: false });
export default function Homes() {
  return (
    <main className="h-full w-full relative">
      <OceanScene onLoaded={() => {}}/>
        {/*<div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <p className="text-white text-2xl">Loading Scene...</p>
        </div>*/}
      {!localStorage.getItem('animation')&&<CloudTransition/>}
      {localStorage.getItem('animation') && <CloudFlyOut onComplete={()=>{
        localStorage.removeItem('animation');
        }}/>}
        <>
          <DomainWiseLeaderBoard />
          <Leaderboard />
          <NavIcon/>
        </>
    </main>
  );
}
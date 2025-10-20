'use client'
import { useState, useEffect, useRef, useMemo } from "react";
import Image from 'next/image'
import useSWR from 'swr';

// --- Define the shape of the data from our APIs ---
type CategoryScoreItem = {
    category: string;
    myTeamScore: number;
    domainTopperScore: number;
    categoryTotalScore: number;
};

// This is the internal data structure our component will use
type DomainItem = {
    Domain: string;
    Topper: number;
    Individual: number;
    color: string;
    total: number;
    icon?: string;
};

const fetcher = (url: string) => fetch(url).then(res => res.json());

// --- CHANGE 2a: Simplify the config object to ONLY handle color ---
const domainConfig: Record<string, { color: string }> = {
    "Ohsint":  { color: 'green' },
    "Web":     { color: 'blue' },
    "Crypto":  { color: 'gold' },
    "Default": { color: 'yellow' }
};

export function DomainWiseLeaderBoard() {
    const [click, setClick] = useState(false);
    const [mounted, setMounted] = useState(false);
    const popupRef = useRef<HTMLDivElement | null>(null);

    // --- Fetch ALL required live data ---
    const { data: teamData, isLoading: isTeamLoading } = useSWR('/api/ctf/team', fetcher);
    const { data: scoreboardData, isLoading: isScoreboardLoading } = useSWR('/api/ctf/scoreboard', fetcher);
    const { data: categoryApiData, isLoading: isCategoryLoading } = useSWR<{data: CategoryScoreItem[]}>('/api/ctf/category-scores', fetcher);
    
    const isLoading = isTeamLoading || isScoreboardLoading || isCategoryLoading;
    const TeamName = isLoading ? "Loading..." : (teamData?.data?.name ?? 'Team');
    
    // --- Data for the OPENED view (Category Scores) ---
    const DomainWiseLeaderBoardData: DomainItem[] = useMemo(() => {
        if (!categoryApiData?.data) return [];
        return categoryApiData.data.map((item, index) => { // <-- Add index here
            const config = domainConfig[item.category] || domainConfig.Default;
            return {
                Domain: item.category,
                Individual: item.myTeamScore,
                Topper: item.domainTopperScore,
                total: item.categoryTotalScore, 
                color: config.color,
                // --- CHANGE 2b: Alternate icons based on index ---
                icon: index % 2 === 0 ? '/icons/hat.png' : '/icons/flag.webp',
            };
        });
    }, [categoryApiData]);

    const overallTotalScore = useMemo(() => 
        DomainWiseLeaderBoardData.reduce((sum, item) => sum + item.total, 0)
    , [DomainWiseLeaderBoardData]);

    const mainDomain = {
        Topper: scoreboardData?.data?.[0]?.score ?? 0,
        Individual: teamData?.data?.score ?? 0,
        total: overallTotalScore > 0 ? overallTotalScore : 1, 
        color: domainConfig.Default.color,
        icon: '/icons/treasure.png',
    };

    const colorMap: Record<string, { light: string; dark: string }> = {
        yellow: { light: '#fef3c7', dark: '#f59e0b' },
        pink: { light: '#fbcfe8', dark: '#fb7185' },
        purple: { light: '#e9d5ff', dark: '#7c3aed' },
        red: { light: '#fecaca', dark: '#ef4444' },
        green: { light: '#bbf7d0', dark: '#10b981' },
        orange: { light: '#ffd8a8', dark: '#f97316' },
        blue: { light: '#bfdbfe', dark: '#3b82f6' },
        gold: { light: '#fff7ed', dark: '#d97706' }
    };

    useEffect(() => {setMounted(true);}, []);

    const percent = (val: number, total: number) => {
        if (!total || !mounted) return 0;
        return (val / total) * 100;
    };

    // This useEffect for handling clicks remains the same
    useEffect(() => {
        if (!click) return;
        const handleOutside = (e: MouseEvent | TouchEvent) => { if (popupRef.current && e.target && !popupRef.current.contains(e.target as Node)) setClick(false); };
        const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setClick(false); };
        document.addEventListener('mousedown', handleOutside);
        document.addEventListener('touchstart', handleOutside);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            document.removeEventListener('touchstart', handleOutside);
            document.removeEventListener('keydown', handleKey);
        };
    }, [click]);

    return (
        <>
            {!click && <>
                <div className="fixed top-1 right-5 z-[9] cursor-pointer w-[340px] h-[130px] bg-no-repeat bg-center bg-cover" onClick={() => setClick(!click)} style={{ fontFamily: "'IM Fell English SC', serif" }}>
                    <div className="mx-12 mt-6">
                        <div className="bg-[url('/team1.svg')] bg-cover bg-center w-70 transform transition-transform duration-200 hover:scale-105">
                            <p className="text-blue font-bold mx-12 text-4xl transform transition-transform text-white duration-200 hover:scale-105">{TeamName}</p>
                        </div>
                        <div className="fixed top-19 right-10 w-[300px] h-6 bg-gray-400 rounded-lg shadow-2xl z-[1000] transform transition-transform duration-200 hover:scale-105" style={{ fontFamily: "'IM Fell English SC', serif" }}>
                            <div
                                className={`h-6 rounded-lg absolute top-0 left-0 transition-all duration-700 ease-out`}
                                style={{
                                    width: mounted ? `${DomainWiseLeaderBoardData[0].Topper / DomainWiseLeaderBoardData[0].total * 100}%` : '0%',
                                    backgroundColor: colorMap[DomainWiseLeaderBoardData[0].color]?.light || '#e5e7eb'
                                }}
                            ></div>
                            <div
                                className={`h-6 rounded-lg absolute flex justify-end top-0 left-0 transition-all duration-700 ease-out z-10`}
                                style={{
                                    width: mounted ? `${DomainWiseLeaderBoardData[0].Individual / DomainWiseLeaderBoardData[0].total * 100}%` : '0%',
                                    backgroundColor: colorMap[DomainWiseLeaderBoardData[0].color]?.dark || '#f59e0b'
                                }}
                            ></div>
                            {DomainWiseLeaderBoardData[0].icon && (
                                <div style={{ position: 'absolute', left: `${percent(DomainWiseLeaderBoardData[0].Individual, DomainWiseLeaderBoardData[0].total)}%`, top: '30%', transform: 'translate(-50%,-50%)', zIndex: 11 }}>
                                    <Image src={DomainWiseLeaderBoardData[0].icon.startsWith('/') ? DomainWiseLeaderBoardData[0].icon : `/${DomainWiseLeaderBoardData[0].icon}`} alt={`${DomainWiseLeaderBoardData[0].Domain} icon`} width={50} height={50} />
                                </div>
                            )}
                        </div>
                        {/*<p className="text-blue font-bold text-2xl mt-10">Your Score: {DomainWiseLeaderBoardData[0].Individual}</p>*/}
                    </div>
                </div>

                <div className="mt-4 relative w-full h-6">
                    <div className="absolute inset-0 bg-gray-300 rounded-lg shadow-inner" />
                    <div className="absolute top-0 left-0 h-full rounded-l-lg transition-all duration-700 ease-out" style={{ width: mounted ? `${mainDomain.Topper / mainDomain.total * 100}%` : '0%', backgroundColor: colorMap[mainDomain.color]?.light || '#e5e7eb' }} />
                    <div className="absolute top-0 left-0 h-full rounded-l-lg transition-all duration-700 ease-out z-10" style={{ width: mounted ? `${mainDomain.Individual / mainDomain.total * 100}%` : '0%', backgroundColor: colorMap[mainDomain.color]?.dark || '#f59e0b' }} />
                    {mainDomain.icon && (
                        <div className="absolute" style={{ 
                            // --- CHANGE 1a: Use CSS clamp to prevent cutoff ---
                            left: `clamp(25px, ${percent(mainDomain.Individual, mainDomain.total)}%, calc(100% - 25px))`,
                            top: '-17px', transform: 'translate(-50%, 0)', zIndex: 11 }}>
                            <Image src={mainDomain.icon} alt={`Domain icon`} width={50} height={50} />
                        </div>
                    )}
                </div>
            </div>
            )}

            {click &&
                <div ref={popupRef} className={`fixed mt-2 mb-2 py-10 top-1 right-5 bg-[url('/scroll.jpg')] shadow-2xl text-black p-3 w-[500px] max-h-[97vh] bg-no-repeat z-[1000] rounded-lg transform transition-transform duration-500 ${click ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`} style={{ fontFamily: "'IM Fell English SC', serif" }}>
                    <p className="font-bold text-xl mx-25">The Plank — Domain Standings</p>
                    <button className="absolute border-solid border-white border-2 w-7 h-7 rounded-[50%] p-0.5 top-1 right-2 text-white hover:text-white hover:bg-[rgba(255,0,0,0.5)] m-3" onClick={() => setClick(false)}>&times;</button>
                    
                    <div className="grid grid-cols-1 grid-rows-8">
                        {isLoading && <p className="text-center p-4">Loading standings...</p>}
                        {!isLoading && DomainWiseLeaderBoardData.length === 0 && (
                            <p className="text-center p-4">No scores have been recorded yet.</p>
                        )}

                        {DomainWiseLeaderBoardData.map((domain, index) => (
                            <div key={index} className="flex flex-col gap-2 py-3 border-b border-[rgba(0,0,0,0.1)] last:border-none">
                                <div className="flex items-center justify-between px-2">
                                    <p className="font-bold text-lg">{domain.Domain}</p>
                                    <p className="font-bold text-lg text-white">Your Score: <span className="font-bold text-lg text-white">{domain.Individual}</span></p>
                                </div>
                                <div className="relative h-6 bg-gray-400 rounded-lg shadow-md mx-2 overflow-hidden hover:scale-[1.02] transition-transform duration-200">
                                    <div className="h-6 rounded-lg absolute top-0 left-0 transition-all duration-500 ease-out" style={{ width: mounted ? `${domain.Topper / domain.total * 100}%` : '0%', backgroundColor: colorMap[domain.color]?.light || '#e5e7eb', }} />
                                    <div className="h-6 rounded-lg absolute flex justify-end top-0 left-0 transition-all duration-500 ease-out z-10" style={{ width: mounted ? `${domain.Individual / domain.total * 100}%` : '0%', backgroundColor: colorMap[domain.color]?.dark || '#f59e0b', }} />
                                    {domain.icon && (
                                        <div style={{
                                            // --- CHANGE 1b: Use CSS clamp here as well ---
                                            position: 'absolute', left: `clamp(23px, ${percent(domain.Individual, domain.total)}%, calc(100% - 23px))`,
                                            top: '50%', transform: 'translate(-50%, -50%)', zIndex: 11, }}>
                                            <Image src={domain.icon} alt={`${domain.Domain} icon`} width={45} height={45} />
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            }
        </>
    );
}
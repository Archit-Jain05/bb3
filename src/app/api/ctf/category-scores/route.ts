// src/app/api/ctf/category-scores/route.ts

import { NextResponse } from 'next/server';

// --- Server-Side Cache (remains the same) ---
const cache = {
    data: null as any,
    lastFetch: 0,
};
const CACHE_DURATION_MS = 5 * 60 * 1000;

// Helper function (remains the same)
const calculateCategoryScores = (solves: any[], challengeMap: Map<number, any>) => {
    const scores: { [key: string]: number } = {};
    for (const solve of solves || []) {
        const challenge = challengeMap.get(solve.challenge_id);
        if (challenge) {
            const category = challenge.category;
            scores[category] = (scores[category] || 0) + challenge.value;
        }
    }
    return scores;
};

export async function GET(request: Request) {
    const now = Date.now();
    if (cache.data && (now - cache.lastFetch < CACHE_DURATION_MS)) {
        return NextResponse.json(cache.data);
    }

    const baseUrl = process.env.CTFD_BASE_URL;
    const cookie = request.headers.get('cookie');

    if (!baseUrl || !cookie) {
        return NextResponse.json({ error: 'Configuration or authentication error.' }, { status: 401 });
    }

    try {
        // --- CHANGE #1: Fetch from the "/solves" endpoint for your team ---
        const [challengesRes, scoreboardRes, myTeamSolvesRes] = await Promise.all([
            fetch(`${baseUrl}/api/v1/challenges`, { headers: { cookie }, redirect: 'manual' }),
            fetch(`${baseUrl}/api/v1/scoreboard`),
            fetch(`${baseUrl}/api/v1/teams/me/solves`, { headers: { cookie }, redirect: 'manual' }),
        ]);

        if (!challengesRes.ok || !scoreboardRes.ok || !myTeamSolvesRes.ok) {
            throw new Error('Failed to fetch initial CTFd data');
        }

        const challengesData = await challengesRes.json();
        const scoreboardData = await scoreboardRes.json();
        const myTeamSolvesData = await myTeamSolvesRes.json();
        
        const challengeMap: Map<number, any> = new Map(challengesData.data.map((chal: any) => [chal.id, chal]));

        const categoryTotals = challengesData.data.reduce((acc: Record<string, number>, chal: any) => {
            acc[chal.category] = (acc[chal.category] || 0) + chal.value;
            return acc;
        }, {});
        
        // Use the new solves data directly
        const myCategoryScores = calculateCategoryScores(myTeamSolvesData.data, challengeMap);

        const allTeamIds = scoreboardData.data
            .filter((team: any) => team.account_id)
            .map((team: any) => team.account_id);

        // --- CHANGE #2: Fetch from the "/solves" endpoint for ALL teams ---
        const allTeamPromises = allTeamIds.map((id: number) =>
            fetch(`${baseUrl}/api/v1/teams/${id}/solves`, { redirect: 'manual' })
        );
        const allTeamResponses = await Promise.all(allTeamPromises);
        
        const allTeamSolves = await Promise.all(
            allTeamResponses
                .filter(res => res.ok)
                .map(res => res.json())
        );

        const domainTopperScores: { [key: string]: number } = {};
        // --- CHANGE #3: Process the array of solve lists ---
        for (const teamSolves of allTeamSolves) {
            const teamScores = calculateCategoryScores(teamSolves.data, challengeMap);
            for (const category in teamScores) {
                const currentTop = domainTopperScores[category] || 0;
                if (teamScores[category] > currentTop) {
                    domainTopperScores[category] = teamScores[category];
                }
            }
        }
        
        const allCategories = new Set([
            ...Object.keys(myCategoryScores),
            ...Object.keys(domainTopperScores),
            ...Object.keys(categoryTotals),
        ]);

        const finalData = Array.from(allCategories).map(category => ({
            category: category,
            myTeamScore: myCategoryScores[category] || 0,
            domainTopperScore: domainTopperScores[category] || 0,
            categoryTotalScore: categoryTotals[category] || 0,
        }));

        const responsePayload = { data: finalData };
        
        cache.data = responsePayload;
        cache.lastFetch = now;
        
        return NextResponse.json(responsePayload);

    } catch (error) {
        console.error('API Error in /category-scores:', error);
        return NextResponse.json({ error: 'Failed to process domain scores.' }, { status: 500 });
    }
}
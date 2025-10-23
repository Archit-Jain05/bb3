import { NextResponse } from 'next/server';
import { getCache, setCache } from '@/lib/apiCache';

// Helper function to calculate scores for a single team's solves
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

const FIVE_MINUTES_MS = 5 * 60 * 1000;
const ONE_MINUTE_MS = 60 * 1000;

// This async function fetches data from the cache or the network
async function fetchAndCache(key: string, url: string, ttl: number, options: RequestInit = {}) {
    let data = getCache(key, ttl);
    if (data) {
        return data;
    }
    const response = await fetch(url, options);
    if (!response.ok) {
        // Return null or throw an error if the fetch failed, so Promise.all doesn't crash
        return null;
    }
    data = await response.json();
    setCache(key, data);
    return data;
}


export async function GET(request: Request) {
    const baseUrl = process.env.CTFD_BASE_URL;
    const cookie = request.headers.get('cookie');

    if (!baseUrl || !cookie) {
        return NextResponse.json({ error: 'Configuration or authentication error.' }, { status: 401 });
    }

    try {
        const sessionValue = cookie.split(';').find(c => c.trim().startsWith('session=')) || 'default-session';

        // 1. Fetch initial data using our new caching function
        const [challengesData, scoreboardData, myTeamSolvesData] = await Promise.all([
            fetchAndCache('challenges', `${baseUrl}/api/v1/challenges`, FIVE_MINUTES_MS, { headers: { cookie }, redirect: 'manual' }),
            fetchAndCache('scoreboard', `${baseUrl}/api/v1/scoreboard`, FIVE_MINUTES_MS),
            fetchAndCache(`my-team-solves-${sessionValue}`, `${baseUrl}/api/v1/teams/me/solves`, ONE_MINUTE_MS, { headers: { cookie }, redirect: 'manual' })
        ]);

        if (!challengesData || !scoreboardData || !myTeamSolvesData) {
            throw new Error('Failed to fetch critical initial data from CTFd');
        }

        const challengeMap: Map<number, any> = new Map(challengesData.data.map((chal: any) => [chal.id, chal]));
        
        // 2. Calculate category totals
        const categoryTotals = challengesData.data.reduce((acc: Record<string, number>, chal: any) => {
            acc[chal.category] = (acc[chal.category] || 0) + chal.value;
            return acc;
        }, {});
        
        const myCategoryScores = calculateCategoryScores(myTeamSolvesData.data, challengeMap);

        const allTeamIds = scoreboardData.data
            .filter((team: any) => team.account_id)
            .map((team: any) => team.account_id);

        // 3. Fetch all team solves, utilizing the cache for each one
        const allTeamSolvesPromises = allTeamIds.map((id: number) =>
            fetchAndCache(`team-solves-${id}`, `${baseUrl}/api/v1/teams/${id}/solves`, FIVE_MINUTES_MS, { redirect: 'manual' })
        );
        const allTeamSolves = (await Promise.all(allTeamSolvesPromises)).filter(Boolean); // Filter out any nulls from failed fetches

        const domainTopperScores: { [key: string]: number } = {};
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
            category: category as string,
            myTeamScore: myCategoryScores[category as string] || 0,
            domainTopperScore: domainTopperScores[category as string] || 0,
            categoryTotalScore: categoryTotals[category as string] || 0,
        }));

        return NextResponse.json({ data: finalData });

    } catch (error) {
        console.error('API Error in /category-scores:', error);
        return NextResponse.json({ error: 'Failed to process domain scores.' }, { status: 500 });
    }
}

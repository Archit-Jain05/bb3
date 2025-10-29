import { NextResponse } from 'next/server';
import { getCache, setCache } from '@/lib/apiCache';

interface Challenge {
  id: number;
  category: string;
  value: number;
}

interface Solve {
  challenge_id: number;
  date?: string;
}

interface TeamScoreboardEntry {
  account_id: number;
}

interface ApiListResponse<T> {
  data: T[];
}

interface ApiSolvesResponse {
  data: Solve[];
}


type ChallengeMap = Map<number, Challenge>;

// Helper function to calculate scores for a single team's solves
const calculateCategoryScores = (solves: Solve[], challengeMap: ChallengeMap) => {
  const scores: Record<string, number> = {};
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

async function fetchAndCache<T>(key: string, url: string, ttl: number, options: RequestInit = {}): Promise<T | null> {
  let data = getCache<T>(key, ttl);
  if (data) return data;

  const response = await fetch(url, options);
  if (!response.ok) return null;

  data = await response.json() as T;
  setCache<T>(key, data);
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

        const [challengesData, scoreboardData, myTeamSolvesData] = await Promise.all([
            fetchAndCache<ApiListResponse<Challenge>>(
              'challenges',
              `${baseUrl}/api/v1/challenges`,
              FIVE_MINUTES_MS,
              { headers: { cookie }, redirect: 'manual' }
            ),
            fetchAndCache<ApiListResponse<TeamScoreboardEntry>>(
              'scoreboard',
              `${baseUrl}/api/v1/scoreboard`,
              FIVE_MINUTES_MS,
              { headers: { cookie }, redirect: 'manual' }
            ),
            fetchAndCache<ApiSolvesResponse>(
              `my-team-solves-${sessionValue}`,
              `${baseUrl}/api/v1/teams/me/solves`,
              ONE_MINUTE_MS,
              { headers: { cookie }, redirect: 'manual' }
            )
        ]);

        if (!challengesData || !scoreboardData || !myTeamSolvesData) {
            throw new Error('Failed to fetch critical initial data');
        }

        const challengeMap: ChallengeMap = new Map(
          challengesData.data.map((chal) => [chal.id, chal])
        );

        const categoryTotals = challengesData.data.reduce(
            (acc: Record<string, number>, chal) => {
                acc[chal.category] = (acc[chal.category] || 0) + chal.value;
                return acc;
            },
            {}
        );

        const myCategoryScores = calculateCategoryScores(myTeamSolvesData.data, challengeMap);

        const allTeamIds = scoreboardData.data
            .map(t => t.account_id)
            .filter(Boolean);

        const allTeamSolvesPromises = allTeamIds.map((id) =>
            fetchAndCache<ApiSolvesResponse>(`team-solves-${id}`, `${baseUrl}/api/v1/teams/${id}/solves`, FIVE_MINUTES_MS, { redirect: 'manual' })
        );

        const allTeamSolves = (await Promise.all(allTeamSolvesPromises)).filter(Boolean) as ApiSolvesResponse[];

        const domainTopperScores: Record<string, number> = {};
        for (const team of allTeamSolves) {
            const scores = calculateCategoryScores(team.data, challengeMap);
            for (const category in scores) {
                domainTopperScores[category] = Math.max(domainTopperScores[category] || 0, scores[category]);
            }
        }

        const allCategories = new Set([
            ...Object.keys(myCategoryScores),
            ...Object.keys(domainTopperScores),
            ...Object.keys(categoryTotals),
        ]);

        const finalData = Array.from(allCategories).map(category => ({
            category,
            myTeamScore: myCategoryScores[category] || 0,
            domainTopperScore: domainTopperScores[category] || 0,
            categoryTotalScore: categoryTotals[category] || 0,
        }));

        return NextResponse.json({ data: finalData });

    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ error: 'Failed to process domain scores.' }, { status: 500 });
    }
}
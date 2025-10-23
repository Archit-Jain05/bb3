import { NextResponse } from 'next/server';
import { getCache, setCache } from '@/lib/apiCache'; // 1. Import the cache functions

const CACHE_TTL_MS = 60 * 1000; // Cache user-specific data for 1 minute

export async function GET(request: Request) {
    const baseUrl = process.env.CTFD_BASE_URL;
    if (!baseUrl) {
        return NextResponse.json({ error: 'Server configuration error.' }, { status: 500 });
    }

    const cookie = request.headers.get('cookie');
    if (!cookie) {
        return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // 2. Create a unique cache key for this user's session.
    // We extract the session value to make the key unique but clean.
    const sessionValue = cookie.split(';').find(c => c.trim().startsWith('session=')) || 'default-session';
    const CACHE_KEY = `team-${sessionValue}`;

    // 3. Check the cache using our unique key.
    const cachedData = getCache(CACHE_KEY, CACHE_TTL_MS);
    if (cachedData) {
        return NextResponse.json(cachedData);
    }

    // --- If not in cache, proceed to fetch ---
    try {
        const ctfdResponse = await fetch(`${baseUrl}/api/v1/teams/me`, {
            headers: { cookie },
            redirect: 'manual',
        });

        if (ctfdResponse.ok) {
            const teamData = await ctfdResponse.json();
            
            // 4. Store the fetched data in the cache with the user-specific key.
            setCache(CACHE_KEY, teamData);
            
            return NextResponse.json(teamData);
        } else {
            const errorText = await ctfdResponse.text();
            return NextResponse.json(
                { error: 'Failed to fetch team data from CTFd.', details: errorText },
                { status: ctfdResponse.status }
            );
        }
    } catch (error) {
        console.error('Proxy Error for /api/ctf/team:', error);
        return NextResponse.json({ error: 'Could not reach CTFd backend.' }, { status: 502 });
    }
}
import { NextResponse } from 'next/server';
import { getCache, setCache } from '@/lib/apiCache'; // 1. Import the cache functions

const CACHE_TTL_MS = 60 * 1000; // Cache this authentication check for 1 minute

export async function GET(request: Request) {
    const baseUrl = process.env.CTFD_BASE_URL;
    if (!baseUrl) {
        return NextResponse.json({ error: 'Server configuration error.' }, { status: 500 });
    }

    const cookie = request.headers.get('cookie');
    if (!cookie) {
        return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    // 2. Create a unique cache key for this user's session.
    const sessionValue = cookie.split(';').find(c => c.trim().startsWith('session=')) || 'default-session';
    const CACHE_KEY = `me-${sessionValue}`;

    // 3. Check the cache using the unique key.
    const cachedData = getCache(CACHE_KEY, CACHE_TTL_MS);
    if (cachedData) {
        return NextResponse.json(cachedData);
    }

    // --- If not in cache, proceed to fetch ---
    try {
        const ctfdResponse = await fetch(`${baseUrl}/api/v1/users/me`, {
            headers: { cookie },
            redirect: 'manual',
        });

        let responsePayload;
        if (ctfdResponse.ok) {
            const data = await ctfdResponse.json();
            responsePayload = { authenticated: true, user: data.data };
        } else {
            responsePayload = { authenticated: false };
        }
        
        // 4. Store the final response payload in the cache.
        setCache(CACHE_KEY, responsePayload);

        // Return the payload, respecting the status code from the original response
        return NextResponse.json(responsePayload, { status: ctfdResponse.ok ? 200 : 401 });

    } catch (error) {
        console.error('Error in /api/ctf/me:', error);
        return NextResponse.json({ authenticated: false, error: 'Internal server error' }, { status: 500 });
    }
}

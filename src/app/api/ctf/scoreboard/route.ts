import { NextResponse } from 'next/server';
import { getCache, setCache } from '@/lib/apiCache'; // 1. Import the new cache functions

// Define a unique key for this endpoint and a "Time to Live" (TTL) for the cache.
const CACHE_KEY = 'scoreboard';
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export async function GET() {
    // 2. Check the central cache first.
    const cachedData = getCache(CACHE_KEY, CACHE_TTL_MS);
    if (cachedData) {
        // If we find fresh data in the cache, return it immediately.
        return NextResponse.json(cachedData);
    }

    // --- If not in cache, proceed to fetch from the CTFd backend ---
    const baseUrl = process.env.CTFD_BASE_URL;
    try {
        const response = await fetch(`${baseUrl}/api/v1/scoreboard`);
        if (!response.ok) {
            throw new Error('Failed to fetch scoreboard from CTFd');
        }
        const freshData = await response.json();

        // 3. Store the newly fetched data in our central cache.
        setCache(CACHE_KEY, freshData);

        return NextResponse.json(freshData);
    } catch (error) {
        console.error("Scoreboard API Error:", error);
        return NextResponse.json({ error: 'Could not fetch scoreboard.' }, { status: 502 });
    }
}
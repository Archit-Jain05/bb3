// src/app/api/ctf/scoreboard/route.ts

import { NextResponse } from 'next/server';

const cache = {
    data: null as any, 
    lastFetch: 0,
};

const CACHE_DURATION_MS = 10 * 60 * 1000;

export async function GET() {
    const now = Date.now();

    // 1. Check if the cache is still fresh
    if (cache.data && (now - cache.lastFetch < CACHE_DURATION_MS)) {
        return NextResponse.json(cache.data); // Return cached data
    }

    const baseUrl = process.env.CTFD_BASE_URL;
    try {
        const response = await fetch(`${baseUrl}/api/v1/scoreboard`);
        if (!response.ok) {
            throw new Error('Failed to fetch scoreboard from CTFd');
        }
        const freshData = await response.json();

        cache.data = freshData;
        cache.lastFetch = now;

        return NextResponse.json(freshData);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Could not fetch scoreboard.' }, { status: 502 });
    }
}
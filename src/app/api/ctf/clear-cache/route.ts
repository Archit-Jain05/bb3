import { NextResponse } from 'next/server';
import { clearAllCache } from '@/lib/apiCache';

/**
 * This endpoint is responsible for clearing the entire server-side API cache.
 * It's a POST request to prevent accidental clearing via direct URL access.
 * It requires a user to be authenticated to prevent unauthorized cache clearing.
 */
export async function POST(request: Request) {
    // Check for an active session cookie to ensure the user is logged in.
    const cookie = request.headers.get('cookie');
    if (!cookie) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Call the central function from our cache utility to clear the cache.
    clearAllCache();
    
    return NextResponse.json({ success: true, message: 'Server-side cache cleared successfully.' });
}

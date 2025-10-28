import { NextResponse } from 'next/server';

// Keep this line
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const baseUrl = process.env.CTFD_BASE_URL;
  if (!baseUrl) {
    return NextResponse.json({ error: 'Server configuration error: CTFD_BASE_URL missing.' }, { status: 500 });
  }

  // Get the cookie from the request header
  const cookie = request.headers.get('cookie');

  // Prepare headers
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (cookie) {
    headers['Cookie'] = cookie;
  }

  try {
    // Always fetch directly from CTFd
    const response = await fetch(`${baseUrl}/api/v1/challenges`, {
      method: 'GET',
      headers: headers,
      cache: 'no-store', // Keep this to bypass Next.js fetch cache too
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Backend error' }));
      return NextResponse.json(errorData, { status: response.status });
    }

    const freshData = await response.json();

    // --- REMOVE CACHE SET ---
    // setCache(CACHE_KEY, freshData);
    // --- END REMOVED CACHE SET ---

    // Return the fresh data
    return NextResponse.json(freshData);

  } catch (err) {
    console.error('Proxy Error (challenges):', err);
    return NextResponse.json({ error: 'Could not reach CTFd backend.' }, { status: 502 });
  }
}
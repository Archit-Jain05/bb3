import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const baseUrl = process.env.CTFD_BASE_URL;
  if (!baseUrl) {
    return NextResponse.json({ error: 'CTFD_BASE_URL missing.' }, { status: 500 });
  }

  const cookie = request.headers.get('cookie');
  if (!cookie || !cookie.includes('session=')) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const { challenge_id, submission } = await request.json();

    if (!challenge_id || typeof submission !== 'string') {
      return NextResponse.json({ error: 'Missing challenge_id or submission.' }, { status: 400 });
    }

    // 1️⃣ Fetch the CTFd /challenges page to get nonce
    const nonceResponse = await fetch(`${baseUrl}/challenges`, {
      headers: { 'Cookie': cookie },
      cache: 'no-store',
    });

    const html = await nonceResponse.text();

    const nonceMatch = html.match(/csrfNonce['"]?\s*:\s*["']([0-9a-fA-F]+)["']/);
    const nonce = nonceMatch ? nonceMatch[1] : null;

    if (!nonce) {
    console.error('Nonce not found. Snippet:', html.slice(0, 300));
    throw new Error("Could not find nonce on CTFd page for submission.");
    }


    // 2️⃣ Submit the flag with CSRF token
    const response = await fetch(`${baseUrl}/api/v1/challenges/attempt`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "CSRF-Token": nonce,
        "Cookie": cookie
      },
      body: JSON.stringify({ challenge_id, submission }),
    });

    const data = await response.json();

    if (data.message && data.message.includes('Invalid CSRF token')) {
      console.error('CTFd rejected submission due to invalid nonce.');
      return NextResponse.json({ error: 'Invalid CSRF token. Try again.' }, { status: 403 });
    }

    return NextResponse.json(data, { status: response.status });

  } catch (err) {
    console.error('Proxy Error (submit):', err);
    return NextResponse.json({ error: 'Submission failed. Check logs.' }, { status: 502 });
  }
}

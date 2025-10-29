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
    // 1. Get the hint_id from the client
    const { hint_id } = await request.json();
    if (!hint_id) {
      return NextResponse.json({ error: 'Missing hint_id.' }, { status: 400 });
    }

    // 2. Fetch the CSRF nonce
    const nonceResponse = await fetch(`${baseUrl}/challenges`, {
      headers: { Cookie: cookie },
      cache: 'no-store',
    });
    const html = await nonceResponse.text();
    const nonceMatch = html.match(/csrfNonce['"]?\s*:\s*["']([0-9a-fA-F]+)["']/);
    const nonce = nonceMatch ? nonceMatch[1] : null;

    if (!nonce) {
      console.error('Nonce not found. Snippet:', html.slice(0, 300));
      throw new Error("Could not find nonce for hint redeem.");
    }

    // 3. Call the NEW endpoint with the NEW body
    const res = await fetch(`${baseUrl}/api/v1/unlocks`, { // <-- ❗️ UPDATED ENDPOINT
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "CSRF-Token": nonce,
        "Cookie": cookie
      },
      body: JSON.stringify({ // <-- ❗️ UPDATED BODY
        target: hint_id,
        type: "hints"
      })
    });

    // 4. Handle the response from CTFd
    const text = await res.text();
    try {
      const data = JSON.parse(text);
      // Check for the 'success' key from the response you provided
      if (data.success) {
        return NextResponse.json(data, { status: res.status });
      } else {
        return NextResponse.json(data, { status: 400 }); // Pass on the error
      }
    } catch {
      // This happens if the session is expired and CTFd returns HTML
      return NextResponse.json(
        { error: "CTFd returned HTML instead of JSON (likely expired session)" },
        { status: 500 }
      );
    }

  } catch (err) {
    console.error("Proxy Error (redeem):", err);
    return NextResponse.json({ error: "Hint redeem failed." }, { status: 502 });
  }
}
import { NextResponse } from 'next/server';

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params; // ✅ Must await
  const challengeId = id;

  const baseUrl = process.env.CTFD_BASE_URL;
  if (!baseUrl) {
    return NextResponse.json({ error: 'Server configuration error: CTFD_BASE_URL missing.' }, { status: 500 });
  }

  const cookie = request.headers.get('cookie');
  const headers: HeadersInit = { 'Content-Type': 'application/json' };
  if (cookie) headers['Cookie'] = cookie;

  try {
    const response = await fetch(`${baseUrl}/api/v1/challenges/${challengeId}`, {
      method: 'GET',
      headers,
      cache: 'no-store',
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Backend error' }));
      console.error(`Error fetching challenge ${challengeId} from CTFd:`, response.status, errorData);
      return NextResponse.json(errorData, { status: response.status });
    }

    const challengeDetails = await response.json();
    return NextResponse.json(challengeDetails);

  } catch (err) {
    console.error(`Proxy Error fetching challenge ${challengeId}:`, err);
    return NextResponse.json({ error: 'Could not reach CTFd backend.' }, { status: 502 });
  }
}

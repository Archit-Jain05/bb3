import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const baseUrl = process.env.CTFD_BASE_URL;
    if (!baseUrl) {
        return NextResponse.json(
            { error: 'Server configuration error: CTFD_BASE_URL is not set.' },
            { status: 500 }
        );
    }

    // 1. Get the session cookie from the incoming request from the client.
    const cookie = request.headers.get('cookie');
    if (!cookie) {
        // If there's no cookie, the user is not logged in.
        return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    try {
        // 2. Forward the request to the CTFd '/api/v1/teams/me' endpoint,
        //    passing along the user's cookie to authenticate the request.
        const ctfdResponse = await fetch(`${baseUrl}/api/v1/teams/me`, {
            headers: {
                // This is the crucial part that authenticates the user with CTFd
                cookie,
            },
            // It's good practice to prevent automatic redirects
            redirect: 'manual',
        });

        // 3. Handle the response from CTFd.
        if (ctfdResponse.ok) {
            const teamData = await ctfdResponse.json();
            return NextResponse.json(teamData);
        } else {
            // This can happen if the session cookie is invalid or expired.
            const errorText = await ctfdResponse.text();
            return NextResponse.json(
                { error: 'Failed to fetch team data from CTFd.', details: errorText },
                { status: ctfdResponse.status }
            );
        }
    } catch (error) {
        console.error('Proxy Error for /api/ctf/team:', error);
        return NextResponse.json(
            { error: 'Could not reach CTFd backend.' },
            { status: 502 } // 502 Bad Gateway is appropriate for proxy failures.
        );
    }
}
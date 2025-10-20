import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const baseUrl = process.env.CTFD_BASE_URL;
    if (!baseUrl) {
        return NextResponse.json(
            { error: 'Server configuration error.' },
            { status: 500 }
        );
    }

    const cookie = request.headers.get('cookie');

    if (!cookie) {
        return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    try {
        const ctfdResponse = await fetch(`${baseUrl}/api/v1/users/me`, {
            headers: { cookie },
            redirect: 'manual', 
        });

        if (ctfdResponse.ok) {
            const data = await ctfdResponse.json();
            return NextResponse.json({ authenticated: true, user: data.data });
        }
        
        return NextResponse.json({ authenticated: false }, { status: 401 });

    } catch (error) {
        console.error('Error in /api/ctf/me:', error);
        return NextResponse.json({ authenticated: false, error: 'Internal server error' }, { status: 500 });
    }
}
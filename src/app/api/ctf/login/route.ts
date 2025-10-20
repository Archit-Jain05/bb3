// src/app/api/ctf/login/route.ts

import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio'; // You'll need to install cheerio: npm install cheerio

export async function POST(request: Request) {
    const baseUrl = process.env.CTFD_BASE_URL;
    if (!baseUrl) {
        return NextResponse.json(
            { error: 'Server configuration error: CTFD_BASE_URL missing.' },
            { status: 500 }
        );
    }

    try {
        const { name, password } = await request.json();

        // Step 1: Get the login page to acquire a session and CSRF token (nonce)
        const initialResponse = await fetch(`${baseUrl}/login`);
        const initialHtml = await initialResponse.text();
        const initialCookies = initialResponse.headers.get('set-cookie') || '';

        // Use cheerio to parse the HTML and find the nonce
        const $ = cheerio.load(initialHtml);
        const rawNonce = $('input[name="nonce"]').val();
        const nonce = Array.isArray(rawNonce) ? rawNonce[0] : rawNonce;

        if (!nonce) {
            return NextResponse.json({ error: 'Could not retrieve CSRF token from CTFd.' }, { status: 500 });
        }

        // Step 2: Send the actual login request with the nonce and initial session cookie
        const formData = new URLSearchParams();
        formData.append('name', name);
        formData.append('password', password);
        formData.append('nonce', nonce);
        formData.append('_submit', 'Submit');

        const ctfdResponse = await fetch(`${baseUrl}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'Cookie': initialCookies.split(';')[0], // Use the session from the first request
            },
            body: formData.toString(),
            redirect: 'manual', // Important: Do not follow redirects
        });
        
        // CTFd returns the final session cookie on this response
        const setCookieHeader = ctfdResponse.headers.get('set-cookie');
        
        if (!setCookieHeader || !setCookieHeader.includes('session=')) {
            return NextResponse.json({ error: 'Login failed. Invalid credentials or CTFd error.' }, { status: 401 });
        }
        
        const sessionCookie = setCookieHeader.split(';')[0]; // e.g., "session=..."

        // Success: Create our own response and attach the clean cookie
        const response = NextResponse.json({ success: true });
        response.headers.append(
            'Set-Cookie',
            `${sessionCookie}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=36000`
        );

        return response;
    } catch (err) {
        console.error('Proxy Error:', err);
        return NextResponse.json({ error: 'Could not reach CTFd backend.' }, { status: 502 });
    }
}
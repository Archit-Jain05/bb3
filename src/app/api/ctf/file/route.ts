import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const filePath = searchParams.get('path');

  if (!filePath) {
    return new NextResponse('Missing file path', { status: 400 });
  }

  const backendBase = process.env.CTFD_BASE_URL;  // NOT PUBLIC
  const url = backendBase + filePath;

  // Forward cookies / JWT if needed
  const res = await fetch(url, {
    headers: {
      'CF-Token': process.env.CTFD_API_KEY || '',
    },
  });

  if (!res.ok) {
    return new NextResponse('Failed to fetch file', { status: res.status });
  }

  const blob = await res.arrayBuffer();
  return new NextResponse(blob, {
    headers: {
      'Content-Type': res.headers.get('content-type') || 'application/octet-stream',
      'Content-Disposition': 'attachment',
    },
  });
}

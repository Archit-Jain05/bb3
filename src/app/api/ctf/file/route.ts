import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const filePath = searchParams.get("path");

  if (!filePath) {
    return new NextResponse("Missing file path", { status: 400 });
  }

  const backendBase = process.env.CTFD_BASE_URL;
  const url = backendBase + filePath;

  const res = await fetch(url, {
    headers: { "CF-Token": process.env.CTFD_API_KEY || "" },
  });

  if (!res.ok) {
    return new NextResponse("Failed to fetch file", { status: res.status });
  }

  const cleanPath = filePath.split("?")[0];
  const filename = cleanPath.split("/").pop() || "download.zip";

  return new NextResponse(res.body, {
    headers: {
      "Content-Type": res.headers.get("content-type") || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

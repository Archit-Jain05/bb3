"use client";
import { useSearchParams } from "next/navigation";

export default function NotFoundPage() {
  const params = useSearchParams();
  const error = params?.get("error");

  return (
    <div style={{ padding: 40 }}>
      <h1>404 | Page Not Found</h1>
      {error && <p>Error: {error}</p>}
    </div>
  );
}

import { Suspense } from "react";
import { connection } from "next/server";

const API_TIMEOUT_MS = 3000;

async function getApiStatus(): Promise<string | null> {
  // Wait for a real request so this never runs during prerendering.
  await connection();
  try {
    const baseUrl = process.env.API_URL;
    if (!baseUrl) return null;
    const res = await fetch(new URL("/health", baseUrl), {
      cache: "no-store",
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const body: unknown = await res.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "status" in body &&
      typeof body.status === "string"
    ) {
      return body.status;
    }
    return null;
  } catch {
    return null;
  }
}

async function ApiStatus() {
  const status = await getApiStatus();
  return <p>API status: {status ?? "unreachable"}</p>;
}

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">
        AI Accessibility Auditor
      </h1>
      <p className="max-w-md text-lg text-zinc-600 dark:text-zinc-400">
        Paste a URL, get a plain-English accessibility report. Coming soon.
      </p>
      <Suspense fallback={<p>API status: checking...</p>}>
        <ApiStatus />
      </Suspense>
    </main>
  );
}

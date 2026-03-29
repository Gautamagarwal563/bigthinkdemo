"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleScrape() {
    if (!url.trim()) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Pass data via sessionStorage to avoid URL length limits
      sessionStorage.setItem("listing", JSON.stringify(data.listing));
      sessionStorage.setItem("suggestions", JSON.stringify(data.suggestions));
      router.push("/listing");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-4">
      <div className="max-w-2xl w-full space-y-10">
        {/* Hero */}
        <div className="text-center space-y-4">
          <div className="inline-block bg-zinc-900 border border-zinc-700 text-zinc-400 text-xs px-3 py-1 rounded-full mb-2">
            Powered by World Labs · Claude · Tavus
          </div>
          <h1 className="text-6xl font-bold tracking-tight">Renovate Before<br />You Buy</h1>
          <p className="text-zinc-400 text-xl max-w-lg mx-auto">
            Paste any Zillow or Redfin listing. Walk through it — renovated, redesigned, reimagined.
          </p>
        </div>

        {/* Input */}
        <div className="space-y-4">
          <div className="flex gap-3">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleScrape()}
              placeholder="https://www.zillow.com/homedetails/..."
              className="flex-1 bg-zinc-900 border border-zinc-700 rounded-xl px-5 py-4 text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-400 text-lg"
              disabled={loading}
            />
            <button
              onClick={handleScrape}
              disabled={loading || !url.trim()}
              className="bg-white text-black font-semibold px-8 py-4 rounded-xl text-lg transition-all hover:bg-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              {loading ? "Analyzing..." : "Visualize →"}
            </button>
          </div>

          {error && (
            <p className="text-red-400 text-sm text-center">{error}</p>
          )}

          {loading && (
            <div className="text-center space-y-2 py-4">
              <div className="flex justify-center gap-1">
                {["Scraping listing", "Analyzing property", "Generating suggestions"].map((step, i) => (
                  <span key={i} className="text-zinc-500 text-sm animate-pulse" style={{ animationDelay: `${i * 0.3}s` }}>
                    {step}{i < 2 ? " →" : ""}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Example URLs */}
        <div className="text-center">
          <p className="text-zinc-600 text-sm">Works with Zillow · Redfin · Realtor.com</p>
        </div>
      </div>
    </main>
  );
}

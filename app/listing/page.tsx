"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getWorldUrl } from "@/lib/marble";

interface Suggestion {
  style: string;
  reason: string;
}

interface Listing {
  address: string;
  price: string;
  beds: string;
  baths: string;
  sqft: string;
  description: string;
  images: string[];
}

export default function ListingPage() {
  const router = useRouter();
  const [listing, setListing] = useState<Listing | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<Suggestion | null>(null);
  const [worldId, setWorldId] = useState<string | null>(null);
  const [panoUrl, setPanoUrl] = useState<string | null>(null);
  const [marbleUrl, setMarbleUrl] = useState<string | null>(null);
  const [worldLoading, setWorldLoading] = useState(false);
  const [worldPrompt, setWorldPrompt] = useState("");
  const [shareToken, setShareToken] = useState("");
  const [copied, setCopied] = useState(false);
  const [tavusUrl, setTavusUrl] = useState<string | null>(null);
  const [tavusLoading, setTavusLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"original" | "renovated">("renovated");

  useEffect(() => {
    const rawListing = sessionStorage.getItem("listing");
    const rawSuggestions = sessionStorage.getItem("suggestions");
    if (!rawListing) { router.push("/"); return; }
    const l = JSON.parse(rawListing);
    const s = JSON.parse(rawSuggestions || "[]");
    setListing(l);
    setSuggestions(s);
    if (l.images?.length > 0) setSelectedImage(l.images[0]);
  }, [router]);

  async function generateWorld(style: Suggestion) {
    setWorldLoading(true);
    setWorldId(null);
    setPanoUrl(null);
    setTavusUrl(null);
    setSelectedStyle(style);
    try {
      const res = await fetch("/api/renovate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          style: style.style,
          listingContext: listing?.description,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setWorldId(data.worldId);
      setPanoUrl(data.panoUrl);
      setMarbleUrl(data.marbleUrl);
      setShareToken(data.shareToken);
      setWorldPrompt(data.prompt);
      setActiveTab("renovated");
    } catch (err) {
      console.error(err);
    } finally {
      setWorldLoading(false);
    }
  }

  async function startTour() {
    if (!selectedStyle || !listing) return;
    setTavusLoading(true);
    try {
      const res = await fetch("/api/tavus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ style: selectedStyle.style, listing }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setTavusUrl(data.conversationUrl);
    } catch (err) {
      console.error(err);
    } finally {
      setTavusLoading(false);
    }
  }

  function copyShare() {
    const url = `${window.location.origin}/world/${worldId}?share=${shareToken}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (!listing) return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-zinc-500 text-lg">Loading...</div>
    </div>
  );

  return (
    <main className="min-h-screen bg-black text-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
        <button onClick={() => router.push("/")} className="text-xl font-bold tracking-tight hover:text-zinc-300">
          ← RenoView
        </button>
        <div className="text-zinc-400 text-sm">{listing.address}</div>
        {worldId && (
          <button onClick={copyShare} className="bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded-lg text-sm transition-colors">
            {copied ? "Copied!" : "Share World"}
          </button>
        )}
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left panel */}
        <aside className="w-80 border-r border-zinc-800 flex flex-col overflow-y-auto">
          <div className="p-4 border-b border-zinc-800">
            <div className="text-2xl font-bold text-green-400">{listing.price}</div>
            <div className="text-zinc-400 text-sm mt-1">{listing.address}</div>
            <div className="flex gap-4 mt-2 text-sm text-zinc-300">
              <span>🛏 {listing.beds}</span>
              <span>🚿 {listing.baths}</span>
              {listing.sqft && <span>📐 {listing.sqft}</span>}
            </div>
          </div>

          <div className="p-4 border-b border-zinc-800">
            <h2 className="text-xs uppercase tracking-widest text-zinc-500 mb-3">Select a Room</h2>
            <div className="grid grid-cols-2 gap-2">
              {listing.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(img)}
                  className={`relative rounded-lg overflow-hidden aspect-video border-2 transition-all ${
                    selectedImage === img ? "border-white" : "border-transparent hover:border-zinc-600"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt={`Room ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div className="p-4">
            <h2 className="text-xs uppercase tracking-widest text-zinc-500 mb-3">AI Renovation Styles</h2>
            <div className="space-y-2">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => generateWorld(s)}
                  disabled={worldLoading}
                  className={`w-full text-left p-3 rounded-xl border transition-all disabled:opacity-40 ${
                    selectedStyle?.style === s.style
                      ? "bg-white text-black border-white"
                      : "bg-zinc-900 border-zinc-700 hover:border-zinc-500"
                  }`}
                >
                  <div className="font-semibold text-sm">{s.style}</div>
                  <div className={`text-xs mt-0.5 ${selectedStyle?.style === s.style ? "text-zinc-600" : "text-zinc-500"}`}>
                    {s.reason}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main viewer */}
        <div className="flex-1 flex flex-col">
          {selectedImage && (
            <div className="flex border-b border-zinc-800 px-4">
              <button
                onClick={() => setActiveTab("original")}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === "original" ? "border-white text-white" : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                Original Photo
              </button>
              <button
                onClick={() => setActiveTab("renovated")}
                disabled={!worldId && !worldLoading}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors disabled:opacity-30 ${
                  activeTab === "renovated" ? "border-white text-white" : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {worldLoading ? "Generating 3D World..." : "Renovated 3D World"}
              </button>
            </div>
          )}

          <div className="flex-1 relative">
            {/* Original photo */}
            {activeTab === "original" && selectedImage && (
              <div className="absolute inset-0 flex items-center justify-center bg-zinc-950 p-8">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={selectedImage} alt="Original room" className="max-w-full max-h-full rounded-2xl object-contain" />
              </div>
            )}

            {/* Renovated world */}
            {activeTab === "renovated" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                {worldLoading && (
                  <div className="flex flex-col items-center gap-4 text-center p-8">
                    <div className="text-5xl animate-pulse">🏗️</div>
                    <p className="text-zinc-300 text-lg font-medium">Building your renovated world...</p>
                    <p className="text-zinc-500 text-sm">World Labs is generating your 3D environment (~5 min)</p>
                    {worldPrompt && (
                      <p className="text-zinc-600 text-sm max-w-md italic">"{worldPrompt}"</p>
                    )}
                  </div>
                )}

                {worldId && !worldLoading && (
                  <div className="absolute inset-0 flex flex-col">
                    {panoUrl ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={panoUrl} alt="AI Renovated World" className="w-full h-full object-cover" />
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
                          <p className="text-white font-semibold text-xl">{selectedStyle?.style} Renovation</p>
                          <p className="text-zinc-300 text-sm mt-1">AI-generated 3D world · Powered by World Labs</p>
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-8">
                        <div className="text-6xl">✅</div>
                        <p className="text-white text-xl font-semibold">{selectedStyle?.style} world generated</p>
                        <p className="text-zinc-400 text-sm max-w-sm">{worldPrompt}</p>
                      </div>
                    )}
                  </div>
                )}

                {!worldId && !worldLoading && (
                  <div className="flex flex-col items-center gap-4 text-center p-8">
                    <div className="text-6xl">🏠</div>
                    <p className="text-zinc-400 text-lg">Select a renovation style to generate your 3D world</p>
                    <p className="text-zinc-600 text-sm">Claude will design it · World Labs will build it · Tavus will tour it</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Tavus strip */}
          {worldId && !worldLoading && (
            <div className="border-t border-zinc-800 p-4 flex items-center gap-4">
              {tavusUrl ? (
                <iframe
                  src={tavusUrl}
                  className="w-48 h-32 rounded-xl flex-shrink-0"
                  allow="camera; microphone"
                  title="AI Agent"
                />
              ) : (
                <button
                  onClick={startTour}
                  disabled={tavusLoading}
                  className="bg-zinc-900 border border-zinc-700 hover:border-zinc-400 rounded-xl px-5 py-3 text-sm transition-all disabled:opacity-40 flex-shrink-0"
                >
                  {tavusLoading ? "Loading guide..." : "🎙️ Start AI Agent Tour"}
                </button>
              )}
              <div>
                <p className="text-sm font-medium">
                  {selectedStyle?.style} Renovation
                  {selectedStyle && <span className="text-zinc-500 font-normal"> · {selectedStyle.reason}</span>}
                </p>
                {worldPrompt && <p className="text-xs text-zinc-600 mt-1 italic">"{worldPrompt}"</p>}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

"use client";

import { useState, useEffect } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { getWorldUrl } from "@/lib/marble";

const STYLES = [
  { label: "Modern", emoji: "🏙️" },
  { label: "Minimalist", emoji: "⬜" },
  { label: "Cozy", emoji: "🕯️" },
  { label: "Industrial", emoji: "🔩" },
  { label: "Scandinavian", emoji: "🌿" },
  { label: "Luxury", emoji: "✨" },
];

export default function WorldPage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const shareToken = searchParams.get("share");

  const [worldId, setWorldId] = useState(id);
  const [activeStyle, setActiveStyle] = useState("Original");
  const [loading, setLoading] = useState(false);
  const [tavusUrl, setTavusUrl] = useState<string | null>(null);
  const [tavusLoading, setTavusLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [generatedPrompt, setGeneratedPrompt] = useState("");

  const embedUrl = getWorldUrl(worldId);

  async function applyStyle(style: string) {
    setLoading(true);
    setActiveStyle(style);
    setTavusUrl(null);
    try {
      const res = await fetch("/api/renovate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ style }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setWorldId(data.worldId);
      setGeneratedPrompt(data.prompt);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function startTavusTour() {
    setTavusLoading(true);
    try {
      const res = await fetch("/api/tavus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ style: activeStyle }),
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

  function copyShareLink() {
    const url = `${window.location.origin}/world/${worldId}?share=${shareToken}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <main className="min-h-screen bg-black text-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
        <a href="/" className="text-xl font-bold tracking-tight">RoomLens</a>
        <div className="flex items-center gap-3">
          <span className="text-zinc-400 text-sm">Style: <span className="text-white font-medium">{activeStyle}</span></span>
          <button
            onClick={copyShareLink}
            className="bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded-lg text-sm transition-colors"
          >
            {copied ? "Copied!" : "Share Link"}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* World viewer */}
        <div className="flex-1 relative">
          {loading && (
            <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-10">
              <div className="text-center space-y-3">
                <div className="text-4xl animate-spin">⚙️</div>
                <p className="text-zinc-300">Redesigning your world...</p>
                {generatedPrompt && (
                  <p className="text-zinc-500 text-sm max-w-xs mx-auto italic">{generatedPrompt}</p>
                )}
              </div>
            </div>
          )}
          <iframe
            key={worldId}
            src={embedUrl}
            className="w-full h-full"
            allow="fullscreen"
            title="3D World"
          />
        </div>

        {/* Sidebar */}
        <aside className="w-64 border-l border-zinc-800 flex flex-col p-4 gap-6 overflow-y-auto">
          {/* Style presets */}
          <div>
            <h2 className="text-xs uppercase tracking-widest text-zinc-500 mb-3">Redesign Style</h2>
            <div className="grid grid-cols-2 gap-2">
              {STYLES.map(({ label, emoji }) => (
                <button
                  key={label}
                  onClick={() => applyStyle(label)}
                  disabled={loading}
                  className={`flex flex-col items-center gap-1 p-3 rounded-xl text-sm transition-all border
                    ${activeStyle === label
                      ? "bg-white text-black border-white"
                      : "bg-zinc-900 border-zinc-700 hover:border-zinc-500"
                    } disabled:opacity-40`}
                >
                  <span className="text-xl">{emoji}</span>
                  <span className="font-medium">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* AI Tour Guide */}
          <div>
            <h2 className="text-xs uppercase tracking-widest text-zinc-500 mb-3">AI Tour Guide</h2>
            {tavusUrl ? (
              <iframe
                src={tavusUrl}
                className="w-full h-48 rounded-xl"
                allow="camera; microphone"
                title="Tavus Avatar"
              />
            ) : (
              <button
                onClick={startTavusTour}
                disabled={tavusLoading}
                className="w-full bg-zinc-900 border border-zinc-700 hover:border-zinc-400 rounded-xl p-4 text-sm transition-all disabled:opacity-40"
              >
                {tavusLoading ? "Loading guide..." : "🎙️ Start AI Tour"}
              </button>
            )}
          </div>

          {/* Prompt used */}
          {generatedPrompt && (
            <div>
              <h2 className="text-xs uppercase tracking-widest text-zinc-500 mb-2">Design Brief</h2>
              <p className="text-zinc-400 text-xs leading-relaxed italic">{generatedPrompt}</p>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}

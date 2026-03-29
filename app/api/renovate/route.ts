import { NextRequest, NextResponse } from "next/server";
import { generateWorldFromText } from "@/lib/marble";
import { generateRenovationPrompt } from "@/lib/claude";
import { saveWorld } from "@/lib/supabase";
import { randomUUID } from "crypto";

export async function POST(req: NextRequest) {
  try {
    const { style, listingContext } = await req.json();

    if (!style) {
      return NextResponse.json({ error: "Style is required" }, { status: 400 });
    }

    const prompt = await generateRenovationPrompt(style, listingContext);
    const raw = await generateWorldFromText(prompt);
    const { worldId, panoUrl, marbleUrl } = JSON.parse(raw);

    const shareToken = randomUUID().slice(0, 8);

    try {
      await saveWorld({ world_id: worldId, style, share_token: shareToken });
    } catch (dbErr) {
      console.error("Supabase save failed (non-fatal):", dbErr);
    }

    return NextResponse.json({ worldId, panoUrl, marbleUrl, shareToken, prompt });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : JSON.stringify(err);
    console.error("Renovate error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

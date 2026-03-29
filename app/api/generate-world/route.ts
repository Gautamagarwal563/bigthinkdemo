import { NextRequest, NextResponse } from "next/server";
import { generateWorldFromText } from "@/lib/marble";
import { saveWorld } from "@/lib/supabase";
import { randomUUID } from "crypto";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const textPrompt = formData.get("prompt") as string | null;

    if (!textPrompt) {
      return NextResponse.json({ error: "No prompt provided" }, { status: 400 });
    }

    const worldId = await generateWorldFromText(textPrompt);
    const shareToken = randomUUID().slice(0, 8);

    try {
      await saveWorld({ world_id: worldId, style: "original", share_token: shareToken });
    } catch (dbErr) {
      console.error("Supabase save failed (non-fatal):", dbErr);
    }

    return NextResponse.json({ worldId, shareToken });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : JSON.stringify(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

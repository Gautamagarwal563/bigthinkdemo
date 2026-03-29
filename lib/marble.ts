const MARBLE_BASE = "https://api.worldlabs.ai/marble/v1";

async function pollOperation(operationId: string, maxWaitMs = 600000): Promise<string> {
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    await new Promise((r) => setTimeout(r, 4000));

    const res = await fetch(`${MARBLE_BASE}/operations/${operationId}`, {
      headers: { "WLT-Api-Key": process.env.MARBLE_API_KEY! },
    });

    if (!res.ok) throw new Error(`Poll error: ${await res.text()}`);

    const data = await res.json();
    console.log(`[Marble poll] elapsed=${Math.round((Date.now()-start)/1000)}s done=${data.done} response=${JSON.stringify(data.response)}`);

    if (data.error) throw new Error(`Marble operation failed: ${JSON.stringify(data.error)}`);

    if (data.done) {
      if (!data.response) throw new Error(`Done but no response: ${JSON.stringify(data)}`);
      const r = data.response;
      const worldId = r.id || r.world_id || r.worldId || (typeof r === "string" ? r : null);
      if (!worldId) throw new Error(`No world ID in response: ${JSON.stringify(r)}`);

      // Fetch full world details
      const worldRes = await fetch(`${MARBLE_BASE}/worlds/${worldId}`, {
        headers: { "WLT-Api-Key": process.env.MARBLE_API_KEY! },
      });
      const worldData = worldRes.ok ? await worldRes.json() : r;

      // Make world public
      await fetch(`${MARBLE_BASE}/worlds/${worldId}`, {
        method: "PATCH",
        headers: { "WLT-Api-Key": process.env.MARBLE_API_KEY!, "Content-Type": "application/json" },
        body: JSON.stringify({ permission: { public: true, allow_id_access: true } }),
      });

      const panoUrl = worldData.thumbnail_url || worldData.assets?.imagery?.pano_url || null;
      const marbleUrl = worldData.world_marble_url || `https://marble.worldlabs.ai/world/${worldId}`;
      return JSON.stringify({ worldId, panoUrl, marbleUrl });
    }
  }
  throw new Error("Marble world generation timed out after 10 minutes");
}

export async function generateWorldFromText(prompt: string): Promise<string> {
  const res = await fetch(`${MARBLE_BASE}/worlds:generate`, {
    method: "POST",
    headers: {
      "WLT-Api-Key": process.env.MARBLE_API_KEY!,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      world_prompt: { type: "text", text_prompt: prompt },
      model: "Marble 0.1-mini",
      visibility: "public",
    }),
  });

  if (!res.ok) throw new Error(`Marble API error: ${await res.text()}`);

  const data = await res.json();
  const operationId = data.operation_id || data.id;
  if (!operationId) throw new Error(`No operation_id: ${JSON.stringify(data)}`);

  return pollOperation(operationId);
}

export function getWorldUrl(worldId: string) {
  return `https://marble.worldlabs.ai/world/${worldId}`;
}

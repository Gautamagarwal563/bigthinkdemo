import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function generateRenovationPrompt(
  style: string,
  listingContext?: string
): Promise<string> {
  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 300,
    messages: [
      {
        role: "user",
        content: `You are a world-class interior designer. Generate a vivid, detailed prompt for a 3D world generation AI to recreate a room in "${style}" style.
${listingContext ? `Property context: ${listingContext}` : ""}
The prompt should describe lighting, materials, colors, furniture style, and atmosphere.
Keep it under 100 words. Return only the prompt, no explanation.`,
      },
    ],
  });

  return (message.content[0] as { text: string }).text;
}

export async function generateRenovationSuggestions(
  listingData: { address: string; description: string; price: string }
): Promise<string[]> {
  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 400,
    messages: [
      {
        role: "user",
        content: `You are a real estate renovation expert. Based on this listing:
Address: ${listingData.address}
Price: ${listingData.price}
Description: ${listingData.description}

Suggest 4 high-ROI renovation styles that would increase the property's appeal.
Return ONLY a JSON array of objects with "style" (1-2 words) and "reason" (1 sentence).
Example: [{"style": "Modern", "reason": "Open floor plan would maximize the space."}]`,
      },
    ],
  });

  const text = (message.content[0] as { text: string }).text;
  try {
    const match = text.match(/\[[\s\S]*\]/);
    if (match) return JSON.parse(match[0]);
  } catch {}
  return [
    { style: "Modern", reason: "Clean lines maximize perceived space." },
    { style: "Luxury", reason: "Premium finishes justify higher asking price." },
    { style: "Minimalist", reason: "Decluttered look appeals to more buyers." },
    { style: "Cozy", reason: "Warm atmosphere increases emotional connection." },
  ] as unknown as string[];
}

export async function generateTourScript(
  style: string,
  listingData: { address: string; price: string; beds: string; baths: string }
): Promise<string> {
  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 250,
    messages: [
      {
        role: "user",
        content: `You are an enthusiastic AI real estate agent giving a 20-second virtual tour of a property redesigned in "${style}" style.
Property: ${listingData.address}, listed at ${listingData.price}, ${listingData.beds} beds / ${listingData.baths} baths.
Be specific about the design choices, highlight how this renovation would increase value, and invite them to explore.
Keep it under 80 words. Sound natural and excited.`,
      },
    ],
  });

  return (message.content[0] as { text: string }).text;
}

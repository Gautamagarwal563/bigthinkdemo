import { NextRequest, NextResponse } from "next/server";
import { scrapeListing } from "@/lib/firecrawl";
import { generateRenovationSuggestions } from "@/lib/claude";

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();

    if (!url || (!url.includes("zillow.com") && !url.includes("redfin.com") && !url.includes("realtor.com"))) {
      return NextResponse.json({ error: "Please provide a valid Zillow, Redfin, or Realtor.com URL" }, { status: 400 });
    }

    const listing = await scrapeListing(url);
    const suggestions = await generateRenovationSuggestions(listing);

    return NextResponse.json({ listing, suggestions });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to scrape listing";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

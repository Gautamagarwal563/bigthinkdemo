import FirecrawlApp from "@mendable/firecrawl-js";

export interface ListingData {
  address: string;
  price: string;
  beds: string;
  baths: string;
  sqft: string;
  description: string;
  images: string[];
}

export async function scrapeListing(url: string): Promise<ListingData> {
  const app = new FirecrawlApp({ apiKey: process.env.FIRECRAWL_API_KEY! });

  const result = await app.v1.scrapeUrl(url, {
    formats: ["extract"],
    extract: {
      prompt: `Extract the following from this real estate listing page and return as JSON:
- address: full property address
- price: listing price (e.g. "$450,000")
- beds: number of bedrooms
- baths: number of bathrooms
- sqft: square footage
- description: property description, max 200 words
- images: array of all room/interior photo URLs on the page (full URLs only, jpg/jpeg/png/webp)`,
    },
  });

  if (!result.success) {
    throw new Error("Failed to scrape listing");
  }

  const extracted = (result as { extract?: ListingData }).extract as ListingData || {};

  return {
    address: extracted.address || "Address not found",
    price: extracted.price || "Price not available",
    beds: extracted.beds || "—",
    baths: extracted.baths || "—",
    sqft: extracted.sqft || "—",
    description: extracted.description || "",
    images: (Array.isArray(extracted.images) ? extracted.images : [])
      .filter((img: string) =>
        typeof img === "string" &&
        img.startsWith("http") &&
        /\.(jpg|jpeg|png|webp)/i.test(img)
      )
      .slice(0, 8),
  };
}

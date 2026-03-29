import { NextRequest, NextResponse } from "next/server";
import { createTavusConversation } from "@/lib/tavus";
import { generateTourScript } from "@/lib/claude";

export async function POST(req: NextRequest) {
  try {
    const { style, listing } = await req.json();

    const script = await generateTourScript(style || "Modern", listing || {
      address: "this property",
      price: "market value",
      beds: "multiple",
      baths: "multiple",
    });

    const conversation = await createTavusConversation(script);

    return NextResponse.json({
      conversationUrl: conversation.conversation_url,
      conversationId: conversation.conversation_id,
      script,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

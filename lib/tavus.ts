const TAVUS_BASE = "https://tavusapi.com/v2";

export async function createTavusConversation(script: string) {
  const res = await fetch(`${TAVUS_BASE}/conversations`, {
    method: "POST",
    headers: {
      "x-api-key": process.env.TAVUS_API_KEY!,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      replica_id: "r9664272580d",
      conversation_name: "RoomLens Tour",
      conversational_context: script,
      properties: {
        max_call_duration: 60,
        enable_recording: false,
      },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Tavus API error: ${err}`);
  }

  return res.json();
}

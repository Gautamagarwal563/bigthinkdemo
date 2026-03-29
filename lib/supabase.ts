import { createClient } from "@supabase/supabase-js";

function getClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

export async function saveWorld(data: {
  world_id: string;
  style: string;
  share_token: string;
}) {
  const { error } = await getClient().from("worlds").insert(data);
  if (error) throw error;
}

export async function getWorldByShareToken(token: string) {
  const { data, error } = await getClient()
    .from("worlds")
    .select("*")
    .eq("share_token", token)
    .single();
  if (error) throw error;
  return data;
}

import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

/** Called daily by Vercel Cron (vercel.json), because Supabase pauses free projects that see no activity. */
export async function GET() {
  const { error } = await supabase.from("profile").select("id").limit(1);
  return Response.json({ ok: !error }, { status: error ? 503 : 200 });
}

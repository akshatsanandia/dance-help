import { getSupabase } from "@/lib/supabase/server";
import { serverError } from "@/lib/api-helpers";

export async function POST() {
  try {
    const supabase = await getSupabase();
    await supabase.auth.signOut();
    return Response.json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}

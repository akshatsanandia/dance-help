import { getSupabase } from "@/lib/supabase/server";
import { fail, serverError } from "@/lib/api-helpers";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? "").trim();
  const password = String(body?.password ?? "");
  if (!email || !password) return fail("Enter your email and password", 400);

  try {
    const supabase = await getSupabase();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return fail("Wrong email or password", 401);
    return Response.json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}

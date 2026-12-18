import { getSupabase } from "@/lib/supabase/server";
import { fail, serverError } from "@/lib/api-helpers";

const EXPIRED = "This link has expired or was already used. Go back to the login page and ask for a new one.";

// Turns the one-time code from the email link into a signed-in session.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const tokenHash = String(body?.tokenHash ?? "");
  const type = body?.type === "magiclink" ? "magiclink" : "email";
  if (!tokenHash || tokenHash.length > 500) return fail(EXPIRED, 400);

  try {
    const supabase = await getSupabase();
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (error) return fail(EXPIRED, 400);
    return Response.json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}

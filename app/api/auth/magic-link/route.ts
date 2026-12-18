import { getSupabase } from "@/lib/supabase/server";
import { fail, serverError } from "@/lib/api-helpers";

// Sends a sign-in link to an EXISTING teacher account. The answer is the same
// whether or not the email is registered, so nobody can use this to find out
// who has an account. Unknown emails simply receive nothing.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  if (!email || !email.includes("@") || email.length > 254) return fail("Enter your email address", 400);

  try {
    const supabase = await getSupabase();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false },
    });
    if (error && (error.status === 429 || /rate limit|too many|security purposes/i.test(error.message))) {
      return fail("Too many requests. Please wait a minute and try again.", 429);
    }
    return Response.json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}

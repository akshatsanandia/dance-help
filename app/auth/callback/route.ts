import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase/server";

// The link in Supabase's standard sign-in email ends up here with a one-time
// code. We swap the code for a login session. This only works in the browser
// that asked for the link, because that browser holds the matching secret.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const failed = NextResponse.redirect(new URL("/login?error=link", url.origin));
  if (!code) return failed;

  try {
    const supabase = await getSupabase();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return failed;
    return NextResponse.redirect(new URL("/", url.origin));
  } catch {
    return failed;
  }
}

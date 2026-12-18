import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Server-only. Builds a Supabase client that acts as the signed-in user,
// using the session stored in an HttpOnly cookie. Import only from API routes.
export async function getSupabase() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      "Missing SUPABASE_URL or SUPABASE_ANON_KEY (see .env.example)",
    );
  }
  const cookieStore = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        for (const { name, value, options } of list) {
          cookieStore.set(name, value, options);
        }
      },
    },
  });
}

// Every data route starts with this. No valid login means a 401 and no data.
export async function requireUser() {
  try {
    const supabase = await getSupabase();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      return { response: Response.json({ error: "Please sign in" }, { status: 401 }) };
    }
    return { supabase, user: data.user };
  } catch (e) {
    return { response: Response.json({ error: (e as Error).message }, { status: 500 }) };
  }
}

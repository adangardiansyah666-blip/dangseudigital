import { cache } from "react";
import { createServerClient as createSsrServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createAuthClient() {
  const cookieStore = await cookies();
  return createSsrServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Dipanggil dari Server Component; refresh cookie ditangani middleware.
          }
        },
      },
    },
  );
}

// Di-cache per request supaya getUser() hanya dipanggil 1x (bukan per query).
export const getAdminSession = cache(async () => {
  const supabase = await createAuthClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return data.user;
});

export async function requireAdmin() {
  const user = await getAdminSession();
  if (!user) throw new Error("Akses admin ditolak. Silakan login kembali.");
  return user;
}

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

// getSession() memvalidasi sesi dari cookie secara lokal tanpa round-trip ke server auth.
// Di-cache per request supaya tidak diulang di tiap fungsi baca.
export const getAdminSession = cache(async () => {
  const supabase = await createAuthClient();
  const { data } = await supabase.auth.getSession();
  return data.session?.user ?? null;
});

export async function requireAdmin() {
  const user = await getAdminSession();
  if (!user) throw new Error("Akses admin ditolak. Silakan login kembali.");
  return user;
}

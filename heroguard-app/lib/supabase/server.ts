import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { requireSupabaseEnv } from "./env";

/**
 * Cliente Supabase para Server Components, Route Handlers e Server Actions.
 * A sessão vive em cookies httpOnly; a renovação do token é feita no
 * `proxy.ts`, como recomenda o @supabase/ssr.
 */
export async function createSupabaseServerClient() {
  const { url, anonKey } = requireSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Component não pode escrever cookies; o proxy cobre esse
          // caso na próxima requisição.
        }
      },
    },
  });
}

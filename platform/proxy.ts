import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { readSupabaseEnv } from "@/lib/supabase/env";

/**
 * Renova a sessão do Supabase a cada navegação e mantém os cookies em sincronia
 * (padrão recomendado pelo @supabase/ssr para Server Components).
 * No Next 16 esta convenção se chama `proxy` (era `middleware`) e roda no
 * runtime Node.js — por isso as variáveis são lidas em runtime.
 * Sem as variáveis configuradas, apenas segue adiante.
 */
export async function proxy(request: NextRequest) {
  const { url, anonKey, configured } = readSupabaseEnv();

  if (!configured) {
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url as string, anonKey as string, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  await supabase.auth.getUser();

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt).*)"],
};

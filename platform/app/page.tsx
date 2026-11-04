import { readSupabaseEnv } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export default function PlatformHome() {
  const supabase = readSupabaseEnv();
  const database = Boolean(process.env.DATABASE_URL);

  return (
    <main className="page">
      <div className="card">
        <p className="eyebrow">HeroGuard · Plataforma</p>
        <h1>Esqueleto da aplicação</h1>
        <p>
          Esta é a base da plataforma de produto, separada da landing page. O
          runtime é Node (<code>next start</code>), com banco dedicado e
          autenticação pelo Supabase.
        </p>
        <ul>
          <li>
            Banco (Prisma): <code>{database ? "DATABASE_URL definida" : "DATABASE_URL ausente"}</code>
          </li>
          <li>
            Autenticação (Supabase):{" "}
            <code>{supabase.configured ? "variáveis configuradas" : "variáveis ausentes"}</code>
          </li>
          <li>
            Healthcheck: <a href="/api/health">/api/health</a>
          </li>
        </ul>
      </div>
    </main>
  );
}

import { prisma } from "@/lib/prisma";
import { readSupabaseEnv } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

type Check = { name: string; ok: boolean; detail?: string };

async function checkDatabase(): Promise<Check> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { name: "database", ok: true };
  } catch (error) {
    return {
      name: "database",
      ok: false,
      detail: error instanceof Error ? error.message : "erro desconhecido",
    };
  }
}

function checkSupabaseEnv(): Check {
  const { url, configured } = readSupabaseEnv();

  if (!configured) {
    return { name: "supabase", ok: false, detail: "SUPABASE_URL/SUPABASE_ANON_KEY ausentes" };
  }

  return { name: "supabase", ok: true, detail: url };
}

export async function GET() {
  const checks = await Promise.all([checkDatabase(), Promise.resolve(checkSupabaseEnv())]);
  const ok = checks.every((check) => check.ok);

  return Response.json(
    { ok, service: "heroguard-platform", checks },
    { status: ok ? 200 : 503, headers: { "cache-control": "no-store" } },
  );
}

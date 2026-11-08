/**
 * Configuração do Supabase lida em RUNTIME (variáveis do container), não no
 * build. Isso permite trocar projeto/chave só reiniciando o container — e usar
 * a mesma imagem em produção e no ambiente de teste.
 *
 * Aceita também os nomes NEXT_PUBLIC_* como fallback (compatibilidade).
 */
export function readSupabaseEnv() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  return { url, anonKey, configured: Boolean(url && anonKey) };
}

export function requireSupabaseEnv() {
  const { url, anonKey, configured } = readSupabaseEnv();

  if (!configured) {
    throw new Error(
      "Supabase não configurado: defina SUPABASE_URL e SUPABASE_ANON_KEY nas variáveis do container.",
    );
  }

  return { url: url as string, anonKey: anonKey as string };
}

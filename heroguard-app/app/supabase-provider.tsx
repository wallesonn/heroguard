"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createContext, useContext, useMemo, type ReactNode } from "react";

/**
 * O servidor lê as variáveis em runtime e as entrega aqui por props — assim a
 * chave não precisa existir no momento do build.
 */
const SupabaseBrowserContext = createContext<SupabaseClient | null>(null);

export function SupabaseBrowserProvider({
  url,
  anonKey,
  children,
}: {
  url?: string;
  anonKey?: string;
  children: ReactNode;
}) {
  const client = useMemo(
    () => (url && anonKey ? createBrowserClient(url, anonKey) : null),
    [url, anonKey],
  );

  return <SupabaseBrowserContext.Provider value={client}>{children}</SupabaseBrowserContext.Provider>;
}

/** Cliente Supabase no browser; `null` quando o Supabase não está configurado. */
export function useSupabaseBrowserClient() {
  return useContext(SupabaseBrowserContext);
}

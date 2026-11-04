import type { Metadata } from "next";
import { readSupabaseEnv } from "@/lib/supabase/env";
import { SupabaseBrowserProvider } from "./supabase-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "HeroGuard — Plataforma",
  description: "Área da plataforma HeroGuard para responsáveis.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Lido em runtime: o container pode receber as chaves do Supabase no deploy,
  // sem rebuild da imagem.
  const { url, anonKey } = readSupabaseEnv();

  return (
    <html lang="pt-BR">
      <body>
        <SupabaseBrowserProvider url={url} anonKey={anonKey}>
          {children}
        </SupabaseBrowserProvider>
      </body>
    </html>
  );
}

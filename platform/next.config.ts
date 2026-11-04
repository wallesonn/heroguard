import type { NextConfig } from "next";

// Plataforma HeroGuard — runtime Node (`next start`), ao contrário da landing,
// que é export estático.
//
// Não usamos `output: "standalone"` de propósito: a imagem precisa do Prisma
// CLI disponível em runtime para rodar `prisma migrate deploy` no start. Se no
// futuro as migrações forem para um job separado, dá para voltar ao standalone
// e reduzir a imagem.
const nextConfig: NextConfig = {
  poweredByHeader: false,
};

export default nextConfig;

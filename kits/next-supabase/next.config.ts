import type { NextConfig } from "next";

// Privé par défaut : X-Robots-Tag sur toutes les réponses, en plus de robots dans app/layout.tsx.
// Retirer seulement quand Lounes demande la mise en public (skill site-mise-en-ligne avant).
const config: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

export default config;

import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: SITE.nom, template: `%s · ${SITE.nom}` },
  description: "[Description du site en 120 à 160 caractères.]",
  // Privé par défaut : retirer seulement quand Lounes demande la mise en public (avec X-Robots-Tag de next.config.ts)
  robots: { index: false, follow: false },
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body className="flex min-h-dvh flex-col">
        <main className="mx-auto w-full max-w-3xl flex-1 p-4">{children}</main>
        <footer className="mx-auto flex w-full max-w-3xl flex-wrap gap-4 p-4 text-sm text-gray-400">
          <Link href="/mentions-legales">Mentions légales</Link>
          <Link href="/confidentialite">Confidentialité</Link>
          <Link href="/cgv">Conditions de vente</Link>
        </footer>
      </body>
    </html>
  );
}

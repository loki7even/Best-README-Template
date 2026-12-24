import type { ReactNode } from "react";
import { Lien } from "../lib/router";
import { NOM_SITE } from "../routes";

export function Cadre({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between p-4">
        <Lien vers="/" className="font-bold no-underline">
          {NOM_SITE}
        </Lien>
        <nav className="flex gap-4 text-sm">
          <Lien vers="/contact/">Contact</Lien>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 p-4">{children}</main>
      <footer className="mx-auto w-full max-w-3xl p-4 text-sm text-gray-400">
        <Lien vers="/mentions-legales/">Mentions légales</Lien>
      </footer>
    </div>
  );
}

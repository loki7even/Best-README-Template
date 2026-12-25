// Next.js 16 lance ce fichier avant chaque requête couverte par `matcher` (ex-middleware.ts).
// Il doit rester à la racine, à côté de app/ : ailleurs, il ne tourne jamais et Next.js ne dit rien.
import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Ni les fichiers statiques ni les images : la session n'y sert à rien
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif)$).*)"],
};

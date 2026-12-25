import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Mon espace", description: "Votre espace personnel __NOM__." };

export default async function Espace() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/connexion?suivant=/espace");
  // RLS : la requête ne renvoie que le profil de la personne connectée
  const { data: profil } = await supabase.from("profiles").select("display_name").eq("id", data.claims.sub).maybeSingle();
  return (
    <section className="space-y-4 py-8">
      <h1 className="text-2xl font-bold">Bonjour {profil?.display_name ?? String(data.claims.email ?? "")}</h1>
      <form action="/auth/deconnexion" method="post">
        <button className="underline">Se déconnecter</button>
      </form>
    </section>
  );
}

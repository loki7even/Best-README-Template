import type { Metadata } from "next";
import { FormulaireConnexion } from "./formulaire";

export const metadata: Metadata = { title: "Connexion", description: "Connexion à votre espace __NOM__ par un lien reçu par e-mail, sans mot de passe." };

export default async function Connexion({ searchParams }: { searchParams: Promise<{ suivant?: string }> }) {
  const { suivant } = await searchParams;
  return (
    <section className="space-y-4 py-8">
      <h1 className="text-2xl font-bold">Connexion</h1>
      <p>Recevez un lien de connexion par e-mail, sans mot de passe.</p>
      <FormulaireConnexion suivant={suivant ?? "/espace"} />
    </section>
  );
}

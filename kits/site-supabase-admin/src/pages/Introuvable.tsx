import { Lien } from "../lib/router";

export function Introuvable() {
  return (
    <section className="space-y-4 py-8">
      <h1 className="text-2xl font-bold">Page introuvable</h1>
      <p>
        <Lien vers="/">Retour à l'accueil</Lien>
      </p>
    </section>
  );
}

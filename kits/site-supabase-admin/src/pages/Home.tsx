import { Lien } from "../lib/router";
import { NOM_SITE } from "../routes";

export function Home() {
  return (
    <section className="space-y-4 py-8">
      <h1 className="text-3xl font-bold">{NOM_SITE}</h1>
      <p>[Ce que propose le site, en une ou deux phrases. Le contenu modifiable par l'équipe se lit dans Supabase depuis /admin/.]</p>
      <p>
        <Lien vers="/contact/">Nous écrire</Lien>
      </p>
    </section>
  );
}

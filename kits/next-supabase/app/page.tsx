import Link from "next/link";
import { SITE } from "@/lib/site";

export default function Accueil() {
  return (
    <section className="space-y-4 py-8">
      <h1 className="text-3xl font-bold">{SITE.nom}</h1>
      <p>[Ce que propose le site, en une ou deux phrases.]</p>
      <p>
        <Link href="/connexion">Se connecter</Link>
      </p>
    </section>
  );
}

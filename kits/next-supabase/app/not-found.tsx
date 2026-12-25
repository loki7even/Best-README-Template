import Link from "next/link";

export default function Introuvable() {
  return (
    <section className="space-y-4 py-8">
      <h1 className="text-2xl font-bold">Page introuvable</h1>
      <p>
        <Link href="/">Retour à l'accueil</Link>
      </p>
    </section>
  );
}

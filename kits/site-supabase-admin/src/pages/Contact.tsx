import { useState, type FormEvent } from "react";
import { schemaContact } from "../lib/contact";
import { supabase } from "../lib/supabase";

type Etat = { statut: "repos" | "envoi" | "envoye" | "erreur"; message?: string };

export function Contact() {
  const [etat, setEtat] = useState<Etat>({ statut: "repos" });

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const lu = schemaContact.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!lu.success) return setEtat({ statut: "erreur", message: lu.error.issues[0]?.message });
    const sb = supabase();
    if (!sb) return setEtat({ statut: "erreur", message: "Formulaire pas encore relié : écrivez-nous par e-mail." });
    setEtat({ statut: "envoi" });
    // RLS : insertion permise à tous, lecture réservée aux administrateurs
    const { error } = await sb.from("contact_messages").insert({ name: lu.data.nom, email: lu.data.email, message: lu.data.message });
    setEtat(error ? { statut: "erreur", message: "L'envoi a échoué, réessayez dans une minute." } : { statut: "envoye", message: "Message envoyé, merci." });
  }

  return (
    <section className="space-y-4 py-8">
      <h1 className="text-2xl font-bold">Contact</h1>
      <form onSubmit={envoyer} className="flex max-w-md flex-col gap-3">
        <label className="flex flex-col gap-1">
          Nom
          <input name="nom" required maxLength={120} autoComplete="name" className="rounded border border-gray-600 bg-transparent p-2" />
        </label>
        <label className="flex flex-col gap-1">
          Adresse e-mail
          <input name="email" type="email" required autoComplete="email" className="rounded border border-gray-600 bg-transparent p-2" />
        </label>
        <label className="flex flex-col gap-1">
          Message
          <textarea name="message" required minLength={10} maxLength={5000} rows={6} className="rounded border border-gray-600 bg-transparent p-2" />
        </label>
        <button disabled={etat.statut === "envoi"} className="rounded bg-accent p-2 font-semibold text-black disabled:opacity-60">
          {etat.statut === "envoi" ? "Envoi…" : "Envoyer"}
        </button>
        {etat.message && (
          <p role="status" className={etat.statut === "erreur" ? "text-red-400" : "text-green-400"}>
            {etat.message}
          </p>
        )}
      </form>
    </section>
  );
}

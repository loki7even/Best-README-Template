// Espace d'administration : rendu dans le navigateur seulement, jamais pré-rendu.
// Connexion par lien magique ; l'accès aux données dépend de la table admins (RLS, fonction is_admin()).
import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

type Message = { id: string; name: string; email: string; message: string; created_at: string };

export function Admin() {
  const sb = supabase();
  const [session, setSession] = useState<Session | null>(null);
  const [pret, setPret] = useState(false);

  useEffect(() => {
    if (!sb) return setPret(true);
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setPret(true);
    });
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [sb]);

  return (
    <section className="space-y-4 py-8">
      <h1 className="text-2xl font-bold">Administration</h1>
      <noscript>L'administration demande JavaScript : activez-le dans votre navigateur pour vous connecter et voir les messages.</noscript>
      {!sb ? <p>Supabase n'est pas relié : remplir .env.local (voir .env.example).</p> : !pret ? <p>Chargement…</p> : session ? <Messages /> : <Connexion />}
    </section>
  );
}

function Connexion() {
  const [etat, setEtat] = useState<string | null>(null);
  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "");
    const { error } = await supabase()!.auth.signInWithOtp({ email, options: { emailRedirectTo: `${window.location.origin}/admin/`, shouldCreateUser: false } });
    setEtat(error ? "Envoi impossible : adresse inconnue ou trop de demandes." : "Lien envoyé : ouvrez l'e-mail sur cet appareil.");
  }
  return (
    <form onSubmit={envoyer} className="flex max-w-sm flex-col gap-3">
      <label className="flex flex-col gap-1">
        Adresse e-mail de l'équipe
        <input name="email" type="email" required autoComplete="email" className="rounded border border-gray-600 bg-transparent p-2" />
      </label>
      <button className="rounded bg-accent p-2 font-semibold text-black">Recevoir le lien</button>
      {etat && <p role="status">{etat}</p>}
    </form>
  );
}

function Messages() {
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  useEffect(() => {
    supabase()!
      .from("contact_messages")
      .select("id, name, email, message, created_at")
      .order("created_at", { ascending: false })
      .limit(100)
      .then(({ data, error }) => (error ? setErreur("Lecture refusée : ce compte n'est pas administrateur.") : setMessages(data)));
  }, []);
  if (erreur) return <p className="text-red-400">{erreur}</p>;
  if (!messages) return <p>Chargement…</p>;
  return (
    <div className="space-y-3">
      <button onClick={() => supabase()!.auth.signOut()} className="underline">
        Se déconnecter
      </button>
      {messages.length === 0 && <p>Aucun message.</p>}
      {messages.map((m) => (
        <article key={m.id} className="rounded border border-gray-700 p-3">
          <p className="text-sm text-gray-400">
            {new Date(m.created_at).toLocaleString("fr-FR")} · {m.name} · <a href={`mailto:${m.email}`}>{m.email}</a>
          </p>
          <p className="whitespace-pre-wrap">{m.message}</p>
        </article>
      ))}
    </div>
  );
}

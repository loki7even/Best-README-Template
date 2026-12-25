"use client";

import { useActionState } from "react";
import { envoyerLien, type EtatConnexion } from "./actions";

export function FormulaireConnexion({ suivant }: { suivant: string }) {
  const [etat, action, enCours] = useActionState<EtatConnexion, FormData>(envoyerLien, { statut: "repos" });
  return (
    <form action={action} className="flex max-w-sm flex-col gap-3">
      <input type="hidden" name="suivant" value={suivant} />
      <label className="flex flex-col gap-1">
        Adresse e-mail
        <input name="email" type="email" required autoComplete="email" className="rounded border border-gray-600 bg-transparent p-2" />
      </label>
      <button disabled={enCours} className="rounded bg-accent p-2 font-semibold text-black disabled:opacity-60">
        {enCours ? "Envoi…" : "Recevoir le lien"}
      </button>
      {etat.statut !== "repos" && (
        <p role="status" className={etat.statut === "erreur" ? "text-red-400" : "text-green-400"}>
          {etat.message}
        </p>
      )}
    </form>
  );
}

// Interface de paiement : le reste du site ne connaît pas Stripe. Changer de prestataire (SumUp, PayPal,
// CIB/Edahabia pour l'Algérie) = écrire une nouvelle implémentation, sans toucher aux pages.

export type Article = { nom: string; prixCentimes: number; quantite: number };

export type DemandePaiement = {
  /** Identifiant de la commande dans Supabase, renvoyé tel quel par le webhook. */
  reference: string;
  articles: Article[];
  email?: string;
  devise?: "eur";
  urlSucces: string;
  urlAnnulation: string;
};

export type EvenementPaiement =
  | { type: "paye"; reference: string; montantCentimes: number; idPrestataire: string }
  | { type: "echoue"; reference: string; idPrestataire: string }
  | { type: "ignore" };

export interface PaymentProvider {
  readonly nom: string;
  /** Crée la page de paiement hébergée et renvoie son adresse. */
  creerPaiement(demande: DemandePaiement): Promise<{ url: string; idPrestataire: string }>;
  /** Vérifie la signature d'un webhook et le traduit ; lève une erreur si la signature est fausse. */
  lireWebhook(corps: string, entetes: Headers): Promise<EvenementPaiement>;
}

/** Total d'un panier, en centimes (entiers : jamais de prix en flottant). */
export function totalCentimes(articles: Article[]): number {
  return articles.reduce((t, a) => {
    if (!Number.isInteger(a.prixCentimes) || a.prixCentimes < 0 || !Number.isInteger(a.quantite) || a.quantite < 1) throw new Error(`article invalide : ${a.nom}`);
    return t + a.prixCentimes * a.quantite;
  }, 0);
}

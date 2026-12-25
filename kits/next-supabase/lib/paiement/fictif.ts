// Prestataire de développement : aucun appel réseau, la « page de paiement » est la page de succès.
import { totalCentimes, type PaymentProvider } from "./provider";

export const paiementFictif: PaymentProvider = {
  nom: "fictif",
  async creerPaiement(d) {
    totalCentimes(d.articles);
    return { url: `${d.urlSucces}${d.urlSucces.includes("?") ? "&" : "?"}fictif=1`, idPrestataire: `fictif_${d.reference}` };
  },
  async lireWebhook(corps) {
    const e = JSON.parse(corps) as { reference?: string; montantCentimes?: number };
    if (!e.reference) return { type: "ignore" };
    return { type: "paye", reference: e.reference, montantCentimes: e.montantCentimes ?? 0, idPrestataire: `fictif_${e.reference}` };
  },
};

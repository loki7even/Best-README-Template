import { describe, expect, it } from "vitest";
import { paiementFictif } from "../lib/paiement/fictif.ts";
import { totalCentimes } from "../lib/paiement/provider.ts";

describe("paiement", () => {
  it("total en centimes entiers, articles invalides refusés", () => {
    expect(totalCentimes([{ nom: "a", prixCentimes: 1250, quantite: 2 }, { nom: "b", prixCentimes: 99, quantite: 1 }])).toBe(2599);
    expect(() => totalCentimes([{ nom: "a", prixCentimes: 12.5, quantite: 1 }])).toThrow();
    expect(() => totalCentimes([{ nom: "a", prixCentimes: 100, quantite: 0 }])).toThrow();
  });
  it("le prestataire fictif renvoie la page de succès et lit son webhook", async () => {
    const p = await paiementFictif.creerPaiement({ reference: "c1", articles: [{ nom: "a", prixCentimes: 100, quantite: 1 }], urlSucces: "https://s.fr/ok", urlAnnulation: "https://s.fr/ko" });
    expect(p.url).toBe("https://s.fr/ok?fictif=1");
    expect(await paiementFictif.lireWebhook(JSON.stringify({ reference: "c1", montantCentimes: 100 }), new Headers())).toEqual({ type: "paye", reference: "c1", montantCentimes: 100, idPrestataire: "fictif_c1" });
  });
});

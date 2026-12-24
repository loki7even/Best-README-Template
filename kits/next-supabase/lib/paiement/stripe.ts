// Stripe Checkout derrière l'interface PaymentProvider. Serveur seulement.
import "server-only";
import Stripe from "stripe";
import { totalCentimes, type PaymentProvider } from "./provider";

export function paiementStripe(cleSecrete: string, secretWebhook: string | undefined): PaymentProvider {
  const stripe = new Stripe(cleSecrete);
  return {
    nom: "stripe",
    async creerPaiement(d) {
      totalCentimes(d.articles);
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        client_reference_id: d.reference,
        customer_email: d.email,
        success_url: d.urlSucces,
        cancel_url: d.urlAnnulation,
        line_items: d.articles.map((a) => ({
          quantity: a.quantite,
          price_data: { currency: d.devise ?? "eur", unit_amount: a.prixCentimes, product_data: { name: a.nom } },
        })),
      });
      if (!session.url) throw new Error("Stripe n'a pas renvoyé d'adresse de paiement");
      return { url: session.url, idPrestataire: session.id };
    },
    async lireWebhook(corps, entetes) {
      if (!secretWebhook) throw new Error("STRIPE_WEBHOOK_SECRET manque : le webhook ne peut pas être vérifié");
      const signature = entetes.get("stripe-signature");
      if (!signature) throw new Error("signature Stripe absente");
      const evt = stripe.webhooks.constructEvent(corps, signature, secretWebhook);
      if (evt.type === "checkout.session.completed" || evt.type === "checkout.session.async_payment_succeeded") {
        const s = evt.data.object;
        if (s.payment_status !== "paid" || !s.client_reference_id) return { type: "ignore" };
        return { type: "paye", reference: s.client_reference_id, montantCentimes: s.amount_total ?? 0, idPrestataire: s.id };
      }
      if (evt.type === "checkout.session.async_payment_failed") {
        const s = evt.data.object;
        return s.client_reference_id ? { type: "echoue", reference: s.client_reference_id, idPrestataire: s.id } : { type: "ignore" };
      }
      return { type: "ignore" };
    },
  };
}

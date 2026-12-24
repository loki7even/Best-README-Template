// Choix du prestataire par PAYMENT_PROVIDER (fictif par défaut : rien ne part chez Stripe sans réglage).
import "server-only";
import { envServeur, exiger } from "@/lib/env.server";
import { paiementFictif } from "./fictif";
import type { PaymentProvider } from "./provider";
import { paiementStripe } from "./stripe";

export function prestataire(): PaymentProvider {
  const env = envServeur();
  if (env.PAYMENT_PROVIDER === "stripe") return paiementStripe(exiger(env, "STRIPE_SECRET_KEY"), env.STRIPE_WEBHOOK_SECRET);
  return paiementFictif;
}

// Variables serveur : ce module refuse d'être importé par un composant client (paquet server-only).
import "server-only";
import { z } from "zod";

const serveur = z.object({
  SUPABASE_SECRET_KEY: z.string().min(1).optional(),
  PAYMENT_PROVIDER: z.enum(["stripe", "fictif"]).default("fictif"),
  STRIPE_SECRET_KEY: z.string().min(1).optional(),
  STRIPE_WEBHOOK_SECRET: z.string().min(1).optional(),
  RESEND_API_KEY: z.string().min(1).optional(),
  MAIL_FROM: z.string().min(3).optional(),
});

export type EnvServeur = z.infer<typeof serveur>;

export function envServeur(): EnvServeur {
  return serveur.parse({
    SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY || undefined,
    PAYMENT_PROVIDER: process.env.PAYMENT_PROVIDER || undefined,
    STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || undefined,
    STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || undefined,
    RESEND_API_KEY: process.env.RESEND_API_KEY || undefined,
    MAIL_FROM: process.env.MAIL_FROM || undefined,
  });
}

/** Valeur obligatoire pour une fonctionnalité donnée, avec un message qui dit quoi faire. */
export function exiger<K extends keyof EnvServeur>(env: EnvServeur, cle: K): NonNullable<EnvServeur[K]> {
  const v = env[cle];
  if (v === undefined || v === null || v === "") throw new Error(`${String(cle)} manque : l'ajouter à .env.local (voir .env.example) et aux variables de l'hébergeur.`);
  return v as NonNullable<EnvServeur[K]>;
}

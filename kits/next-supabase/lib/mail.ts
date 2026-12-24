// Envoi d'e-mails par Resend, serveur seulement. Sans clé (développement), le message est affiché dans la console.
import "server-only";
import { Resend } from "resend";
import { envServeur } from "@/lib/env.server";

export type Mail = { a: string; sujet: string; html: string; texte?: string };

export async function envoyerMail(m: Mail): Promise<{ ok: boolean; erreur?: string }> {
  const env = envServeur();
  if (!env.RESEND_API_KEY || !env.MAIL_FROM) {
    console.info(`[mail non envoyé : RESEND_API_KEY ou MAIL_FROM absent] à ${m.a} : ${m.sujet}`);
    return { ok: false, erreur: "envoi désactivé en développement" };
  }
  const resend = new Resend(env.RESEND_API_KEY);
  const { error } = await resend.emails.send({ from: env.MAIL_FROM, to: m.a, subject: m.sujet, html: m.html, text: m.texte });
  return error ? { ok: false, erreur: error.message } : { ok: true };
}

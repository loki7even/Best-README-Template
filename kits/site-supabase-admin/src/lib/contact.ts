// Validation du formulaire de contact, partagée avec les tests. La base revalide (contraintes CHECK et RLS).
import { z } from "zod";

export const schemaContact = z.object({
  nom: z.string().trim().min(1, "Indiquez votre nom").max(120),
  email: z.email("Adresse e-mail invalide"),
  message: z.string().trim().min(10, "Message trop court (10 caractères au moins)").max(5000, "Message trop long"),
});

export type Contact = z.infer<typeof schemaContact>;

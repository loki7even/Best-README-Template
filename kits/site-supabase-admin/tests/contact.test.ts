import { describe, expect, it } from "vitest";
import { schemaContact } from "../src/lib/contact.ts";

describe("formulaire de contact", () => {
  it("accepte un message complet", () => {
    expect(schemaContact.safeParse({ nom: "Ana", email: "ana@exemple.fr", message: "Bonjour, une question." }).success).toBe(true);
  });
  it("refuse e-mail invalide et message trop court", () => {
    expect(schemaContact.safeParse({ nom: "Ana", email: "ana", message: "Bonjour, une question." }).success).toBe(false);
    expect(schemaContact.safeParse({ nom: "Ana", email: "ana@exemple.fr", message: "court" }).success).toBe(false);
  });
});

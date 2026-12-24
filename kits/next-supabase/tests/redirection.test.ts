import { describe, expect, it } from "vitest";
import { cheminSur } from "../lib/redirection.ts";

describe("lien magique : redirection sur ce site seulement", () => {
  const o = "https://site.fr";
  it("garde un chemin du site", () => {
    expect(cheminSur("/espace?x=1", o)).toBe("/espace?x=1");
    expect(cheminSur("https://site.fr/espace", o)).toBe("/espace");
  });
  it("refuse un site tiers, un // et un javascript:", () => {
    expect(cheminSur("https://pirate.fr/", o)).toBe("/");
    expect(cheminSur("//pirate.fr", o)).toBe("/");
    expect(cheminSur("javascript:alert(1)", o)).toBe("/");
    expect(cheminSur(null, o)).toBe("/");
  });
});

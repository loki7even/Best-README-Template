import { describe, expect, it } from "vitest";
import { ROUTES, routePour } from "../src/routes.ts";

describe("registre des pages", () => {
  it("titres et descriptions uniques, chemins terminés par /", () => {
    expect(new Set(ROUTES.map((r) => r.titre)).size).toBe(ROUTES.length);
    expect(new Set(ROUTES.map((r) => r.description)).size).toBe(ROUTES.length);
    for (const r of ROUTES) expect(r.chemin.endsWith("/")).toBe(true);
  });
  it("l'administration n'est jamais pré-rendue", () => {
    expect(routePour("/admin")?.prerendu).toBe(false);
  });
  it("retrouve une route avec ou sans / final, ignore la requête", () => {
    expect(routePour("/contact")?.chemin).toBe("/contact/");
    expect(routePour("/contact/?x=1")?.chemin).toBe("/contact/");
    expect(routePour("/inconnue")).toBeUndefined();
  });
});

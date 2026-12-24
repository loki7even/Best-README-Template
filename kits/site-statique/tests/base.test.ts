// Briques de base du kit : routes par ancre et état gardé dans le navigateur
import { describe, expect, it } from "vitest";
import { parseHash } from "../src/lib/router";
import { DEFAULT, parseState } from "../src/lib/store";

describe("routes", () => {
  it("découpe l'ancre en segments décodés", () => {
    expect(parseHash("#/notion/docker%20site")).toEqual(["notion", "docker site"]);
    expect(parseHash("")).toEqual([]);
  });
});

describe("état", () => {
  it("repart des valeurs par défaut si le stockage est vide ou abîmé", () => {
    expect(parseState(null)).toEqual(DEFAULT);
    expect(parseState("{oups")).toEqual(DEFAULT);
  });

  it("complète un état ancien avec les nouveaux réglages", () => {
    expect(parseState('{"settings":{}}').settings.sound).toBe(true);
  });
});

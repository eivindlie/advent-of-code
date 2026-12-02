import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { part1, part2 } from "./solution.ts";

const examplePath = join(import.meta.dirname, "example.txt");
const example = existsSync(examplePath)
  ? readFileSync(examplePath, "utf8").replace(/\n+$/, "")
  : undefined;

// Fyll inn forventet svar for eksempelet for å aktivere testene.
// Forslag fra oppgaveteksten (heuristikk – verifiser selv): del 1 = 35, del 2 = 103
const expected: { part1?: number | string; part2?: number | string } = {
  part1: undefined,
  part2: undefined,
};

test("del 1 (eksempel)", { skip: example === undefined || expected.part1 === undefined }, () => {
  assert.equal(part1(example!), expected.part1);
});

test("del 2 (eksempel)", { skip: example === undefined || expected.part2 === undefined }, () => {
  assert.equal(part2(example!), expected.part2);
});

// Eksempler fra oppgaveteksten (del 1).
for (const [program, distance] of [
  ["obbvb", 16],
  ["roygbv", 11],
  ["vbgyor", 30],
  ["vvvvvv", 35],
  ["r", 6], // står på rød og skal til rød: en hel runde
  ["", 0], // tomt program
] as const) {
  test(`del 1: "${program}" -> ${distance}`, () => {
    assert.equal(part1(program), distance);
  });
}

// Eksempler fra oppgaveteksten (del 2).
for (const [program, distance] of [
  ["rybryb", 32], // omstokket til rrbbyy
  ["vrvbvg", 33], // omstokket til rvvvbg
  ["groovyyoyo", 55],
  ["roygbvroygbvroygbv", 103],
  ["", 0], // tomt program
] as const) {
  test(`del 2: "${program}" -> ${distance}`, () => {
    assert.equal(part2(program), distance);
  });
}

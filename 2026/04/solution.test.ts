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
// Forslag fra oppgaveteksten (heuristikk – verifiser selv): del 1 = 16, del 2 = 16
const expected: { part1?: number | string; part2?: number | string } = {
  part1: 16,
  part2: undefined,
};

test("del 1 (eksempel)", { skip: example === undefined || expected.part1 === undefined }, () => {
  assert.equal(part1(example!), expected.part1);
});

test("del 2 (eksempel)", { skip: example === undefined || expected.part2 === undefined }, () => {
  assert.equal(part2(example!), expected.part2);
});

// Eksempler fra oppgaveteksten (del 1): minste antall instruksjoner per strekkode.
for (const [barcode, instructions] of [
  ["rgbrgbrgbr", 3],
  ["?rv", 2],
  ["o??v???y", 5],
  ["??bg?v??", 4],
  ["??b?????", 1],
  ["???", 1],
] as const) {
  test(`del 1: ${barcode} -> ${instructions}`, () => {
    assert.equal(part1(barcode), instructions);
  });
}

// Egne kanttilfeller (utledet for hånd fra reglene i oppgaven).
for (const [name, barcode, instructions] of [
  ["én farge", "r", 1],
  ["ett ukjent tegn", "?", 1],
  ["samme farge gjentatt", "rrrr", 1],
  ["to ulike farger", "rg", 2],
  ["periode 2, oddetall lengde", "rgrgr", 2],
  ["siste tegn avviker fra periode 2 og 3", "rgrb", 4],
  ["periode går ikke opp i lengden", "rgbrg", 3],
  ["ukjent i midten gir periode 1", "r?r", 1],
  ["ukjent på slutten gir kortere periode", "rg?", 2],
  ["alle ulike, ingen ukjente", "rgbyov", 6],
  ["ulike farger med ukjent imellom", "r?g", 3],
  ["ukjente hjelper bare hvis posisjonene ikke krasjer", "?r?g?", 3],
  ["ukjent i midten av en gjentakelse", "rgbr?b", 3],
] as const) {
  test(`del 1 (kanttilfelle): ${name} (${barcode}) -> ${instructions}`, () => {
    assert.equal(part1(barcode), instructions);
  });
}

test("del 1: summerer over flere strekkoder", () => {
  assert.equal(part1("rg\nrrr\n???"), 4);
});

// Del 2: hele inputen er én lang strekkode (linjeskift fjernes).
const part2Example = [
  "rro??", "?g", "?g???", "??r?????", "??g?", "??", "yy?v?o", "???v",
  "b?g??", "?y??v?or", "????r?o", "??", "?????", "?r??v?r",
].join("\n");

test("del 2: eksempel fra oppgaveteksten (14 linjer) -> 16", () => {
  assert.equal(part2(part2Example), 16);
});

test("del 2: eksempel fra oppgaveteksten med avsluttende linjeskift -> 16", () => {
  assert.equal(part2(part2Example + "\n"), 16);
});

for (const [name, input, instructions] of [
  ["ett linjeskift", "r\ng", 2],
  ["to linjeskift gir periode 2", "r\ng\nr", 2],
  ["flere linjeskift, periode 1", "r\nr\nr\nr\nr", 1],
  ["ukjent over linjeskift", "r\n?\nr\n?\n?\ng", 2],
  ["linjeskift mellom hver tegn, alle ulike", "r\ng\nb\ny\no\nv", 6],
  ["linjer av ulik lengde", "rg\nr\nbr\ng", 4],
  ["avsluttende linjeskift", "r\ng\nb\n", 3],
] as const) {
  test(`del 2 (kanttilfelle): ${name} -> ${instructions}`, () => {
    assert.equal(part2(input), instructions);
  });
}

// Ytelse: verste tilfelle for "prøv hver k": svaret er hele lengden, og kollisjonen kommer helt på slutten.
test("del 2 (ytelse): lang streng der bare k = lengden fungerer", { timeout: 10_000 }, () => {
  const n = 30_000;
  const lines = ("r".repeat(n - 1) + "g").match(/.{1,8}/g)!.join("\n");
  assert.equal(part2(lines), n);
});

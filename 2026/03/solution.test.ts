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
// Forslag fra oppgaveteksten (heuristikk – verifiser selv): del 1 = 30, del 2 = 196
const expected: { part1?: number | string; part2?: number | string } = {
  part1: 1,
  part2: 1,
};

test("del 1 (eksempel)", { skip: example === undefined || expected.part1 === undefined }, () => {
  assert.equal(part1(example!), expected.part1);
});

test("del 2 (eksempel)", { skip: example === undefined || expected.part2 === undefined }, () => {
  assert.equal(part2(example!), expected.part2);
});

// Eksempler fra oppgaveteksten (del 1).
for (const [name, map, squares] of [
  ["hjørner 5x5", ["#...#", ".....", ".....", ".....", "#...#"], 1],
  ["to i kolonne 1 og 4", [".#..#", ".....", ".....", ".#..#", "....."], 1],
  ["2x2-blokk", [".....", ".....", ".##..", ".##..", "....."], 1],
  ["blandet", ["#.###", ".##.#", "##.##", ".#.#.", ".##.#"], 1],
  ["to firkanter (4x4)", ["#..#", ".##.", ".##.", "#..#"], 2],
  ["to firkanter (5x5)", ["#...#", ".....", "..#.#", ".....", "#.#.#"], 2],
  ["to firkanter (7x7)", ["#...#..", ".......", "..#...#", ".......", "#...#..", ".......", "..#...#"], 2],
  ["to firkanter (5x5, tett)", [".##..", ".##.#", ".....", "#.##.", "..##."], 2],
  ["fem firkanter", ["#.#.#", ".....", "#.#.#", ".....", "#.#.#"], 5],
  ["full 5x5", ["#####", "#####", "#####", "#####", "#####"], 30],
] as const) {
  test(`del 1: ${name} -> ${squares}`, () => {
    assert.equal(part1(map.join("\n")), squares);
  });
}

// Egne kanttilfeller (utledet fra definisjonen: fire trær i hjørnene av et rutenett-justert kvadrat).
for (const [name, map, squares] of [
  ["ingen trær", ["....", "....", "...."], 0],
  ["ett tre", ["#"], 0],
  ["full 2x2", ["##", "##"], 1],
  ["full 3x3", ["###", "###", "###"], 5], // 4 små + 1 stor
  ["ikke-kvadratisk kart (bredt)", ["#..#", "....", "#..#", "...."], 0], // 3 bredt, 2 høyt: ikke et kvadrat
  ["ikke-kvadratisk kart (smalt)", ["#.", "..", "..", "#.", "#.", "..", "#."], 0],
  ["kvadrat nede i høyre hjørne av bredt kart", ["......", "......", "....##", "....##"], 1],
  ["kvadrat nede i venstre hjørne av høyt kart", ["..", "..", "##", "##"], 1],
  ["tre av fire hjørner", ["#.#", "...", "#.."], 0],
] as const) {
  test(`del 1 (kanttilfelle): ${name} -> ${squares}`, () => {
    assert.equal(part1(map.join("\n")), squares);
  });
}

// Eksempler fra oppgaveteksten (del 2, med rotasjon).
for (const [name, map, squares] of [
  ["rett, hjørner 5x5", ["#...#", ".....", ".....", ".....", "#...#"], 1],
  ["rotert 5x5", [".#...", "....#", ".....", "#....", "...#."], 1],
  ["rotert diamant", ["..#..", ".....", "#...#", ".....", "..#.."], 1],
  ["rotert 7x7", ["....#..", ".......", "#......", ".......", "......#", ".......", "..#...."], 1],
  ["seks firkanter (rett)", ["#..#..#", ".......", ".......", "#..#..#", ".......", ".......", "#..#..#"], 6],
  ["seks firkanter (rotert)", ["..#....", "....#..", ".#....#", "...#...", "#....#.", "..#....", "....#.."], 6],
  ["fem firkanter", ["#.###", ".##.#", "##.##", ".#.#.", ".##.#"], 5],
  ["full 7x7", Array(7).fill("#######"), 196],
] as const) {
  test(`del 2: ${name} -> ${squares}`, () => {
    assert.equal(part2(map.join("\n")), squares);
  });
}

// Egne kanttilfeller (del 2). Fulle n x n-kart: summen av (n-d)^2 * d for d = 1..n-1.
for (const [name, map, squares] of [
  ["ingen trær", ["....", "....", "...."], 0],
  ["ett tre", ["#"], 0],
  ["full 2x2", ["##", "##"], 1],
  ["full 3x3", ["###", "###", "###"], 6], // 4 små + 1 stor + 1 rotert diamant
  ["full 5x5", Array(5).fill("#####"), 50],
  ["rektangel er ikke kvadrat", ["#.#", "...", "...", "#.#"], 0], // 2 bred, 3 høy
  ["rotert kvadrat i bredt kart", ["..#..", "....#", ".#...", "...#."], 1], // sider (2,1) og (-1,2)
] as const) {
  test(`del 2 (kanttilfelle): ${name} -> ${squares}`, () => {
    assert.equal(part2(map.join("\n")), squares);
  });
}

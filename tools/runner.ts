import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { getPartLog } from "./answers.ts";
import { type Day, dayDir, dayId } from "./calendar.ts";

export const NOT_IMPLEMENTED = "Not implemented";

export type Solved = { answer: string; ms: number };

export function readInput(day: Day, example: boolean): string {
  const file = join(dayDir(day), example ? "example.txt" : "input.txt");
  if (!existsSync(file)) {
    throw new Error(`Mangler ${file}. Kjør «pnpm new ${dayId(day)}» eller «pnpm sync ${day.year}» først.`);
  }
  return readFileSync(file, "utf8").replace(/\n+$/, "");
}

/** Returnerer undefined hvis delen ikke er implementert ennå. */
export async function solve(day: Day, part: 1 | 2, input: string): Promise<Solved | undefined> {
  const file = join(dayDir(day), "solution.ts");
  if (!existsSync(file)) throw new Error(`Fant ikke ${file}. Kjør «pnpm new ${dayId(day)}».`);
  const mod = (await import(pathToFileURL(file).href)) as Record<string, unknown>;
  const fn = mod[`part${part}`];
  if (typeof fn !== "function") throw new Error(`${file} eksporterer ikke part${part}().`);
  const start = performance.now();
  try {
    const result = await fn(input);
    return { answer: String(result), ms: performance.now() - start };
  } catch (e) {
    if (e instanceof Error && e.message === NOT_IMPLEMENTED) return undefined;
    throw e;
  }
}

export function formatMs(ms: number): string {
  return ms < 1 ? `${ms.toFixed(2)} ms` : ms < 1000 ? `${ms.toFixed(1)} ms` : `${(ms / 1000).toFixed(2)} s`;
}

export async function runDay(day: Day, opts: { example: boolean; part?: 1 | 2 }): Promise<void> {
  const input = readInput(day, opts.example);
  const id = dayId(day);
  console.log(`${id} (${opts.example ? "eksempel" : "input"})`);
  for (const part of opts.part ? [opts.part] : ([1, 2] as const)) {
    const solved = await solve(day, part, input);
    if (!solved) {
      console.log(`  Del ${part}: —`);
      continue;
    }
    let mark = "";
    if (!opts.example) {
      const known = getPartLog(id, part).correct;
      if (known !== undefined) mark = known === solved.answer ? "  ✓" : `  ✗ (riktig svar: ${known})`;
    }
    console.log(`  Del ${part}: ${solved.answer}  (${formatMs(solved.ms)})${mark}`);
  }
}

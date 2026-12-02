import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fetchInput, fetchPuzzleHtml, hasSession } from "./aoc-client.ts";
import { type Day, dayDir, dayId, pad } from "./calendar.ts";
import { extractAnswerHints, extractExample, htmlToMarkdown } from "./puzzle.ts";

const TEMPLATES = join(import.meta.dirname, "template");

function fromTemplate(name: string, vars: Record<string, string>): string {
  let s = readFileSync(join(TEMPLATES, name), "utf8");
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{{${k}}}`, v);
  return s;
}

/**
 * Lager mappa (om den mangler) og fyller på det som mangler. Overskriver aldri solution.ts,
 * solution.test.ts, input.txt eller example.txt. puzzle.md hentes alltid på nytt (får med del 2).
 */
export async function scaffoldDay(day: Day): Promise<void> {
  const dir = dayDir(day);
  const id = dayId(day);
  const isNew = !existsSync(dir);
  mkdirSync(dir, { recursive: true });

  let html: string | undefined;
  try {
    html = await fetchPuzzleHtml(day);
  } catch (e) {
    console.warn(`  ! ${id}: kunne ikke hente oppgaveteksten (${(e as Error).message})`);
  }

  if (html) {
    writeFileSync(join(dir, "puzzle.md"), htmlToMarkdown(html));
    const exampleFile = join(dir, "example.txt");
    const example = extractExample(html);
    if (example && !existsSync(exampleFile)) writeFileSync(exampleFile, example);
  }

  const solution = join(dir, "solution.ts");
  if (!existsSync(solution)) {
    writeFileSync(solution, fromTemplate("solution.ts.tpl", { YEAR: String(day.year), DAY: pad(day.day) }));
  }

  const testFile = join(dir, "solution.test.ts");
  if (!existsSync(testFile)) {
    const [h1, h2] = html ? extractAnswerHints(html) : [undefined, undefined];
    writeFileSync(testFile, fromTemplate("solution.test.ts.tpl", { HINT1: h1 ?? "?", HINT2: h2 ?? "?" }));
  }

  const inputFile = join(dir, "input.txt");
  if (!existsSync(inputFile)) {
    if (!hasSession()) {
      console.warn(`  ! ${id}: AOC_SESSION mangler – hopper over input.txt (se README)`);
    } else {
      try {
        writeFileSync(inputFile, await fetchInput(day));
      } catch (e) {
        console.warn(`  ! ${id}: kunne ikke hente input (${(e as Error).message})`);
      }
    }
  }

  console.log(`${isNew ? "+" : "~"} ${id}  ${isNew ? "opprettet" : "oppdatert"}`);
}

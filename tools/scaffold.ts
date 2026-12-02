import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fetchInput, fetchPuzzleHtml, hasSession } from "./aoc-client.ts";
import { type Day, dayDir, dayId, pad } from "./calendar.ts";
import { extractAnswerHints, extractExample, hasPartTwo, htmlToMarkdown, markdownHasPartTwo } from "./puzzle.ts";

const TEMPLATES = join(import.meta.dirname, "template");

function fromTemplate(name: string, vars: Record<string, string>): string {
  let s = readFileSync(join(TEMPLATES, name), "utf8");
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{{${k}}}`, v);
  return s;
}

const PART2_HINT_PENDING = /(\/\/ Forslag[^\n]*del 2 = )\?/;

/**
 * Lager mappa (om den mangler) og fyller på det som mangler. Overskriver aldri solution.ts,
 * input.txt eller example.txt, og solution.test.ts kun ved at «del 2 = ?» i forslagskommentaren
 * fylles ut. puzzle.md hentes på nytt til den har del 2, og overskrives aldri når den allerede har det.
 */
export async function scaffoldDay(day: Day): Promise<void> {
  const dir = dayDir(day);
  const id = dayId(day);
  const isNew = !existsSync(dir);
  mkdirSync(dir, { recursive: true });

  const puzzleFile = join(dir, "puzzle.md");
  const testFile = join(dir, "solution.test.ts");
  const existingMd = existsSync(puzzleFile) ? readFileSync(puzzleFile, "utf8") : undefined;
  const haveBothParts = existingMd !== undefined && markdownHasPartTwo(existingMd);
  const part2HintPending = existsSync(testFile) && PART2_HINT_PENDING.test(readFileSync(testFile, "utf8"));

  let html: string | undefined;
  if (!haveBothParts || part2HintPending) {
    try {
      html = await fetchPuzzleHtml(day);
    } catch (e) {
      console.warn(`  ! ${id}: kunne ikke hente oppgaveteksten (${(e as Error).message})`);
    }
  }

  if (html) {
    // Utløpt/manglende session gir bare del 1 – ikke overskriv en puzzle.md som allerede har del 2.
    if (!haveBothParts) writeFileSync(puzzleFile, htmlToMarkdown(html));
    const exampleFile = join(dir, "example.txt");
    const example = extractExample(html);
    if (example && !existsSync(exampleFile)) writeFileSync(exampleFile, example);
    if (hasPartTwo(html) && part2HintPending) {
      const hint = extractAnswerHints(html)[1] ?? "ingen funnet";
      writeFileSync(testFile, readFileSync(testFile, "utf8").replace(PART2_HINT_PENDING, `$1${hint}`));
      console.log(`  ${id}: del 2 funnet – forslag til test oppdatert`);
    }
  }

  const solution = join(dir, "solution.ts");
  if (!existsSync(solution)) {
    writeFileSync(solution, fromTemplate("solution.ts.tpl", { YEAR: String(day.year), DAY: pad(day.day) }));
  }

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

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./calendar.ts";

export type Feedback = "wrong" | "too-high" | "too-low";
export type PartLog = { correct?: string; wrong: { answer: string; feedback: Feedback }[] };
type Store = Record<string, Record<string, PartLog>>;

const CACHE_DIR = join(ROOT, ".aoc-cache");
const FILE = join(CACHE_DIR, "answers.json");

function read(): Store {
  return existsSync(FILE) ? (JSON.parse(readFileSync(FILE, "utf8")) as Store) : {};
}

export function getPartLog(id: string, part: number): PartLog {
  return read()[id]?.[part] ?? { wrong: [] };
}

export function record(id: string, part: number, answer: string, status: Feedback | "correct"): void {
  const store = read();
  const log = ((store[id] ??= {})[part] ??= { wrong: [] });
  if (status === "correct") log.correct = answer;
  else if (!log.wrong.some((w) => w.answer === answer)) log.wrong.push({ answer, feedback: status });
  mkdirSync(CACHE_DIR, { recursive: true });
  writeFileSync(FILE, JSON.stringify(store, null, 2) + "\n");
}

export type Check = { ok: true } | { ok: false; message: string };

/** Sjekker et svar mot det vi allerede vet, før vi sender det inn. */
export function checkAgainstLog(log: PartLog, answer: string): Check {
  if (log.correct !== undefined) {
    return log.correct === answer
      ? { ok: false, message: `Del er allerede løst med dette svaret (${answer}).` }
      : { ok: false, message: `Del er allerede løst – riktig svar er ${log.correct}, du har ${answer}.` };
  }
  const known = log.wrong.find((w) => w.answer === answer);
  if (known) return { ok: false, message: `Du har allerede prøvd ${answer} (${known.feedback}).` };
  const n = Number(answer);
  if (Number.isFinite(n) && answer.trim() !== "") {
    const low = Math.max(-Infinity, ...log.wrong.filter((w) => w.feedback === "too-low").map((w) => Number(w.answer)));
    const high = Math.min(Infinity, ...log.wrong.filter((w) => w.feedback === "too-high").map((w) => Number(w.answer)));
    if (n <= low) return { ok: false, message: `${answer} er ikke over ${low}, som allerede var for lavt.` };
    if (n >= high) return { ok: false, message: `${answer} er ikke under ${high}, som allerede var for høyt.` };
  }
  return { ok: true };
}

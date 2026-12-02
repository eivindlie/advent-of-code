import { setTimeout as sleep } from "node:timers/promises";
import { type Day, parseCalendarDays, publishedDaysFallback } from "./calendar.ts";

const BASE = "https://adventofcode.com";
const MIN_INTERVAL_MS = 1000;

let lastRequest = 0;

async function throttle(): Promise<void> {
  const wait = lastRequest + MIN_INTERVAL_MS - Date.now();
  if (wait > 0) await sleep(wait);
  lastRequest = Date.now();
}

export function hasSession(): boolean {
  return Boolean(process.env.AOC_SESSION?.trim());
}

export function requireSession(): void {
  if (!hasSession()) {
    throw new Error("AOC_SESSION mangler. Kopier .env.example til .env og lim inn session-cookien (se README).");
  }
}

async function request(path: string, init: RequestInit = {}, auth = true): Promise<string> {
  await throttle();
  const headers: Record<string, string> = {
    "User-Agent": process.env.AOC_USER_AGENT?.trim() || "personal advent-of-code repo (custom CLI)",
  };
  if (auth && hasSession()) headers.Cookie = `session=${process.env.AOC_SESSION!.trim()}`;
  const res = await fetch(`${BASE}${path}`, { ...init, headers: { ...headers, ...init.headers } });
  const body = await res.text();
  if (res.status === 404) throw new Error(`404 for ${path} – er oppgaven publisert ennå?`);
  if (!res.ok) {
    if (res.status === 400 || res.status === 500) {
      throw new Error(`${res.status} for ${path} – ugyldig eller utløpt AOC_SESSION?`);
    }
    throw new Error(`${res.status} ${res.statusText} for ${path}`);
  }
  return body;
}

export async function fetchPublishedDays(year: number): Promise<number[]> {
  try {
    const days = parseCalendarDays(await request(`/${year}`, {}, false), year);
    if (days.length > 0) return days;
  } catch (e) {
    console.warn(`Kunne ikke lese kalendersiden (${(e as Error).message}) – bruker datobasert gjetning.`);
    return publishedDaysFallback(year);
  }
  return publishedDaysFallback(year);
}

/** Del 2 vises kun når du er innlogget og har løst del 1. */
export const fetchPuzzleHtml = (d: Day): Promise<string> => request(`/${d.year}/day/${d.day}`);

export async function fetchInput(d: Day): Promise<string> {
  requireSession();
  return request(`/${d.year}/day/${d.day}/input`);
}

export type SubmitStatus = "correct" | "wrong" | "too-high" | "too-low" | "wait" | "already-solved" | "unknown";
export type SubmitResult = { status: SubmitStatus; message: string };

export async function submitAnswer(d: Day, part: 1 | 2, answer: string): Promise<SubmitResult> {
  requireSession();
  const html = await request(`/${d.year}/day/${d.day}/answer`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ level: String(part), answer }).toString(),
  });
  return parseSubmitResponse(html);
}

export function parseSubmitResponse(html: string): SubmitResult {
  const main = html.match(/<main>([\s\S]*?)<\/main>/)?.[1] ?? html;
  const message = main
    .replace(/<[^>]+>/g, "")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .replace(/\[Return to [^\]]*\]/i, "")
    .trim();
  const status: SubmitStatus = /That's the right answer/i.test(message)
    ? "correct"
    : /too high/i.test(message)
      ? "too-high"
      : /too low/i.test(message)
        ? "too-low"
        : /not the right answer/i.test(message)
          ? "wrong"
          : /answer too recently/i.test(message)
            ? "wait"
            : /already complete/i.test(message)
              ? "already-solved"
              : "unknown";
  return { status, message };
}

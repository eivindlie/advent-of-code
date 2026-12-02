import { join, resolve } from "node:path";

export const ROOT = resolve(import.meta.dirname, "..");

export type Day = { year: number; day: number };

export const pad = (n: number): string => String(n).padStart(2, "0");
export const dayId = (d: Day): string => `${d.year}-${pad(d.day)}`;
export const dayDir = (d: Day): string => join(ROOT, String(d.year), pad(d.day));

/** Godtar "2026-01", "2026-1" og "2026/01". */
export function parseDay(s: string | undefined): Day | undefined {
  const m = s?.match(/^(\d{4})[-/](\d{1,2})$/);
  if (!m) return undefined;
  const day = Number(m[2]);
  if (day < 1 || day > 25) return undefined;
  return { year: Number(m[1]), day };
}

/** AoC-tid er UTC-5: oppgaver låses opp ved midnatt EST (06:00 norsk tid). */
function aocClock(now: Date): Date {
  return new Date(now.getTime() - 5 * 3600_000);
}

/** Dagens oppgave hvis vi er i 1.–25. desember (AoC-tid). */
export function todaysPuzzle(now = new Date()): Day | undefined {
  const t = aocClock(now);
  if (t.getUTCMonth() !== 11 || t.getUTCDate() > 25) return undefined;
  return { year: t.getUTCFullYear(), day: t.getUTCDate() };
}

/** Inneværende års AoC i desember, ellers fjorårets. */
export function defaultSyncYear(now = new Date()): number {
  const t = aocClock(now);
  return t.getUTCMonth() === 11 ? t.getUTCFullYear() : t.getUTCFullYear() - 1;
}

/** Offline-fallback når kalendersiden ikke kan hentes. Gjetter antall dager i fortidige år. */
export function publishedDaysFallback(year: number, now = new Date()): number[] {
  const t = aocClock(now);
  const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
  if (t.getUTCFullYear() > year) return range(year >= 2025 ? 12 : 25);
  if (t.getUTCFullYear() < year || t.getUTCMonth() !== 11) return [];
  return range(Math.min(t.getUTCDate(), 25));
}

/** Dagene som er lenket på kalendersiden /{år} (kun opplåste dager er lenker). */
export function parseCalendarDays(html: string, year: number): number[] {
  const re = new RegExp(`href="/${year}/day/(\\d+)"`, "g");
  const days = new Set<number>();
  for (const m of html.matchAll(re)) days.add(Number(m[1]));
  return [...days].sort((a, b) => a - b);
}

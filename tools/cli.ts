import { spawn } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { checkAgainstLog, getPartLog, record } from "./answers.ts";
import { fetchPublishedDays, requireSession, submitAnswer } from "./aoc-client.ts";
import { type Day, ROOT, dayDir, dayId, defaultSyncYear, parseDay, todaysPuzzle } from "./calendar.ts";
import { readInput, runDay, solve } from "./runner.ts";
import { scaffoldDay } from "./scaffold.ts";

try {
  process.loadEnvFile(join(ROOT, ".env"));
} catch {
  // .env er valgfri (trengs bare for input-henting og innsending)
}

const HELP = `Bruk: pnpm <kommando> [dag] [valg]      dag: YYYY-DD, f.eks. 2026-01

  pnpm start [dag]            Kjør begge deler (uten dag: dagens oppgave / sist endrede)
      -e, --example           Bruk example.txt i stedet for input.txt
      -p, --part 1|2          Kjør bare én del
  pnpm dev [dag]              Som start, men kjører på nytt ved filendringer
  pnpm new <dag>              Opprett mappe + hent input/oppgave/eksempel
  pnpm sync [år]              Opprett/oppdater alle publiserte dager i året
  pnpm submit <dag> <del>     Kjør del 1|2 på input.txt og send svaret til AoC
  pnpm test [dag]             Kjør eksempeltester (alle, eller én dag)
  pnpm typecheck              Typesjekk hele repoet
`;

function latestDay(): Day | undefined {
  let best: { day: Day; mtime: number } | undefined;
  for (const y of readdirSync(ROOT)) {
    if (!/^\d{4}$/.test(y)) continue;
    for (const d of readdirSync(join(ROOT, y))) {
      if (!/^\d{2}$/.test(d)) continue;
      const file = join(ROOT, y, d, "solution.ts");
      if (!existsSync(file)) continue;
      const mtime = statSync(file).mtimeMs;
      if (!best || mtime > best.mtime) best = { day: { year: Number(y), day: Number(d) }, mtime };
    }
  }
  return best?.day;
}

function resolveDay(arg: string | undefined, fallbackToDefault = true): Day {
  if (arg !== undefined) {
    const day = parseDay(arg);
    if (!day) throw new Error(`Ugyldig dag «${arg}». Bruk formatet YYYY-DD, f.eks. 2026-01.`);
    return day;
  }
  if (fallbackToDefault) {
    const today = todaysPuzzle();
    if (today && existsSync(dayDir(today))) return today;
    const latest = latestDay();
    if (latest) return latest;
  }
  throw new Error("Oppgi en dag, f.eks. 2026-01.");
}

function parsePart(s: string | undefined): 1 | 2 | undefined {
  if (s === undefined) return undefined;
  if (s !== "1" && s !== "2") throw new Error(`Ugyldig del «${s}» – bruk 1 eller 2.`);
  return Number(s) as 1 | 2;
}

async function submit(day: Day, part: 1 | 2): Promise<void> {
  requireSession();
  const id = dayId(day);
  const solved = await solve(day, part, readInput(day, false));
  if (!solved) throw new Error(`Del ${part} er ikke implementert ennå.`);
  const check = checkAgainstLog(getPartLog(id, part), solved.answer);
  if (!check.ok) {
    console.log(check.message);
    process.exitCode = 1;
    return;
  }
  console.log(`Sender ${id} del ${part}: ${solved.answer}`);
  const res = await submitAnswer(day, part, solved.answer);
  if (res.status === "correct" || res.status === "wrong" || res.status === "too-high" || res.status === "too-low") {
    record(id, part, solved.answer, res.status);
  }
  console.log(`[${res.status}] ${res.message}`);
  if (res.status !== "correct") process.exitCode = 1;
}

async function main(): Promise<void> {
  const [cmd = "run", ...argv] = process.argv.slice(2);
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      example: { type: "boolean", short: "e" },
      part: { type: "string", short: "p" },
      help: { type: "boolean", short: "h" },
    },
  });
  if (values.help || cmd === "help" || cmd === "--help") return void console.log(HELP);

  switch (cmd) {
    case "run": {
      await runDay(resolveDay(positionals[0]), { example: Boolean(values.example), part: parsePart(values.part) });
      return;
    }
    case "dev": {
      const day = resolveDay(positionals[0]);
      // --watch-path erstatter node sin automatiske import-overvåking, så vi lister mappene selv.
      const child = spawn(
        process.execPath,
        [
          "--watch",
          `--watch-path=${dayDir(day)}`,
          `--watch-path=${join(ROOT, "lib")}`,
          join(ROOT, "tools/cli.ts"),
          "run",
          dayId(day),
          ...argv.filter((a) => a !== positionals[0]),
        ],
        { stdio: "inherit", cwd: ROOT },
      );
      child.on("exit", (code) => process.exit(code ?? 0));
      return;
    }
    case "new": {
      await scaffoldDay(resolveDay(positionals[0], false));
      return;
    }
    case "sync": {
      const year = positionals[0] ? Number(positionals[0]) : defaultSyncYear();
      if (!Number.isInteger(year) || year < 2015) throw new Error(`Ugyldig år «${positionals[0]}».`);
      const days = await fetchPublishedDays(year);
      if (days.length === 0) return void console.log(`Ingen publiserte dager i ${year} ennå.`);
      console.log(`Synkroniserer ${year}: dag ${days.join(", ")}`);
      for (const d of days) await scaffoldDay({ year, day: d });
      return;
    }
    case "submit": {
      const part = parsePart(positionals[1] ?? values.part);
      if (!part) throw new Error("Bruk: pnpm submit <dag> <del>, f.eks. pnpm submit 2026-01 1");
      await submit(resolveDay(positionals[0], false), part);
      return;
    }
    default:
      console.error(`Ukjent kommando «${cmd}».\n\n${HELP}`);
      process.exitCode = 1;
  }
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});

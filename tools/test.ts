import { spawnSync } from "node:child_process";
import { ROOT, pad, parseDay } from "./calendar.ts";

const arg = process.argv[2];
let patterns = ["tools/**/*.test.ts", "lib/**/*.test.ts", "20*/**/*.test.ts"];
if (arg) {
  const day = parseDay(arg);
  if (!day) {
    console.error(`Ugyldig dag «${arg}». Bruk formatet YYYY-DD, f.eks. 2026-01.`);
    process.exit(1);
  }
  patterns = [`${day.year}/${pad(day.day)}/*.test.ts`];
}

const res = spawnSync(process.execPath, ["--test", ...patterns], { stdio: "inherit", cwd: ROOT });
process.exit(res.status ?? 1);

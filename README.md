# Advent of Code

Løsninger i TypeScript. Node ≥ 24 kjører `.ts` direkte (ingen byggesteg); `pnpm typecheck` sjekker typer.

## Oppsett

```sh
pnpm install
cp .env.example .env   # fyll inn AOC_SESSION
```

**Session-cookie:** logg inn på adventofcode.com → DevTools → Application/Storage → Cookies → kopier verdien til `session`. Den er personlig – ikke del eller commit den (`.env` er gitignored). Uten cookie fungerer `new`/`sync` fortsatt, men uten `input.txt` og uten del 2 i `puzzle.md`.

Sett gjerne `AOC_USER_AGENT` til noe som identifiserer deg (AoC ber om det fra automatiserte klienter).

## Struktur

```
2026/01/
  solution.ts       # export function part1(input), part2(input)
  solution.test.ts  # eksempeltester (aktiveres når du fyller inn forventet svar)
  example.txt       # auto-uttrukket eksempel (heuristikk – verifiser)   [gitignored]
  input.txt         # ditt personlige input                              [gitignored]
  puzzle.md         # oppgaveteksten                                     [gitignored]
lib/                # egne hjelpefunksjoner
tools/              # CLI, klient, scaffolding (ikke løsninger)
```

Hver `solution.ts` eksporterer `part1` og `part2` (tar input-streng uten avsluttende linjeskift, returnerer `number | string`, kan være `async`). Kast `new Error("Not implemented")` for en del du ikke har gjort ennå – den vises som `—`.

## Kommandoer

| Kommando | Hva |
|---|---|
| `pnpm start [2026-01]` | Kjør begge deler på `input.txt`. Uten dag: dagens oppgave (desember), ellers sist endrede |
| `pnpm start 2026-01 -e` | Bruk `example.txt` |
| `pnpm start 2026-01 -p 2` | Bare del 2 |
| `pnpm dev [2026-01]` | Som `start`, men kjører på nytt når kode/input/eksempel endres |
| `pnpm sync [år]` | Opprett manglende publiserte dager + oppdater `puzzle.md` (får med del 2 etter at del 1 er løst) |
| `pnpm new 2026-03` | Opprett én dag (også eldre år, f.eks. `2015-07`) |
| `pnpm submit 2026-01 1` | Send inn svar for del 1; husker svar og avviser kjente gale/for høye/for lave |
| `pnpm test [2026-01]` | Kjør tester (alle, eller én dag) |
| `pnpm typecheck` | `tsc --noEmit` |

Svar som er bekreftet riktig via `submit` lagres i `.aoc-cache/answers.json`, og `pnpm start` viser da ✓/✗ ved siden av resultatet – nyttig når du refaktorerer.

## Om AoC og automatisering

Verktøyene følger AoCs retningslinjer: maks ett kall per sekund, input hentes bare én gang, og oppgavetekst/input committes ikke. «I dag» regnes i AoC-tid (UTC-5), så oppgaven åpner kl. 06:00 norsk tid.

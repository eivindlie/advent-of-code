// Advent of Code 2026 – dag 01
// Kjør: pnpm start 2026-01   (-e for eksempel, -p 1|2 for én del)

function getTopProduct(input: string, reverse = false): number | string {
  const counts = input.split('\n').reduce((prev, cur) => {
    return {...prev, [cur]: (prev[cur] ?? 0) + 1}
  }, {} as {[key: string]: number});
  return Object.entries(counts).sort((a, b) => (reverse ? -1 : 1) * (b[1] - a[1])).slice(0, 3).map(o => Number.parseInt(o[0])).reduce((a, b) => a * b, 1);
}

export function part1(input: string): number | string {
  return getTopProduct(input);
}

export function part2(input: string): number | string {
  return getTopProduct(input, true);
}

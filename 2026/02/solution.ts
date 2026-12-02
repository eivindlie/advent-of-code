// Advent of Code 2026 – dag 02
// Kjør: pnpm start 2026-02   (-e for eksempel, -p 1|2 for én del)

const WORLD = "roygbv"

function solveProgramDistance(program: string, position: number = 0): number {
  if (program.length === 0) return 0;
  const distance = calculateDistanceToWaypoint(position, program[0]);
  return distance + solveProgramDistance(program.slice(1), (position + distance) % WORLD.length)
}

function calculateDistanceToWaypoint(position: number, nextWaypoint: string) {
  const world = (WORLD + WORLD).slice(position + 1);
  const distance = world.indexOf(nextWaypoint) + 1;
  return distance;
}

export function part1(input: string): number | string {
  return solveProgramDistance(input.trim());
}

export function part2(input: string): number | string {
  const optimalProgram = [...input.trim()].sort((a, b) => calculateDistanceToWaypoint(0, b) - calculateDistanceToWaypoint(0, a)).join('');
  return solveProgramDistance(optimalProgram);
}

// Advent of Code 2026 – dag 03
// Kjør: pnpm start 2026-03   (-e for eksempel, -p 1|2 for én del)
const TREE = "#";

type Corner = [x: number, y: number];

function checkSquare(input: string[], corner1:Corner, corner2: Corner): boolean {
  const a = corner2[0] - corner1[0];
  const b = corner2[1] - corner1[1];
  const corner3 = [corner1[0] + a - b, corner1[1] + a + b];
  const corner4 = [corner1[0] - b, corner1[1] + a];

  for (let corner of [corner1, corner2, corner3, corner4]) {
    if (corner[0] < 0 || corner[0] >= input[0].length || corner[1] < 0 || corner[1] >= input.length) return false;
    if (input[corner[1]][corner[0]] !== TREE) return false;
  }
  return true;
}

function getCandidatesForCornerStraight(input: string[], corner: Corner): Corner[] {
  const corners: Corner[] = [];
  for (let x = corner[0] + 1; x < input[0].length; x++) {
    corners.push([x, corner[1]]);
  }
  return corners;
}

function getCandidatesForCornerRotated(input: string[], corner: Corner): Corner[] {
  const corners: Corner[] = [];
  for (let x = corner[0] + 1; x < input[0].length; x++) {
    for (let y = corner[1]; y < input.length; y++) {
      corners.push([x, y]);
    }
  }
  return corners;
}

function countSquares(input: string, candidateFunction: (input: string[], corner: Corner) => Corner[]) {
  const lines = input.split('\n');
  let count = 0;
  for (let x = 0; x < lines[0].length; x++) {
    for (let y = 0; y < lines.length; y++) {
      for(let candidateCorner of candidateFunction(lines, [x, y])) {
        if (checkSquare(lines, [x, y], candidateCorner)) count++;
      }
    }
  }
  return count;
}

export function part1(input: string): number | string {
  return countSquares(input, getCandidatesForCornerStraight);
}

export function part2(input: string): number | string {
  return countSquares(input, getCandidatesForCornerRotated);
}

// Advent of Code 2026 – dag 04
// Kjør: pnpm start 2026-04   (-e for eksempel, -p 1|2 for én del)

function prefixLengthIsValid(barcode: string, prefixLength: number) {
  let offset = 0;
  let prefix = [...barcode.slice(0, prefixLength)];
    
  while (offset * prefixLength < barcode.length) {
    for (let x = 0; x < Math.min(prefixLength, barcode.length - offset * prefixLength); x++) {
      const barcodeLetter = barcode[offset * prefixLength + x]
      if (prefix[x] === '?') {
        prefix[x] = barcodeLetter;
        continue;
      }
      if (prefix[x] !== barcodeLetter && barcodeLetter !== '?') {
        return false;
      }
    }
    offset += 1;
  }
  return true;
}

function solveBarCode(barcode: string): number {
  let prefixLength = 1;
  do {
    if (prefixLengthIsValid(barcode, prefixLength)) break;
    prefixLength += 1;
  } while (prefixLength < barcode.length);
  return prefixLength;
}

export function part1(input: string): number | string {
  const lines = input.split('\n')
  return lines.map(solveBarCode).reduce((a, b) => a + b);
}

export function part2(input: string): number | string {
  return solveBarCode(input.replaceAll("\n", "").trim());
}

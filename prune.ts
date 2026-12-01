export const PHASE2_MOVES = [0, 1, 2, 4, 7, 9, 10, 11, 13, 16] as const;

function bfsPrune(
  size: number,
  moves: readonly number[],
  next: (index: number, move: number) => number,
): Uint8Array {
  const table = new Uint8Array(size);
  table.fill(255);
  table[0] = 0;
  let filled = 1;

  for (let depth = 0; filled < size; depth++) {
    for (let index = 0; index < size; index++) {
      if (table[index] !== depth) continue;
      for (const move of moves) {
        const target = next(index, move);
        if (table[target] === 255) {
          table[target] = depth + 1;
          filled++;
        }
      }
    }
  }
  return table;
}

function parityAfter(parity: number, move: number): number {
  return parity ^ (move % 3 === 1 ? 0 : 1);
}

type MoveTable = { readonly [index: number]: number };

export function buildPruneTables(tables: {
  twist: MoveTable;
  flip: MoveTable;
  slice: MoveTable;
  cornerSix: MoveTable;
  edgeSix: MoveTable;
  edgeFirst: MoveTable;
  edgeSecond: MoveTable;
  merge: MoveTable;
}) {
  const allMoves = Array.from({ length: 18 }, (_, move) => move);
  const twistSlice = bfsPrune(495 * 2187, allMoves, (index, move) => {
    const slicePart = index % 495;
    const twist = Math.floor(index / 495);
    const nextTwist = tables.twist[twist * 18 + move];
    const nextSlicePart = Math.floor(tables.slice[slicePart * 24 * 18 + move] / 24);
    return nextTwist * 495 + nextSlicePart;
  });
  const flipSlice = bfsPrune(495 * 2048, allMoves, (index, move) => {
    const slicePart = index % 495;
    const flip = Math.floor(index / 495);
    const nextFlip = tables.flip[flip * 18 + move];
    const nextSlicePart = Math.floor(tables.slice[slicePart * 24 * 18 + move] / 24);
    return nextFlip * 495 + nextSlicePart;
  });
  const cornerPrune = bfsPrune(24 * 20160 * 2, PHASE2_MOVES, (index, move) => {
    const parity = index % 2;
    const slicePerm = Math.floor(index / 2) % 24;
    const corner = Math.floor(index / 48);
    const nextCorner = tables.cornerSix[corner * 18 + move];
    const nextSlicePerm = tables.slice[slicePerm * 18 + move];
    return (nextCorner * 24 + nextSlicePerm) * 2 + parityAfter(parity, move);
  });
  const edgePrune = bfsPrune(24 * 20160 * 2, PHASE2_MOVES, (index, move) => {
    const parity = index % 2;
    const slicePerm = Math.floor(index / 2) % 24;
    const edge = Math.floor(index / 48);
    const nextEdge = tables.edgeSix[edge * 18 + move];
    const nextSlicePerm = tables.slice[slicePerm * 18 + move];
    return (nextEdge * 24 + nextSlicePerm) * 2 + parityAfter(parity, move);
  });

  return { twistSlice, flipSlice, cornerPrune, edgePrune };
}

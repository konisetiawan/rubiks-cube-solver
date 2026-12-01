import { COORDS, parityOf } from "./coords.ts";
import { buildMoveTables } from "./movetables.ts";
import { buildPruneTables, PHASE2_MOVES } from "./prune.ts";
import { moveName } from "./cubie.ts";

let cachedTables: { tables: any; prune: any } | null = null;

export function simplifyMoves(moves: number[]): number[] {
  const stack: number[] = [];
  for (const move of moves) {
    const face = Math.floor(move / 3);
    const power = move % 3;
    const count = power === 0 ? 1 : power === 1 ? 2 : 3;
    const top = stack[stack.length - 1];
    if (top === undefined || Math.floor(top / 3) !== face) {
      stack.push(move);
      continue;
    }
    const topPower = top % 3;
    const topCount = topPower === 0 ? 1 : topPower === 1 ? 2 : 3;
    const sum = (topCount + count) % 4;
    stack.pop();
    if (sum !== 0) stack.push(face * 3 + (sum === 1 ? 0 : sum === 2 ? 1 : 2));
  }
  void moveName;
  return stack;
}

export function solve(
  cube: any,
  options: { maxLength?: number; nodes?: number; first?: boolean } = {},
): { moves: number[] | null; nodes: number } {
  const maxLength = options.maxLength ?? 22;
  const nodeLimit = options.nodes ?? Infinity;
  let first = options.first ?? false;
  if (cachedTables === null) cachedTables = { tables: buildMoveTables(), prune: null };
  if (cachedTables.prune === null) cachedTables.prune = buildPruneTables(cachedTables.tables);
  const tables: any = cachedTables.tables;
  const prune: any = cachedTables.prune;
  const flip0 = COORDS.flip.get(cube);
  const twist0 = COORDS.twist.get(cube);
  const slice0 = COORDS.slice.get(cube);
  const slicePart0 = Math.floor(slice0 / 24);
  const parity0 = parityOf(cube);
  const corner0 = COORDS.cornerSix.get(cube);
  const first0 = COORDS.edgeFirst.get(cube);
  const second0 = COORDS.edgeSecond.get(cube);
  const path: number[] = [];
  let best: number[] | null = null;
  let bestLength = maxLength + 1;
  let nodes = 0;
  let stop = false;
  let budget = nodeLimit;
  const phase1Allowed: number[][] = Array.from({ length: 7 }, (_, last) =>
    Array.from({ length: 18 }, (_, move) => move).filter((move) => {
      const face = Math.floor(move / 3);
      return face !== last && face !== last - 3;
    }),
  );
  const phase2Allowed: number[][] = Array.from({ length: 7 }, (_, last) =>
    PHASE2_MOVES.filter((move) => {
      const face = Math.floor(move / 3);
      return face !== last && face !== last - 3;
    }),
  );

  const dist1 = (flip: number, twist: number, slicePart: number): number =>
    Math.max(
      prune.flipSlice[flip * 495 + slicePart],
      prune.twistSlice[twist * 495 + slicePart],
    );
  const dist2 = (edgeSix: number, cornerSix: number, sliceCoord: number, parity: number): number =>
    Math.max(
      prune.edgePrune[(edgeSix * 24 + sliceCoord) * 2 + parity],
      prune.cornerPrune[(cornerSix * 24 + sliceCoord) * 2 + parity],
    );

  function phase2(
    depth: number, togo: number, edgeSix: number, cornerSix: number,
    sliceCoord: number, parity: number, lastFace: number,
  ): boolean {
    nodes++;
    if (nodes > budget) { stop = true; return false; }
    if (togo === 0) return dist2(edgeSix, cornerSix, sliceCoord, parity) === 0;
    if (dist2(edgeSix, cornerSix, sliceCoord, parity) > togo) return false;
    for (const move of phase2Allowed[lastFace]) {
      path[depth] = move;
      const power = move % 3;
      const nextParity = power === 1 ? parity : parity ^ 1;
      if (phase2(
        depth + 1, togo - 1, tables.edgeSix[edgeSix * 18 + move],
        tables.cornerSix[cornerSix * 18 + move], tables.slice[sliceCoord * 18 + move],
        nextParity, Math.floor(move / 3),
      )) return true;
      if (stop) return false;
    }
    return false;
  }

  function startPhase2(d1: number): void {
    let cornerSix = corner0;
    let sliceCoord = slice0;
    let parity = parity0;
    let firstCoord = first0;
    let secondCoord = second0;
    for (let i = 0; i < d1; i++) {
      const move = path[i];
      cornerSix = tables.cornerSix[cornerSix * 18 + move];
      sliceCoord = tables.slice[sliceCoord * 18 + move];
      firstCoord = tables.edgeFirst[firstCoord * 18 + move];
      secondCoord = tables.edgeSecond[secondCoord * 18 + move];
      parity = move % 3 === 1 ? parity : parity ^ 1;
    }
    const edgeSix = tables.merge[firstCoord * 336 + secondCoord];
    const lastFace = d1 === 0 ? 6 : Math.floor(path[d1 - 1] / 3);
    for (let d2 = dist2(edgeSix, cornerSix, sliceCoord, parity); d1 + d2 < bestLength; d2++) {
      if (phase2(d1, d2, edgeSix, cornerSix, sliceCoord, parity, lastFace)) {
        bestLength = d1 + d2;
        best = path.slice(0, bestLength);
        if (first) stop = true;
        return;
      }
      if (stop) return;
    }
  }

  function phase1(
    depth: number, togo: number, flip: number, twist: number,
    slicePart: number, lastFace: number,
  ): void {
    nodes++;
    if (nodes > budget) { stop = true; return; }
    const distance = dist1(flip, twist, slicePart);
    if (togo === 0) {
      if (distance === 0 && (depth === 0 || !PHASE2_MOVES.includes(path[depth - 1]))) startPhase2(depth);
      return;
    }
    if (distance > togo) return;
    for (const move of phase1Allowed[lastFace]) {
      path[depth] = move;
      phase1(
        depth + 1, togo - 1, tables.flip[flip * 18 + move],
        tables.twist[twist * 18 + move],
        Math.floor(tables.slice[slicePart * 24 * 18 + move] / 24),
        Math.floor(move / 3),
      );
      if (stop) return;
    }
  }

  const run = (): void => {
    for (let d1 = 0; d1 < bestLength && !stop; d1++) {
      phase1(0, d1, flip0, twist0, slicePart0, 6);
    }
  };
  run();
  if (stop && best === null) {
    nodes = 0;
    stop = false;
    budget = Infinity;
    first = true;
    runFirst();
  }
  return { moves: best, nodes };

  function runFirst(): void {
    // The retry uses the same search order with first-solution stopping enabled.
    for (let d1 = 0; d1 < bestLength && !stop; d1++) {
      phase1(0, d1, flip0, twist0, slicePart0, 6);
    }
  }
}

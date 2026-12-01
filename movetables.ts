import { COORDS, solvedCube } from "./coords.ts";
import { applyMove } from "./cubie.ts";

export const TWIST_ROWS = 2187;
export const FLIP_ROWS = 2048;
export const SLICE_ROWS = 11880;
export const CORNER_SIX_ROWS = 20160;
export const EDGE_SIX_ROWS = 20160;
export const EDGE_FIRST_ROWS = 1320;
export const EDGE_SECOND_ROWS = 1320;
export const MERGE_ROWS = 336;

export const slicePart = (v: number): number => Math.floor(v / 24);
export const slicePerm = (v: number): number => v % 24;

type Cube = { ep: number[]; [key: string]: unknown };
type Coordinate = {
  get(cube: Cube): number;
  set(cube: Cube, value: number): void;
};

function freshSolved(): Cube {
  const source: unknown = solvedCube;
  if (typeof source === "function") return (source as () => Cube)();
  const cube = source as Cube;
  return Object.fromEntries(
    Object.entries(cube).map(([key, value]) => [
      key, Array.isArray(value) ? value.slice() : value,
    ]),
  ) as Cube;
}

function makeMoveTable(rows: number, coord: Coordinate): Int32Array {
  const table = new Int32Array(rows * 18);
  for (let row = 0; row < rows; row++) {
    const setCube = freshSolved();
    coord.set(setCube, row);
    for (let face = 0; face < 6; face++) {
      let moved = setCube;
      for (let power = 0; power < 3; power++) {
        moved = applyMove(moved, face, 0);
        table[row * 18 + face * 3 + power] = coord.get(moved);
      }
    }
  }
  return table;
}

function makeMergeTable(): Int32Array {
  const table = new Int32Array(MERGE_ROWS * MERGE_ROWS);
  for (let x = 0; x < MERGE_ROWS; x++) {
    for (let y = 0; y < MERGE_ROWS; y++) {
      const a = freshSolved();
      const b = freshSolved();
      COORDS.edgeFirst.set(a, x);
      COORDS.edgeSecond.set(b, y);
      let valid = true;
      for (let i = 0; i < 12; i++) {
        if (a.ep[i] !== -1) {
          if (b.ep[i] !== -1) valid = false;
          else b.ep[i] = a.ep[i];
        }
      }
      table[x * MERGE_ROWS + y] = valid ? COORDS.edgeSix.get(b) : -1;
    }
  }
  return table;
}

export function buildMoveTables() {
  return {
    twist: makeMoveTable(TWIST_ROWS, COORDS.twist),
    flip: makeMoveTable(FLIP_ROWS, COORDS.flip),
    slice: makeMoveTable(SLICE_ROWS, COORDS.slice),
    cornerSix: makeMoveTable(CORNER_SIX_ROWS, COORDS.cornerSix),
    edgeSix: makeMoveTable(EDGE_SIX_ROWS, COORDS.edgeSix),
    edgeFirst: makeMoveTable(EDGE_FIRST_ROWS, COORDS.edgeFirst),
    edgeSecond: makeMoveTable(EDGE_SECOND_ROWS, COORDS.edgeSecond),
    merge: makeMergeTable(),
  };
}

import type { CubieCube } from "./cubie.ts";

function binom(n: number, k: number): number {
  if (n < k || k < 0) return 0;
  let value = 1;
  for (let i = 1; i <= k; i++) value = (value * (n - i + 1)) / i;
  return value;
}

function fact(n: number): number {
  let value = 1;
  for (let i = 2; i <= n; i++) value *= i;
  return value;
}

function spinLeft(arr: number[], lo: number, hi: number): void {
  const first = arr[lo];
  for (let i = lo; i < hi; i++) arr[i] = arr[i + 1];
  arr[hi] = first;
}

function spinRight(arr: number[], lo: number, hi: number): void {
  const last = arr[hi];
  for (let i = hi; i > lo; i--) arr[i] = arr[i - 1];
  arr[lo] = last;
}

function makePermCoord(isCorner: boolean, first: number, last: number, fromEnd: boolean) {
  const size = last - first + 1;
  const top = isCorner ? 7 : 11;
  const full = fact(size);

  return {
    get(cube: CubieCube): number {
      const perm = isCorner ? cube.cp : cube.ep;
      const seen = Array<number>(size).fill(-1);
      let a = 0;
      let x = 0;
      if (fromEnd) {
        for (let j = top; j >= 0; j--) {
          if (perm[j] >= first && perm[j] <= last) {
            a += binom(top - j, x + 1);
            seen[size - 1 - x] = perm[j];
            x++;
          }
        }
      } else {
        for (let j = 0; j <= top; j++) {
          if (perm[j] >= first && perm[j] <= last) {
            a += binom(j, x + 1);
            seen[x] = perm[j];
            x++;
          }
        }
      }
      let b = 0;
      for (let j = size - 1; j >= 0; j--) {
        let count = 0;
        while (seen[j] !== first + j) {
          spinLeft(seen, 0, j);
          count++;
        }
        b = (j + 1) * b + count;
      }
      return a * full + b;
    },
    set(cube: CubieCube, index: number): CubieCube {
      let b = index % full;
      let a = Math.floor(index / full);
      const pool = Array.from({ length: size }, (_, i) => first + i);
      for (let j = 1; j < size; j++) {
        const count = b % (j + 1);
        b = Math.floor(b / (j + 1));
        for (let i = 0; i < count; i++) spinRight(pool, 0, j);
      }
      const perm = isCorner ? cube.cp : cube.ep;
      perm.fill(-1);
      let x = size - 1;
      if (fromEnd) {
        for (let j = 0; j <= top; j++) {
          const c = binom(top - j, x + 1);
          if (a >= c) {
            perm[j] = pool[size - 1 - x];
            a -= c;
            x--;
          }
        }
      } else {
        for (let j = top; j >= 0; j--) {
          const c = binom(j, x + 1);
          if (a >= c) {
            perm[j] = pool[x];
            a -= c;
            x--;
          }
        }
      }
      return cube;
    },
  };
}

export function twistGet(cube: CubieCube): number {
  let value = 0;
  for (let i = 0; i < 7; i++) value = 3 * value + cube.co[i];
  return value;
}

export function twistSet(cube: CubieCube, value: number): CubieCube {
  let sum = 0;
  for (let i = 6; i >= 0; i--) {
    cube.co[i] = value % 3;
    sum += cube.co[i];
    value = Math.floor(value / 3);
  }
  cube.co[7] = (3 - (sum % 3)) % 3;
  return cube;
}

export function flipGet(cube: CubieCube): number {
  let value = 0;
  for (let i = 0; i < 11; i++) value = 2 * value + cube.eo[i];
  return value;
}

export function flipSet(cube: CubieCube, value: number): CubieCube {
  let sum = 0;
  for (let i = 10; i >= 0; i--) {
    cube.eo[i] = value % 2;
    sum += cube.eo[i];
    value = Math.floor(value / 2);
  }
  cube.eo[11] = sum % 2;
  return cube;
}

export function parityOf(cube: CubieCube): number {
  let parity = 0;
  for (let i = 0; i < cube.cp.length; i++) {
    for (let j = i + 1; j < cube.cp.length; j++) {
      if (cube.cp[i] > cube.cp[j]) parity ^= 1;
    }
  }
  return parity;
}

export function solvedCube(): CubieCube {
  return {
    cp: [0, 1, 2, 3, 4, 5, 6, 7],
    co: [0, 0, 0, 0, 0, 0, 0, 0],
    ep: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  };
}

export const COORDS = {
  twist: { get: twistGet, set: twistSet, size: 2187 },
  flip: { get: flipGet, set: flipSet, size: 2048 },
  cornerSix: { ...makePermCoord(true, 0, 5, false), size: 20160 },
  edgeFirst: { ...makePermCoord(false, 0, 2, false), size: 1320 },
  edgeSecond: { ...makePermCoord(false, 3, 5, false), size: 1320 },
  edgeSix: { ...makePermCoord(false, 0, 5, false), size: 665280 },
  slice: { ...makePermCoord(false, 8, 11, true), size: 11880 },
};

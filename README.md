# Rubik's Cube Solver

[![make.fun · rubiks-cube-solver-01-run-20261129](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/konisetiawan/rubiks-cube-solver/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/konisetiawan/rubiks-cube-solver/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)

A from-scratch Kociemba two-phase Rubik's Cube solver in TypeScript on Node 22 using only the standard library. It models the cube as cubies, builds coordinate and pruning tables, and runs deterministic search counted by visited nodes (30,000,000 nodes per cube, no clock, no randomness, no network).

## Usage

Run with `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR`, for example:

```sh
MAKEFUN_INPUT_DIR=./practice/input MAKEFUN_OUTPUT_DIR=./out node main.ts
```

It reads each `<id>/cube.txt` and writes `<id>/solution.txt`.

## Results

Practice-set score: 661,673 out of 1,000,000 (the house baseline, two-phase 1.0.0, scores 564,967). All 10 cubes were answered, results are deterministic across runs, and the full set takes about 20 seconds locally.

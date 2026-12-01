import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseFacelets, moveName } from "./cubie.ts";
import { solve, simplifyMoves } from "./search.ts";

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

for (const id of readdirSync(inputDir).sort()) {
  const outputFolder = join(outputDir, id);
  const outputFile = join(outputFolder, "solution.txt");

  try {
    const facelets = readFileSync(join(inputDir, id, "cube.txt"), "utf8").trim();
    const cube = parseFacelets(facelets);
    mkdirSync(outputFolder, { recursive: true });

    const result = solve(cube, { maxLength: 22, nodes: 30000000 });
    const found = result.moves === null ? [] : simplifyMoves(result.moves);
    const solution = found.map(moveName).join(" ");
    writeFileSync(outputFile, solution ? solution + "\n" : "\n");
  } catch {
    try {
      mkdirSync(outputFolder, { recursive: true });
      writeFileSync(outputFile, "\n");
    } catch {
      // Continue to the remaining instances if output fails.
    }
  }
}

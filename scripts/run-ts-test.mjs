// Runs a .mjs test that imports .ts files: transpiles them with the TypeScript compiler into a temp dir first.
import ts from "typescript";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const test = path.resolve(process.argv[2]);
const out = fs.mkdtempSync(path.join(os.tmpdir(), "tstest-"));
const map = new Map();
function emit(file) {
  if (map.has(file)) return map.get(file);
  const dest = path.join(out, path.basename(file).replace(/\.(ts|mjs)$/, ".mjs"));
  map.set(file, dest);
  let src = fs.readFileSync(file, "utf8");
  if (file.endsWith(".ts")) src = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText;
  src = src.replace(/from "(\.[^"]+)\.ts"/g, (_, p) => `from "${pathToFileURL(emit(path.resolve(path.dirname(file), p + ".ts"))).href}"`);
  fs.writeFileSync(dest, src);
  return dest;
}
await import(pathToFileURL(emit(test)).href);

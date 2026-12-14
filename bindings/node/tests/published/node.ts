// Runs the conformance vectors against @phron/image as installed from the npm registry (not the
// repo build). Usage: node node.ts <native|wasm> <vectors.json>
// native: this machine's Linux platform package (x64 or arm64) must be installed and load on its
// own.
// wasm: it must be absent, so the loader falls back to @phron/image-wasm32-wasip1.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import * as image from "@phron/image";
import { fromPackage, runVectors } from "./run-vectors.ts";

const [mode, vectorsPath] = process.argv.slice(2);
const require = createRequire(import.meta.url);
const has = (name: string): boolean => {
  try {
    require.resolve(name);
    return true;
  } catch {
    return false;
  }
};

const nativePackage = `@phron/image-linux-${process.arch}-gnu`;
if (mode === "native") {
  if (!has(nativePackage)) throw new Error(`${nativePackage} not installed`);
  // Loads the .node file directly: a broken binary throws here rather than silently falling back.
  require(nativePackage);
} else if (mode === "wasm") {
  if (has(nativePackage)) throw new Error(`${nativePackage} still installed`);
  if (!has("@phron/image-wasm32-wasip1")) throw new Error("wasm package not installed");
} else {
  throw new Error(`mode must be native or wasm, got ${mode}`);
}
if (!vectorsPath) throw new Error("usage: node node.ts <native|wasm> <vectors.json>");

const { passed, failures } = runVectors(
  fromPackage(image),
  JSON.parse(readFileSync(vectorsPath, "utf8")),
);

console.log(`${mode}: ${passed} vectors passed, ${failures.length} failed`);
if (failures.length > 0 || passed === 0) {
  console.error(JSON.stringify(failures, null, 2));
  process.exit(1);
}

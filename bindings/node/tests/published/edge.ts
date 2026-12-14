// The published WebAssembly build in Vercel's Edge Runtime emulator (the `edge-runtime` package).
// Bundled with the `edge-light` condition as Next.js does for the edge, and given the compiled
// module the way Vercel's `import wasm from "...wasm?module"` does. Run from a directory where npm
// installed @phron/image, esbuild and edge-runtime, with vectors.json and run-vectors.ts beside it:
// node edge.ts
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { EdgeRuntime } from "edge-runtime";
import { build } from "esbuild";

// The code that runs inside the edge VM. esbuild strips its types when it bundles it.
const entry = `
import { instantiate } from "@phron/image/workerd";
import { fromBinding, runVectors } from "./run-vectors.ts";
import v from "./vectors.json" with { type: "json" };
(globalThis as Record<string, unknown>).__run = async (wasm: WebAssembly.Module): Promise<string> =>
  JSON.stringify(runVectors(fromBinding(await instantiate(wasm)), v));
`;

const out = await build({
  stdin: { contents: entry, resolveDir: process.cwd(), loader: "ts" },
  bundle: true,
  format: "iife",
  platform: "neutral",
  target: "es2025",
  conditions: ["edge-light", "worker", "browser"],
  mainFields: ["module", "main"],
  write: false,
  logLevel: "warning",
});
const bundle = out.outputFiles[0];
if (!bundle) throw new Error("esbuild produced no output");

const require = createRequire(`${process.cwd()}/`);
const wasm = await WebAssembly.compile(readFileSync(require.resolve("@phron/image/wasm.wasm")));
const runtime = new EdgeRuntime({
  initialCode: bundle.text,
  extend: (context) => Object.assign(context, { __WASM__: wasm }),
});
const body = JSON.parse(await runtime.evaluate<string>("__run(__WASM__)")) as {
  passed: number;
  failures: unknown[];
};

console.log(`edge-runtime: ${body.passed} vectors passed, ${body.failures.length} failed`);
if (body.failures.length > 0 || body.passed === 0) {
  console.error(JSON.stringify(body.failures, null, 2));
  process.exit(1);
}

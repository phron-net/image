// The published WebAssembly build under Deno (the runtime Deno Deploy runs), type-checked by Deno
// (`deno run --check`). Run from a directory where npm installed @phron/image: Deno resolves the
// bare specifiers from its node_modules. The module is compiled from the file's bytes, which Deno
// allows (Workers do not); a source-phase import (`import source`) runs too, but Deno's
// TypeScript cannot parse it, so it cannot be type-checked.
import { instantiate } from "@phron/image/workerd";
import { fromBinding, runVectors } from "./run-vectors.ts";
import v from "./vectors.json" with { type: "json" };

const wasm = await WebAssembly.compile(
  await Deno.readFile(new URL(import.meta.resolve("@phron/image/wasm.wasm"))),
);
const { passed, failures } = runVectors(fromBinding(await instantiate(wasm)), v);

console.log(`deno: ${passed} vectors passed, ${failures.length} failed`);
if (failures.length > 0 || passed === 0) {
  console.error(JSON.stringify(failures, null, 2));
  Deno.exit(1);
}

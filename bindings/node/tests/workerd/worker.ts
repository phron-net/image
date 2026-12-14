// Runs the conformance vectors inside workerd (the Cloudflare Workers runtime), through the
// threadless WebAssembly build and napi-rs's deferred loader. Bundled by run.ts with esbuild,
// which leaves the `.wasm` import for workerd to load as a precompiled module.

import v from "../../../../conformance/vectors.json" with { type: "json" };
import { instantiate } from "../../phron-image.wasip1-deferred.js";
import wasmModule from "../../phron-image.wasm32-wasip1.wasm";
import { fromBinding, runVectors } from "../published/run-vectors.ts";

export default {
  async fetch(): Promise<Response> {
    return Response.json(runVectors(fromBinding(await instantiate(wasmModule)), v));
  },
};

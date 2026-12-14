// The README's Cloudflare Workers snippet, run against the published package's `./wasm` and
// `./workerd` exports (`napi prepublish` writes them at publish time, so only an installed
// package has them). Bundled and run in workerd by ../workerd/run.ts.
import wasm from "@phron/image/wasm";
import { instantiate } from "@phron/image/workerd";
import { fromBinding, runVectors } from "./run-vectors.ts";
import v from "./vectors.json" with { type: "json" };

export default {
  async fetch(): Promise<Response> {
    return Response.json(runVectors(fromBinding(await instantiate(wasm)), v));
  },
};

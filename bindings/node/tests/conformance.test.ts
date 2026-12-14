import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as image from "../ts/index.js";
import { publicLoader } from "../ts/next.js";
import { fromPackage, runVectors } from "./published/run-vectors.js";

// The cases every language binding runs; the Rust core's own test reads the same file.
const v = JSON.parse(
  readFileSync(new URL("../../../conformance/vectors.json", import.meta.url), "utf8"),
);

describe("conformance vectors", () => {
  it("the package root reproduces every vector", () => {
    const { passed, failures } = runVectors(fromPackage(image), v);
    expect(failures).toEqual([]);
    expect(passed).toBeGreaterThan(0);
  });

  // The browser-side loader is written outside the core (ADR 0001); the public vectors with a
  // width pin it, and the public error cases pin the checks it makes itself.
  for (const c of v.public.filter((c: { width?: number }) => c.width !== undefined)) {
    it(`next loader: ${c.name}`, () => {
      const loader = publicLoader({
        baseUrl: c.baseUrl,
        label: c.label,
        preset: c.preset,
        format: c.format,
      });
      expect(loader({ src: c.path, width: c.width })).toBe(c.url);
    });
  }
  for (const c of v.errors.filter((c: { kind: string }) => c.kind === "public")) {
    it(`next loader error: ${c.name}`, () =>
      expect(() => publicLoader(c)({ src: c.path, width: c.width ?? 1 })).toThrow());
  }
});

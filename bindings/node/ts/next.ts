/**
 * `next/image` loader for public sources. It runs in the browser, so it holds no signing key
 * and builds the unsigned public URL itself.
 *
 * @module @phron/image/next
 */

// The one URL builder written outside the Rust core, because the native addon cannot load in a
// browser: the `public` cases of `conformance/vectors.json` pin it to the core's output
// (tests/conformance.test.ts). It stays TypeScript: a synchronous loader cannot wait for
// WebAssembly to load (docs/adr/0001-rust-core-multi-language.md).

export interface NextImageLoaderProps {
  src: string;
  width: number;
  quality?: number;
}

export interface PublicLoaderParams {
  /** A custom domain, for example `https://img.example.com`. Pass this or `label`. */
  baseUrl?: string;
  /** The source's label, as the console shows it: `https://<label>.phronusercontent.com`. */
  label?: string;
  /** Preset name. */
  preset: string;
  format?: string;
}

// The platform's label and preset name rules, as in the core's `check_label` and
// `options::preset`.
const LABEL = /^[a-z][a-z0-9]{0,39}$/;
const PRESET = /^[a-z0-9_-]{1,32}$/;

const encodePath = (path: string): string =>
  path
    .replace(/^\/+/, "")
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

function baseOf({ baseUrl, label }: Pick<PublicLoaderParams, "baseUrl" | "label">): string {
  if (baseUrl !== undefined && label !== undefined)
    throw new TypeError("pass either baseUrl or label, not both");
  if (baseUrl !== undefined) return baseUrl.replace(/\/+$/, "");
  if (label === undefined) throw new TypeError("baseUrl or label is required");
  if (!LABEL.test(label)) throw new TypeError(`invalid source label: ${JSON.stringify(label)}`);
  return `https://${label}.phronusercontent.com`;
}

/**
 * A `next/image` custom loader for a source whose access is "public". It builds unsigned
 * URLs, so it holds no signing key and is safe in client code.
 *
 * Next.js asks for the widths in `images.deviceSizes` and `images.imageSizes`; set those to
 * the source's list of public widths.
 *
 * ```ts
 * "use client";
 * import { publicLoader } from "@phron/image/next";
 * export default publicLoader({ label: "k3mzq7xw2a", preset: "card" });
 * ```
 */
export function publicLoader(params: PublicLoaderParams) {
  const base = baseOf(params);
  if (!PRESET.test(params.preset))
    throw new TypeError(`invalid preset name: ${JSON.stringify(params.preset)}`);
  const suffix = params.format ? `@${encodeURIComponent(params.format)}` : "";
  // `quality` is ignored on purpose: a preset fixes the quality, and a public URL accepts
  // only a preset and a width.
  return ({ src, width }: NextImageLoaderProps): string => {
    // A width is a 32-bit unsigned integer, as in the core.
    if (!Number.isInteger(width) || width <= 0 || width > 0xffff_ffff)
      throw new TypeError("width must be a positive integer");
    return `${base}/_/pr:${params.preset}/w:${width}/plain/${encodePath(src)}${suffix}`;
  };
}

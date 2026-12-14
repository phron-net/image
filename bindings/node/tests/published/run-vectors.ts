// The one runner of conformance/vectors.json for JavaScript. Every host hands it the library it
// loaded and reports what it returns: vitest (tests/conformance.test.ts), workerd
// (tests/workerd/worker.ts), and the package installed from npm in Node, workerd, Deno and
// Vercel Edge (this directory). So every host runs every section of the file.
// It sits in tests/published because verify-published.yml copies this directory's scripts flat
// beside the installed package; the other hosts import it from here.

/** A URL builder: one params object in, a URL out. */
type Build = (params: never) => string;

/** What the runner calls: the four URL builders, an option helper by name, and roundedExpiry. */
export interface Library {
  signUrl: Build;
  publicUrl: Build;
  apiUrl: Build;
  infoUrl: Build;
  option(call: string, args: unknown[]): string;
  roundedExpiry(nowSeconds: number, ttlSeconds: number, bucketSeconds: number): number;
}

/** A case that did not give what the vector file expects. */
export interface Failure {
  name: string;
  got: unknown;
  want: unknown;
}

export interface Result {
  passed: number;
  failures: Failure[];
}

type Helper = (...args: unknown[]) => string;

const helper = (helpers: Record<string, Helper | undefined>, name: string): Helper => {
  const found = helpers[name];
  if (!found) throw new Error(`no option helper ${name}`);
  return found;
};

/** The package root, `@phron/image`: `options.width(...)`, `roundedExpiry(ttl, bucket, nowMs)`. */
export function fromPackage(pkg: {
  signUrl: Build;
  publicUrl: Build;
  apiUrl: Build;
  infoUrl: Build;
  options: object;
  roundedExpiry(ttlSeconds: number, bucketSeconds?: number, nowMs?: number): number;
}): Library {
  const helpers = pkg.options as Record<string, Helper | undefined>;
  return {
    signUrl: pkg.signUrl,
    publicUrl: pkg.publicUrl,
    apiUrl: pkg.apiUrl,
    infoUrl: pkg.infoUrl,
    option: (call, args) => helper(helpers, call)(...args),
    roundedExpiry: (now, ttl, bucket) => pkg.roundedExpiry(ttl, bucket, now * 1000),
  };
}

/** The napi binding itself, as the WebAssembly loaders return it: `optionWidth(...)`, seconds. */
export function fromBinding(binding: Omit<Library, "option">): Library {
  const helpers = binding as unknown as Record<string, Helper | undefined>;
  return {
    signUrl: binding.signUrl,
    publicUrl: binding.publicUrl,
    apiUrl: binding.apiUrl,
    infoUrl: binding.infoUrl,
    option: (call, args) =>
      helper(helpers, `option${call.charAt(0).toUpperCase()}${call.slice(1)}`)(...args),
    roundedExpiry: binding.roundedExpiry,
  };
}

type Case = Record<string, unknown> & { name: string; url: string };

interface Vectors {
  key: string;
  salt: string;
  sign: Case[];
  public: Case[];
  api: Case[];
  info: Case[];
  options: { call: string; args: unknown[]; out: string }[];
  optionErrors: { call: string; args: unknown[] }[];
  roundedExpiry: { nowSeconds: number; ttl: number; bucket: number; out: number }[];
  errors: (Record<string, unknown> & { name: string; kind: string })[];
}

const call = (build: Build, params: unknown): string => (build as (p: unknown) => string)(params);

const throws = (run: () => unknown): boolean => {
  try {
    run();
    return false;
  } catch {
    return true;
  }
};

/** Run every section of the vector file (its parsed JSON) against one library. */
export function runVectors(library: Library, vectors: unknown): Result {
  const v = vectors as Vectors;
  const failures: Failure[] = [];
  let passed = 0;
  const check = (name: string, run: () => unknown, want: unknown): void => {
    let got: unknown;
    try {
      got = run();
    } catch (error) {
      got = `threw: ${error instanceof Error ? error.message : String(error)}`;
    }
    if (got === want) passed++;
    else failures.push({ name, got, want });
  };
  const builders: Record<string, Build | undefined> = {
    sign: library.signUrl,
    public: library.publicUrl,
    api: library.apiUrl,
    info: library.infoUrl,
  };

  for (const c of v.sign)
    check(
      `sign: ${c.name}`,
      () => call(library.signUrl, { key: v.key, salt: v.salt, ...c }),
      c.url,
    );
  for (const c of v.public) check(`public: ${c.name}`, () => call(library.publicUrl, c), c.url);
  for (const c of v.api) check(`api: ${c.name}`, () => call(library.apiUrl, c), c.url);
  for (const c of v.info) check(`info: ${c.name}`, () => call(library.infoUrl, c), c.url);
  for (const c of v.options)
    check(`option ${c.call}(${c.args.join(", ")})`, () => library.option(c.call, c.args), c.out);
  for (const c of v.optionErrors)
    check(
      `option error ${c.call}(${c.args.join(", ")})`,
      () => throws(() => library.option(c.call, c.args)),
      true,
    );
  for (const c of v.roundedExpiry)
    check(
      `roundedExpiry now=${c.nowSeconds} ttl=${c.ttl} bucket=${c.bucket}`,
      () => library.roundedExpiry(c.nowSeconds, c.ttl, c.bucket),
      c.out,
    );
  for (const c of v.errors) {
    const build = builders[c.kind];
    if (!build)
      failures.push({ name: `error: ${c.name}`, got: `unknown kind ${c.kind}`, want: "" });
    else check(`error: ${c.name}`, () => throws(() => call(build, c)), true);
  }
  return { passed, failures };
}

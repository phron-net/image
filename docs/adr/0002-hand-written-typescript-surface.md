# 0002. The TypeScript surface of `@phron/image` is written by hand over the generated binding

Status: accepted, 2026-12-14.

## Context

napi-rs generates `native.d.cts` from the Binding: one function per `#[napi]` export
(`signUrl`, `optionWidth`, ...). The Language Package does not export that file. It exports
`ts/index.ts` and `ts/options.ts`, which call the Binding and restate its types. The two
`options.ts` literal unions, `ResizeType` and `Gravity`, repeat the Core's lists of resize types
and gravities.

napi-rs could generate most of that surface instead. `#[napi(namespace = "options")]` would give
`options.width(...)`, and `#[napi(string_enum)]` would give the two unions from Rust enums. The
napi-derive-backend in `Cargo.lock` (7.0.1) supports both. An architecture review on 2026-12-14
weighed deleting `ts/options.ts` this way.

## Decision

Keep the TypeScript surface hand-written. No URL rule lives in it: every function calls the
Binding, and the Core checks every value.

- **phron.net's library reference is built from it.** `scripts/reference.sh` runs TypeDoc on
  `ts/index.ts` and `ts/next.ts` in CI's `reference` job, which builds no Rust. A generated
  surface exists only after `napi build`, so that job would need the Rust toolchain. TypeDoc
  would also document a re-exported generated namespace instead of the documented signatures it
  reads now.
- **It is the JavaScript shape of the interface, not a copy of it.** It takes `readonly` arrays,
  gives `roundedExpiry` its defaults (a one-hour Expiry Bucket, `Date.now()`) and its millisecond
  clock, and carries the doc comments in phron.net's words.

## Consequences

- `ResizeType` and `Gravity` are the one place a Core list is repeated in TypeScript. A value the
  union allows but the Core refuses still throws, and the `optionErrors` vectors pin the refusal.
  When the Core gains a resize type or a gravity, add it to `ts/options.ts` in the same change.
- Revisit this if the reference job starts building the Binding anyway, or if TypeDoc can
  document a generated namespace as fully as the hand-written one.

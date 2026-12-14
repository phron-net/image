# phron-image

## 0.3.4 — 2026-12-14

### Fixed

- [a1a6941](https://github.com/phron-net/image/commit/a1a6941a19e19c82396997de284034f7658d31dc) A source label is checked the way the platform checks it: a lowercase letter, then lowercase letters and digits, at most 40 characters. A label with a hyphen or a capital letter, or one that starts with a digit, now fails with `invalid source label` when the URL is built. Before, it produced a URL that Phron could never answer. The examples use a label shaped like the one the console shows. — Thanks @envoi-zonhoren!

## 0.3.3 — 2026-12-14

### Changed

- [f69563d](https://github.com/phron-net/image/commit/f69563dc2a01ee514b965ff0c73676719d19ba65) The reference and README use the console's words: `key` and `salt` are the two halves of one signing key, and `path` is the object path inside the source. — Thanks @envoi-zonhoren!

## 0.3.2 — 2026-12-05

### Changed

- [7ad0146](https://github.com/phron-net/image/commit/7ad0146d253a0f3fd644279eeae6ed0c842b7cfd) The library reference reads for the people who call the library: the crate overview, the options module and `@phron/image/next` no longer carry notes for this repository's contributors (test files, a design record, a server constant). — Thanks @envoi-zonhoren!

## 0.3.1 — 2026-11-17

### Added

- [d573aca](https://github.com/phron-net/image/commit/d573aca2ef874ac228587209ff50ba5f5f282be7) The Rust crate `phron-image` is now published on crates.io. It and the npm package `@phron/image` share one version number from here on. — Thanks @envoi-zonhoren!


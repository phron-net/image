# @phron/image

## 0.4.0 — 2026-12-14

### Changed

- [48d2550](https://github.com/phron-net/image/commit/48d2550836bc9264b806df74adb498eaa1a8a326) A preset name is checked the way the platform checks it: 1 to 32 lowercase letters, digits, `_` or `-`. `options::preset` (Rust) now returns a `Result`, and `options.preset`, `publicUrl` and the Next.js `publicLoader` throw `invalid preset name` for any other name. Before, `options.preset` wrote the name as given while `publicUrl` percent-encoded it, so one preset could give two different URLs, neither of which Phron would answer. Error messages now name a base URL, a source label and the TTL in the same words in every language, and the Next.js loader refuses a width above 4294967295, as `publicUrl` does. — Thanks @envoi-zonhoren!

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

### Patch changes

- Bumped due to fixed dependency group policy

## 0.3.0 — 2026-11-13

### Added

- [376a25b](https://github.com/phron-net/image/commit/376a25bbe47c1ae680597f33d41a56d6a19e8565) A native binary for Linux arm64 (`@phron/image-linux-arm64-gnu`). Both Linux binaries now load on glibc 2.17 or later; the x64 binary previously needed glibc 2.34, so Amazon Linux 2, RHEL 8, Debian 11 and Ubuntu 20.04 fell back to WebAssembly. — Thanks @envoi-zonhoren!

### Changed

- [376a25b](https://github.com/phron-net/image/commit/376a25bbe47c1ae680597f33d41a56d6a19e8565) Requires Node.js 26 or later. — Thanks @envoi-zonhoren!

## 0.2.0 — 2026-11-13

### Changed

- [6e9d858](https://github.com/phron-net/image/commit/6e9d858824f4ccb34e3d826ef4de895a678f1007) Requires Node.js 22.18 or later. Node.js 20 reached end of life on 2026-04-30 and is no longer tested. — Thanks @envoi-zonhoren!

## 0.1.1 — 2026-11-12

### Fixed

- [abd78fb](https://github.com/phron-net/image/commit/abd78fb152255c7c7e431ff7f3d4436c30664d28) The npm package now ships its README and LICENSE, so the package page on npmjs.com shows the usage guide. — Thanks @envoi-zonhoren!



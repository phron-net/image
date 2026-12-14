---
cargo/phron-image: minor (Changed)
npm/@phron/image: minor (Changed)
---

A preset name is checked the way the platform checks it: 1 to 32 lowercase letters, digits, `_` or `-`. `options::preset` (Rust) now returns a `Result`, and `options.preset`, `publicUrl` and the Next.js `publicLoader` throw `invalid preset name` for any other name. Before, `options.preset` wrote the name as given while `publicUrl` percent-encoded it, so one preset could give two different URLs, neither of which Phron would answer. Error messages now name a base URL, a source label and the TTL in the same words in every language, and the Next.js loader refuses a width above 4294967295, as `publicUrl` does.

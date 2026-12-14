---
cargo/phron-image: patch (Fixed)
npm/@phron/image: patch (Fixed)
---

A source label is checked the way the platform checks it: a lowercase letter, then lowercase letters and digits, at most 40 characters. A label with a hyphen or a capital letter, or one that starts with a digit, now fails with `invalid source label` when the URL is built. Before, it produced a URL that Phron could never answer. The examples use a label shaped like the one the console shows.

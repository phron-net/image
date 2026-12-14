# Phron Image SDK

The libraries that build and sign URLs for Phron's image service, one per language, all backed by one Rust implementation. The platform terms below (**Image Source**, **Signing Key**, **Preset** and the rest) are the Phron console's (`phron-net/console`, `GLOSSARY.md`), restated here as an SDK user meets them.

## Language

### Image Sources

**Image Source**:
A named origin an Organization registers with Phron for image processing. Every URL this SDK builds names exactly one.
_Avoid_: Origin (bare), bucket (a source may point at one but is not one)

**Source Label**:
The short random identifier, lowercase letters and digits only, that the platform gives an **Image Source** for good. It names the source in its **Delivery Address** and in **API URLs**, and it is never a name the customer picks.
_Avoid_: Source name, slug, subdomain

**Delivery Address**:
The host at which browsers reach one **Image Source**: `<label>.phronusercontent.com`.
_Avoid_: CDN URL, base URL (the SDK's `baseUrl` also takes a **Custom Domain**), endpoint

**Custom Domain**:
A hostname the customer owns that serves an **Image Source**'s **Browser URLs** in place of its **Delivery Address**, and never serves **API URLs**.
_Avoid_: Vanity domain, CNAME

**Access**:
An **Image Source**'s setting for which kinds of URL it answers: API key only, API key and signed URLs, or public as well.
_Avoid_: Visibility, mode, privacy

**Public Source**:
An **Image Source** whose **Access** is public. It answers **Public URLs** besides **Signed URLs** and **API URLs**.
_Avoid_: Unsigned source, open source, anonymous source

**Preset**:
A named bundle of **Processing Options** kept on an **Image Source**, which a URL names as `pr:<name>` instead of spelling the options out.
_Avoid_: Named transformation, variant, template

**Public Width**:
One of the widths a **Public Source** accepts in a **Public URL**.
_Avoid_: Allowed size, breakpoint, device size (Next.js's word for the list it asks for)

**Derivative**:
The image Phron returns for a URL: an original with **Processing Options** or a **Preset** applied. The platform never stores one.
_Avoid_: Variant, rendition, transform

**Object Path**:
Where an original lives inside its **Image Source**, as the caller writes it, before the SDK percent-encodes it.
_Avoid_: Source path, src, file name, key (S3's word)

### Credentials

**Signing Key**:
A pair of hex secrets an **Image Source** holds, its key and its salt, with which the customer signs **Browser URLs**. It proves who made a URL and authenticates no request.
_Avoid_: "Signing key" for the key half alone, signing secret, image key, API key

**API Key**:
A secret bearer credential an application sends with **API URLs** (and with LLM requests). It never signs anything.
_Avoid_: Key (bare), token, secret key, **Signing Key**

### URLs

**Browser URL**:
A URL on a **Delivery Address** or **Custom Domain** that a browser loads with no credential: a **Signed URL** or a **Public URL**.
_Avoid_: Delivery URL, CDN URL, image URL (an **API URL** returns an image too)

**Signed URL**:
A **Browser URL** that carries a signature made with a **Signing Key** over its **Signed Path**. It may use any **Processing Option**.
_Avoid_: Secure URL, private URL, presigned URL (S3's word)

**Public URL**:
An unsigned **Browser URL** to a **Public Source**, naming one **Preset** and at most one **Public Width** and nothing else.
_Avoid_: Unsigned URL, anonymous URL; "public URL" for the **Delivery Address**

**API URL**:
A URL on `api.phron.net` that names an **Image Source** by its **Source Label** and is sent with an **API Key**. It is never signed.
_Avoid_: Server URL, authenticated URL

**Info URL**:
An **API URL** that returns facts about an original (its size, its format) instead of a **Derivative**.
_Avoid_: Metadata URL, probe

**Signed Path**:
The part of a **Signed URL** its signature covers: everything after the signature, starting with its slash, exactly as sent (percent-encoding included).
_Avoid_: URL path, canonical path, string to sign

**Processing Option**:
One `name:arguments` segment of a URL that tells Phron how to make the **Derivative** (`w:800`, `rs:fit:800:800`, `pr:card`).
_Avoid_: Transformation, parameter, modifier, filter

**Info Option**:
One `name:arguments` segment of an **Info URL** that selects a fact to return (`size:1`). It is a different set from the **Processing Options**.
_Avoid_: Processing option, field

**Output Format**:
The image format of a **Derivative**, written as an `@<format>` suffix after the **Object Path** or as an `f:` **Processing Option**; the suffix wins when both are present.
_Avoid_: Extension, file type, content type

**Expiry**:
An `exp:<unix seconds>` segment among a URL's options that ends the URL's life. It is part of the **Signed Path** but is not a **Processing Option**: Phron removes it before making the **Derivative**.
_Avoid_: TTL (the lifetime asked for, before rounding), deadline

**Expiry Bucket**:
The fixed window of time an **Expiry** is rounded up to, so that every render inside one window produces the same URL and the browser cache keeps working. It has nothing to do with a storage bucket.
_Avoid_: Bucket (bare), cache window, granularity

### The SDK

**Core**:
The Rust crate in `crates/phron-image`: the one implementation of building and signing every kind of URL, with no I/O.
_Avoid_: Engine, server, library (bare)

**Binding**:
The generated layer that exposes the **Core** to one language (napi-rs for Node).
_Avoid_: Wrapper, port, reimplementation

**Language Package**:
What a developer installs for one language other than Rust (`@phron/image`): a **Binding** plus that language's helpers. Rust code uses the **Core** itself.
_Avoid_: SDK (the SDK is all of them), client, client library

**Conformance Vector**:
One case of input and expected URL in the shared vector file, made by code that shares nothing with the **Core**, which every **Language Package** must reproduce byte for byte.
_Avoid_: Fixture, golden file, snapshot

## Names that are not ours alone

**`phron-image`**:
In this repository, the **Core** crate. In the Phron console's code and docs, the same name is the platform service that answers **Browser URLs** and **API URLs**. Name the service "the read path" here.

## Relationships

- An **Image Source** has exactly one **Source Label**, one **Delivery Address** and one **Access**, zero to two **Custom Domains**, zero to two **Signing Keys** and zero or more **Presets**; a **Public Source** also has its list of **Public Widths**.
- A **Signed URL** is signed by exactly one **Signing Key** over exactly one **Signed Path**, which holds zero or more **Processing Options**, zero or more **Expiries** (the earliest counts), one **Object Path** and at most one `@` **Output Format**.
- A **Public URL** names exactly one **Preset** and at most one **Public Width**.
- An **API URL** is sent with exactly one **API Key** and is never served on a **Custom Domain**; an **Info URL** is one kind of **API URL**.
- Every **Language Package** reaches the one **Core** through exactly one **Binding** and passes every **Conformance Vector**.

## Flagged ambiguities

- **Source Label** shape: the platform mints labels of lowercase letters and digits and refuses any other, but the **Core** also accepts hyphens and capitals, and every example in this repository uses a name-like label (`my-source`, `acme`). Open: should the **Core** refuse what the platform refuses, and should the examples show a label that looks minted?

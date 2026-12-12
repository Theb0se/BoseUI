import type { ToolMeta, ToolCategory } from "./types";

export const TOOLS_REGISTRY: ToolMeta[] = [
  {
    slug: "json-formatter",
    name: "JSON Formatter, Validator & Minifier",
    seoTitle: "JSON Formatter & Validator — Format, Minify & Inspect",
    seoDescription:
      "Format, validate, and minify JSON locally in your browser with line-column error reporting, key sorting, byte savings, and collapsible tree inspection.",
    shortDescription:
      "Format, validate, and minify JSON payloads with exact line and column error reporting, alphabetical key sorting, and an interactive tree view.",
    category: "JSON and Data",
    icon: "json",
    formats: ["JSON"],
    tags: ["json", "formatter", "validator", "minifier", "tree view"],
    keywords: [
      "json formatter",
      "json validator",
      "json minifier",
      "pretty print json",
      "json syntax checker",
      "json tree viewer",
    ],
    related: ["base64", "url-encoder", "jwt-decoder", "regex-tester"],
    faq: [
      {
        q: "Does this JSON formatter send my payload to a server?",
        a: "No. Parsing, validation, formatting, and minification run exclusively in your browser using JavaScript and a local Web Worker for large inputs.",
      },
      {
        q: "How are large JSON files handled without freezing the tab?",
        a: "Payloads over 1 MB automatically switch to a manual Run trigger and execute off the main thread in a Web Worker so typing stays responsive.",
      },
      {
        q: "Does Sort Keys change array element order?",
        a: "No. Alphabetical key sorting recursively orders object keys while leaving array element order intact.",
      },
    ],
    examples: [
      {
        label: "API Config",
        input:
          '{"service":"boseui-edge","version":2,"features":["springs","tools"],"limits":{"maxPayloadMb":5,"timeoutMs":1500},"active":true}',
      },
      {
        label: "Nested Array",
        input:
          '[{"id":2,"role":"admin","tags":["ui","ts"]},{"id":1,"role":"editor","tags":["css","a11y"]}]',
      },
      {
        label: "Syntax Error",
        input: '{\n  "name": "BoseUI",\n  "trailing": true,\n}',
      },
    ],
    howToUse: [
      "Paste JSON or drop a .json file into the left input pane.",
      "Pick Format, Minify, or Validate, and adjust indentation or key sorting.",
      "Inspect the formatted text or toggle Tree View, then copy or download the output.",
    ],
    isNew: true,
    dependencies: [],
    relatedResource: {
      label: "Inspect SQL Data Grid component",
      href: "/components/sql-data-grid",
      kind: "component",
    },
  },
  {
    slug: "base64",
    name: "Base64 Encode & Decode",
    seoTitle: "Base64 Encoder & Decoder — UTF-8 Text, Files & Data URLs",
    seoDescription:
      "Encode and decode Base64 strings and local files with UTF-8 support, URL-safe mode, and image data-URL previews directly in your browser.",
    shortDescription:
      "Encode text or local files to standard or URL-safe Base64, decode Base64 back to UTF-8 text, and preview image data URLs without uploading anything.",
    category: "Text and Encoding",
    icon: "base64",
    formats: ["Text", "File"],
    tags: ["base64", "encode", "decode", "utf-8", "data-url", "file"],
    keywords: [
      "base64 encode",
      "base64 decode",
      "base64url converter",
      "image to base64 data url",
      "utf8 base64 encoder",
    ],
    related: ["url-encoder", "jwt-decoder", "hash-generator", "json-formatter"],
    faq: [
      {
        q: "Why does this tool use TextEncoder instead of bare btoa?",
        a: "Browser btoa throws on non-Latin1 characters like emojis or accented text. Encoding UTF-8 bytes with TextEncoder avoids character corruption.",
      },
      {
        q: "What is URL-safe Base64?",
        a: "URL-safe Base64 (RFC 4648 Section 5) replaces + with - and / with _ and optionally omits = padding so tokens work cleanly in URLs and JWTs.",
      },
      {
        q: "Are dropped files uploaded anywhere?",
        a: "No. Files are read locally via the browser FileReader API and converted strictly in memory.",
      },
    ],
    examples: [
      {
        label: "UTF-8 Text",
        input: "BoseUI — Kinetic React components & hooks 🚀",
      },
      {
        label: "Decode Base64",
        input: "eyJhcHAiOiJCb3NlVUkiLCJjbGllbnRPbmx5Ijp0cnVlfQ==",
      },
      {
        label: "URL-Safe Token",
        input: "https://boseui.site/tools/base64?ref=docs&tab=encode",
      },
    ],
    howToUse: [
      "Choose Encode or Decode mode, or drop a local file onto the input pane.",
      "Toggle URL-safe encoding or Data URL prefix when preparing web or image assets.",
      "Copy the Base64 or decoded UTF-8 result, or click Swap to reverse direction.",
    ],
    isNew: true,
    dependencies: [],
    relatedResource: {
      label: "Explore FileDropZone component",
      href: "/components/file-drop-zone",
      kind: "component",
    },
  },
  {
    slug: "url-encoder",
    name: "URL Encode & Decode",
    seoTitle: "URL Encoder & Decoder — Component, Full URL & Query Parser",
    seoDescription:
      "Encode and decode URLs or query components locally in your browser, with automatic query-string parameter parsing into a clean key-value table.",
    shortDescription:
      "Encode or decode URL components and full URIs while inspecting parsed query-string parameters in a structured key-value table.",
    category: "Web and URLs",
    icon: "url",
    formats: ["URL", "Query"],
    tags: ["url", "encode", "decode", "percent-encoding", "query-string"],
    keywords: [
      "url encoder",
      "url decoder",
      "encodeuricomponent online",
      "query string parser",
      "percent encoding tool",
    ],
    related: ["base64", "json-formatter", "regex-tester", "case-converter"],
    faq: [
      {
        q: "When should I pick Component mode vs Full URL mode?",
        a: "Use Component mode (encodeURIComponent) for query values and path segments where ?, &, =, and / must be escaped. Use Full URL mode (encodeURI) to preserve URL structure.",
      },
      {
        q: "How are plus signs (+) handled in query strings?",
        a: "In application/x-www-form-urlencoded query strings, + represents a space. You can toggle plus-as-space decoding when inspecting form-encoded URLs.",
      },
      {
        q: "What happens if an encoded sequence is malformed?",
        a: "Malformed percent sequences such as %E0%A4%A are caught immediately and reported without interrupting your editing.",
      },
    ],
    examples: [
      {
        label: "Full Search URL",
        input:
          "https://boseui.site/tools?q=json%20formatter&category=JSON%20and%20Data&utm_source=docs",
      },
      {
        label: "Query Value",
        input: "redirect=/dashboard?tab=keys&filter=active+only",
      },
      {
        label: "Unicode Path",
        input: "https://example.com/search?city=Zürich&greeting=こんにちは",
      },
    ],
    howToUse: [
      "Select Encode or Decode and choose Component or Full URL mode.",
      "Paste a URL, path segment, or raw query string into the input box.",
      "Copy the encoded/decoded output or inspect every decoded query parameter in the table.",
    ],
    isNew: true,
    dependencies: [],
    relatedResource: {
      label: "See useQueryState React hook",
      href: "/hooks/use-query-state",
      kind: "hook",
    },
  },
  {
    slug: "uuid-generator",
    name: "UUID v4 & v7 Generator",
    seoTitle: "UUID v4 & v7 Generator — RFC 9562 Client-Side IDs",
    seoDescription:
      "Generate 1 to 1000 cryptographically random UUID v4 or time-ordered RFC 9562 UUID v7 identifiers in your browser with uppercase and hyphen toggles.",
    shortDescription:
      "Generate batches of cryptographically random UUID v4 or time-ordered RFC 9562 UUID v7 identifiers in your browser using Web Crypto.",
    category: "Security and IDs",
    icon: "uuid",
    tags: ["uuid", "uuidv4", "uuidv7", "guid", "rfc-9562", "web-crypto"],
    keywords: [
      "uuid generator",
      "uuid v7 generator",
      "uuid v4 generator",
      "bulk uuid generator",
      "rfc 9562 uuid v7",
    ],
    related: ["random-string-generator", "hash-generator", "timestamp-converter", "jwt-decoder"],
    faq: [
      {
        q: "What is the difference between UUID v4 and UUID v7?",
        a: "UUID v4 uses 122 random bits and sorts randomly. UUID v7 puts a 48-bit Unix millisecond timestamp first followed by random bits, making database indexes sequential.",
      },
      {
        q: "How is randomness generated?",
        a: "All random bytes come directly from the browser Web Crypto API (crypto.randomUUID and crypto.getRandomValues), never Math.random.",
      },
      {
        q: "Can I strip hyphens or switch to uppercase?",
        a: "Yes. Both uppercase formatting and hyphen removal update the generated output immediately for single or bulk batches up to 1,000 IDs.",
      },
    ],
    examples: [
      {
        label: "5 UUID v7",
        input: "version=v7;count=5",
      },
      {
        label: "10 Uppercase v4",
        input: "version=v4;count=10;uppercase=true",
      },
      {
        label: "Compact Hex IDs",
        input: "version=v7;count=5;noHyphens=true",
      },
    ],
    howToUse: [
      "Choose UUID v4 (random) or UUID v7 (Unix timestamp-ordered per RFC 9562).",
      "Set the count from 1 to 1000 and toggle uppercase or hyphen removal.",
      "Click Generate to mint fresh IDs and copy or download the full list.",
    ],
    isNew: true,
    dependencies: [],
    relatedResource: {
      label: "Explore useCopyToClipboard hook",
      href: "/hooks/use-copy-to-clipboard",
      kind: "hook",
    },
  },
  {
    slug: "timestamp-converter",
    name: "Unix Timestamp Converter",
    seoTitle: "Unix Timestamp Converter — Seconds, Milliseconds & Time Zones",
    seoDescription:
      "Convert Unix seconds or milliseconds and ISO 8601 dates across any IANA time zone with automatic unit detection, relative time, and a live UTC clock.",
    shortDescription:
      "Convert between Unix epoch seconds, milliseconds, ISO 8601 strings, relative time, and any IANA time zone using built-in browser Intl APIs.",
    category: "Time and Numbers",
    icon: "timestamp",
    tags: ["timestamp", "unix", "epoch", "iso-8601", "timezone", "intl"],
    keywords: [
      "unix timestamp converter",
      "epoch converter",
      "milliseconds to date",
      "iso 8601 converter",
      "iana timezone converter",
    ],
    related: ["uuid-generator", "jwt-decoder", "px-rem-converter", "json-formatter"],
    faq: [
      {
        q: "How does automatic seconds vs milliseconds detection work?",
        a: "Numeric timestamps with 11 or more digits (or values >= 1e11) are treated as milliseconds; smaller integer values are treated as seconds, with a manual override anytime.",
      },
      {
        q: "Which time zones are supported?",
        a: "All standard IANA time zones supported by your browser Intl.DateTimeFormat runtime, such as UTC, America/New_York, Europe/London, and Asia/Kolkata.",
      },
      {
        q: "Can I convert an ISO 8601 date back to a Unix timestamp?",
        a: "Yes. Paste any ISO 8601 or valid date string and the tool outputs both Unix seconds and milliseconds alongside formatted regional times.",
      },
    ],
    examples: [
      {
        label: "Epoch Seconds",
        input: "1735689600",
      },
      {
        label: "Epoch Milliseconds",
        input: "1765556889123",
      },
      {
        label: "ISO 8601 String",
        input: "2026-12-12T10:58:09Z",
      },
    ],
    howToUse: [
      "Enter a Unix timestamp (seconds or milliseconds) or an ISO 8601 date string.",
      "Pick an IANA time zone or click Use Now to snapshot the live clock.",
      "Read the converted ISO, UTC, local, relative, and epoch outputs or copy any value.",
    ],
    isNew: true,
    dependencies: [],
    relatedResource: {
      label: "See useRelativeTime & useLocaleTime hooks",
      href: "/hooks/use-relative-time",
      kind: "hook",
    },
  },
  {
    slug: "hash-generator",
    name: "Hash & HMAC Generator",
    seoTitle: "SHA-256 & HMAC Hash Generator — Text & Local File Hashing",
    seoDescription:
      "Compute SHA-1, SHA-256, SHA-384, SHA-512, and HMAC digests for text or local files using Web Crypto, plus compare checksums for an exact match.",
    shortDescription:
      "Compute SHA-1, SHA-256, SHA-384, SHA-512, and HMAC digests for text or local files via Web Crypto and verify checksums side by side.",
    category: "Security and IDs",
    icon: "hash",
    formats: ["SHA", "HMAC"],
    tags: ["hash", "sha-256", "sha-512", "hmac", "checksum", "web-crypto"],
    keywords: [
      "sha256 hash generator",
      "hmac generator",
      "file checksum verifier",
      "sha512 online",
      "web crypto digest",
    ],
    related: ["base64", "jwt-decoder", "random-string-generator", "uuid-generator"],
    faq: [
      {
        q: "Why is MD5 not included?",
        a: "The browser Web Crypto API (crypto.subtle) implements SHA-1 and the SHA-2 family (SHA-256, SHA-384, SHA-512) natively with zero external dependencies.",
      },
      {
        q: "How are file hashes computed?",
        a: "Dropped files are read locally as an ArrayBuffer via FileReader and hashed directly in memory using crypto.subtle.digest.",
      },
      {
        q: "Should I use SHA-1 for security signatures?",
        a: "No. SHA-1 is provided only for legacy checksum verification. Use SHA-256, SHA-384, or SHA-512 for integrity checks and HMAC signatures.",
      },
    ],
    examples: [
      {
        label: "Plain Text",
        input: "BoseUI verifies checksums locally in your browser.",
      },
      {
        label: "JSON Webhook Body",
        input: '{"event":"invoice.paid","id":"evt_2026_01"}',
      },
      {
        label: "Unicode Input",
        input: "checksum-café-東京-🔐",
      },
    ],
    howToUse: [
      "Type text or drop a local file into the input pane to hash its exact bytes.",
      "Select SHA-1, SHA-256, SHA-384, or SHA-512, and optionally enable HMAC with a secret.",
      "Paste an expected digest in the Compare box to verify match or mismatch.",
    ],
    isNew: true,
    dependencies: [],
    relatedResource: {
      label: "Explore CipherScrambleText component",
      href: "/components/cipher-scramble-text",
      kind: "component",
    },
  },
  {
    slug: "case-converter",
    name: "Case Converter & Slug Generator",
    seoTitle: "Case Converter & URL Slug Generator — camelCase to kebab-case",
    seoDescription:
      "Convert identifiers and titles between camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, Title Case, and ASCII URL slugs locally.",
    shortDescription:
      "Transform variable names, headings, and phrases between camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, Title Case, and clean URL slugs.",
    category: "Text and Encoding",
    icon: "case",
    tags: ["case", "camelCase", "snake_case", "kebab-case", "slug", "text"],
    keywords: [
      "case converter",
      "camelCase to snake_case",
      "slug generator",
      "kebab case converter",
      "constant case converter",
    ],
    related: ["url-encoder", "regex-tester", "base64", "px-rem-converter"],
    faq: [
      {
        q: "How does it split acronyms and numbers?",
        a: "Tokenization recognizes transitions such as XMLParser -> xml parser and v2Api -> v2 api so acronyms and version numbers stay intact.",
      },
      {
        q: "How are accented Unicode characters turned into URL slugs?",
        a: "Slug mode normalizes text with Unicode NFD decomposition, strips combining diacritics, and transliterates common characters into clean ASCII hyphens.",
      },
      {
        q: "Can I convert multiple lines at once?",
        a: "Yes. Multi-line input converts each non-empty line independently so you can rename lists of keys or headings in one pass.",
      },
    ],
    examples: [
      {
        label: "Mixed Acronyms",
        input: "getHTTPResponseCode\nXMLParserV2\nuser_profile_avatar",
      },
      {
        label: "Article Title",
        input: "Café & Crème Brûlée: A 2026 Guide to UI Motion!",
      },
      {
        label: "Config Keys",
        input: "NEXT_PUBLIC_POSTHOG_HOST\nmaxRetryAttempts\nrate-limit-window",
      },
    ],
    howToUse: [
      "Paste one or more identifiers, headings, or phrases into the input box.",
      "Choose a primary output case or inspect all 9 converted formats in the output panel.",
      "Copy any single line or the full converted block with one click.",
    ],
    isNew: true,
    dependencies: [],
    relatedResource: {
      label: "Browse BoseUI Naming & Docs",
      href: "/docs",
      kind: "docs",
    },
  },
  {
    slug: "px-rem-converter",
    name: "px to rem / em Converter",
    seoTitle: "px to rem & em Converter — Single Values & Bulk CSS Blocks",
    seoDescription:
      "Convert px to rem and em with a configurable root font size, reference scale table, and bulk CSS block converter that runs locally in your browser.",
    shortDescription:
      "Convert pixel measurements to rem or em with configurable root and parent sizes, a quick reference table, and bulk CSS stylesheet conversion.",
    category: "Design and CSS",
    icon: "css",
    formats: ["CSS"],
    tags: ["css", "px", "rem", "em", "typography", "responsive"],
    keywords: [
      "px to rem converter",
      "rem to px",
      "css px to rem bulk",
      "em to px calculator",
      "root font size converter",
    ],
    related: ["color-converter", "case-converter", "timestamp-converter", "regex-tester"],
    faq: [
      {
        q: "What is the difference between rem and em?",
        a: "rem is relative to the root html font size (commonly 16px), whereas em is relative to the current element or parent font size.",
      },
      {
        q: "How does Bulk CSS mode preserve 1px borders?",
        a: "You can enable the Skip 1px option so hairline borders like border: 1px solid stay in px while spacing, padding, and font sizes convert to rem.",
      },
      {
        q: "Can I convert rem back to px?",
        a: "Yes. Click Swap or switch direction to rem/em to px to convert rem or em values back into pixel measurements.",
      },
    ],
    examples: [
      {
        label: "CSS Component Block",
        input:
          ".card {\n  padding: 20px 24px;\n  border: 1px solid #e5e5e5;\n  border-radius: 16px;\n  font-size: 15px;\n  line-height: 24px;\n}",
      },
      {
        label: "Single Value",
        input: "24px",
      },
      {
        label: "REM List",
        input: "0.75rem 1rem 1.5rem 2.25rem",
      },
    ],
    howToUse: [
      "Set your root font size (default 16px) and choose px to rem/em or the reverse.",
      "Enter a single value or paste an entire CSS rule block into the input pane.",
      "Copy the converted CSS output or check the quick scale table for common values.",
    ],
    isNew: true,
    dependencies: [],
    relatedResource: {
      label: "Explore ScrubbableNumberInput component",
      href: "/components/scrubbable-number-input",
      kind: "component",
    },
  },
  {
    slug: "color-converter",
    name: "Color Converter & Contrast Checker",
    seoTitle: "Color Converter & WCAG Contrast Checker — HEX, RGB, HSL, OKLCH",
    seoDescription:
      "Convert HEX, RGB, HSL, and OKLCH colors locally, check WCAG 2 AA/AAA contrast ratios for normal and large text, and find the nearest passing shade.",
    shortDescription:
      "Convert between HEX, RGB, HSL, and OKLCH color formats, measure WCAG 2 contrast ratios for AA and AAA compliance, and compute the nearest passing shade.",
    category: "Design and CSS",
    icon: "color",
    formats: ["HEX", "OKLCH"],
    tags: ["color", "oklch", "hex", "rgb", "hsl", "wcag", "contrast"],
    keywords: [
      "color converter",
      "hex to oklch",
      "wcag contrast checker",
      "aa aaa contrast ratio",
      "accessible color finder",
    ],
    related: ["px-rem-converter", "case-converter", "random-string-generator", "json-formatter"],
    faq: [
      {
        q: "How are OKLCH values calculated?",
        a: "Colors convert through sRGB -> linear sRGB -> OKLab -> OKLCH using standard CIE D65 matrices directly in TypeScript with zero external libraries.",
      },
      {
        q: "What contrast ratios are required for WCAG 2 AA and AAA?",
        a: "WCAG 2 AA requires 4.5:1 for normal text and 3.0:1 for large text. AAA requires 7.0:1 for normal text and 4.5:1 for large text.",
      },
      {
        q: "How does Nearest Passing Color work?",
        a: "It searches lighter and darker lightness steps in OKLCH space on the foreground color until the target AA or AAA contrast ratio against the background is met.",
      },
    ],
    examples: [
      {
        label: "BoseUI Blue on Dark",
        input: "#3b82f6 | #0d0d0d",
      },
      {
        label: "OKLCH Accent",
        input: "oklch(0.62 0.21 259) | #ffffff",
      },
      {
        label: "Low-Contrast Muted",
        input: "rgb(140, 140, 140) | #ffffff",
      },
    ],
    howToUse: [
      "Enter a HEX, RGB, HSL, or OKLCH color (or foreground | background pair).",
      "Inspect all converted CSS color formats and live WCAG 2 AA/AAA pass/fail badges.",
      "Click Apply Suggested Color if contrast fails to jump to the nearest passing shade.",
    ],
    isNew: true,
    dependencies: [],
    relatedResource: {
      label: "Explore AnimatedThemeToggler component",
      href: "/components/animated-theme-toggler",
      kind: "component",
    },
  },
  {
    slug: "regex-tester",
    name: "Regex Tester & Backtracking Guard",
    seoTitle: "JavaScript Regex Tester — Live Groups, Replace & Timeout Guard",
    seoDescription:
      "Test JavaScript regular expressions with live match highlighting, capture groups, replacement preview, token notes, and Worker timeout protection.",
    shortDescription:
      "Test JavaScript regular expressions with live match highlighting, capture and named group tables, replace preview, and Web Worker timeout protection.",
    category: "Dev Utilities",
    icon: "regex",
    formats: ["JS", "RegExp"],
    tags: ["regex", "regexp", "javascript", "match", "replace", "worker"],
    keywords: [
      "regex tester",
      "javascript regex tester",
      "regex capture groups",
      "regex replace preview",
      "redos protection",
    ],
    related: ["url-encoder", "json-formatter", "case-converter", "base64"],
    faq: [
      {
        q: "How does catastrophic-backtracking protection work?",
        a: "Every regex evaluation runs inside an isolated Web Worker with a 500ms timeout. If a pattern stalls, the Worker is terminated so the page stays responsive.",
      },
      {
        q: "Which regex flavor is used?",
        a: "This tool uses your browser native JavaScript RegExp engine, supporting g, i, m, s, u, and d flags along with named capture groups (?<name>...).",
      },
      {
        q: "Are the Common Patterns production validators?",
        a: "Common patterns are practical starting points for UI checks and log parsing; each includes explicit notes on edge cases they do not cover.",
      },
    ],
    examples: [
      {
        label: "Named API Route",
        input:
          "GET /api/v2/users/4821/orders\nPOST /api/v2/users/9012/sessions\nDELETE /api/v1/health",
      },
      {
        label: "Log Timestamps",
        input:
          "[2026-12-12 10:15:04] INFO request_id=req_91a duration=14ms\n[2026-12-12 10:15:09] WARN request_id=req_92b duration=412ms",
      },
      {
        label: "Hex Colors",
        input: "Tokens: #fff, #0a0a0a, #3b82f6, and invalid #12345.",
      },
    ],
    howToUse: [
      "Enter a JavaScript regex pattern, toggle flags (g, i, m, s, u), and optionally set a replacement string.",
      "Type or paste test text into the input pane to see highlighted matches and capture groups.",
      "Switch to Common Patterns or Token Reference to inspect examples and pattern limits.",
    ],
    isNew: true,
    dependencies: [],
    relatedResource: {
      label: "See useDebounce hook for live inputs",
      href: "/hooks/use-debounce",
      kind: "hook",
    },
  },
  {
    slug: "random-string-generator",
    name: "Random String & Secret Key Generator",
    seoTitle: "Random String & Secret Key Generator — Web Crypto CSPRNG",
    seoDescription:
      "Generate random strings, API tokens, and secret keys using crypto.getRandomValues with custom character sets and hex, Base64, or Base64URL output.",
    shortDescription:
      "Generate cryptographically random strings, tokens, and secret keys using crypto.getRandomValues with custom character sets and hex, Base64, or Base64URL encoding.",
    category: "Security and IDs",
    icon: "chmod",
    tags: ["random", "secret", "key", "token", "csprng", "web-crypto"],
    keywords: [
      "random string generator",
      "secret key generator",
      "crypto getrandomvalues",
      "base64url key generator",
      "api key generator",
    ],
    related: ["uuid-generator", "hash-generator", "jwt-decoder", "base64"],
    faq: [
      {
        q: "Is Math.random ever used?",
        a: "No. Every character and byte comes from window.crypto.getRandomValues with rejection sampling to eliminate modulo bias.",
      },
      {
        q: "Are generated secrets saved to localStorage or the URL?",
        a: "No. Generated keys live only in browser memory for your current session and are never persisted or included in share links.",
      },
      {
        q: "When should I choose Hex, Base64, or Base64URL?",
        a: "Choose Hex or Base64URL for JWT signing secrets, webhook secrets, and environment variables where URL or shell characters must be avoided.",
      },
    ],
    examples: [
      {
        label: "256-bit Base64URL Key",
        input: "format=base64url;bytes=32;count=3",
      },
      {
        label: "Hex Signing Secret",
        input: "format=hex;bytes=32;count=3",
      },
      {
        label: "Alphanumeric Token",
        input: "format=charset;length=24;count=5",
      },
    ],
    howToUse: [
      "Pick an output mode (Charset, Hex, Base64, or Base64URL) and set the length or byte size.",
      "Customize character sets or exclude ambiguous lookalike characters like 0/O and 1/l.",
      "Click Generate to mint fresh keys locally and copy or download them.",
    ],
    isNew: true,
    dependencies: [],
    relatedResource: {
      label: "Explore MinimalAuthCard component",
      href: "/components/minimal-auth-card",
      kind: "component",
    },
  },
  {
    slug: "jwt-decoder",
    name: "JWT Decoder & HMAC Verifier",
    seoTitle: "JWT Decoder & HS256/384/512 Verifier — Browser-Only",
    seoDescription:
      "Decode JWT headers and payloads locally in your browser, inspect exp/iat timestamps in human time, and verify HS256, HS384, or HS512 signatures.",
    shortDescription:
      "Decode JSON Web Token headers and claims locally, inspect exp, iat, and nbf timestamps in readable time, and verify HMAC (HS256/384/512) signatures.",
    category: "Security and IDs",
    icon: "jwt",
    badge: "JWT",
    tags: ["jwt", "json-web-token", "decode", "hmac", "hs256", "auth"],
    keywords: [
      "jwt decoder",
      "jwt debugger",
      "decode jwt locally",
      "verify hs256 jwt",
      "jwt expiry checker",
    ],
    related: ["base64", "hash-generator", "timestamp-converter", "json-formatter"],
    faq: [
      {
        q: "Is it safe to paste a production JWT here?",
        a: "Everything runs locally in your browser, but as a strict rule you should never paste production secrets, active user tokens, or live signing keys into any website.",
      },
      {
        q: "Which signature algorithms can be verified here?",
        a: "Symmetric HMAC algorithms (HS256, HS384, and HS512) are verified locally via Web Crypto crypto.subtle. Asymmetric algorithms like RS256 or ES256 are decoded but require a public key/JWKS.",
      },
      {
        q: "Are pasted tokens stored in localStorage or analytics?",
        a: "Never. Input persistence and input link-sharing are disabled on the JWT Decoder, and analytics only records that the tool was used without any token text.",
      },
    ],
    examples: [
      {
        label: "Sample HS256 Token",
        input:
          "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfZGVtb18xMjMiLCJuYW1lIjoiUmlzaGFiaCBCb3NlIiwicm9sZSI6ImRldmVsb3BlciIsImlhdCI6MTczNTY4OTYwMCwiZXhwIjoxOTAwMDAwMDAwfQ.signature_placeholder",
      },
      {
        label: "Expired Token",
        input:
          "eyJhbGciOiJIUzUxMiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0X3VzZXIiLCJpYXQiOjE2MDAwMDAwMDAsImV4cCI6MTYwMDAwMzYwMH0.expired_sig",
      },
    ],
    howToUse: [
      "Paste a three-part JWT (header.payload.signature) using a non-production sample token.",
      "Inspect the decoded Header, Payload claims, and human-readable exp/iat/nbf timestamps.",
      "Optionally enter an HMAC secret (for HS256/384/512) to verify the signature locally.",
    ],
    isNew: true,
    dependencies: [],
    relatedResource: {
      label: "Explore InteractiveApiEndpointBar component",
      href: "/components/interactive-api-endpoint-bar",
      kind: "component",
    },
  },
];

export function getToolBySlug(slug: string): ToolMeta | undefined {
  const normalized = slug.trim().toLowerCase();
  return TOOLS_REGISTRY.find((tool) => tool.slug.toLowerCase() === normalized);
}

export function toToolCategorySlug(category: ToolCategory | string): string {
  return category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function getToolBadge(tool: Pick<ToolMeta, "formats" | "badge">): string | undefined {
  if (tool.formats && tool.formats.length > 0) {
    return tool.formats.join(" · ");
  }
  return tool.badge;
}

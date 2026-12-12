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
    related: ["base64", "url-encoder", "json-to-typescript", "yaml-json", "diff-checker"],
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
    related: ["url-encoder", "html-encoder", "jwt-decoder", "hash-generator", "json-formatter"],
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
    related: ["url-parser", "html-encoder", "base64", "json-formatter", "regex-tester"],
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
    related: ["uuid-generator", "cron-explainer", "jwt-decoder", "px-rem-converter"],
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
    related: ["css-clamp-generator", "color-converter", "case-converter", "regex-tester"],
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
    related: ["css-clamp-generator", "px-rem-converter", "og-image-generator", "case-converter"],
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
    related: ["url-encoder", "url-parser", "base64", "hash-generator", "json-formatter"],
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
  {
    slug: "http-status-codes",
    name: "HTTP Status Codes Reference",
    seoTitle: "HTTP Status Codes Reference — Searchable 1xx to 5xx IANA Guide",
    seoDescription:
      "Search every standard IANA HTTP status code from 1xx to 5xx with plain-English meanings, usage guidance, common mistakes, and #code deep links.",
    shortDescription:
      "Browse and search every standard IANA HTTP status code (1xx through 5xx) with plain-English definitions, when-to-use notes, and common mistakes.",
    category: "Web and URLs",
    icon: "globe",
    badge: "HTTP",
    tags: ["http", "status-codes", "rest", "api", "iana", "rfc-9110"],
    keywords: [
      "http status codes",
      "404 vs 410",
      "401 vs 403",
      "422 unprocessable content",
      "iana http status registry",
    ],
    related: ["url-parser", "url-encoder", "json-formatter", "jwt-decoder"],
    faq: [
      {
        q: "Which HTTP specification is this status code list aligned with?",
        a: "The list follows the current IANA HTTP Status Code Registry, including RFC 9110 semantics such as 413 Content Too Large and 422 Unprocessable Content.",
      },
      {
        q: "Why are codes like 306 and 418 omitted from active status codes?",
        a: "IANA marks 306 and 418 as Unused/Reserved rather than active HTTP response codes.",
      },
      {
        q: "Can I link directly to a specific status code?",
        a: "Yes. Append #<code> (for example #404 or #429) to the URL or click the hash button on any expanded code to copy its deep link.",
      },
    ],
    examples: [
      { label: "404 Not Found", input: "404" },
      { label: "429 Rate Limit", input: "429" },
      { label: "Redirect Codes", input: "redirect" },
    ],
    howToUse: [
      "Type a numeric code (like 422) or keyword (like timeout or redirect) into the search bar.",
      "Filter by class (1xx through 5xx) or open a deep link such as #404.",
      "Expand any row to review when to use it, common mistakes, and related codes.",
    ],
    isNew: true,
    dependencies: [],
    relatedResource: {
      label: "Explore InteractiveApiEndpointBar component",
      href: "/components/interactive-api-endpoint-bar",
      kind: "component",
    },
  },
  {
    slug: "html-encoder",
    name: "HTML Encoder & Decoder",
    seoTitle: "HTML Entity Encoder & Decoder — Named, Decimal & Hex Entities",
    seoDescription:
      "Encode and decode HTML entities in your browser with named, decimal, or hex formats, non-ASCII escaping, and safe single-pass entity decoding.",
    shortDescription:
      "Escape required HTML characters or non-ASCII text into named, decimal, or hex entities, and decode HTML entities cleanly in a single pass.",
    category: "Text and Encoding",
    icon: "html",
    formats: ["Text", "HTML"],
    tags: ["html", "entities", "encode", "decode", "escape", "xss"],
    keywords: [
      "html encoder",
      "html decoder",
      "html entities converter",
      "escape html characters",
      "numeric html entities",
    ],
    related: ["base64", "url-encoder", "case-converter", "json-formatter"],
    faq: [
      {
        q: "How does this handle double-escaped entities like &amp;amp;?",
        a: "The decoder performs a single pass over the string, turning &amp;amp; into &amp; without accidentally double-decoding into &.",
      },
      {
        q: "Does HTML encoding alone prevent all XSS vulnerabilities?",
        a: "No. Escaping depends on context (HTML text, quoted attributes, URLs, or scripts). This tool converts entities and is not an HTML sanitizer.",
      },
      {
        q: "What happens with missing semicolons or invalid numeric references?",
        a: "Legacy HTML5 semicolon-less references such as &amp or &copy are decoded, while unknown names stay intact and out-of-range numeric codes map to U+FFFD.",
      },
    ],
    examples: [
      {
        label: "Required HTML Chars",
        input: '<button data-label="Save & Exit">5 < 10 & \'ok\'</button>',
      },
      {
        label: "Unicode Symbols",
        input: "BoseUI © 2026 — Zürich → Tokyo 🚀",
      },
      {
        label: "Decode Edge Cases",
        input: "&amp;amp; &lt;strong&gt;Hello&lt;/strong&gt; &copy &#65 &#x1F680;",
      },
    ],
    howToUse: [
      "Choose Encode or Decode mode (or click Swap to reverse direction).",
      "In Encode mode, pick Required characters or + All non-ASCII and choose Named, Decimal, or Hex format.",
      "Copy or download the escaped or decoded result.",
    ],
    isNew: true,
    dependencies: [],
  },
  {
    slug: "number-base-converter",
    name: "Number Base Converter",
    seoTitle: "Number Base Converter — BigInt Binary, Octal, Hex & Base 2–36",
    seoDescription:
      "Convert arbitrarily large BigInt integers across binary, octal, decimal, hex, and bases 2 to 36 with bit grouping and two's complement views.",
    shortDescription:
      "Convert arbitrarily large integers across binary, octal, decimal, hex, and any base 2–36 using BigInt with digit grouping and two's complement views.",
    category: "Time and Numbers",
    icon: "calculator",
    formats: ["Bin", "Hex", "Dec"],
    tags: ["binary", "hex", "octal", "decimal", "bigint", "twos-complement"],
    keywords: [
      "number base converter",
      "binary to hex converter",
      "bigint base converter",
      "twos complement calculator",
      "base 36 converter",
    ],
    related: ["chmod-calculator", "color-converter", "px-rem-converter", "timestamp-converter"],
    faq: [
      {
        q: "Can this convert numbers larger than JavaScript's MAX_SAFE_INTEGER?",
        a: "Yes. All parsing and formatting run on JavaScript BigInt rather than 64-bit floats, so 128-bit, 256-bit, and larger integers convert without precision loss.",
      },
      {
        q: "How are negative numbers shown in the Two's Complement table?",
        a: "Each fixed width (8, 16, 32, and 64 bits) wraps negative values modulo 2^width when inside signed range and displays 'Out of range' if the value overflows that bit width.",
      },
      {
        q: "Which bases are supported?",
        a: "Binary (2), Octal (8), Decimal (10), Hexadecimal (16), and any custom integer base from 2 to 36.",
      },
    ],
    examples: [
      { label: "Byte Value (255)", input: "255" },
      { label: "Negative (-42)", input: "-42" },
      { label: "128-bit Hex", input: "0xDEADBEEFCAFEBABE123456789ABCDEF0" },
    ],
    howToUse: [
      "Click into and edit any base field (Binary, Octal, Decimal, Hex, or Custom Base 2–36).",
      "Toggle 4-bit or byte spacing and 0b/0o/0x prefixes in the options bar.",
      "Inspect the 8/16/32/64-bit two's complement panel or copy any formatted value.",
    ],
    isNew: true,
    dependencies: [],
  },
  {
    slug: "chmod-calculator",
    name: "chmod & umask Calculator",
    seoTitle: "chmod & umask Calculator — Octal & Symbolic Permissions",
    seoDescription:
      "Calculate Unix file permissions with interactive checkboxes, two-way octal and symbolic sync, setuid/setgid/sticky bits, presets, and umask defaults.",
    shortDescription:
      "Build Unix chmod permissions using checkboxes, octal numbers, or symbolic strings with special bits (setuid, setgid, sticky) and a umask calculator.",
    category: "Security and IDs",
    icon: "chmod",
    tags: ["chmod", "umask", "unix", "linux", "permissions", "octal"],
    keywords: [
      "chmod calculator",
      "chmod 755",
      "chmod 644",
      "umask calculator",
      "symbolic to octal chmod",
    ],
    related: ["number-base-converter", "random-string-generator", "hash-generator", "uuid-generator"],
    faq: [
      {
        q: "What do the setuid, setgid, and sticky bits do?",
        a: "Setuid (4000) and setgid (2000) run executables with the owner's or group's privileges (or inherit group on directories), while sticky (1000) restricts file deletion in shared folders like /tmp.",
      },
      {
        q: "How does the umask calculator determine default permissions?",
        a: "Unix systems mask default creation modes with bitwise AND NOT: files start from 666 & ~umask (no execute bit) and directories start from 777 & ~umask.",
      },
      {
        q: "Can I paste an ls -l permission string like -rwxr-xr-x?",
        a: "Yes. Both 9-character strings (rwxr-xr-x) and 10-character ls -l strings (-rwxr-xr-x) sync automatically with the checkboxes and octal value.",
      },
    ],
    examples: [
      { label: "755 Executable", input: "755" },
      { label: "600 Private Key", input: "600" },
      { label: "1777 Sticky Temp", input: "rwxrwxrwt" },
    ],
    howToUse: [
      "Toggle Read, Write, Execute, or special bits in the table, or type an octal/symbolic permission directly.",
      "Pick common presets like 644, 755, 600, or 700 and copy the generated chmod command.",
      "Test a umask value (such as 022 or 077) to preview default file and directory permissions.",
    ],
    isNew: true,
    dependencies: [],
  },
  {
    slug: "css-clamp-generator",
    name: "CSS clamp() Fluid Generator",
    seoTitle: "CSS clamp() Generator — Fluid Typography & Type Scale",
    seoDescription:
      "Generate accessible rem + vw CSS clamp() declarations and fluid type scales with a draggable viewport simulator slider and size curve chart.",
    shortDescription:
      "Compute CSS clamp(min, preferred, max) rules using accessible rem + vw math, simulate viewport resizing interactively, and generate fluid type scales.",
    category: "Design and CSS",
    icon: "css",
    formats: ["CSS"],
    tags: ["css", "clamp", "fluid-typography", "responsive", "rem", "vw"],
    keywords: [
      "css clamp generator",
      "fluid typography calculator",
      "responsive font size clamp",
      "css type scale generator",
    ],
    related: ["px-rem-converter", "color-converter", "og-image-generator", "case-converter"],
    faq: [
      {
        q: "Why does the preferred value combine rem and vw instead of using vw alone?",
        a: "Pure vw units ignore user browser font-size preferences and fail WCAG 1.4.4 text zoom. Combining rem + vw keeps browser zoom working.",
      },
      {
        q: "What happens if I switch input units between px and rem?",
        a: "Your min and max bounds convert automatically using the configured root font size (default 16px), and the output always emits rem bounds.",
      },
      {
        q: "How does Full Type Scale mode work?",
        a: "It applies your min and max modular ratios around the base size across --text-sm through --text-4xl to emit a complete :root fluid scale.",
      },
    ],
    examples: [
      { label: "Hero Heading", input: "28,64,375,1280" },
      { label: "Body Copy", input: "16,19,375,1280" },
      { label: "Card Scale", input: "16,18,360,1440" },
    ],
    howToUse: [
      "Set min/max sizes and min/max viewport widths in px or rem.",
      "Drag the simulated viewport slider to inspect live text sizing and the clamp curve.",
      "Copy the single clamp() declaration or toggle Full Type Scale for a complete :root block.",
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
    slug: "semver-calculator",
    name: "SemVer 2.0.0 Calculator",
    seoTitle: "SemVer 2.0.0 Calculator — Parse, Bump, Compare & npm Ranges",
    seoDescription:
      "Parse Semantic Versioning 2.0.0 strings, bump releases, compare precedence including pre-releases, and test npm ranges (^, ~, ||, -, x) locally.",
    shortDescription:
      "Parse SemVer 2.0.0 versions, bump major/minor/patch/prerelease numbers, compare precedence, and test npm ranges with plain-English explanations.",
    category: "Dev Utilities",
    icon: "tag",
    formats: ["SemVer", "npm"],
    tags: ["semver", "versioning", "npm", "prerelease", "packages"],
    keywords: [
      "semver calculator",
      "npm version range checker",
      "semver precedence tester",
      "caret vs tilde npm",
    ],
    related: ["diff-checker", "json-formatter", "regex-tester", "yaml-json"],
    faq: [
      {
        q: "How does SemVer 2.0.0 treat build metadata (+build)?",
        a: "Per SemVer 2.0.0 Section 10, build metadata is parsed for display but ignored when comparing version precedence.",
      },
      {
        q: "Why does 1.0.0-alpha.beta sort after 1.0.0-alpha.1?",
        a: "SemVer 2.0.0 Section 11 compares numeric identifiers numerically and gives non-numeric identifiers higher precedence than numeric ones.",
      },
      {
        q: "Why didn't 2.0.0-alpha.1 match ^1.2.3 or >=1.0.0?",
        a: "In npm range semantics, pre-release versions only match a comparator set if a comparator in that same set shares the exact major.minor.patch tuple and includes a pre-release tag.",
      },
    ],
    examples: [
      { label: "Prerelease & Caret", input: "1.4.2-beta.1+build.42 | ^1.4.0" },
      { label: "0.x Caret Behavior", input: "0.2.5 | ^0.2.3" },
      { label: "Union & Hyphen", input: "1.8.0 | 1.2.0 - 1.9.0 || >=3.0.0" },
    ],
    howToUse: [
      "Enter a primary SemVer string or click Bump buttons (major, minor, patch, premajor, prerelease).",
      "Enter a second version to check exact SemVer 2.0.0 precedence (<, >, ===).",
      "Test any npm range expression to verify match status and read the plain-English breakdown.",
    ],
    isNew: true,
    dependencies: [],
  },
  {
    slug: "diff-checker",
    name: "Diff Checker (Text & JSON)",
    seoTitle: "Text & JSON Diff Checker — Side-by-Side, Inline & Unified Myers",
    seoDescription:
      "Compare text by line, word, or character—or diff JSON ignoring key order—with side-by-side, inline, and unified views powered by Myers diff.",
    shortDescription:
      "Compare two text or JSON inputs using a linear-space Myers diff with side-by-side, inline, and unified patch views, change navigation, and Worker offloading.",
    category: "Dev Utilities",
    icon: "diff",
    formats: ["Text", "JSON"],
    tags: ["diff", "myers", "json-diff", "patch", "compare", "worker"],
    keywords: [
      "diff checker",
      "json diff tool",
      "side by side text diff",
      "unified diff generator",
    ],
    related: ["json-formatter", "yaml-json", "semver-calculator", "regex-tester"],
    faq: [
      {
        q: "How does JSON diff mode differ from plain text diff?",
        a: "JSON mode parses both inputs, recursively sorts all object keys alphabetically, formats them identically, and compares lines so formatting and key order do not create noise.",
      },
      {
        q: "How are large files handled without freezing the browser?",
        a: "When combined inputs exceed 200 KB, the linear-space Myers diff automatically pauses keystroke auto-run and executes in a background Web Worker.",
      },
      {
        q: "Are any compared files or secrets uploaded?",
        a: "No. Diff computation runs locally in your browser memory and Web Worker.",
      },
    ],
    examples: [
      {
        label: "Config Text Diff",
        input:
          "port=3000\nmode=development\nlog_level=debug\ncache=false\n---\nport=8080\nmode=production\nlog_level=info\ncache=true\nworkers=4",
      },
      {
        label: "JSON Key Order Ignored",
        input:
          '{"b":2,"a":1,"tags":["ui","ts"]}\n---\n{\n  "a": 1,\n  "tags": ["ui", "react"],\n  "b": 2\n}',
      },
    ],
    howToUse: [
      "Paste original and modified text or JSON into the two boxes on the left.",
      "Pick Text (line, word, char) or JSON mode, and toggle Ignore whitespace or Ignore case.",
      "Switch between Side-by-Side, Inline, or Unified views, jump between changes, or copy the unified diff.",
    ],
    isNew: true,
    dependencies: [],
  },
  {
    slug: "cron-explainer",
    name: "Cron Expression Explainer",
    seoTitle: "Cron Expression Explainer — Plain English, Builder & Next 10 Runs",
    seoDescription:
      "Decode 5-field and 6-field cron expressions into plain English with field validation, interactive builder, IANA time zones, and DST-aware next runs.",
    shortDescription:
      "Translate 5-field or 6-field cron expressions and macros into plain English, validate fields, build schedules visually, and preview the next 10 DST-aware runs.",
    category: "Time and Numbers",
    icon: "cron",
    formats: ["Cron", "Intl"],
    tags: ["cron", "schedule", "crontab", "timezone", "dst", "unix"],
    keywords: [
      "cron expression explainer",
      "crontab parser",
      "cron next run times",
      "cron builder",
      "6 field cron",
    ],
    related: ["timestamp-converter", "uuid-generator", "regex-tester", "url-parser"],
    faq: [
      {
        q: "Which cron dialect does this explainer use?",
        a: "Standard Vixie/Unix 5-field cron (minute, hour, day-of-month, month, day-of-week) with an optional 6-field mode adding leading seconds, plus @daily/@hourly/@weekly macros.",
      },
      {
        q: "Why does setting both Day-of-Month and Day-of-Week say OR?",
        a: "In standard Unix/Vixie cron, when both day-of-month and day-of-week are non-wildcard, a job triggers whenever EITHER field matches the date.",
      },
      {
        q: "How are Daylight Saving Time (DST) transitions handled?",
        a: "Next run times are evaluated directly against the selected IANA time zone using Intl.DateTimeFormat, skipping non-existent spring-forward hours and handling fall-back transitions.",
      },
    ],
    examples: [
      { label: "Business Hours", input: "*/15 9-17 * * 1-5" },
      { label: "Monthly Macro", input: "@monthly" },
      { label: "6-Field Seconds", input: "30 */5 * * * *" },
    ],
    howToUse: [
      "Type a cron expression or macro (or use the quick schedule dropdown builder).",
      "Choose 5-field standard or 6-field (+ seconds) and select an IANA time zone.",
      "Review the plain-English summary, field breakdown table, and next 10 scheduled timestamps.",
    ],
    isNew: true,
    dependencies: [],
    relatedResource: {
      label: "See useLocaleTime React hook",
      href: "/hooks/use-locale-time",
      kind: "hook",
    },
  },
  {
    slug: "url-parser",
    name: "URL Parser & Query Builder",
    seoTitle: "URL Parser & Query String Builder — Inspect Parts & UTM Tags",
    seoDescription:
      "Parse URLs into protocol, host, port, path, hash, and decoded query tables, or build encoded query strings with normalized UTM campaign parameters.",
    shortDescription:
      "Inspect every component of a URL with per-part copy buttons and decoded query tables, or compose encoded query strings with normalized UTM parameters.",
    category: "Web and URLs",
    icon: "url",
    formats: ["URL", "UTM"],
    tags: ["url-parser", "query-string", "utm", "builder", "web"],
    keywords: [
      "url parser online",
      "query string builder",
      "utm builder",
      "parse url components",
    ],
    related: ["url-encoder", "http-status-codes", "base64", "regex-tester"],
    faq: [
      {
        q: "How are relative URLs like /docs/tools?q=1 handled?",
        a: "Relative paths are parsed using a temporary placeholder origin and flagged with a clear Relative URL warning so you know scheme and host were absent.",
      },
      {
        q: "What does the UTM lowercase-normalize option do?",
        a: "It lowercases UTM parameter values and replaces spaces with hyphens so campaign analytics stay consistent.",
      },
      {
        q: "Does the builder properly percent-encode special characters?",
        a: "Yes. Both query keys/values and UTM tags are encoded via the browser URLSearchParams API.",
      },
    ],
    examples: [
      {
        label: "Full URL w/ Port",
        input: "https://alice@boseui.site:8443/tools/url-parser?q=hello+world&tag=ui#builder",
      },
      {
        label: "Relative Path",
        input: "/components/magnetic-button?theme=dark&tab=code",
      },
    ],
    howToUse: [
      "In URL Parser mode, paste any URL to split protocol, host, port, path, hash, and query rows.",
      "Switch to Query String Builder to add key/value pairs and UTM campaign fields.",
      "Copy individual parts or the full encoded URL.",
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
    slug: "json-to-typescript",
    name: "JSON to TypeScript Generator",
    seoTitle: "JSON to TypeScript Generator — Interfaces, Unions & Optional Keys",
    seoDescription:
      "Infer TypeScript interfaces or type aliases from JSON samples locally, merging varying array object shapes, unions, readonly fields, and quoted keys.",
    shortDescription:
      "Generate TypeScript interfaces or type aliases from a JSON payload with nested object extraction, array shape merging, union types, and readonly/export toggles.",
    category: "JSON and Data",
    icon: "fileCode",
    formats: ["JSON", "TS"],
    tags: ["typescript", "json", "interface", "type", "codegen"],
    keywords: [
      "json to typescript",
      "generate typescript interface from json",
      "json schema to ts",
      "infer typescript types",
    ],
    related: ["json-formatter", "yaml-json", "diff-checker", "case-converter"],
    faq: [
      {
        q: "Why are ISO date strings typed as string instead of Date?",
        a: "JSON has no native Date primitive—serialized JSON payloads deliver timestamps as strings until parsed, so keeping them as string matches runtime reality.",
      },
      {
        q: "How are arrays containing objects with different keys handled?",
        a: "The generator merges object shapes across every element in the array, marks keys missing from some elements as optional (?), and warns when shapes differ.",
      },
      {
        q: "Are optional or missing union variants inferred automatically?",
        a: "No. Types are inferred strictly from the provided JSON sample; fields or union variants absent from the sample will not appear.",
      },
    ],
    examples: [
      {
        label: "Differing Array Shapes",
        input:
          '{"service":"boseui","createdAt":"2026-12-12T10:58:09Z","content-type":"application/json","items":[{"id":1,"role":"admin"},{"id":2,"nickname":null}]}',
      },
      {
        label: "Nested Config",
        input:
          '{"meta":{"version":2,"strict":true},"routes":["/tools","/components"],"limits":{"maxBytes":1048576}}',
      },
    ],
    howToUse: [
      "Paste a JSON sample or drop a .json file into the left input pane.",
      "Choose interface or type, set a root name, and toggle export, readonly, or all-optional modifiers.",
      "Review any differing-array warning and copy or download the generated .ts definitions.",
    ],
    isNew: true,
    dependencies: [],
  },
  {
    slug: "yaml-json",
    name: "YAML ⇄ JSON Converter",
    seoTitle: "YAML to JSON & JSON to YAML Converter — Multi-Doc & Line Errors",
    seoDescription:
      "Convert YAML and JSON in both directions locally in your browser with line-column error reporting, key sorting, and multi-document YAML support.",
    shortDescription:
      "Convert between YAML and JSON locally with multi-document YAML support, key sorting, indentation options, and exact line/column parse errors.",
    category: "JSON and Data",
    icon: "yaml",
    formats: ["YAML", "JSON"],
    tags: ["yaml", "json", "yml", "converter", "kubernetes", "config"],
    keywords: [
      "yaml to json",
      "json to yaml",
      "yaml validator",
      "multi document yaml to json",
    ],
    related: ["json-formatter", "json-to-typescript", "diff-checker", "base64"],
    faq: [
      {
        q: "What happens to YAML comments and anchors when converting to JSON?",
        a: "JSON has no native syntax for comments or aliases, so YAML comments are dropped and anchors/aliases are expanded into values during YAML-to-JSON conversion.",
      },
      {
        q: "Are multi-document YAML files (separated by ---) supported?",
        a: "Yes. Multi-document YAML inputs are parsed into an array of JSON values so no document is silently ignored.",
      },
      {
        q: "Is the YAML parser loaded on other tool pages?",
        a: "No. The yaml package is lazy-loaded via next/dynamic strictly on the YAML ⇄ JSON tool page.",
      },
    ],
    examples: [
      {
        label: "Multi-Doc & Anchors",
        input:
          "# Base defaults\ndefaults: &base\n  replicas: 2\napp:\n  <<: *base\n  name: boseui\n---\nenv: staging\ndebug: false",
      },
      {
        label: "JSON to YAML",
        input:
          '{"name":"boseui-tools","version":2,"routes":["/tools","/components"],"flags":{"strict":true}}',
      },
    ],
    howToUse: [
      "Pick YAML → JSON or JSON → YAML (or click Swap after converting).",
      "Paste or drop a .yaml, .yml, or .json file and pick 2-space or 4-space indentation.",
      "Inspect any line/column syntax errors or copy and download the converted output.",
    ],
    isNew: true,
    dependencies: ["yaml"],
  },
  {
    slug: "og-image-generator",
    name: "Open Graph Image Generator",
    seoTitle: "Open Graph Image Generator — 1200×630 & 1:1 Monochrome Canvas",
    seoDescription:
      "Design monochrome Open Graph and Twitter card images locally with Canvas, Geist typography, grid/dot/image backgrounds, PNG export, and meta tags.",
    shortDescription:
      "Design 1200×630 or 1:1 Open Graph images locally using HTML5 Canvas and loaded Geist fonts, with 4 monochrome templates, PNG export, and meta tags.",
    category: "Design and CSS",
    icon: "image",
    formats: ["PNG", "HTML"],
    tags: ["og-image", "open-graph", "canvas", "seo", "twitter-card", "png"],
    keywords: [
      "open graph image generator",
      "og image maker 1200x630",
      "monochrome og card generator",
      "twitter card preview generator",
    ],
    related: ["color-converter", "css-clamp-generator", "px-rem-converter", "url-parser"],
    faq: [
      {
        q: "How are exported PNGs rendered so they match the preview?",
        a: "The generator draws directly onto a full-resolution 1200×630 or 1200×1200 HTML5 Canvas using the app's loaded Geist Sans and Geist Mono fonts.",
      },
      {
        q: "Are uploaded background images sent to a server?",
        a: "No. Local background images are read via FileReader and composited strictly inside your browser's Canvas.",
      },
      {
        q: "What happens if my title or subtitle is very long?",
        a: "Lines wrap automatically to fit the card width and truncate cleanly with an ellipsis once the maximum line count is reached.",
      },
    ],
    examples: [
      {
        label: "Library Release",
        input:
          "BoseUI v2.0 | Open-source React components with tunable spring physics and browser tools. | boseui.site · @RishabhBose31",
      },
      {
        label: "Engineering Post",
        input:
          "Linear-Space Myers Diff in Web Workers | Keeping browser text comparisons fast at 200 KB+ without blocking input. | boseui.site/blog",
      },
    ],
    howToUse: [
      "Enter a title, subtitle, and author/domain line, then choose 1200×630 or 1:1.",
      "Pick a monochrome template, light or dark theme, and solid, grid, dots, or local image background.",
      "Click Export PNG (or Copy PNG) and paste the generated Open Graph meta tags into your HTML head.",
    ],
    isNew: true,
    dependencies: [],
    relatedResource: {
      label: "Explore AnimatedThemeToggler component",
      href: "/components/animated-theme-toggler",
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

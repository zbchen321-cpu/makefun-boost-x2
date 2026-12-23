// Boost bounty entry validator / copier.
//
// Reads POSTS.json from MAKEFUN_BOT_DIR, sanity-checks the declared
// quote-post links, and — only if everything checks out — copies the
// file verbatim into MAKEFUN_OUTPUT_DIR for the judging harness.
// Any problem aborts with a message on stderr and exit code 1, and
// nothing is written in that case.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Canonical X status link: https://x.com/<handle>/status/<numeric id>
const STATUS_LINK = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

// The bounty accepts between one and four quote posts.
const MIN_POSTS = 1;
const MAX_POSTS = 4;

function abort(reason: string): never {
  console.error(`error: ${reason}`);
  process.exit(1);
}

const botDir: string = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
const sourcePath: string = join(botDir, "POSTS.json");

// Grab the raw bytes first. On success these exact bytes are what we
// emit, so the output matches the input byte for byte.
let raw: Buffer;
try {
  raw = readFileSync(sourcePath);
} catch {
  abort(`could not read POSTS.json at ${sourcePath}`);
}

// Parse a text view of the file. A leading UTF-8 BOM is tolerated for
// parsing (some editors add one), but it is never stripped from the
// bytes we copy out.
let document: unknown;
try {
  const text = raw.toString("utf8").replace(/^\uFEFF/, "");
  document = JSON.parse(text);
} catch {
  abort("POSTS.json does not contain valid JSON");
}

if (typeof document !== "object" || document === null || Array.isArray(document)) {
  abort('POSTS.json must be a JSON object with a "posts" array');
}

const posts: unknown = (document as Record<string, unknown>)["posts"];

if (!Array.isArray(posts)) {
  abort('"posts" must be an array of X status URLs');
}

if (posts.length < MIN_POSTS || posts.length > MAX_POSTS) {
  abort(`"posts" must list ${MIN_POSTS} to ${MAX_POSTS} links, found ${posts.length}`);
}

// Every entry must be a well-formed status URL, and no link may repeat.
const alreadySeen = new Set<string>();
for (const link of posts) {
  if (typeof link !== "string" || !STATUS_LINK.test(link)) {
    abort(`not a valid X status URL: ${JSON.stringify(link)}`);
  }
  if (alreadySeen.has(link)) {
    // Each quote post may be declared only once; a repeat would waste
    // one of the four slots and likely fail entry validation upstream.
    abort(`duplicate link in "posts" (each post may appear once): ${link}`);
  }
  alreadySeen.add(link);
}

// All checks passed: hand the untouched file to the output directory.
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POSTS.json"), raw);

// Entry point for the make.fun boost bounty.
//
// The job here is deliberately small: take the list of quote-post links
// declared in POSTS.json, check that every link is well formed, and hand
// the file over to the judging harness untouched. If anything about the
// list looks off, we fail loudly instead of emitting a half-valid entry.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// A canonical X status URL: https://x.com/<handle>/status/<id>
const STATUS_URL = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

// The bounty asks for at most four quote posts.
const MAX_POSTS = 4;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Where the entry files live, and where the result should be dropped.
// Both fall back to sensible local defaults so `node main.ts` just works.
const botDir: string = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const postsPath: string = join(botDir, "POSTS.json");

if (!existsSync(postsPath)) {
  fail(`POSTS.json not found at ${postsPath}`);
}

// Keep the raw bytes around: on success we copy them verbatim, so the
// output is byte-for-byte identical to the source file.
const raw: Buffer = readFileSync(postsPath);

let parsed: unknown;
try {
  // Some editors save JSON with a leading UTF-8 BOM, which JSON.parse
  // rejects even though the document itself is fine. Drop that one
  // marker for parsing only; the bytes we emit stay untouched.
  const text = raw.toString("utf8").replace(/^\uFEFF/, "");
  parsed = JSON.parse(text);
} catch {
  fail("POSTS.json is not valid JSON");
}

if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
  fail('POSTS.json must be an object like {"posts": [...]}');
}

const posts: unknown = (parsed as Record<string, unknown>).posts;

if (!Array.isArray(posts)) {
  fail('"posts" must be an array of status URLs');
}

if (posts.length < 1 || posts.length > MAX_POSTS) {
  fail(`"posts" must contain between 1 and ${MAX_POSTS} links, got ${posts.length}`);
}

const seen = new Set<string>();
for (const entry of posts) {
  if (typeof entry !== "string" || !STATUS_URL.test(entry)) {
    fail(`invalid status URL: ${JSON.stringify(entry)}`);
  }
  if (seen.has(entry)) {
    fail(`duplicate status URL: ${entry}`);
  }
  seen.add(entry);
}

// Validation passed: emit the original file unchanged.
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POSTS.json"), raw);

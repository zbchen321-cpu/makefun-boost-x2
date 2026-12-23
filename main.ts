// Entry point for the make.fun "Boost make.fun's newest posts on X" bounty.
//
// Contract (make.fun kit starter):
//   MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// copies POSTS.json from the bot directory to <output dir>/POSTS.json.
// On success nothing is printed and the exit code is 0. The output is a
// byte-for-byte copy of the input, so repeated runs are identical.
//
// Before copying, POSTS.json is validated:
//   - it must be a JSON object with a "posts" array;
//   - the array must contain between 1 and 4 entries;
//   - every entry must be an x.com status link
//     (https://x.com/<handle>/status/<numeric id>);
//   - no link may appear more than once.
// Any validation failure exits with code 1 and writes no output.
//
// No network, no clock, and no files outside the bot/output directories
// are read, keeping the run deterministic.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
const postsPath = join(botDir, "POSTS.json");
const outputPath = join(outputDir, "POSTS.json");

// A status link looks like https://x.com/<handle>/status/<numeric id>.
// Handles are letters, digits and underscores; status ids are digits.
const statusLink = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

function fail(reason: string): never {
  console.error(`POSTS.json is not valid: ${reason}`);
  process.exit(1);
}

// Read the raw bytes so the copy below is byte-for-byte identical.
let raw: Buffer;
try {
  raw = readFileSync(postsPath);
} catch {
  fail("the file could not be read");
}

// Parse it as JSON for validation.
let parsed: unknown;
try {
  parsed = JSON.parse(raw.toString("utf8"));
} catch {
  fail("the file is not valid JSON");
}

// Expect an object shaped like { "posts": [...] }.
if (typeof parsed !== "object" || parsed === null || !("posts" in parsed)) {
  fail('expected an object with a "posts" list');
}

const posts = (parsed as { posts: unknown }).posts;

if (!Array.isArray(posts)) {
  fail('"posts" must be a list of links');
}

// The bounty allows one to four boosted posts.
if (posts.length < 1 || posts.length > 4) {
  fail(`expected 1 to 4 posts, found ${posts.length}`);
}

// Every entry must be a well-formed x.com status link.
for (const post of posts) {
  if (typeof post !== "string" || !statusLink.test(post)) {
    fail(`not an x.com status link: ${String(post)}`);
  }
}

// The same post listed twice would double-count one act, so reject it.
if (new Set(posts).size !== posts.length) {
  fail("the same post is listed more than once");
}

// Validation passed: copy POSTS.json into the output directory, silently.
mkdirSync(outputDir, { recursive: true });
writeFileSync(outputPath, raw);

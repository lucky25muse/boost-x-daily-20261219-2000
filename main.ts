// Entry program for boost-x-daily-20261219-2000 (Node 22, standard library only).
//
// The entry itself is four quote posts on X from @lucky25muse, each quoting a
// different @makefunai pool post, with the pool posts liked from the same
// account. This program is the paperwork: it validates POSTS.json (the
// manifest of the four quote-post URLs) and copies it unchanged to the
// output directory. It makes no network calls and uses no randomness, so
// repeated runs on the same manifest produce identical output.
//
// Local run: mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
// Only canonical x.com status URLs pass; twitter.com aliases are rejected
// here so the manifest the grader copies is unambiguous.
const STATUS_URL = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;

function fail(message: string): never {
  console.error(`POSTS.json invalid: ${message}`);
  process.exit(1);
}

const manifestPath = join(BOT_DIR, 'POSTS.json');
let manifest: unknown;
try {
  manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
} catch (err) {
  fail(`could not read or parse ${manifestPath}: ${(err as Error).message}`);
}

const posts = (manifest as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length === 0) {
  fail('posts must be a non-empty array');
}
if (posts.length > 4) {
  fail(`at most four posts allowed, got ${posts.length}`);
}

const seen = new Set<string>();
let account: string | null = null;
for (const post of posts) {
  if (typeof post !== 'string') fail('every post must be a string URL');
  const match = STATUS_URL.exec(post);
  if (!match) fail(`not an x.com status URL: ${post}`);
  if (seen.has(post)) fail(`duplicate post: ${post}`);
  seen.add(post);
  if (account === null) account = match[1];
  else if (match[1] !== account) fail(`posts span multiple accounts: ${account} and ${match[1]}`);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(manifestPath, join(OUTPUT_DIR, 'POSTS.json'));

import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { JSDOM } from "jsdom";

// A project site is mounted below the host root. Root-relative links break there.
const base = new URL("https://example.org/team-task-manager/");
const output = new URL("../dist-demo/", import.meta.url);
const html = readFileSync(new URL("index.html", output), "utf8");
const { document } = new JSDOM(html, { url: base.href }).window;

assert.equal(
  document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content,
  "connect-src 'none'",
  "Expected the offline demo policy",
);
assert.ok(
  document.querySelector('script[type="module"][src]'),
  "Missing entry module",
);
assert.ok(
  document.querySelector('link[rel="stylesheet"][href]'),
  "Missing stylesheet",
);

const assets = document.querySelectorAll("script[src], link[href]");
for (const element of assets) {
  const url = new URL(element.src || element.href);
  assert.ok(
    url.href.startsWith(base.href),
    `Asset outside project site: ${url}`,
  );
  const file = new URL(url.pathname.slice(base.pathname.length), output);
  assert.ok(statSync(file).isFile(), `Missing demo asset: ${file}`);
}

console.log(`Verified offline policy and ${assets.length} demo entry assets.`);

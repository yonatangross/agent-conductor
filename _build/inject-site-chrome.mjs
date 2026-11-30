#!/usr/bin/env node
/**
 * Post-step for hand-assembled docs/index.html: inject site chrome once before the
 * final </body>, never at the first <script type="module"> substring in the kit.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const indexPath = join(ROOT, "docs", "index.html");
const chromePath = join(dirname(fileURLToPath(import.meta.url)), "site-chrome.mjs");

const chrome = readFileSync(chromePath, "utf8").trim();
const tag = `<script type="module" id="site-chrome">\n${chrome}\n</script>\n`;

let html = readFileSync(indexPath, "utf8");
const marker = '<script type="module" id="site-chrome">';
if (html.includes(marker)) {
  console.error("inject-site-chrome: chrome already present; refusing to double-inject");
  process.exit(1);
}
const bodyClose = html.lastIndexOf("</body>");
if (bodyClose < 0) {
  console.error("inject-site-chrome: no </body>");
  process.exit(1);
}
html = html.slice(0, bodyClose) + tag + html.slice(bodyClose);
writeFileSync(indexPath, html);
console.log("inject-site-chrome: inserted before final </body>");
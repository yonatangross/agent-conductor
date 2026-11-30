#!/usr/bin/env node
/**
 * Fail when any inline <script> in docs/index.html contains a raw </script or <!--
 * before that script's closing tag (HTML tokenizer breaks on those inside script text).
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(ROOT, "docs", "index.html"), "utf8");

const openRe = /<script\b[^>]*>/gi;
let match;
const errors = [];

while ((match = openRe.exec(html)) !== null) {
  const bodyStart = openRe.lastIndex;
  const closeIdx = html.indexOf("</script>", bodyStart);
  if (closeIdx < 0) {
    errors.push("unclosed script block");
    break;
  }
  const body = html.slice(bodyStart, closeIdx);
  const badScript = body.match(/<\/script/i);
  const badComment = body.match(/<!--/);
  if (badScript) {
    errors.push(
      `raw </script inside inline script (byte ${bodyStart + badScript.index}): escape as <\\/script in JS strings`
    );
  }
  if (badComment) {
    errors.push(
      `raw <!-- inside inline script (byte ${bodyStart + badComment.index}): avoid or escape`
    );
  }
  openRe.lastIndex = closeIdx + "</script>".length;
}

if (errors.length) {
  console.error("check-inline-scripts: FAIL");
  for (const e of errors) console.error(" -", e);
  process.exit(1);
}
console.log("check-inline-scripts: OK (no premature </script or <!-- in inline scripts)");
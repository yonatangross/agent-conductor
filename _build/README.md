# docs/index.html build notes

`docs/index.html` is hand-assembled (commit `5941bd9`), not generated from a single `build.mjs` in this repo. The isometric kit is vendored from hq-ext `skills/figure` (`inline-kit.mjs` pattern).

When editing the page:

1. Keep `pageHtml()` closing tags escaped inside the inlined kit (`<\/script>` in JS strings).
2. Add `site-chrome` only via `node _build/inject-site-chrome.mjs` (inserts before the final `</body>`).
3. Run `node _build/check-inline-scripts.mjs` before commit.
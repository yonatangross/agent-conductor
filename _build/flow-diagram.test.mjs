// Tests for the "How it flows" diagram in docs/index.html.
//
// 1. Layout (always runs): evaluates the shipped flowLayout() from _build/site-chrome.mjs and
//    fails if any node box or arrow end leaves the diagram width for a range of widths.
// 2. Render (needs a Chromium that can launch): loads docs/index.html at 1440, 1024 and 390 px
//    and fails if any node box, as the page drew it, exceeds the canvas.
//    Set FLOW_CHROME to the Chromium executable and PLAYWRIGHT_CORE to playwright-core's index.js.
//
// Run: node --test _build/flow-diagram.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const chromeSource = readFileSync(join(here, "site-chrome.mjs"), "utf8");
const start = chromeSource.indexOf("// @flow-layout:start");
const end = chromeSource.indexOf("// @flow-layout:end");
assert.ok(start >= 0 && end > start, "flow-layout markers missing in site-chrome.mjs");
const flowLayout = new Function(`${chromeSource.slice(start, end)}\nreturn flowLayout;`)();

const WIDTHS = [320, 360, 390, 500, 679, 680, 720, 820, 960, 1024, 1137, 1180];
const EPS = 0.01;

function assertInside(W, L) {
  for (const n of L.nodes) {
    const where = `${n.label} (${n.sub}) at width ${W}`;
    assert.ok(n.x >= -EPS, `${where}: left ${n.x} < 0`);
    assert.ok(n.y >= -EPS, `${where}: top ${n.y} < 0`);
    assert.ok(n.x + n.w <= W + EPS, `${where}: right ${n.x + n.w} > ${W}`);
    assert.ok(n.y + n.h <= L.height + EPS, `${where}: bottom ${n.y + n.h} > ${L.height}`);
  }
  for (const a of L.arrows) {
    for (const [px, py] of [[a.x1, a.y1], [a.x2, a.y2]]) {
      assert.ok(px >= -EPS && px <= W + EPS, `arrow ${a.label} x ${px} outside 0..${W}`);
      assert.ok(py >= -EPS && py <= L.height + EPS, `arrow ${a.label} y ${py} outside 0..${L.height}`);
    }
  }
}

test("layout: every node box fits the diagram width at each tested width", () => {
  for (const W of WIDTHS) {
    const L = flowLayout(W);
    assert.equal(L.width, W);
    assert.equal(L.nodes.length, 8, `expected 8 nodes at width ${W}`);
    assertInside(W, L);
  }
});

test("layout: narrow widths stack the nodes in one column", () => {
  const L = flowLayout(390);
  const xs = new Set(L.nodes.map((n) => Math.round(n.x)));
  assert.equal(xs.size, 1, "all nodes share one x at 390 px");
  for (let i = 1; i < L.nodes.length; i += 1) {
    assert.ok(L.nodes[i].y >= L.nodes[i - 1].y + L.nodes[i - 1].h, "stacked nodes do not overlap");
  }
});

const chrome = process.env.FLOW_CHROME;
const pwPath = process.env.PLAYWRIGHT_CORE;
const renderTest = chrome && pwPath ? test : test.skip;

renderTest("render: node boxes stay inside the canvas at 1440, 1024 and 390", async () => {
  const { chromium } = await import(pwPath);
  const browser = await chromium.launch({ executablePath: chrome, headless: true, chromiumSandbox: false, args: ["--no-sandbox", "--no-zygote"] });
  const url = pathToFileURL(join(here, "..", "docs", "index.html")).href;
  const failures = [];
  try {
    for (const width of [1440, 1024, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.goto(url, { waitUntil: "load" });
      await page.waitForFunction(() => document.getElementById("flow-poster")?.dataset.boxes !== undefined);
      const measured = await page.locator("#flow-poster").evaluate((el) => ({
        cssWidth: el.clientWidth,
        cssHeight: el.clientHeight,
        boxes: JSON.parse(el.dataset.boxes),
      }));
      for (const b of measured.boxes) {
        if (b.x + b.w > measured.cssWidth + EPS || b.x < -EPS) {
          failures.push(`${width}px: ${b.label} box x ${b.x.toFixed(1)}..${(b.x + b.w).toFixed(1)} exceeds canvas width ${measured.cssWidth}`);
        }
        if (b.y + b.h > measured.cssHeight + EPS || b.y < -EPS) {
          failures.push(`${width}px: ${b.label} box y ${b.y.toFixed(1)}..${(b.y + b.h).toFixed(1)} exceeds canvas height ${measured.cssHeight}`);
        }
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
  assert.deepEqual(failures, []);
});

// Tests for the "How it flows" diagram in docs/index.html.
//
// 1. Layout (always runs): evaluates the shipped flowLayout() from _build/site-chrome.mjs and checks
//    the geometry it returns, at a range of canvas widths:
//    - every node box inside the canvas;
//    - every node's subtitle and label inside its box (text width is estimated, see TEXT_W);
//    - every arrow and loop path stays outside node boxes, except at its own endpoints;
//    - every arrow label clear of node boxes and of every path.
// 2. Render (needs a Chromium that can launch): loads docs/index.html at 1440, 1024 and 390 and
//    fails if any node box, as the page drew it, exceeds the canvas.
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

// Text width estimate: average glyph advance as a fraction of the font size. Conservative for the
// system sans at 11 to 13 px and for the 10 px monospace used by the arrow labels.
const TEXT_W = { sans: 0.6, mono: 0.62 };
const WIDTHS = [320, 360, 390, 500, 700, 781, 782, 820, 960, 1024, 1137, 1180];
const EPS = 0.01;
const INSET = 1.5;

const textWidth = (text, px, kind) => text.length * px * TEXT_W[kind];

function insideBox(px, py, b, inset = 0) {
  return px > b.x + inset && px < b.x + b.w - inset && py > b.y + inset && py < b.y + b.h - inset;
}

// Points along each path segment, strictly between its endpoints. Each endpoint sits on a box
// edge by design, so the samples exclude the first and last 1 px of every segment.
function samplePath(path) {
  const pts = [];
  for (let i = 0; i < path.length - 1; i += 1) {
    const [x1, y1] = path[i];
    const [x2, y2] = path[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(2, Math.ceil(len / 1));
    for (let k = 1; k < steps; k += 1) {
      const t = k / steps;
      const x = x1 + (x2 - x1) * t;
      const y = y1 + (y2 - y1) * t;
      if (Math.hypot(x - x1, y - y1) > 1 && Math.hypot(x - x2, y - y2) > 1) pts.push([x, y]);
    }
  }
  return pts;
}

function labelRect(a, node) {
  const w = textWidth(a.label, a.px, "mono");
  const x0 = a.anchor === "center" ? a.labelX - w / 2 : a.anchor === "end" ? a.labelX - w : a.labelX;
  return { x: x0, y: a.labelY - a.px * 0.8, w, h: a.px * 1.05 };
}

function rectOverlap(r, b) {
  return r.x < b.x + b.w && r.x + r.w > b.x && r.y < b.y + b.h && r.y + r.h > b.y;
}

function assertGeometry(W, L) {
  const where = `at width ${W}`;
  for (const n of L.nodes) {
    const id = `${n.label} (${n.sub}) ${where}`;
    assert.ok(n.x >= -EPS && n.y >= -EPS, `${id}: box starts outside the canvas`);
    assert.ok(n.x + n.w <= W + EPS, `${id}: right edge ${n.x + n.w} > ${W}`);
    assert.ok(n.y + n.h <= L.height + EPS, `${id}: bottom edge ${n.y + n.h} > ${L.height}`);
    const subW = textWidth(n.sub, n.subPx, "sans");
    const labelW = textWidth(n.label, n.labelPx, "sans");
    assert.ok(n.textX + subW <= n.x + n.w - 4, `${id}: subtitle ${subW.toFixed(1)} px runs past the box`);
    assert.ok(n.textX + labelW <= n.x + n.w - 4, `${id}: label ${labelW.toFixed(1)} px runs past the box`);
    assert.ok(n.labelY - n.labelPx * 0.8 >= n.y + 2, `${id}: label top above its box`);
    assert.ok(n.subY <= n.y + n.h - 2, `${id}: subtitle baseline below its box`);
  }
  for (const a of L.arrows) {
    for (const [px, py] of a.path) {
      assert.ok(px >= -EPS && px <= W + EPS, `${a.label} point x ${px} outside 0..${W} ${where}`);
      assert.ok(py >= -EPS && py <= L.height + EPS, `${a.label} point y ${py} outside 0..${L.height} ${where}`);
    }
    for (const [px, py] of samplePath(a.path)) {
      const hit = L.nodes.find((n) => insideBox(px, py, n, INSET));
      assert.ok(!hit, `${a.label} path crosses ${hit?.label} (${hit?.sub}) at (${px.toFixed(1)}, ${py.toFixed(1)}) ${where}`);
    }
    // CanvasTextAlign accepts only these values. Any other anchor is silently ignored by the browser.
    assert.ok(["start", "end", "left", "right", "center"].includes(a.anchor), `${a.label} has invalid anchor "${a.anchor}" ${where}`);
    const r = labelRect(a, null);
    assert.ok(r.x >= -EPS && r.x + r.w <= W + EPS, `${a.label} label x ${r.x.toFixed(1)}..${(r.x + r.w).toFixed(1)} outside 0..${W} ${where}`);
    const boxHit = L.nodes.find((n) => rectOverlap(r, n));
    assert.ok(!boxHit, `${a.label} label overlaps ${boxHit?.label} (${boxHit?.sub}) ${where}`);
    for (const other of L.arrows) {
      if (other === a) continue;
      for (const [px, py] of samplePath(other.path)) {
        const inside = px > r.x - 1 && px < r.x + r.w + 1 && py > r.y - 1 && py < r.y + r.h + 1;
        assert.ok(!inside, `${a.label} label sits on the ${other.label} path ${where}`);
      }
    }
  }
}

test("layout: every node, text and path fits the diagram at each tested width", () => {
  for (const W of WIDTHS) {
    const L = flowLayout(W);
    assert.equal(L.width, W);
    assert.equal(L.nodes.length, 8, `expected 8 nodes at width ${W}`);
    assertGeometry(W, L);
  }
});

test("layout: wide widths keep the HOLD loop below the reports box", () => {
  for (const W of [782, 960, 1137, 1180]) {
    const loop = flowLayout(W).arrows.find((a) => a.label === "HOLD loop");
    const reports = flowLayout(W).nodes.find((n) => n.sub === "reports");
    const lowest = Math.max(...loop.path.map(([, y]) => y));
    assert.ok(lowest > reports.y + reports.h, `loop should pass under reports at width ${W}`);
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

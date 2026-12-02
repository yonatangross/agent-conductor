const rail = document.getElementById("site-rail");
const menu = document.getElementById("sections-menu");
const mobile = document.querySelector(".site-rail-mobile");
const toggle = document.getElementById("sections-toggle");
if (rail && menu) menu.innerHTML = rail.innerHTML;
toggle?.addEventListener("click", () => {
  const open = mobile?.getAttribute("data-open") === "1";
  mobile?.setAttribute("data-open", open ? "0" : "1");
  toggle.setAttribute("aria-expanded", open ? "false" : "true");
});
const links = [...document.querySelectorAll(".site-rail a, #sections-menu a")];
const ids = links.map((a) => a.getAttribute("href")?.slice(1)).filter(Boolean);
const obs = new IntersectionObserver((entries) => {
  const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (!vis) return;
  const id = vis.target.id;
  for (const a of links) a.setAttribute("aria-current", a.getAttribute("href") === "#" + id ? "true" : "false");
}, { rootMargin: "-40% 0px -50% 0px", threshold: [0.1, 0.4, 0.7] });
for (const id of ids) {
  const el = document.getElementById(id);
  if (el) obs.observe(el);
}
// @flow-layout:start
// Pure layout of the process diagram. Input: the canvas width in CSS px.
// Output: node boxes with text positions, arrow paths with label anchors, all in CSS px.
// Wide (canvas >= 782 px, scale s = W / 920 >= 0.85): the 920 x 360 design scaled uniformly,
// text included, so each subtitle keeps its place inside its box at every width.
// Narrow (below 782 px): one column stacked top to bottom, the HOLD loop in a left gutter,
// text at the design sizes.
function flowLayout(W) {
  const WIDE_MIN = 782;
  const DESIGN_W = 920;
  const DESIGN_H = 360;
  const nodes = [
    { id: "goal", x: 70, y: 180, w: 120, h: 56, label: "Goal", sub: "you" },
    { id: "conductor", x: 230, y: 160, w: 130, h: 72, label: "Conductor", sub: "briefs + beats" },
    { id: "any", x: 420, y: 70, w: 150, h: 56, label: "Lanes", sub: "any harness" },
    { id: "work", x: 420, y: 170, w: 150, h: 56, label: "Lanes", sub: "worktrees" },
    { id: "reports", x: 420, y: 270, w: 150, h: 56, label: "Lanes", sub: "reports" },
    { id: "review", x: 640, y: 160, w: 130, h: 72, label: "Review", sub: "other model" },
    { id: "merge", x: 790, y: 100, w: 110, h: 52, label: "Merge", sub: "door" },
    { id: "handoff", x: 790, y: 220, w: 110, h: 52, label: "Handoff", sub: "next session" },
  ];
  // A box in CSS px. Every text offset and size is a multiple of s, so text scales with the box.
  const box = (n, x, y, w, h, s) => ({
    label: n.label,
    sub: n.sub,
    x,
    y,
    w,
    h,
    textX: x + 12 * s,
    labelY: y + h - 24 * s,
    subY: y + h - 6 * s,
    labelPx: 13 * s,
    subPx: 11 * s,
  });
  // A straight arrow between two points, label off the line on the open side.
  const line = (label, x1, y1, x2, y2, px) => {
    const horizontal = Math.abs(x2 - x1) >= Math.abs(y2 - y1);
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    return {
      label,
      px,
      dash: false,
      path: [[x1, y1], [x2, y2]],
      head: { x: x2, y: y2, ang: Math.atan2(y2 - y1, x2 - x1) },
      labelX: horizontal ? mx : mx + 8,
      labelY: horizontal ? my - 9 : my + 3,
      anchor: horizontal ? "center" : "start",
    };
  };
  if (W >= WIDE_MIN) {
    const s = W / DESIGN_W;
    const designArrows = [
      line("intent", 190, 188, 228, 188, 10),
      line("briefs", 360, 175, 418, 98, 10),
      line("work", 360, 195, 418, 198, 10),
      line("diff", 570, 198, 638, 188, 10),
      // LAND and state sit in the open space beside the Review column, right-aligned against it,
      // because the 20-unit gap to Merge and Handoff cannot hold a label.
      { ...line("LAND", 770, 180, 788, 126, 10), labelX: 764, labelY: 150, anchor: "end" },
      { ...line("state", 770, 210, 788, 246, 10), labelX: 764, labelY: 252, anchor: "end" },
      // The HOLD loop leaves the reports box from its bottom edge, runs under the lanes row
      // (y 344, below every box bottom at 326) and rises into the conductor's bottom edge.
      {
        label: "HOLD loop",
        px: 10,
        dash: true,
        path: [[495, 326], [495, 344], [280, 344], [280, 232]],
        head: { x: 280, y: 232, ang: -Math.PI / 2 },
        labelX: 387,
        labelY: 338,
        anchor: "center",
      },
    ];
    const arrows = designArrows.map((a) => ({
      label: a.label,
      px: a.px * s,
      dash: a.dash,
      path: a.path.map(([x, y]) => [x * s, y * s]),
      head: { x: a.head.x * s, y: a.head.y * s, ang: a.head.ang },
      labelX: a.labelX * s,
      labelY: a.labelY * s,
      anchor: a.anchor,
    }));
    return {
      width: W,
      height: Math.round(DESIGN_H * s),
      nodes: nodes.map((n) => box(n, n.x * s, n.y * s, n.w * s, n.h * s, s)),
      arrows,
    };
  }
  const gutter = 36;
  const nodeW = Math.min(260, W - gutter - 12);
  const x = gutter + Math.round((W - gutter - 12 - nodeW) / 2);
  const h = 52;
  const gap = 26;
  const top = 12;
  const order = ["goal", "conductor", "any", "work", "reports", "review", "merge", "handoff"];
  const placed = order.map((id, i) => {
    const n = nodes.find((m) => m.id === id);
    return box(n, x, top + i * (h + gap), nodeW, h, 1);
  });
  const chainLabels = ["intent", "briefs", "", "", "diff", "LAND", "state"];
  const arrows = chainLabels.map((label, i) => {
    const a = placed[i];
    const b = placed[i + 1];
    return line(label, a.x + a.w / 2, a.y + a.h, b.x + b.w / 2, b.y, 10);
  });
  const review = placed[5];
  const reports = placed[4];
  const yR = review.y + review.h / 2;
  const yP = reports.y + reports.h / 2;
  const gx = gutter - 16;
  arrows.push({
    label: "HOLD loop",
    px: 10,
    dash: true,
    path: [[review.x, yR], [gx, yR], [gx, yP], [reports.x, yP]],
    head: { x: reports.x, y: yP, ang: 0 },
    labelX: gx + 4,
    labelY: (yR + yP) / 2 + 3,
    anchor: "start",
  });
  return {
    width: W,
    height: top + order.length * h + (order.length - 1) * gap + 12,
    nodes: placed,
    arrows,
  };
}
// @flow-layout:end
const canvas = document.getElementById("flow-poster");
function drawFlow() {
  if (!canvas?.getContext) return;
  const ctx = canvas.getContext("2d");
  const W = Math.round(canvas.clientWidth) || 920;
  const L = flowLayout(W);
  const dpr = Math.min(2, devicePixelRatio || 1);
  canvas.style.height = L.height + "px";
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(L.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, L.height);
  const styles = getComputedStyle(document.body);
  const ink = styles.getPropertyValue("--ink").trim() || "#0f0a05";
  const mute = styles.getPropertyValue("--mute").trim() || "#58514a";
  const brand = styles.getPropertyValue("--primary").trim() || "#8a6415";
  const lineColor = styles.getPropertyValue("--line").trim() || "#e8e0d7";
  const card = styles.getPropertyValue("--card").trim() || "#fff";
  for (const n of L.nodes) {
    ctx.fillStyle = card;
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 1.5;
    roundRect(ctx, n.x, n.y, n.w, n.h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.font = `600 ${n.labelPx}px system-ui,sans-serif`;
    ctx.fillText(n.label, n.textX, n.labelY);
    ctx.fillStyle = mute;
    ctx.font = `500 ${n.subPx}px system-ui,sans-serif`;
    ctx.fillText(n.sub, n.textX, n.subY);
  }
  for (const a of L.arrows) drawArrow(ctx, a, brand, mute, card);
  canvas.dataset.boxes = JSON.stringify(L.nodes.map(({ label, x, y, w, h }) => ({ label, x, y, w, h })));
  canvas.dataset.width = String(W);
  canvas.dataset.height = String(L.height);
  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function drawArrow(c, a, color, labelColor, halo) {
    c.strokeStyle = color;
    c.fillStyle = color;
    c.lineWidth = a.dash ? 1.2 : 1.8;
    c.setLineDash(a.dash ? [5, 5] : []);
    c.beginPath();
    c.moveTo(a.path[0][0], a.path[0][1]);
    for (const [px, py] of a.path.slice(1)) c.lineTo(px, py);
    c.stroke();
    c.setLineDash([]);
    arrowHead(c, a.head.x, a.head.y, a.head.ang, color);
    if (!a.label) return;
    c.font = `600 ${a.px}px ui-monospace,Menlo,monospace`;
    c.textAlign = a.anchor;
    c.lineJoin = "round";
    c.lineWidth = Math.max(3, a.px * 0.4);
    c.strokeStyle = halo;
    c.strokeText(a.label, a.labelX, a.labelY);
    c.fillStyle = labelColor;
    c.fillText(a.label, a.labelX, a.labelY);
    c.textAlign = "start";
  }
  function arrowHead(c, x, y, ang, color) {
    const size = 7;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - size * Math.cos(ang - 0.4), y - size * Math.sin(ang - 0.4));
    c.lineTo(x - size * Math.cos(ang + 0.4), y - size * Math.sin(ang + 0.4));
    c.closePath();
    c.fill();
  }
}
const body = document.body;
const siteThemeSync = () => {
  body.classList.toggle("site-dark-sync", body.getAttribute("data-theme") === "dark");
  drawFlow();
};
siteThemeSync();
let lastWidth = Math.round(canvas?.clientWidth ?? 0);
if (canvas && typeof ResizeObserver !== "undefined") {
  new ResizeObserver(() => {
    const w = Math.round(canvas.clientWidth);
    if (w === lastWidth) return;
    lastWidth = w;
    drawFlow();
  }).observe(canvas);
}
new MutationObserver(siteThemeSync).observe(body, { attributes: true, attributeFilter: ["data-theme"] });

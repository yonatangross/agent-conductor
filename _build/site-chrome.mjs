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
// Output: node boxes and arrows in the same CSS px, every box inside [0, width].
// Wide (>= 680 px): the 920 x 360 design scaled uniformly to the width.
// Narrow: one column stacked top to bottom, a loop drawn in the left gutter.
function flowLayout(W) {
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
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  if (W >= 680) {
    const s = W / 920;
    const arrows = [
      { label: "intent", x1: 190, y1: 188, x2: 228, y2: 188 },
      { label: "briefs", x1: 360, y1: 175, x2: 418, y2: 98 },
      { label: "work", x1: 360, y1: 195, x2: 418, y2: 198 },
      { label: "diff", x1: 570, y1: 198, x2: 638, y2: 188 },
      { label: "LAND", x1: 770, y1: 180, x2: 788, y2: 126 },
      { label: "state", x1: 770, y1: 210, x2: 788, y2: 246 },
      { label: "HOLD loop", kind: "loop", x1: 495, y1: 326, x2: 300, y2: 240, dash: true },
    ].map((a) => ({ ...a, x1: a.x1 * s, y1: a.y1 * s, x2: a.x2 * s, y2: a.y2 * s }));
    return {
      width: W,
      height: Math.round(360 * s),
      nodes: nodes.map((n) => ({ label: n.label, sub: n.sub, x: n.x * s, y: n.y * s, w: n.w * s, h: n.h * s })),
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
    const n = byId[id];
    return { label: n.label, sub: n.sub, x, y: top + i * (h + gap), w: nodeW, h };
  });
  const labels = ["intent", "briefs", "", "", "diff", "LAND", "state"];
  const arrows = labels.map((label, i) => {
    const a = placed[i];
    const b = placed[i + 1];
    return { label, x1: a.x + a.w / 2, y1: a.y + a.h, x2: b.x + b.w / 2, y2: b.y };
  });
  const review = placed[5];
  const reports = placed[4];
  arrows.push({
    label: "HOLD loop",
    kind: "loop",
    dash: true,
    x1: review.x,
    y1: review.y + review.h / 2,
    x2: reports.x,
    y2: reports.y + reports.h / 2,
    gx: gutter - 16,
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
  const line = styles.getPropertyValue("--line").trim() || "#e8e0d7";
  const card = styles.getPropertyValue("--card").trim() || "#fff";
  for (const n of L.nodes) {
    ctx.fillStyle = card;
    ctx.strokeStyle = line;
    ctx.lineWidth = 1.5;
    roundRect(ctx, n.x, n.y, n.w, n.h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.font = "600 13px system-ui,sans-serif";
    ctx.fillText(n.label, n.x + 12, n.y + 28);
    ctx.fillStyle = mute;
    ctx.font = "500 11px system-ui,sans-serif";
    ctx.fillText(n.sub, n.x + 12, n.y + 46);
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
    let mx;
    let my;
    let tip = { x: a.x2, y: a.y2, ang: Math.atan2(a.y2 - a.y1, a.x2 - a.x1) };
    if (a.kind === "loop") {
      const cx = a.gx ?? (a.x1 + a.x2) / 2 + 60;
      const cy = (a.y1 + a.y2) / 2 + (a.gx ? 0 : 40);
      c.beginPath();
      c.moveTo(a.x1, a.y1);
      c.quadraticCurveTo(cx, cy, a.x2, a.y2);
      c.stroke();
      tip = { x: a.x2, y: a.y2, ang: Math.atan2(a.y2 - cy, a.x2 - cx) };
      mx = cx;
      my = cy;
    } else {
      c.beginPath();
      c.moveTo(a.x1, a.y1);
      c.lineTo(a.x2, a.y2);
      c.stroke();
      mx = (a.x1 + a.x2) / 2;
      my = (a.y1 + a.y2) / 2;
    }
    c.setLineDash([]);
    arrowHead(c, tip.x, tip.y, tip.ang, color);
    if (!a.label) return;
    c.font = "600 10px ui-monospace,Menlo,monospace";
    const horizontal = Math.abs(a.x2 - a.x1) >= Math.abs(a.y2 - a.y1);
    const tw = c.measureText(a.label).width;
    const tx = horizontal ? mx - tw / 2 : mx + 8;
    const ty = horizontal ? my - 9 : my + 3;
    c.lineJoin = "round";
    c.lineWidth = 4;
    c.strokeStyle = halo;
    c.strokeText(a.label, tx, ty);
    c.fillStyle = labelColor;
    c.fillText(a.label, tx, ty);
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
drawFlow();
let lastWidth = canvas?.clientWidth ?? 0;
if (canvas && typeof ResizeObserver !== "undefined") {
  new ResizeObserver(() => {
    const w = Math.round(canvas.clientWidth);
    if (w === lastWidth) return;
    lastWidth = w;
    drawFlow();
  }).observe(canvas);
}
const body = document.body;
const siteThemeSync = () => {
  body.classList.toggle("site-dark-sync", body.getAttribute("data-theme") === "dark");
  drawFlow();
};
siteThemeSync();
new MutationObserver(siteThemeSync).observe(body, { attributes: true, attributeFilter: ["data-theme"] });

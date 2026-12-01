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
const canvas = document.getElementById("flow-poster");
if (canvas?.getContext) {
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(2, devicePixelRatio || 1);
  const cssW = canvas.clientWidth || 920;
  const cssH = Math.round(cssW * (360 / 920));
  canvas.style.height = cssH + "px";
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  ctx.scale(dpr * (canvas.width / dpr / cssW), dpr * (canvas.height / dpr / cssH));
  const styles = getComputedStyle(document.body);
  const ink = styles.getPropertyValue("--ink").trim() || "#0f0a05";
  const mute = styles.getPropertyValue("--mute").trim() || "#58514a";
  const brand = styles.getPropertyValue("--primary").trim() || "#8a6415";
  const line = styles.getPropertyValue("--line").trim() || "#e8e0d7";
  const card = styles.getPropertyValue("--card").trim() || "#fff";
  const nodes = [
    { x: 70, y: 180, w: 120, h: 56, label: "Goal", sub: "you" },
    { x: 230, y: 160, w: 130, h: 72, label: "Conductor", sub: "briefs + beats" },
    { x: 420, y: 70, w: 150, h: 56, label: "Lanes", sub: "any harness" },
    { x: 420, y: 170, w: 150, h: 56, label: "Lanes", sub: "worktrees" },
    { x: 420, y: 270, w: 150, h: 56, label: "Lanes", sub: "reports" },
    { x: 640, y: 160, w: 130, h: 72, label: "Review", sub: "other model" },
    { x: 790, y: 100, w: 110, h: 52, label: "Merge", sub: "door" },
    { x: 790, y: 220, w: 110, h: 52, label: "Handoff", sub: "next session" },
  ];
  ctx.font = "600 13px system-ui,sans-serif";
  for (const n of nodes) {
    ctx.fillStyle = card;
    ctx.strokeStyle = line;
    ctx.lineWidth = 1.5;
    roundRect(ctx, n.x, n.y, n.w, n.h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.fillText(n.label, n.x + 12, n.y + 28);
    ctx.fillStyle = mute;
    ctx.font = "500 11px system-ui,sans-serif";
    ctx.fillText(n.sub, n.x + 12, n.y + 46);
    ctx.font = "600 13px system-ui,sans-serif";
  }
  const arrows = [
    { x1: 190, y1: 188, x2: 228, y2: 188, label: "intent" },
    { x1: 360, y1: 175, x2: 418, y2: 98, label: "briefs" },
    { x1: 360, y1: 195, x2: 418, y2: 198, label: "work" },
    { x1: 570, y1: 198, x2: 638, y2: 188, label: "diff" },
    { x1: 770, y1: 180, x2: 788, y2: 126, label: "LAND" },
    { x1: 770, y1: 210, x2: 788, y2: 246, label: "state" },
    { x1: 495, y1: 326, x2: 300, y2: 240, label: "HOLD loop", curve: true, dash: true },
  ];
  for (const a of arrows) drawArrow(ctx, a, brand, mute);
  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function drawArrow(c, a, color, labelColor) {
    c.strokeStyle = color;
    c.fillStyle = color;
    c.lineWidth = a.dash ? 1.2 : 1.8;
    c.setLineDash(a.dash ? [5, 5] : []);
    if (a.curve) {
      c.beginPath();
      c.moveTo(a.x1, a.y1);
      c.bezierCurveTo(a.x1 - 80, a.y1 + 40, a.x2 + 40, a.y2 + 30, a.x2, a.y2);
      c.stroke();
    } else {
      lineArrow(c, a.x1, a.y1, a.x2, a.y2);
    }
    c.setLineDash([]);
    const mx = (a.x1 + a.x2) / 2;
    const my = (a.y1 + a.y2) / 2 - (a.curve ? 18 : 8);
    c.fillStyle = labelColor;
    c.font = "600 10px ui-monospace,Menlo,monospace";
    c.fillText(a.label, mx - 16, my);
  }
  function lineArrow(c, x1, y1, x2, y2) {
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.stroke();
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const size = 7;
    c.beginPath();
    c.moveTo(x2, y2);
    c.lineTo(x2 - size * Math.cos(ang - 0.4), y2 - size * Math.sin(ang - 0.4));
    c.lineTo(x2 - size * Math.cos(ang + 0.4), y2 - size * Math.sin(ang + 0.4));
    c.closePath();
    c.fill();
  }
}
const body = document.body;
const siteThemeSync = () => body.classList.toggle("site-dark-sync", body.getAttribute("data-theme") === "dark");
siteThemeSync();
new MutationObserver(siteThemeSync).observe(body, { attributes: true, attributeFilter: ["data-theme"] });

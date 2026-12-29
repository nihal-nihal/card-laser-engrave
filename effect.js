const phone = document.querySelector("main");
phone.insertAdjacentHTML(
  "beforeend",
  '<button aria-label="Flip and engrave the card"><span class="card"><b>NG</b><i></i></span><canvas width="780" height="1610"></canvas></button>',
);
const button = phone.querySelector("button"),
  ctx = button.querySelector("canvas").getContext("2d");
const mask = document.createElement("canvas");
mask.width = 690;
mask.height = 430;
const g = mask.getContext("2d");
await document.fonts.load("600 39px Inter");
g.fillStyle = "white";
g.font = "650 62px Inter";
g.fillText("NG", 46, 92);
g.font = "550 39px Inter";
g.fillText("NIHAL GHOTALE", 46, 347);
const data = g.getImageData(0, 0, 690, 430).data,
  trace = [];
for (const [top, bottom] of [
  [40, 102],
  [300, 350],
])
  for (let x = 36; x < 655; x += 2)
    for (let j = top; j <= bottom; j += 2) {
      const y = x % 4 ? j : bottom + top - j;
      if (data[(690 * y + x) * 4 + 3] > 100) trace.push([x, y]);
    }
const marks = document.createElement("canvas");
marks.width = 690;
marks.height = 430;
const ink = marks.getContext("2d");
let active = false,
  raf = 0,
  progress = 0,
  sparks = [];
function draw() {
  ctx.clearRect(0, 0, 780, 1610);
  ctx.shadowColor = "#000";
  ctx.shadowOffsetY = -2;
  ctx.drawImage(marks, 45, 590);
  ctx.shadowOffsetY = 2;
  ctx.shadowColor = "#fff4";
  ctx.drawImage(marks, 45, 590);
  ctx.shadowColor = "transparent";
}
function run(start) {
  let last = start;
  function step(now) {
    if (!active) return;
    const dt = Math.min(35, now - last);
    last = now;
    const stop = Math.min(
      trace.length,
      Math.floor(((now - start) / 3200) * trace.length),
    );
    ink.fillStyle = "#bcb7ae";
    while (progress < stop) {
      const [x, y] = trace[progress++];
      ink.fillRect(x, y, 2.4, 2.4);
    }
    draw();
    ctx.globalCompositeOperation = "lighter";
    if (progress < trace.length) {
      const [a, b] = trace[progress],
        x = a + 45,
        y = b + 590;
      const light = ctx.createRadialGradient(x, y, 0, x, y, 83);
      light.addColorStop(0, "white");
      light.addColorStop(0.08, "#fff5c3");
      light.addColorStop(0.24, "#ffd89860");
      light.addColorStop(1, "#ffac4900");
      ctx.fillStyle = light;
      ctx.fillRect(x - 83, y - 83, 166, 166);
      for (let j = 0; j < 14; j++) {
        const t = Math.random() * Math.PI * 2,
          v = Math.random() ** 2 * 1.36;
        sparks.push({
          x,
          y,
          u: Math.cos(t) * v,
          v: Math.sin(t) * v - 0.32,
          life: Math.random() * 360 + 40,
        });
      }
    }
    for (let j = sparks.length - 1; j >= 0; j--) {
      const p = sparks[j];
      p.life -= dt;
      if (p.life < 0) {
        sparks.splice(j, 1);
        continue;
      }
      ctx.strokeStyle = "rgba(255,229,176," + Math.min(1, p.life / 240) + ")";
      ctx.lineWidth = Math.random() * 1.8 + 0.5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      p.v += dt * 0.0018;
      p.x += p.u * dt;
      p.y += p.v * dt;
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
    if (sparks.length || progress < trace.length)
      raf = requestAnimationFrame(step);
  }
  raf = requestAnimationFrame(step);
}
button.onclick = () => {
  cancelAnimationFrame(raf);
  active = !active;
  button.classList.toggle("turned", active);
  progress = 0;
  sparks = [];
  ink.clearRect(0, 0, 690, 430);
  draw();
  if (active)
    button
      .querySelector(".card")
      .getAnimations()[0]
      ?.finished.then(() => {
        if (active) run(performance.now());
      })
      .catch(() => {});
};

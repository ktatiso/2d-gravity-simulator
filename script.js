const canvas = document.getElementById("simCanvas");
const ctx = canvas.getContext("2d");

// UI elements
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const clearBtn = document.getElementById("clearBtn");
const gravitySlider = document.getElementById("gravitySlider");
const gravityVal = document.getElementById("gravityVal");
const massSlider = document.getElementById("massSlider");
const massVal = document.getElementById("massVal");
const trailsToggle = document.getElementById("trailsToggle");
const pinSunToggle = document.getElementById("pinSunToggle");
const bodyCountEl = document.getElementById("bodyCount");

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Simulation state
let G = parseFloat(gravitySlider.value);
const SOFTENING = 5;
const MAX_TRAIL_LENGTH = 90;
const LAUNCH_SCALE = 0.03;

let isPaused = false;
let showTrails = trailsToggle.checked;
let pinSun = pinSunToggle.checked;
let launchMass = parseFloat(massSlider.value);

const PLANET_COLORS = [
  "#4da6ff",
  "#ff6b6b",
  "#6ee7b7",
  "#c084fc",
  "#fb923c",
  "#38bdf8",
  "#f472b6"
];

class Body {
  constructor(x, y, vx, vy, mass, color, isStar = false) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.ax = 0;
    this.ay = 0;
    this.mass = mass;
    this.radius = Math.max(4, Math.cbrt(mass) * 2.2);
    this.color = color;
    this.isStar = isStar;
    this.isFixed = isStar && pinSun;
    this.trail = [];
  }

  update() {
    if (this.isFixed) {
      this.vx = 0;
      this.vy = 0;
      this.ax = 0;
      this.ay = 0;
      return;
    }

    this.vx += this.ax;
    this.vy += this.ay;
    this.x += this.vx;
    this.y += this.vy;

    this.ax = 0;
    this.ay = 0;

    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > MAX_TRAIL_LENGTH) {
      this.trail.shift();
    }
  }

  drawTrail(ctx) {
    if (!showTrails || this.trail.length < 2) return;

    ctx.save();
    for (let i = 1; i < this.trail.length; i++) {
      const alpha = (i / this.trail.length) * 0.6;
      ctx.beginPath();
      ctx.moveTo(this.trail[i - 1].x, this.trail[i - 1].y);
      ctx.lineTo(this.trail[i].x, this.trail[i].y);
      ctx.strokeStyle = this.color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = Math.max(1, this.radius * 0.35);
      ctx.stroke();
    }
    ctx.restore();
  }

  draw(ctx) {
    this.drawTrail(ctx);

    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = this.isStar ? 24 : 15;
    ctx.fill();
    ctx.restore();
  }
}

function orbitalSpeed(centralMass, distance) {
  return Math.sqrt((G * centralMass) / distance);
}

let bodies = [];

function initSolarSystem() {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const starMass = 1200;

  const planets = [
    new Body(cx + 140, cy, 0, -orbitalSpeed(starMass, 140), 12, "#4da6ff"),
    new Body(cx - 230, cy, 0, orbitalSpeed(starMass, 230), 22, "#ff6b6b"),
    new Body(cx, cy - 330, orbitalSpeed(starMass, 330), 0, 18, "#6ee7b7")
  ];

  // Balance initial momentum so the center of mass stays stationary even if unpinned
  let px = 0;
  let py = 0;
  for (const p of planets) {
    px += p.mass * p.vx;
    py += p.mass * p.vy;
  }

  const sun = new Body(cx, cy, -px / starMass, -py / starMass, starMass, "#ffdd57", true);
  bodies = [sun, ...planets];
  updateBodyCount();
}

function updateBodyCount() {
  bodyCountEl.textContent = bodies.length;
}

initSolarSystem();

// UI event listeners
pauseBtn.addEventListener("click", () => {
  isPaused = !isPaused;
  pauseBtn.textContent = isPaused ? "Resume" : "Pause";
});

resetBtn.addEventListener("click", () => {
  initSolarSystem();
});

clearBtn.addEventListener("click", () => {
  bodies = [];
  updateBodyCount();
});

gravitySlider.addEventListener("input", () => {
  G = parseFloat(gravitySlider.value);
  gravityVal.textContent = G.toFixed(1);
});

massSlider.addEventListener("input", () => {
  launchMass = parseFloat(massSlider.value);
  massVal.textContent = launchMass;
});

trailsToggle.addEventListener("change", () => {
  showTrails = trailsToggle.checked;
  if (!showTrails) {
    for (const body of bodies) body.trail = [];
  }
});

pinSunToggle.addEventListener("change", () => {
  pinSun = pinSunToggle.checked;
  for (const body of bodies) {
    if (body.isStar) {
      body.isFixed = pinSun;
      if (pinSun) {
        body.vx = 0;
        body.vy = 0;
        body.trail = [];
      }
    }
  }
});

// Mouse slingshot state
let isDragging = false;
let dragStart = { x: 0, y: 0 };
let dragCurrent = { x: 0, y: 0 };
let nextColor = PLANET_COLORS[0];

function pickNextColor() {
  nextColor = PLANET_COLORS[Math.floor(Math.random() * PLANET_COLORS.length)];
}

canvas.addEventListener("mousedown", (e) => {
  isDragging = true;
  dragStart = { x: e.clientX, y: e.clientY };
  dragCurrent = { x: e.clientX, y: e.clientY };
  pickNextColor();
});

window.addEventListener("mousemove", (e) => {
  if (!isDragging) return;
  dragCurrent = { x: e.clientX, y: e.clientY };
});

window.addEventListener("mouseup", () => {
  if (!isDragging) return;
  isDragging = false;

  const vx = (dragStart.x - dragCurrent.x) * LAUNCH_SCALE;
  const vy = (dragStart.y - dragCurrent.y) * LAUNCH_SCALE;

  bodies.push(new Body(dragStart.x, dragStart.y, vx, vy, launchMass, nextColor));
  updateBodyCount();
});

function drawSlingshotPreview() {
  if (!isDragging) return;

  const previewRadius = Math.max(4, Math.cbrt(launchMass) * 2.2);
  const dx = dragStart.x - dragCurrent.x;
  const dy = dragStart.y - dragCurrent.y;
  const launchEndX = dragStart.x + dx;
  const launchEndY = dragStart.y + dy;

  ctx.save();

  ctx.beginPath();
  ctx.setLineDash([5, 5]);
  ctx.moveTo(dragStart.x, dragStart.y);
  ctx.lineTo(dragCurrent.x, dragCurrent.y);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.setLineDash([]);
  ctx.moveTo(dragStart.x, dragStart.y);
  ctx.lineTo(launchEndX, launchEndY);
  ctx.strokeStyle = nextColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  const angle = Math.atan2(dy, dx);
  const headLen = 10;
  if (Math.hypot(dx, dy) > 8) {
    ctx.beginPath();
    ctx.moveTo(launchEndX, launchEndY);
    ctx.lineTo(
      launchEndX - headLen * Math.cos(angle - Math.PI / 6),
      launchEndY - headLen * Math.sin(angle - Math.PI / 6)
    );
    ctx.moveTo(launchEndX, launchEndY);
    ctx.lineTo(
      launchEndX - headLen * Math.cos(angle + Math.PI / 6),
      launchEndY - headLen * Math.sin(angle + Math.PI / 6)
    );
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(dragStart.x, dragStart.y, previewRadius, 0, Math.PI * 2);
  ctx.fillStyle = nextColor;
  ctx.globalAlpha = 0.7;
  ctx.fill();

  ctx.restore();
}

function applyGravityAndCollisions() {
  const merged = new Set();

  for (let i = 0; i < bodies.length; i++) {
    if (merged.has(i)) continue;

    for (let j = i + 1; j < bodies.length; j++) {
      if (merged.has(j)) continue;

      const a = bodies[i];
      const b = bodies[j];

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const distSq = dx * dx + dy * dy;
      const dist = Math.sqrt(distSq);

      if (dist < a.radius + b.radius) {
        const totalMass = a.mass + b.mass;
        const aWins = a.isFixed || (!b.isFixed && a.mass >= b.mass);
        const bigger = aWins ? a : b;
        const smallerIndex = aWins ? j : i;

        if (!bigger.isFixed) {
          bigger.x = (a.x * a.mass + b.x * b.mass) / totalMass;
          bigger.y = (a.y * a.mass + b.y * b.mass) / totalMass;
          bigger.vx = (a.vx * a.mass + b.vx * b.mass) / totalMass;
          bigger.vy = (a.vy * a.mass + b.vy * b.mass) / totalMass;
        }

        bigger.mass = totalMass;
        bigger.radius = Math.max(4, Math.cbrt(totalMass) * 2.2);

        merged.add(smallerIndex);
        if (smallerIndex === i) break;
        continue;
      }

      const force = (G * a.mass * b.mass) / (distSq + SOFTENING * SOFTENING);
      const fx = (force * dx) / dist;
      const fy = (force * dy) / dist;

      if (!a.isFixed) {
        a.ax += fx / a.mass;
        a.ay += fy / a.mass;
      }
      if (!b.isFixed) {
        b.ax -= fx / b.mass;
        b.ay -= fy / b.mass;
      }
    }
  }

  if (merged.size > 0) {
    bodies = bodies.filter((_, idx) => !merged.has(idx));
    updateBodyCount();
  }
}

function clearCanvas() {
  ctx.fillStyle = "#0b0d17";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawHint() {
  ctx.save();
  ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
  ctx.font = "14px sans-serif";
  ctx.fillText("Click and drag anywhere to slingshot a new planet", 20, canvas.height - 20);
  ctx.restore();
}

function update() {
  if (isPaused) return;
  applyGravityAndCollisions();
  for (const body of bodies) {
    body.update();
  }
}

function draw() {
  clearCanvas();
  for (const body of bodies) {
    body.draw(ctx);
  }
  drawSlingshotPreview();
  drawHint();
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

loop();
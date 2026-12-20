const canvas = document.getElementById("simCanvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Physics constants
const G = 0.5;
const SOFTENING = 5; // Prevents extreme forces at very small distances
const MAX_TRAIL_LENGTH = 90;

class Body {
  constructor(x, y, vx, vy, mass, color) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.ax = 0;
    this.ay = 0;
    this.mass = mass;
    this.radius = Math.max(4, Math.cbrt(mass) * 2.2);
    this.color = color;
    this.trail = [];
  }

  update() {
    this.vx += this.ax;
    this.vy += this.ay;
    this.x += this.vx;
    this.y += this.vy;

    // Reset acceleration for the next frame
    this.ax = 0;
    this.ay = 0;

    // Record position for orbital trail
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > MAX_TRAIL_LENGTH) {
      this.trail.shift();
    }
  }

  drawTrail(ctx) {
    if (this.trail.length < 2) return;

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
    ctx.shadowBlur = 15;
    ctx.fill();
    ctx.restore();
  }
}

// Compute circular orbital speed: v = sqrt(G * M / r)
function orbitalSpeed(centralMass, distance) {
  return Math.sqrt((G * centralMass) / distance);
}

let bodies = [];

function initSolarSystem() {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const starMass = 1200;

  bodies = [
    new Body(cx, cy, 0, 0, starMass, "#ffdd57"), // Central star
    new Body(cx + 140, cy, 0, -orbitalSpeed(starMass, 140), 12, "#4da6ff"), // Inner blue planet
    new Body(cx - 230, cy, 0, orbitalSpeed(starMass, 230), 22, "#ff6b6b"),  // Mid red planet
    new Body(cx, cy - 330, orbitalSpeed(starMass, 330), 0, 18, "#6ee7b7")   // Outer green planet
  ];
}

initSolarSystem();

// Apply pairwise Newtonian gravity and merge colliding bodies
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

      // Merge on collision (conservation of momentum)
      if (dist < a.radius + b.radius) {
        const totalMass = a.mass + b.mass;
        const bigger = a.mass >= b.mass ? a : b;
        const smallerIndex = a.mass >= b.mass ? j : i;

        bigger.x = (a.x * a.mass + b.x * b.mass) / totalMass;
        bigger.y = (a.y * a.mass + b.y * b.mass) / totalMass;
        bigger.vx = (a.vx * a.mass + b.vx * b.mass) / totalMass;
        bigger.vy = (a.vy * a.mass + b.vy * b.mass) / totalMass;
        bigger.mass = totalMass;
        bigger.radius = Math.max(4, Math.cbrt(totalMass) * 2.2);

        merged.add(smallerIndex);
        if (smallerIndex === i) break;
        continue;
      }

      // Newtonian gravitational force: F = G * m1 * m2 / (r^2 + eps^2)
      const force = (G * a.mass * b.mass) / (distSq + SOFTENING * SOFTENING);
      const fx = (force * dx) / dist;
      const fy = (force * dy) / dist;

      a.ax += fx / a.mass;
      a.ay += fy / a.mass;
      b.ax -= fx / b.mass;
      b.ay -= fy / b.mass;
    }
  }

  if (merged.size > 0) {
    bodies = bodies.filter((_, idx) => !merged.has(idx));
  }
}

function clearCanvas() {
  ctx.fillStyle = "#0b0d17";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function update() {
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
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

loop();
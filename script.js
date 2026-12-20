const canvas = document.getElementById("simCanvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Represents a celestial body (star, planet, asteroid)
class Body {
  constructor(x, y, vx, vy, mass, color) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.mass = mass;
    this.radius = Math.max(4, Math.cbrt(mass) * 2.5);
    this.color = color;
  }

  // Move body based on current velocity
  update() {
    this.x += this.vx;
    this.y += this.vy;
  }

  // Render body with a subtle glow
  draw(ctx) {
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

// Create initial test bodies (gravity isn't enabled yet, so planets drift straight)
const bodies = [
  new Body(canvas.width / 2, canvas.height / 2, 0, 0, 500, "#ffdd57"), // Central star
  new Body(canvas.width / 2 + 180, canvas.height / 2, 0, -2, 15, "#4da6ff"), // Blue planet
  new Body(canvas.width / 2 - 260, canvas.height / 2, 0, 1.5, 25, "#ff6b6b") // Red planet
];

function clearCanvas() {
  ctx.fillStyle = "#0b0d17";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function update() {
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
const canvas = document.getElementById("simCanvas");
const ctx = canvas.getContext("2d");

// Match canvas resolution to the browser window
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Clear the screen with a dark space background
function clearCanvas() {
  ctx.fillStyle = "#0b0d17";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// Placeholder text just to confirm the loop is running
let frameCount = 0;

function update() {
  frameCount++;
}

function draw() {
  clearCanvas();

  ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
  ctx.font = "16px monospace";
  ctx.fillText(`Gravity Simulator - Frame: ${frameCount}`, 20, 32);
}

// Main animation loop
function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

loop();
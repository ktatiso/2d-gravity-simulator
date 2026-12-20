# 2D Gravity Simulator

A simple 2D gravity simulator running in the browser, made with HTML5 Canvas, CSS, and JavaScript.

**Live Demo:** https://ktatiso.github.io/2d-gravity-simulator/

## About the Project
I built this project to simulate basic 2D planetary orbits and practice using Git and GitHub step by step. Everything runs directly in the browser without any external libraries.

## Features
- **Gravity physics:** Every planet and star pulls on every other body using Newton's law of gravity ($F = G \frac{m_1 m_2}{r^2}$).
- **Slingshot launcher:** Click and drag anywhere on the screen to launch a new planet. The further you pull back, the faster it launches.
- **Collisions:** When two bodies hit each other, they merge into one bigger body while conserving mass and momentum.
- **Orbital trails:** Planets leave a fading trail behind them so you can see their paths.
- **Control panel:**
  - Pause, Reset, and Clear buttons.
  - Sliders to change the gravity strength ($G$) and the mass of new planets.
  - Checkboxes to toggle trails on/off and pin the sun to the center so it doesn't drift off-screen.

## Built With
- HTML5 (`<canvas>`)
- CSS
- JavaScript
- Git & GitHub (hosted with GitHub Pages)

## How to Run Locally
1. Clone the repository:
   ```bash
   git clone [https://github.com/ktatiso/2d-gravity-simulator.git](https://github.com/ktatiso/2d-gravity-simulator.git)
   ```
2. Open the folder and double-click `index.html` to run it in your browser.
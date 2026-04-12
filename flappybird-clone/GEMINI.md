# Emoji Flappy Bird Clone

A 3D-styled Flappy Bird clone implemented using WebGL for game rendering and Canvas 2D for the UI layer.

## Project Overview

- **Purpose:** A prototype of a Flappy Bird game with a tilted perspective and 3D geometry.
- **Architecture:** 
    - **Rendering:** WebGL handles the 3D cubes for the bird and pipes.
    - **UI:** A separate 2D Canvas overlay handles the score and "Game Over" screens.
    - **Logic:** Single-file implementation with a standard requestAnimationFrame game loop.
- **Key Technologies:** Vanilla JavaScript, WebGL (custom matrix math), HTML5 Canvas 2D.

## Building and Running

This is a static web project with no build step.

- **Running:** Open `index.html` in any modern web browser.
- **Controls:** 
    - `Space` or `ArrowUp` to jump.
    - Click or Tap to jump.
- **Testing:** No automated tests are currently implemented. Manual verification in the browser is required.

## Development Conventions

- **Single File:** The entire game logic, styling, and rendering code resides in `index.html`.
- **WebGL Math:** Custom `mat4` object handles identity, projection, translation, scale, and rotation.
- **State Management:** Simple global variables for game state (`bird`, `pipes`, `score`, `gameOver`).
- **Styling:** Uses internal CSS within the `<style>` block of `index.html`.

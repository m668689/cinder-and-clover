// Mouse and keyboard, mapped through the letterbox into 1280x800 table
// coordinates. Input only reports what was clicked/pressed; main.js owns
// the game meaning of each gesture.

import { FIELD } from './config.js';

export function createInput(canvas, handlers) {
  function toTable(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const ox = rect.left + (rect.width - FIELD.width * scale) / 2;
    const oy = rect.top + (rect.height - FIELD.height * scale) / 2;
    return {
      x: (event.clientX - ox) / scale,
      y: (event.clientY - oy) / scale,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toTable(event);
    handlers.onMove(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toTable(event);
    handlers.onClick(p.x, p.y);
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key === 'Tab' || key === ' ') event.preventDefault();
    handlers.onKey(key, event);
  });

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
  }
  window.addEventListener('resize', resize);
  resize();
}

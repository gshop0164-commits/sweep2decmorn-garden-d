// Kebun Atap Kota: input mouse + keyboard.
import { CROP_KEYS, TOOLS } from './config.js';
import { NEXT_DAY_BTN, SHOP_RECT } from './render.js';
import { buySeed, nextDay, useTool } from './state.js';

export function canvasPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return { x: (event.clientX - rect.left) * (canvas.width / rect.width), y: (event.clientY - rect.top) * (canvas.height / rect.height) };
}

export function attachInput(canvas, world, onChange) {
  let mouse = { x: -1, y: -1 };
  canvas.addEventListener('mousemove', (e) => { mouse = canvasPos(canvas, e); onChange(); });
  canvas.addEventListener('click', (e) => {
    const p = canvasPos(canvas, e);
    if (p.x >= NEXT_DAY_BTN.x && p.x <= NEXT_DAY_BTN.x + NEXT_DAY_BTN.w && p.y >= NEXT_DAY_BTN.y && p.y <= NEXT_DAY_BTN.y + NEXT_DAY_BTN.h) {
      nextDay(world); onChange(); return;
    }
    if (p.x >= SHOP_RECT.x && p.x <= SHOP_RECT.x + SHOP_RECT.w && p.y >= SHOP_RECT.y + 52 && p.y <= SHOP_RECT.y + 52 + CROP_KEYS.length * 52) {
      const i = Math.floor((p.y - SHOP_RECT.y - 52) / 52);
      if (CROP_KEYS[i]) { buySeed(world, CROP_KEYS[i]); world.crop = CROP_KEYS[i]; world.tool = 'plant'; onChange(); }
      return;
    }
    if (p.x >= 940 && p.x <= 1240 && p.y >= 530 && p.y <= 530 + TOOLS.length * 32) {
      const i = Math.floor((p.y - 530) / 32);
      if (TOOLS[i]) { world.tool = TOOLS[i].id; onChange(); }
      return;
    }
    useTool(world, p.x, p.y); onChange();
  });
  window.addEventListener('keydown', (e) => {
    const tool = TOOLS.find((t) => t.key === e.key);
    if (tool) { world.tool = tool.id; onChange(); return; }
    if (e.key === ' ') { nextDay(world); onChange(); }
    if (e.key === 'Tab') { e.preventDefault(); const i = CROP_KEYS.indexOf(world.crop); world.crop = CROP_KEYS[(i + 1) % CROP_KEYS.length]; world.tool = 'plant'; onChange(); }
    if (e.key.toLowerCase() === 'r' && world.over) { window.location.reload(); }
  });
  return { getMouse: () => mouse };
}

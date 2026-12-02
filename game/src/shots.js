// Kebun Atap Kota: adegan screenshot — memainkan aturan asli maju beberapa hari.
import { CROP_KEYS, CROPS } from './config.js';
import { addCompost, buySeed, harvestPlot, nextDay, plantSeed, pricesOf, waterPlot } from './state.js';

function tendDay(world) {
  for (const key of CROP_KEYS) {
    while (world.seeds[key] < 3 && world.coins >= CROPS[key].seed) buySeed(world, key);
  }
  for (let i = 0; i < world.plots.length; i += 1) {
    const p = world.plots[i];
    if (p.crop && p.ready) harvestPlot(world, i);
  }
  for (let i = 0; i < world.plots.length; i += 1) {
    const p = world.plots[i];
    if (!p.crop) {
      // Tanam yang harga pasarnya sedang tinggi.
      const prices = pricesOf(world, world.day);
      const sorted = [...CROP_KEYS].sort((a, b) => prices[b] - prices[a]);
      world.crop = sorted.find((k) => world.seeds[k] > 0) || CROP_KEYS[0];
      plantSeed(world, i);
    }
  }
  for (let i = 0; i < world.plots.length; i += 1) {
    if (world.scraps >= 2) addCompost(world, i);
  }
  for (let i = 0; i < world.plots.length; i += 1) waterPlot(world, i);
}

export function stageShot(name, world) {
  if (name === 'play') {
    for (let d = 0; d < 7; d += 1) { tendDay(world); nextDay(world); }
    tendDay(world);
    world.tool = 'water';
    world.message = 'Hari 8 — harga tomat ceri sedang tinggi! Siram, beri kompos, panen tepat waktu.';
    return 'play';
  }
  if (name === 'end') {
    for (let d = 0; d < 14; d += 1) { tendDay(world); nextDay(world); }
    tendDay(world);
    for (let i = 0; i < world.plots.length; i += 1) {
      const p = world.plots[i];
      if (p.crop) { p.growth = 99; p.ready = true; }
    }
    world.tool = 'harvest';
    world.message = 'Akhir musim — semua pot matang! Jual semuanya saat harga pasar bagus.';
    return 'play';
  }
  world.crop = 'selada'; plantSeed(world, 0); plantSeed(world, 1);
  world.crop = 'tomatceri'; plantSeed(world, 3); plantSeed(world, 4);
  world.crop = 'kemangi'; plantSeed(world, 6);
  world.crop = 'cabairawit'; plantSeed(world, 7);
  addCompost(world, 3);
  for (let i = 0; i < world.plots.length; i += 1) waterPlot(world, i);
  world.tool = 'water';
  world.message = 'Hari 1 — menara ditanam! Sisa dapur jadi kompos, hujan mengisi tangki.';
  return 'play';
}

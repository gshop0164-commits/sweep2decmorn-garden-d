// Kebun Atap Kota: keadaan kebun atap — pot menara, kompos dari sisa dapur, harga pasar.
import { CROPS, CROP_KEYS, GRID, DAYS, TANK_MAX, START_COINS, START_SEEDS, mulberry32 } from './config.js';

export function rollPrices(rng) {
  const prices = {};
  for (const key of CROP_KEYS) {
    const base = CROPS[key].base;
    prices[key] = Math.max(2, Math.round(base * (0.7 + rng() * 0.8)));
  }
  return prices;
}

export function createWorld(seed) {
  const rng = mulberry32(seed || 9);
  const plots = [];
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) plots.push({ crop: null, growth: 0, watered: false, ready: false, compost: false });
  const priceLog = [];
  for (let d = 0; d < DAYS; d += 1) priceLog.push(rollPrices(rng));
  const rainDays = new Set();
  for (let d = 0; d < DAYS; d += 1) if (rng() < 0.35) rainDays.add(d + 1);
  return {
    rng, plots, priceLog, rainDays, coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: { selada: 0, tomatceri: 0, cabairawit: 0, kemangi: 0 },
    earned: 0, harvested: 0, planted: 0, composted: 0,
    day: 1, tool: 'plant', crop: 'selada', tank: 8, scraps: 4,
    message: 'Selamat datang di Kebun Atap Kota! Sisa dapur jadi kompos, panen dijual di pasar.',
    over: false,
  };
}

export function pricesOf(world, day) { return world.priceLog[(day - 1) % DAYS]; }
export function isRain(world, day) { return world.rainDays.has(day); }

export function plotAt(world, x, y) {
  for (let i = 0; i < world.plots.length; i += 1) {
    const col = i % GRID.cols, row = Math.floor(i / GRID.cols);
    const px = GRID.x + col * (GRID.cell + GRID.gap), py = GRID.y + row * (GRID.cell + GRID.gap);
    if (x >= px && x <= px + GRID.cell && y >= py && y <= py + GRID.cell) return i;
  }
  return -1;
}

export function buySeed(world, key) {
  const crop = CROPS[key];
  if (world.coins < crop.seed) { world.message = `Koin kurang untuk benih ${crop.name} ($${crop.seed}).`; return false; }
  world.coins -= crop.seed; world.seeds[key] += 1;
  world.message = `Beli 1 benih ${crop.name} seharga $${crop.seed}.`;
  return true;
}

export function plantSeed(world, index) {
  const plot = world.plots[index];
  if (!plot || plot.crop) { world.message = 'Pot ini sudah ditanami.'; return false; }
  if (world.seeds[world.crop] <= 0) { world.message = `Benih ${CROPS[world.crop].name} habis — beli di toko benih!`; return false; }
  plot.crop = world.crop; plot.growth = 0; plot.watered = false; plot.ready = false; plot.compost = false;
  world.seeds[world.crop] -= 1; world.planted += 1;
  world.message = `Menanam ${CROPS[world.crop].name} di pot menara. Siram tiap hari!`;
  return true;
}

export function waterPlot(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.crop) { world.message = 'Tidak ada tanaman untuk disiram di sini.'; return false; }
  if (plot.watered) { world.message = 'Tanaman ini sudah disiram hari ini.'; return false; }
  if (world.tank <= 0) { world.message = 'Tangki atap kosong! Tunggu hujan.'; return false; }
  plot.watered = true; world.tank -= 1;
  world.message = `Menyiram ${CROPS[plot.crop].name} dengan penyiram. 💧`;
  return true;
}

export function harvestPlot(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.crop || !plot.ready) { world.message = 'Belum ada yang bisa dipanen di sini.'; return false; }
  const crop = CROPS[plot.crop];
  const price = pricesOf(world, world.day)[plot.crop];
  world.coins += price; world.earned += price; world.harvested += 1;
  world.harvest[plot.crop] += 1;
  world.message = `Panen ${crop.name} dijual di pasar seharga $${price} (harga hari ini).`;
  plot.crop = null; plot.growth = 0; plot.watered = false; plot.ready = false; plot.compost = false;
  return true;
}

export function addCompost(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.crop) { world.message = 'Kompos hanya untuk pot berisi tanaman.'; return false; }
  if (plot.compost) { world.message = 'Pot ini sudah diberi kompos.'; return false; }
  if (world.scraps < 2) { world.message = 'Sisa dapur kurang (butuh 2). Tunggu besok.'; return false; }
  world.scraps -= 2; plot.compost = true; world.composted += 1;
  world.message = `Kompos ditabur! ${CROPS[plot.crop].name} tumbuh 2x lebih cepat.`;
  return true;
}

export function useTool(world, x, y) {
  const index = plotAt(world, x, y);
  if (index < 0) return false;
  if (world.tool === 'plant') return plantSeed(world, index);
  if (world.tool === 'water') return waterPlot(world, index);
  if (world.tool === 'harvest') return harvestPlot(world, index);
  return addCompost(world, index);
}

/** Satu hari berlalu: hujan mengisi tangki, sisa dapur bertambah, harga pasar berubah. */
export function nextDay(world) {
  if (world.over) return;
  const rain = isRain(world, world.day);
  for (const plot of world.plots) {
    if (!plot.crop || plot.ready) continue;
    if (plot.watered) {
      plot.growth += plot.compost ? 2 : 1;
      if (plot.growth >= CROPS[plot.crop].days) plot.ready = true;
    }
    plot.watered = false;
  }
  if (rain) world.tank = Math.min(TANK_MAX, world.tank + 5);
  world.scraps += 2;
  world.day += 1;
  const prices = pricesOf(world, world.day);
  const best = CROP_KEYS.reduce((a, b) => (prices[b] > prices[a] ? b : a), CROP_KEYS[0]);
  world.message = `Hari ${world.day} — ${rain ? '🌧️ hujan mengisi tangki +5!' : '☀️ cerah.'} Harga pasar tertinggi: ${CROPS[best].name} $${prices[best]}.`;
  if (world.day > DAYS) {
    world.over = true;
    world.message = `Musim atap selesai! Panen ${world.harvested} buah, penghasilan $${world.earned}, kompos dipakai ${world.composted}x.`;
  }
}

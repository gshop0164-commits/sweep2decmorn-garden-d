// Kebun Atap Kota: menggambar langit kota, menara pot, harga pasar, dan HUD.
import { CROPS, CROP_KEYS, GRID, TOOLS, VIEW, DAYS, TANK_MAX } from './config.js';
import { isRain, pricesOf } from './state.js';

export const NEXT_DAY_BTN = { x: 1080, y: 700, w: 160, h: 56 };
export const SHOP_RECT = { x: 940, y: 190, w: 300, h: 280 };
const TOOL_RECT = { x: 940, y: 486, w: 300, h: 180 };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function drawTowerPlant(ctx, x, y, size, cropKey, growth, ready, compost) {
  const crop = CROPS[cropKey];
  const cx = x + size / 2;
  const stage = ready ? 3 : growth === 0 ? 0 : growth < crop.days / 2 ? 1 : 2;
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(cx - 3, y + size - 26, 6, 22);
  if (stage === 0) {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.arc(cx - 7, y + size - 30, 6, 0, Math.PI * 2); ctx.arc(cx + 7, y + size - 30, 6, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 1) {
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, y + size - 24); ctx.lineTo(cx, y + size - 58); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(cx - 12, y + size - 48, 13, 6, -0.5, 0, Math.PI * 2); ctx.ellipse(cx + 12, y + size - 44, 13, 6, 0.5, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 2) {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(cx, y + size - 52, 26, 28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(cx - 10, y + size - 48, 6, 0, Math.PI * 2); ctx.arc(cx + 11, y + size - 58, 6, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(cx, y + size - 54, 28, 32, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.color;
    const spots = [[-13, -44], [11, -62], [0, -36], [15, -42], [-5, -66]];
    for (const [dx, dy] of spots) { ctx.beginPath(); ctx.arc(cx + dx, y + size + dy, 9, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('✦ SIAP PANEN', cx, y + size - 82);
  }
  if (compost) {
    ctx.fillStyle = '#8d6e63'; ctx.beginPath(); ctx.arc(x + size - 16, y + size - 16, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('♻', x + size - 16, y + size - 12);
  }
}

function drawWateringCan(ctx, x, y, scale) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#3f8fdb'; ctx.strokeStyle = '#2b6cb0'; ctx.lineWidth = 3;
  roundRect(ctx, 0, 10, 46, 34, 8); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(46, 18); ctx.lineTo(72, 4); ctx.lineTo(76, 12); ctx.lineTo(48, 28); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7ec8f7';
  for (let i = 0; i < 4; i += 1) { ctx.beginPath(); ctx.arc(80 + i * 3, 6 + i * 5, 2.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.arc(12, 8, 8, Math.PI, 0); ctx.stroke();
  ctx.restore();
}

export function drawWorld(ctx, world, mouse) {
  const rain = isRain(world, world.day);
  const sky = ctx.createLinearGradient(0, 0, 0, 800);
  sky.addColorStop(0, '#ff9e7d'); sky.addColorStop(0.45, '#c86b98'); sky.addColorStop(1, '#5b4a8a');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Matahari senja + langit kota
  ctx.fillStyle = '#ffd93b'; ctx.beginPath(); ctx.arc(1120, 90, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2b52';
  const buildings = [[40, 620, 90, 180], [150, 660, 70, 140], [240, 600, 110, 200], [380, 650, 80, 150], [480, 610, 100, 190], [700, 640, 90, 160], [810, 600, 120, 200], [990, 650, 80, 150], [1090, 620, 110, 180], [1210, 660, 60, 140]];
  for (const [bx, by, bw, bh] of buildings) ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = '#ffd93b';
  for (let i = 0; i < 40; i += 1) {
    const wx = 50 + (i * 211) % 1180, wy = 620 + (i * 53) % 150;
    if ((i * 7) % 3 !== 0) ctx.fillRect(wx, wy, 8, 10);
  }
  if (rain) {
    ctx.strokeStyle = '#cfe8ff'; ctx.lineWidth = 2;
    for (let i = 0; i < 36; i += 1) {
      const rx = (i * 97) % 1280, ry = (i * 61) % 800;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 16); ctx.stroke();
    }
  }
  // Header
  ctx.fillStyle = '#2b1d42'; roundRect(ctx, 24, 16, 1232, 64, 14); ctx.fill();
  ctx.fillStyle = '#ffe9d6'; ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('🏙️ KEBUN ATAP KOTA', 44, 57);
  ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'right';
  ctx.fillText(`💰 $${world.coins}   ${rain ? '🌧️ hujan' : '☀️ cerah'}   🛢️ ${world.tank}/${TANK_MAX}   ♻️ sisa dapur ${world.scraps}`, 1236, 56);
  // Kalender + harga pasar hari ini
  const prices = pricesOf(world, world.day);
  ctx.fillStyle = '#fff3e6'; roundRect(ctx, 24, 92, 1232, 78, 12); ctx.fill();
  ctx.fillStyle = '#2b1d42'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(`📅 Hari ${world.day}/${DAYS} — HARGA PASAR HARI INI:`, 40, 118);
  ctx.font = '15px sans-serif';
  ctx.fillText(CROP_KEYS.map((k) => `${CROPS[k].icon} ${CROPS[k].name} $${prices[k]}`).join('    '), 40, 144);
  ctx.fillText('Harga berubah tiap hari — panen saat hargamu tinggi! Sisa dapur +2/hari → kompos (2x tumbuh).', 40, 164);
  for (let d = 1; d <= DAYS; d += 1) {
    const bx = 830 + (d - 1) * 23, by = 100;
    ctx.fillStyle = d === world.day ? '#e23b2e' : isRain(world, d) ? '#5aa9e6' : '#ffd66b';
    roundRect(ctx, bx, by, 19, 30, 5); ctx.fill();
    ctx.fillStyle = d === world.day ? '#fff' : '#333'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(String(d), bx + 9, by + 20);
  }
  ctx.fillStyle = '#2b1d42'; ctx.font = '13px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('☀ cerah  🌧 hujan', 830, 148);
  // Menara pot
  for (let i = 0; i < world.plots.length; i += 1) {
    const col = i % GRID.cols, row = Math.floor(i / GRID.cols);
    const px = GRID.x + col * (GRID.cell + GRID.gap), py = GRID.y + row * (GRID.cell + GRID.gap);
    const plot = world.plots[i];
    ctx.fillStyle = '#2b1d42'; roundRect(ctx, px - 5, py - 5, GRID.cell + 10, GRID.cell + 10, 12); ctx.fill();
    ctx.fillStyle = plot.watered ? '#6b4a26' : '#8a5a33'; roundRect(ctx, px, py, GRID.cell, GRID.cell, 10); ctx.fill();
    ctx.fillStyle = '#c96f2e'; ctx.fillRect(px, py + GRID.cell - 14, GRID.cell, 14);
    ctx.fillStyle = '#2b1d42'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(plot.crop ? `M${col + 1} • Lt ${row + 1} • pasar $${prices[plot.crop]}` : `M${col + 1} • Lt ${row + 1}`, px + 8, py + GRID.cell - 3);
    if (plot.crop) {
      drawTowerPlant(ctx, px + 12, py + 8, GRID.cell - 24, plot.crop, plot.growth, plot.ready, plot.compost);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif';
      ctx.fillText(`${CROPS[plot.crop].name} ${plot.growth}/${CROPS[plot.crop].days} ${plot.watered ? '💧' : '🏜️'}`, px + 8, py + 18);
    } else {
      ctx.fillStyle = '#ffffff88'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('pot kosong', px + GRID.cell / 2, py + GRID.cell / 2);
      ctx.fillText('klik untuk menanam', px + GRID.cell / 2, py + GRID.cell / 2 + 22);
    }
    if (mouse && mouse.x >= px && mouse.x <= px + GRID.cell && mouse.y >= py && mouse.y <= py + GRID.cell) {
      ctx.strokeStyle = '#ffd93b'; ctx.lineWidth = 4; roundRect(ctx, px - 2, py - 2, GRID.cell + 4, GRID.cell + 4, 12); ctx.stroke();
    }
  }
  // Toko benih
  ctx.fillStyle = '#fff3e6'; roundRect(ctx, SHOP_RECT.x, SHOP_RECT.y, SHOP_RECT.w, SHOP_RECT.h, 12); ctx.fill();
  ctx.fillStyle = '#2b1d42'; ctx.font = 'bold 19px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('🌱 TOKO BENIH — klik beli', SHOP_RECT.x + 14, SHOP_RECT.y + 30);
  CROP_KEYS.forEach((key, i) => {
    const c = CROPS[key]; const y = SHOP_RECT.y + 52 + i * 52;
    ctx.fillStyle = '#ffe3c2'; roundRect(ctx, SHOP_RECT.x + 10, y, SHOP_RECT.w - 20, 44, 8); ctx.fill();
    ctx.font = '24px sans-serif'; ctx.fillText(c.icon, SHOP_RECT.x + 16, y + 32);
    ctx.fillStyle = '#222'; ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`${c.name} — $${c.seed}/benih`, SHOP_RECT.x + 50, y + 18);
    ctx.fillStyle = '#555'; ctx.font = '13px sans-serif';
    ctx.fillText(`${c.days} hari • harga pasar $${prices[key]} • punya ${world.seeds[key]}`, SHOP_RECT.x + 50, y + 37);
  });
  // Perkakas
  ctx.fillStyle = '#fff3e6'; roundRect(ctx, TOOL_RECT.x, TOOL_RECT.y, TOOL_RECT.w, TOOL_RECT.h, 12); ctx.fill();
  ctx.fillStyle = '#2b1d42'; ctx.font = 'bold 19px sans-serif';
  ctx.fillText('🧰 PERKAKAS (tombol 1–4)', TOOL_RECT.x + 14, TOOL_RECT.y + 30);
  TOOLS.forEach((t, i) => {
    const y = TOOL_RECT.y + 44 + i * 32;
    const active = world.tool === t.id;
    ctx.fillStyle = active ? '#ffd93b' : '#ffe3c2'; roundRect(ctx, TOOL_RECT.x + 10, y, TOOL_RECT.w - 20, 27, 7); ctx.fill();
    ctx.fillStyle = '#222'; ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`[${t.key}] ${t.name} — ${t.hint}`, TOOL_RECT.x + 18, y + 19);
  });
  // Penyiram di tangan
  drawWateringCan(ctx, 660, 706, 0.9);
  ctx.fillStyle = '#ffe9d6'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('💧 penyiram', 716, 728);
  ctx.fillText('di tangan', 716, 748);
  // Keranjang panen
  ctx.fillStyle = '#fff3e6'; roundRect(ctx, 60, 700, 560, 56, 12); ctx.fill();
  ctx.fillStyle = '#2b1d42'; ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'left';
  const basket = CROP_KEYS.map((k) => `${CROPS[k].icon}${world.harvest[k]}`).join('  ');
  ctx.fillText(`🧺 PANEN:  ${basket}`, 76, 724);
  ctx.fillText(`💵 penghasilan pasar: $${world.earned}`, 76, 748);
  // Tombol hari berikutnya
  ctx.fillStyle = world.over ? '#999' : '#e23b2e'; roundRect(ctx, NEXT_DAY_BTN.x, NEXT_DAY_BTN.y, NEXT_DAY_BTN.w, NEXT_DAY_BTN.h, 12); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(world.over ? 'SELESAI ✓' : '➜ HARI BERIKUTNYA', NEXT_DAY_BTN.x + 80, NEXT_DAY_BTN.y + 36);
  // Pesan
  ctx.fillStyle = '#2b1d42ee'; roundRect(ctx, 60, 648, 860, 40, 10); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(world.message.slice(0, 95), 76, 674);
  if (world.over) {
    ctx.fillStyle = '#00000088'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#fff3e6'; roundRect(ctx, 340, 260, 600, 220, 16); ctx.fill();
    ctx.fillStyle = '#2b1d42'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🏙️ MUSIM ATAP SELESAI!', 640, 330);
    ctx.font = '22px sans-serif';
    ctx.fillText(`Panen ${world.harvested} buah • penghasilan $${world.earned}`, 640, 380);
    ctx.fillText('Tekan R untuk berkebun lagi', 640, 420);
  }
}

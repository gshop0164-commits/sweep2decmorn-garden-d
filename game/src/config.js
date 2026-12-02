// Kebun Atap Kota: konfigurasi kebun atap — menara vertikal, kompos, harga pasar.
export const VIEW = { width: 1280, height: 800 };
export const GRID = { cols: 4, rows: 3, x: 60, y: 170, cell: 150, gap: 14 };
export const CROPS = {
  selada: { name: 'Selada', seed: 2, base: 6, days: 2, color: '#7ed957', leaf: '#3d9b4f', icon: '🥬' },
  tomatceri: { name: 'Tomat Ceri', seed: 4, base: 12, days: 3, color: '#e23b2e', leaf: '#2e7d32', icon: '🍅' },
  cabairawit: { name: 'Cabai Rawit', seed: 4, base: 13, days: 4, color: '#ff5a1f', leaf: '#2f7d32', icon: '🌶️' },
  kemangi: { name: 'Kemangi', seed: 3, base: 10, days: 3, color: '#4ade80', leaf: '#1f7a3d', icon: '🌿' },
};
export const CROP_KEYS = ['selada', 'tomatceri', 'cabairawit', 'kemangi'];
export const TOOLS = [
  { id: 'plant', name: 'Benih', key: '1', hint: 'klik pot kosong' },
  { id: 'water', name: 'Siram', key: '2', hint: 'klik yg haus' },
  { id: 'harvest', name: 'Panen', key: '3', hint: 'klik yg matang' },
  { id: 'compost', name: 'Kompos', key: '4', hint: 'klik pot: 2x tumbuh' },
];
export const START_COINS = 30;
export const START_SEEDS = { selada: 4, tomatceri: 3, cabairawit: 2, kemangi: 3 };
export const DAYS = 18;
export const TANK_MAX = 14;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

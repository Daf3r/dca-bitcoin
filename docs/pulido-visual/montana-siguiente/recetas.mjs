// Una montaña a partir de su número: su forma, su roca, su prado, su bosque y sus tejados. Siempre sale igual para el mismo número y no se guarda nada.
// Las cuatro listas miden 7, 8, 5 y 9, que no comparten divisores: la misma combinación vuelve a las 2,520 montañas, y aun entonces la silueta es otra.
const azar = (n) => { let s = (n * 2654435761) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** Cada forma: el pico de siempre (su ancho a cada lado y su curva) y los demás: [x, alto en el lienzo, ancho, curva, meseta]. `pica`: lo quebrado del filo. */
const FORMAS = [
  ['El cono', (r) => ({ iz: 1330, de: 1080, e: 0.72, pica: 5, otros: [[1760 + r() * 60, 690, 420, 0.9, 0]] })],
  ['Los dos picos', (r) => ({ iz: 1000, de: 820, e: 0.9, pica: 12, otros: [[1390 + r() * 60, 158 + r() * 40, 640, 0.86, 0], [560 + r() * 60, 520, 420, 1, 0]] })],
  ['Las mesetas', (r) => ({ iz: 860, de: 700, e: 0.98, pica: 5, otros: [[690 + r() * 50, 372, 330, 1.05, 150], [1540 + r() * 60, 330 + r() * 40, 330, 1.05, 120], [380, 640, 260, 1, 90]] })],
  ['Las agujas', (r) => ({ iz: 920, de: 760, e: 0.98, pica: 14, otros: [[560 + r() * 40, 380, 230, 0.95, 0], [740 + r() * 40, 268, 250, 0.95, 0], [1360 + r() * 30, 196, 210, 0.95, 0], [1520 + r() * 30, 296, 220, 0.95, 0], [1660, 450, 240, 0.95, 0]] })],
  ['La cresta larga', (r) => ({ iz: 980, de: 760, e: 0.92, pica: 9, otros: [[930, 236, 420, 1.05, 30], [700 + r() * 40, 318, 420, 1.05, 40], [450 + r() * 40, 430, 420, 1.05, 40], [210, 590, 380, 1, 30]] })],
  ['El peñón', (r) => ({ iz: 760, de: 640, e: 1.35, pica: 10, otros: [[640 + r() * 80, 560, 420, 0.95, 60], [1640 + r() * 60, 600, 420, 0.95, 40]] })],
  ['La caldera', (r) => ({ iz: 940, de: 800, e: 0.96, pica: 9, otros: [[820, 214 + r() * 20, 470, 0.82, 46], [1470, 218 + r() * 24, 470, 0.82, 50]] })],
];
const ROCAS = [
  ['granito violeta', [[0.25, 0.2, 0.25], [0.5, 0.42, 0.4], [0.19, 0.14, 0.21], [0.62, 0.53, 0.47]], 45], ['basalto', [[0.075, 0.075, 0.1], [0.2, 0.18, 0.21], [0.05, 0.05, 0.075], [0.32, 0.24, 0.22]], 99],
  ['arenisca dorada', [[0.42, 0.27, 0.16], [0.72, 0.5, 0.3], [0.33, 0.19, 0.13], [0.85, 0.66, 0.42]], 99], ['añil', [[0.13, 0.17, 0.42], [0.28, 0.35, 0.66], [0.09, 0.11, 0.32], [0.45, 0.52, 0.78]], 42],
  ['barro rojo', [[0.4, 0.17, 0.11], [0.68, 0.33, 0.2], [0.3, 0.11, 0.09], [0.8, 0.47, 0.3]], 99], ['caliza rosada', [[0.5, 0.36, 0.34], [0.8, 0.64, 0.58], [0.4, 0.27, 0.28], [0.92, 0.8, 0.72]], 50],
  ['jade', [[0.1, 0.27, 0.25], [0.26, 0.48, 0.42], [0.06, 0.19, 0.19], [0.46, 0.66, 0.56]], 46], ['pizarra', [[0.17, 0.23, 0.31], [0.36, 0.45, 0.54], [0.12, 0.17, 0.25], [0.52, 0.62, 0.68]], 32],
];
const PRADOS = [
  ['pradera fresca', [[0.165, 0.31, 0.085], [0.27, 0.4, 0.1], [0.46, 0.5, 0.15], [0.06, 0.18, 0.12], [0.11, 0.25, 0.12]]], ['selva', [[0.12, 0.36, 0.1], [0.24, 0.5, 0.1], [0.42, 0.6, 0.14], [0.05, 0.22, 0.09], [0.1, 0.32, 0.1]]],
  ['zacate dorado', [[0.5, 0.4, 0.13], [0.66, 0.53, 0.18], [0.78, 0.66, 0.28], [0.26, 0.3, 0.12], [0.36, 0.38, 0.14]]], ['musgo', [[0.1, 0.32, 0.2], [0.18, 0.42, 0.24], [0.36, 0.54, 0.3], [0.04, 0.2, 0.17], [0.08, 0.28, 0.21]]],
  ['páramo', [[0.34, 0.38, 0.24], [0.46, 0.49, 0.3], [0.6, 0.6, 0.4], [0.16, 0.25, 0.2], [0.24, 0.33, 0.24]]],
];
const TEJAS = [['verde', '#2f7f78', '#1c5152'], ['barro oscuro', '#7b4638', '#4c2822'], ['paja', '#cfa866', '#96703a'], ['azul', '#2f6f9f', '#1d4a6e'], ['vino', '#8a3348', '#5a1f30'], ['mostaza', '#cf9432', '#8f6420'], ['pizarra', '#5a6673', '#3b444f'], ['terracota', '#cf5436', '#a83c2a'], ['violeta', '#6f5aa0', '#483a6e']];
const BOSQUES = ['pinos', 'pinos y otoño', 'palmeras', 'árboles en flor'];
const hex = (h, k) => `#${[1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('')}`;

/** La montaña número `n`. La 1 es la de hoy; de la 2 en adelante, 10 millones cada una hasta la 10, 100 millones hasta la 19, y así. */
export function receta(n) {
  const r = azar(n), [forma, arma] = FORMAS[n % 7], [roca, piedra, nieve] = ROCAS[(n * 3) % 8], [prado, verdes] = PRADOS[(n * 2) % 5], [tejas, teja, orilla] = TEJAS[(n * 4) % 9], bosque = BOSQUES[(n * 3 + Math.floor(n / 4)) % 4];
  const { iz, de, e, pica, otros } = arma(r), PIE = 905, TOPE = 84;
  const y = (x) => {
    const d = Math.abs(x - 1160);
    let v = TOPE + (d / (x < 1160 ? iz : de)) ** e * (PIE - TOPE);
    for (const [px, top, w, k, llano] of otros) { const q = Math.max(0, Math.abs(x - px) - llano / 2) / w; v = Math.min(v, top + q ** k * (PIE - top)); }
    return v;
  };
  const filo = (a, b) => { const l = []; for (let x = a; x < b; x += 30 + r() * 16) l.push([x, Math.min(PIE, y(x) + (r() - 0.5) * 2 * pica)]); return l; };
  const izq = filo(60, 1080).map(([x, v]) => [x, Math.max(v, 150 + (1108 - x) * 0.32)]), der = filo(1236, 1960).map(([x, v]) => [x, Math.max(v, 158 + Math.min(40, (x - 1212) * 0.4))]);
  const cima = [[1107.7, 148.8], [1114.9, 145], [1119.7, 143.2], [1123.7, 126.4], [1136.5, 112], [1144.5, 102.4], [1162.1, 92.8], [1176.5, 78.4], [1187.7, 108.8], [1197.3, 134.4], [1212, 160]];
  const monte = `M${[...izq, ...cima, ...der].map(([x, v]) => `${x.toFixed(1)} ${v.toFixed(1)}`).join('L')}L3871.3 880L-1651.0 880Z`;
  return { n, forma, roca, prado, tejas, bosque, monte, suelo: { prado: verdes, piedra, nieve, roca: 15 + (n % 3) * 2 }, tonos: [1, 0.86, 1.14, 0.76, 1.24].map((k) => hex(teja, k)), orilla };
}
if (process.argv[1]?.endsWith('recetas.mjs')) for (const n of process.argv.slice(2).map(Number)) { const { monte: _, suelo: __, ...m } = receta(n); console.log(JSON.stringify(m)); }

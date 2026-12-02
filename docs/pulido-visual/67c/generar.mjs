// Campamento 67c (experimento): genera las dos imágenes de prueba con Chromium (un <canvas>, sin librerías) y las guarda en PNG;
// `a_webp.py` las pasa a WebP. Todo sale de una semilla fija: la misma imagen cada vez.
//   fondo-sierra: una cordillera lejana de tres filas, blanca con transparencia (una máscara: el color lo pone el SVG con las
//     variables de la hora). Cada fila, más tenue y más desenfocada cuanto más lejos, y más densa en la cresta que en la base (bruma).
//   fondo-roca: una baldosa que se repite, negra con transparencia: motas y vetas rotas, para oscurecer un poco la ladera.
// Uso: node generar.mjs DIR
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from './h.mjs';

const DIR = process.argv[2] || '.';
const nav = await chromium.launch();
const p = await nav.newPage();
const r = await p.evaluate(() => {
  const azar = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // --- la cordillera
  const W = 2048, H = 256, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d');
  const fila = (semilla, base, amp, alfa, desenfoque, picos) => {
    const rnd = azar(semilla), fases = Array.from({ length: 7 }, () => rnd() * 6.283);
    const y = (x) => {
      let v = 0, a = 1, f = 1, s = 0;
      for (let k = 0; k < 7; k++) { const n = Math.sin((x / W) * 6.283 * f * 1.37 + fases[k]); v += a * (k < 2 ? n : 1 - 2 * Math.abs(n)); s += a; a *= 0.52; f *= 2.03; } // las octavas altas, en cresta (picos)
      let h = base + amp * (v / s);
      for (const [px, ph, pw] of picos) { const d = Math.abs(x - px * W) / (pw * W); if (d < 1) h += ph * (1 - d) ** 1.6; } // conos sueltos (volcanes de más atrás)
      return H * (1 - h);
    };
    g.save();
    g.filter = `blur(${desenfoque}px)`;
    const gr = g.createLinearGradient(0, H * (1 - base - amp), 0, H);
    gr.addColorStop(0, `rgba(255,255,255,${alfa})`); gr.addColorStop(0.55, `rgba(255,255,255,${alfa * 0.62})`); gr.addColorStop(1, `rgba(255,255,255,${alfa * 0.3})`);
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(-20, H + 20);
    for (let x = -20; x <= W + 20; x += 2) g.lineTo(x, y(x));
    g.lineTo(W + 20, H + 20); g.closePath(); g.fill();
    g.restore();
  };
  fila(7, 0.5, 0.2, 0.45, 5, [[0.3, 0.2, 0.09], [0.82, 0.14, 0.07]]);
  fila(23, 0.36, 0.17, 0.7, 2.6, [[0.57, 0.2, 0.08], [0.12, 0.12, 0.06]]);
  fila(41, 0.22, 0.13, 0.96, 1.1, [[0.43, 0.1, 0.05]]);
  // --- la roca
  const T = 384, c2 = Object.assign(document.createElement('canvas'), { width: T, height: T }), q = c2.getContext('2d'), rnd = azar(99);
  const repetido = (pinta) => { for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) { q.save(); q.translate(dx, dy); pinta(); q.restore(); } };
  for (let i = 0; i < 520; i++) { // motas
    const x = rnd() * T, y = rnd() * T, r0 = 0.5 + rnd() * 1.6, a = 0.1 + rnd() * 0.3;
    repetido(() => { q.fillStyle = `rgba(0,0,0,${a})`; q.beginPath(); q.ellipse(x, y, r0 * 1.6, r0, 0, 0, 6.3); q.fill(); });
  }
  for (let i = 0; i < 46; i++) { // vetas rotas, casi horizontales
    const x = rnd() * T, y = rnd() * T, l = 14 + rnd() * 46, inc = (rnd() - 0.5) * 0.3, a = 0.12 + rnd() * 0.22, w = 0.8 + rnd() * 1.2;
    repetido(() => { q.strokeStyle = `rgba(0,0,0,${a})`; q.lineWidth = w; q.lineCap = 'round'; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + l / 2, y + inc * l + (rnd() - 0.5) * 3, x + l, y + inc * l); q.stroke(); });
  }
  return { sierra: c.toDataURL('image/png'), roca: c2.toDataURL('image/png') };
});
for (const [k, v] of Object.entries(r)) fs.writeFileSync(path.join(DIR, `fondo-${k}.png`), Buffer.from(v.split(',')[1], 'base64'));
await nav.close();
console.log('hecho');

// Jardines del observatorio. Parterres con forma de trébol siguiendo
// la curva de la loma, a juego con las terrazas del otro lado del lago.
import { follaje } from './arboleda.js';
import { pastoBajo } from './pasto-bajo.js';

export const PRADERA = `
  float hierbaFina = .5+.5*cos(curva*1.56+.63*hn);
  vec3 jardin = mix(vec3(.061,.228,.118),vec3(.167,.338,.117),m1+.22*hierbaFina);
  float orla = abs(abs(curva)-4.55) + (hf-.5)*.16;
  float linea = 1.-smoothstep(.46,.56+fwidth(orla),orla), cascajo = ruido(P.xz*5.7);
  jardin *= 1.-.30*(1.-smoothstep(.5,.95,orla))*(1.-linea);

  c = mix(c,jardin*(.98+.21*hierba),dentro*(.19+.51*(1.-smoothstep(4.,8.,abs(curva)))));
  c = mix(c, mix(vec3(.40,.32,.19),vec3(.72,.61,.41),cascajo*.7+.3*hf), linea*dentro*.86);
  claro = max(claro,dentro*linea*.4);`;

export function siembra({ m, az, curva, libre, piso, mata, planta, roca, gema, grano, hoja, marca }) {
  const seto = ['#0d4a37', '#86c95f'],
    piedra = ['#95725b', '#f9d99f'];
  const lavanda = ['#6243a7', '#b99ff4'],
    rosa = ['#b7284e', '#ff8f8f'],
    blanca = ['#f5cb7d', '#fff7d1'];
  for (const [x, d] of [
    [-41, 0],
    [-31, 10],
    [-21, 9],
    [-8, 1],
    [5, 1],
    [16, 2],
    [43, 0],
  ]) {
    const z = curva(x) + d;
    // Tres hojas de boj con extremos tiernos más claros y una flor
    // de bronce que repite el motivo del mirador en el centro.
    for (let j = 0; j < 3; j++) {
      const a = j * 2.094,
        xx = x + Math.sin(a) * 1.51,
        zz = z + Math.cos(a) * 1.51;
      for (let k = 0; k < 8; k++) {
        const t = k * 0.785;
        const u = xx + 1.32 * Math.sin(t),
          v = zz + 1.32 * Math.cos(t);
        // (874) El boj, recortado en bolas de hojas: antes eran bolas lisas.
        planta(u, v, () => follaje(m, 0, 0.24, 0, 0.64 + 0.05 * Math.sin(t * 4), seto, k + j, true), 0, 0.86);
      }
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4,
          r = 0.19 + 0.62 * Math.sqrt(i / 12);
        mata(xx + Math.sin(a) * r, zz + Math.cos(a) * r, 1.45 - 0.61 * r + az() * 0.37, [lavanda, rosa, blanca][(j + (x > 0 ? 2 : 0)) % 3], j === 0);
      }
    }
    if (libre(x, z))
      m.en({ x, z, y: piso(x, z) }, () => {
        marca(x, z, 1.32);
        m.cil(0.39, 0.32, 1.14, piedra, { n: 8, y: 0.46 });
        m.cil(0.58, 0.52, 0.23, piedra, { n: 8, y: 0.09 });
        m.cil(0.41, 0.38, 0.1, '#ab692c', { n: 8, y: 0.33 });
        m.cil(0.45, 0.46, 0.14, '#ffc766', { n: 8, y: 1.05 });
        m.cil(0.19, 0.09, 1, '#a46531', { n: 6, y: 1.57 });
        for (const l of [-1, 1]) m.pon(hoja, ['#66512d', '#ced566'], { x: 0.24 * l, y: 1.41, rz: -l * 1.05, sx: 0.16, sy: 0.4, sz: 0.18 });
        m.hueso = 0.83;
        for (let j = 0; j < 3; j++)
          m.en({ y: 2.09, rz: j * 2.094 }, () => {
            for (const l of [-1, 1]) m.pon(grano, ['#ac611f', '#ffec85'], { x: l * 0.112, y: 0.291, sx: 0.173, sy: 0.312, sz: 0.16, rz: -l * 0.41 });
          });
        m.pon(gema, ['#0e6256', '#b9ffe3'], { s: 0.195, y: 2.09, z: 0.15 });
        m.hueso = 0;
      });
    for (let i = -6; i <= 6; i++) {
      const u = x + i * 0.68,
        v = curva(u) + d + 3.86;
      if (libre(u, v)) {
        marca(u, v, 0.59);
        // (874) Un bordillo seguido: sueltas y parejas parecían una raya cortada.
        m.bloque(0.66, 0.28 + (((i + 6) * 3) % 5) * 0.025, 0.44, i % 3 ? piedra : ['#8a7a68', '#e2d2ae'], { x: u, y: piso(u, v) + 0.01, z: v, r: 0.067, ry: Math.atan2(curva(u - 0.5) - curva(u + 0.5), 1) });
      }
    }
  }
  pastoBajo({ m, piso, libre, marca }, { sirve: (x, z) => Math.abs(Math.abs(z - curva(x)) - 4.55) > 0.85, flores: [['#d9c27a', '#fffbe6'], ['#7a55c0', '#c9b0ff'], ['#d9584f', '#ffb09a'], ['#d9a02c', '#ffe89a']] });
  return 'El jardín de los tréboles';
}

// La pizarra del domingo (572): de vuelta del partido, la maestra saca la pizarra a la plaza y cuenta la semana en tres renglones, con su puntero.
// Lo que dice llega ya escrito de la app (app/static/semana-3d.js): aquí solo se pone con tiza.
import * as T from 'three';
import { arma, enCapa } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { mate } from './materiales.js';
import { Modelo, paso, semilla } from './util.js';

const { PI, sin, floor, min, max } = Math, MAD = '#8a4f2d', TIZA = '#fdf8ea', ORO = '#ffdc7c', ROSA = '#ffb3a3', CELESTE = '#b9e4ea';
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));
/** La tabla: ancho, alto, a qué altura queda su centro y cuánto se recuesta. En metros. */
const W = 5.9, H = 2.6, Y = 2.5, ZT = 0.32, RX = -0.09;

function tabla() {
  const m = new Modelo();
  for (const s of [-1, 1]) m.tubo([[s * 2.2, 4.2, -0.12], [s * 2.62, 0, 0.3]], 0.085, MAD, { n: 8, tramos: 1 }).tubo([[s * 1.8, 3.9, -0.2], [s * 2.0, 0, -1.05]], 0.07, '#6b3f24', { n: 7, tramos: 1 });
  m.en({ y: Y, z: ZT, rx: RX }, () => {
    m.bloque(W + 0.32, H + 0.32, 0.15, '#b9773f', { r: 0.05 }).bloque(W, H, 0.1, '#1f5a50', { z: 0.055, r: 0.02 }).bloque(W * 0.7, 0.09, 0.24, '#a8642f', { y: -H / 2 - 0.15, z: 0.14, r: 0.03 });
    for (const [x, c] of [[-1.5, TIZA], [-1.14, ORO], [-0.78, ROSA]]) m.cil(0.045, 0.045, 0.24, c, { x, y: -H / 2 - 0.06, z: 0.19, rz: PI / 2, n: 8 });
    m.bloque(0.5, 0.12, 0.17, '#d9b98a', { x: 1.3, y: -H / 2 - 0.05, z: 0.18, r: 0.03 }).bloque(0.5, 0.07, 0.17, '#5b6b72', { x: 1.3, y: -H / 2 - 0.09, z: 0.18, r: 0.02 }); // el borrador
  });
  return enCapa(arma(m));
}
/** Los tres renglones, con tiza. El lienzo se pinta otra vez solo si cambia lo que dicen. */
function escrito() {
  const an = 1280, al = floor((an * H) / W), c = Object.assign(document.createElement('canvas'), { width: an, height: al }), k = c.getContext('2d'), mapa = new T.CanvasTexture(c);
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.anisotropy = 8;
  const malla = new T.Mesh(new T.PlaneGeometry(W, H), mate({ map: mapa, vertexColors: false, transparent: true, depthWrite: false }, { brillo: 'outgoingLight += diffuseColor.rgb*.1;' }));
  malla.position.set(0, Y, ZT);
  malla.rotation.x = RX;
  malla.translateZ(0.112);
  malla.layers.set(1);
  /** El cerrito con su bandera, para cerrar el renglón del camino. */
  function cerro(x, y, s) {
    k.lineWidth = s * 0.06; k.lineJoin = k.lineCap = 'round';
    k.strokeStyle = CELESTE;
    k.beginPath(); k.moveTo(x, y); k.lineTo(x + s * 0.42, y - s * 0.72); k.lineTo(x + s * 0.6, y - s * 0.44); k.lineTo(x + s * 0.74, y - s * 0.6); k.lineTo(x + s * 1.16, y); k.stroke();
    k.strokeStyle = ORO;
    k.beginPath(); k.moveTo(x + s * 0.42, y - s * 0.74); k.lineTo(x + s * 0.42, y - s * 1.08); k.lineTo(x + s * 0.68, y - s * 0.97); k.lineTo(x + s * 0.42, y - s * 0.86); k.stroke();
  }
  let dicho = null;
  return {
    malla,
    /** Si no le dicen nada (la película, «El mismo lugar»), saluda. @param {string[]} [l] */
    pon(l = ['', '¡Buen domingo!']) {
      const todo = l.join('\n');
      if (todo === dicho) return;
      dicho = todo;
      const az = semilla(todo.length + 7), letra = (n) => `800 ${n}px Bricolage, "Bricolage reserva", sans-serif`;
      k.clearRect(0, 0, an, al);
      k.textAlign = 'left'; k.textBaseline = 'alphabetic'; k.font = letra(100);
      const cabe = l.map((x) => (an * 0.86 * 100) / max(1, k.measureText(x).width + (/camino$/.test(x) ? 175 : 0))), menor = min(...cabe.filter((_, i) => l[i]));
      l.forEach((x, i) => {
        const s = min(124, cabe[i], menor * 1.25); // parejos, sin que el más largo deje chiquitos a los otros dos
        k.save();
        k.font = letra(s);
        k.translate(an * 0.09, al * (0.27 + i * 0.29));
        k.rotate((az() - 0.5) * 0.014);
        k.fillStyle = [ORO, TIZA, TIZA][i] ?? TIZA;
        k.fillText(x, 0, 0);
        const w = k.measureText(x).width;
        if (/camino$/.test(x)) cerro(w + s * 0.42, s * 0.02, s * 0.92);
        k.restore();
      });
      // La tiza no cubre parejo: se le ve el grano.
      k.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 5200; i++) { k.globalAlpha = 0.3 + az() * 0.6; k.beginPath(); k.arc(az() * an, az() * al, 0.8 + az() * 1.9, 0, PI * 2); k.fill(); }
      k.globalAlpha = 1;
      k.globalCompositeOperation = 'source-over';
      mapa.needsUpdate = true;
    },
  };
}
/** Apunta a cada renglón: la patita, a su altura, y el puntero sigue la línea de los dedos. */
const APUNTA = [[78, 0.42], [66, 0.1], [54, -0.26]].map(([y, sube]) => ({ en: [43, y, 15], dedos: [1, sube, -0.12], palma: [0, -1, 0.05], polo: [44, y - 34, -4] }));
const puntero = () => { const m = new Modelo(); m.tubo([[-9, -0.9, 1], [42, 5.1, -5.4]], (t) => 1.15 - 0.5 * t, '#d9a05e', { n: 8, tramos: 2 }).cil(1.2, 1.2, 2.4, '#e8503c', { x: 43, y: 5.2, z: -5.5, rz: PI / 2, n: 8 }); return arma(m); };

/** @param {any} c las manos del motor (momentos.js): `hoy` trae los tres renglones @param {number} PISO el suelo de la plaza */
export function pizarraDelDomingo({ pieza, lleva, hoy }, PISO) {
  const VUELTA = 18, X = -34.3, Z = 101.4;
  /** De cuatro en cuatro segundos, un renglón; al final, todos aplauden. */
  const toca = (u, i) => entre(u, 0.4 + i * 4.2, 1.2 + i * 4.2, 4 + i * 4.2, 4.7 + i * 4.2), fin = (u) => entre(u, 13.4, 14, 16.4, 17.2);
  const aplaude = (k, t, f) => [V.junta, V.abre, k * (0.24 + 0.24 * sin(t * 7.2 + f))];
  /** Quien escucha: mira la pizarra, asiente y aplaude al final. `l`: de qué lado le queda. */
  const oye = (l, f) => (t) => {
    const u = ciclo(t, VUELTA), a = fin(u);
    return { propio: true, manos: [aplaude(a, t, f), aplaude(a, t, f)], gira: 0.34 * l * (1 - 0.6 * a), cielo: 0.16, baja: 0.06 * max(0, sin(t * 0.9 + f * 2)), mece: 0.3 * sin(t * 1.1 + f) + 0.6 * a * sin(t * 3.6 + f) };
  };
  let letras;
  return () => {
    letras ??= escrito();
    letras.pon(hoy().pizarra);
    return {
      luz: [X, PISO + 3, Z + 3, 7],
      estan: {
        maestra: [-39.15, 102.7, 0.24, (t) => {
          const u = ciclo(t, VUELTA), k = [0, 1, 2].map((i) => toca(u, i)), algo = max(...k), a = fin(u), sigue = 0.07 * sin(t * 1.5);
          return { propio: true, manos: [{ capas: [[V.junta, 1], [V.abre, 0.5 * algo * (0.6 + 0.4 * sin(t * 1.3))]] }, { capas: [[V.vara, 1], ...k.map((w, i) => [APUNTA[i], w])] }], gira: 0.3 * algo + sigue - 0.12 * a, cielo: 0.12 * k[0], baja: 0.12 * k[2] + 0.2 * a, mece: 0.35 * sin(t * 1.2) };
        }],
        osezna: [-40.7, 106.5, 1.4, (t) => { const u = ciclo(t, VUELTA), pide = entre(u, 8.9, 9.4, 11.6, 12.2), a = fin(u); return { propio: true, manos: [aplaude(a, t, 1), { capas: [[V.junta, 1], [V.pregon, pide], [V.abre, a * (0.24 + 0.24 * sin(t * 7.2 + 1))]] }], gira: 0.34, cielo: 0.24, brinca: u > 13.8 && u < 15 ? ((u - 13.8) % 0.6) / 0.6 : 0, mece: 0.4 * sin(t * 1.4) }; }],
        osezno: [-30.3, 107, -1.75, (t) => { const u = ciclo(t, VUELTA), a = fin(u); return { propio: true, manos: [aplaude(a, t, 2), aplaude(a, t, 2)], gira: -0.34, cielo: 0.24, brinca: u > 14 && u < 15.2 ? ((u - 14) % 0.6) / 0.6 : 0, mece: 0.45 * sin(t * 1.6 + 1) }; }],
        abuela: [-44.1, 100.8, 0.8, oye(1, 0)], cartero: [-29.7, 102.4, -0.5, oye(-1, 1.4)], panadera: [-41.9, 100.1, 0.55, (t) => { const { manos: _m, ...h } = oye(1, 2.6)(t); return h; }, { suyo: true }], // con la canasta en las manos
      },
      saca: () => [pieza('pizarra del domingo', () => { const g = tabla(); g.add(letras.malla); return g; }, X, PISO, Z)],
      lleva: () => [lleva('maestra', 'puntero', 1, puntero, APUNTA[1])],
      // Los renglones llegan un poco después que la pizarra, y cambian si se anota una compra mientras se mira.
      mueve: () => letras.pon(hoy().pizarra),
    };
  };
}

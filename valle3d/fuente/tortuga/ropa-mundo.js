// (832) Los de siempre, vestidos de la playa de la tortuga: la misma cara, el mismo pelo, el mismo oficio y las manos en el mismo sitio, para que sus gestos sigan valiendo. Toma el lugar
// de ../ropa-mundo.js. Los tres hermanos, el más chico y Puppy no se tocan.
import * as T from 'three';
import { red, valva } from './piezas-mar.js';
import { mezcla, paso, tabla, tope } from './util.js';

/** Lo que se lleva en la frente: tiene su hueso, va con la cabeza y se esconde mientras haya otra cosa puesta en ella. Lo mira cada vez que se acomoda el oso. */
const EN_LA_CABEZA = ['gorro', 'bonete'];
const enLaFrente = (_anima, _quien, b, art) => {
  const h = b.at(-1), cabeza = b[2], cosido = art.con?.some((k) => EN_LA_CABEZA.includes(k)); cabeza.add(h); h.position.set(0, -49, 0);
  h.updateMatrixWorld = function (f) { const tapado = cosido || cabeza.parent.parent?.parent?.children.some((o) => o.visible && EN_LA_CABEZA.includes(o.userData.prenda)) || cabeza.children.some((o) => !o.isBone && o.visible); this.scale.setScalar(tapado ? 1e-4 : 1); T.Bone.prototype.updateMatrixWorld.call(this, f); };
};

const { PI, abs, cos, max, min, sin } = Math, ARO = PI * 2;
/** (844) De qué es una tela que se reconoce por su color: [material, cuánto se le nota]. El traje de buzo de «Tú» y sus aletas (tu-traje.js). */
export const TELAS = { '#ffc21c': ['neopreno', 150], '#ffd23a': ['neopreno', 150], '#33233f': ['neopreno', 110], '#ff8a2a': ['neopreno', 150] };
/** Con qué se cose viene de osos.js (COSE y lo demás que presta); devuelve los trajes de los nueve. */
export function vistenMundo({ base, prenda, falda, sombrero, lentes, bigote, correa, boton, sabana, enRopa, enTorso, anchoTorso, linea, reparte, pano, ala, visera, saco, tela, rayada, peto, FONDO, CUERPO, CABEZA, PIE_I, PIE_D, PATA_I, PATA_D, SUELTO, ROJO, ORO, TELA, VESTIR }, PIEZAS) {
  const suyos = {}, laAbuela = VESTIR.abuela;
  const SZ = FONDO + 0.02;
  /** La ropa, a menos cortes que la cara: a la distancia de la plaza no se nota. */
  const deTela = (m, o, ropa) => base(m, o, () => { const d = m.detalle; m.detalle = d * 0.76; ropa(); m.detalle = d; });
  const CAL = '#fff3e0', CRUDO = '#f0dcb6', CORAL = '#ee6a50', CORAL2 = '#c4483a', POZA = '#1f9d95', POZA2 = '#13736f', CAREY = '#2c5f93', CAREY2 = '#1f456e', PALMA = '#d9a94f', SOGA = '#f0ddb2', SOGA2 = '#b98f55', CORCHO = '#c98f58', LILA = '#8a5fc0', LILA2 = '#6b4499', MIEL = '#ffcf5e';
  /** Sandalias: la suela y dos tiras sobre la patita descalza. */
  const sandalias = (m, tira, suela = '#8a5a34') => {
    for (const l of [-1, 1]) {
      const x = 10.2 * l; m.hueso = l < 0 ? PIE_I : PIE_D;
      m.pon(new T.CylinderGeometry(1, 1, 1, 18), suela, { x, y: 0.7, z: 4.4, sx: 9.6, sy: 2.6, sz: 12.6 });
      m.tubo([[x - 8.6, 2, 5], [x - 7, 7.4, 5.4], [x, 10.7, 5.6], [x + 7, 7.4, 5.4], [x + 8.6, 2, 5]], 1.5, tira, { n: 6, tramos: 10, tapas: false });
      m.tubo([[x - 7.6, 2, 9.4], [x, 9.3, 10], [x + 7.6, 2, 9.4]], 1.3, tira, { n: 6, tramos: 8, tapas: false });
    }
    m.hueso = CUERPO;
  };
  /** Pantalón corto: la cadera va con el cuerpo y cada pierna, con su pata. */
  const bermuda = (m, c, filo) => {
    m.hueso = CUERPO; m.torno([[0, 8], [9, 8.2], [17, 10], [21.8, 13.8], [23.4, 18], [22.2, 22], [0, 23]], c, { sz: SZ, n: 28 });
    for (const l of [-1, 1]) { m.hueso = l < 0 ? PATA_I : PATA_D; m.torno([[8.2, 9.6], [9.9, 9.4], [9.7, 13], [8.8, 20], [0, 20.6]], c, { x: 9.8 * l, n: 16 }); m.torno([[9.6, 9], [10.5, 9.4], [10.3, 11.4], [9.5, 11.8]], filo, { x: 9.8 * l, n: 16 }); }
    m.hueso = CUERPO;
  };
  /** Una cinta en ola, por fuera de una falda de radio `r(y)`. */
  const olita = (m, r, y, alto, c, veces = 14, g = 1) => m.sin(() => m.tubo(Array.from({ length: veces * 4 }, (_, i) => { const a = (i / (veces * 4)) * ARO, yy = y + alto * sin(a * veces); return [sin(a) * r(yy), yy, cos(a) * r(yy) * 0.9]; }), g, c, { n: 5, tramos: veces * 5, cerrado: true }));
  const vueloDe = (r, y0) => { const en = tabla([[y0, r], [y0 + 8, r - 2.4], [y0 + 17, max(r - 6, 25)], [33, 23.4]]); return (y) => en(y) + 0.7; };
  /** Un collar de conchitas sobre la ropa. */
  const collar = (m, c, n = 7, baja = 41.4) => { m.sin(() => { for (let i = 0; i < n; i++) { const u = (i / (n - 1)) * 2 - 1, a = u * 0.95, y = baja + 6.4 * u * u, p = enRopa(a, y, 1.5); m.esfera(1, i % 2 ? c : CAL, { x: p[0], y: p[1], z: p[2], ry: a, sx: 1.9, sy: 2.2, sz: 1.1, n: 8 }); } }); };
  const conchita = (m, s, o, C = [CORAL, CAL, CAL, CRUDO]) => m.en({ ...o, s }, () => valva(m, { rayos: 5, n: 3, filas: 4, onda: 0.05, C }));
  /** Un globo de pez, con el hilo amarrado en la panza. `l`, hacia dónde nada. */
  const pez = (m, x, y, z, c, c2, k, l) => m.en({ x, y, z, s: k, ry: l > 0 ? -0.25 : PI + 0.25, rz: 0.1 * l }, () => {
    m.torno([[0, -14], [3.4, -12.4], [7.4, -8], [10, -1.6], [9.6, 4.6], [6.2, 9.6], [0, 12.8]], (_x, yy) => (yy > 7.4 ? c2 : c), { rz: -PI / 2, sz: 0.74, n: 11 });
    const f = new T.Shape(); f.moveTo(-11.4, 0); f.quadraticCurveTo(-17, 8.6, -21.6, 8); f.quadraticCurveTo(-18.6, 0, -21.6, -8); f.quadraticCurveTo(-17, -8.6, -11.4, 0); m.placa(f, 1.2, c2, { bisel: 0.7, curva: 3, z: -0.6 });
    const g = new T.Shape(); g.moveTo(5.4, 7.4); g.quadraticCurveTo(0, 15.6, -7.4, 13.4); g.quadraticCurveTo(-5, 9, -6.4, 6); g.closePath(); m.placa(g, 1.1, c2, { bisel: 0.6, curva: 3, z: -0.55 });
    m.cil(1.9, 0.6, 2.4, c2, { y: -10.6, x: 0.6, n: 8 });
    m.sin(() => { for (const s of [-1, 1]) { m.esfera(1, '#ffffff', { x: 7.4, y: 2.6, z: 4.9 * s, sx: 2.5, sy: 2.7, sz: 1.3, n: 9 }).esfera(1, '#22333c', { x: 8, y: 2.5, z: 5.9 * s, sx: 1.4, sy: 1.6, sz: 0.8, n: 8 }).esfera(1, c2, { x: -1.4, y: -1.4, z: 7.1 * s, sx: 3.6, sy: 2, sz: 0.8, rz: 0.4, n: 8 }); for (const q of [-4.4, 2.6]) m.tubo([[q, 7.8, 3.4 * s], [q + 1.2, 1.6, 7.4 * s], [q, -6.8, 4.4 * s]], 0.7, c2, { n: 4, tramos: 6, tapas: false }); } });
  });
  /** Un pan en caracol, con su vuelta de azúcar. */
  const caracolito = (m, r, o) => m.en(o, () => { m.torno([[0, -0.42 * r], [0.9 * r, -0.36 * r], [r, 0], [0.8 * r, 0.34 * r], [0, 0.5 * r]], ['#b9692c', '#f0b566'], { n: 14 }); m.sin(() => m.tubo(Array.from({ length: 16 }, (_, i) => { const q = i / 15, a = q * 13, R = 0.84 * r * (1 - q * 0.92); return [sin(a) * R, (0.32 + 0.2 * q) * r, cos(a) * R]; }), 0.095 * r, '#fff3da', { n: 4, tramos: 22 })); });

  /** Un pan de concha: redondo, con su costra de azúcar en rayos. */
  const panConcha = (m, r, o) => m.en(o, () => { m.torno([[0, -0.4 * r], [0.92 * r, -0.34 * r], [r, 0], [0.72 * r, 0.42 * r], [0, 0.62 * r]], ['#b9692c', '#f6cf8c'], { n: 14 }); m.sin(() => { for (let i = -2; i <= 2; i++) { const a = i * 0.36; m.tubo([[0, 0.3 * r, 0.86 * r], [sin(a) * r * 0.62, 0.6 * r, 0.1 * r], [sin(a) * r * 1.06, 0.14 * r, -cos(a) * r * 0.62]], 0.07 * r, '#c98540', { n: 4, tramos: 6 }); } }); });

  Object.assign(TELA, { panadera: [POZA], abuela: ['#b04263', '#8f2f4b', '#c74f6e', '#9e3655', '#e06a86'], maestra: [LILA, LILA2], osezna: ['#f389ab', '#d8436f'], osezno: [POZA, POZA2], cartero: ['#63bfe6', '#3f98c4', '#e0b36b'], musico: [CAREY, CAREY2], globero: ['#e0503a', '#b93a28'], pescador: ['#3f9468', '#2f7552'] });
  Object.assign(suyos, {
    /** Panadera: blusa de poza, delantal de manta cruda con su ola, bermuda coral, sandalias y la canasta de palma con panes en caracol y en concha. */
    panadera(m) {
      deTela(m, { orejas: 'lado', cejas: false, pestanas: true, boca: 'abierta', brazos: [-1, 1].map((l) => ({ manga: POZA, largo: 0.45, codo: [28 * l, 32, 8], mano: [24.5 * l, 21.5, 16], dedos: [-0.35 * l, -0.1, 0.93], palma: [-0.9 * l, 0.45, 0], cierra: 0.42 })) }, () => {
        sandalias(m, CORAL); bermuda(m, CORAL, CAL); prenda(m, POZA, 15);
        const D = CAL, bajo = (a) => 11.6 + 5 * tope((abs(a) - 0.8) / 0.5) ** 2;
        pano(m, -1.3, 1.3, (a) => mezcla(45.5, 29.6, paso(0.5, 0.74, abs(a))), bajo, 1.4, D, 36, 8);
        m.sin(() => m.tubo(Array.from({ length: 41 }, (_, i) => { const a = mezcla(-1.18, 1.18, i / 40); return enRopa(a, bajo(a) + 2.6 + 0.9 * sin(i * 1.1), 1.7); }), 0.75, CORAL, { n: 5, tramos: 60 }));
        correa(m, [[-3.05, 29.4], [-2, 29.2], [-1, 29.2], [0, 29], [1, 29.2], [2, 29.2], [3.05, 29.4]], 1.4, CORAL, 1.4);
        for (const l of [-1, 1]) correa(m, [[0.5 * l, 44.6], [0.62 * l, 47.6], [1.4 * l, 50.8], [2.4 * l, 50.6]], 1.4, CORAL, 0.8).esfera(1, CORAL, { x: 6 * l, y: 30.2, z: -24.6, sx: 5.4, sy: 3.5, sz: 1.8, rz: 0.32 * l, n: 12 }).tubo([[1.2 * l, 29, -24.6], [3.8 * l, 23, -25], [6.2 * l, 17.6, -24]], (q) => 1.4 + 0.6 * q, CORAL, { n: 6, tramos: 6 });
        m.hueso = SUELTO; // la canasta se mueve con las dos manos
        m.torno([[12, 23], [18, 24], [21, 33], [21.8, 34], [20, 34.4], [0, 32]], (x, y, z) => ((Math.floor(Math.atan2(z, x) * 5) + Math.floor(y / 3.2)) % 2 ? PALMA : '#efd08c'), { y: -8, z: 23, sz: 0.62, n: 36 });
        for (const y of [17.4, 25.6]) m.torno([[y > 20 ? 21.2 : 17.4, y - 0.8], [y > 20 ? 22.6 : 19, y], [y > 20 ? 21.2 : 17.4, y + 0.8]], CORAL, { z: 23, sz: 0.62, n: 28 });
        for (const [x, y, z, r, a] of [[-11, 29.4, 21.4, 7.2, 0.5], [11.2, 29.4, 21.2, 7.2, -0.5], [0, 30.6, 17.6, 7.4, 0]]) caracolito(m, r, { x, y, z, rx: 0.75, rz: -a * 0.5 });
        for (const x of [-6, 6.2]) panConcha(m, 6.4, { x, y: 28, z: 27.2, rx: 0.62, rz: -0.04 * x });
        m.hueso = CUERPO;
      });
      m.hueso = CABEZA;
      m.en({ y: 82, z: -0.5, rx: -0.06 }, () => {
        m.torno([[25.5, -0.5], [28, 0], [28.2, 11], [26, 12]], CORAL, { sz: 0.92, n: 32 });
        for (let i = 0; i < 9; i++) { const a = (i / 9) * ARO; m.esfera(13.5, '#fffdf8', { x: sin(a) * 19, y: 19.5, z: cos(a) * 17, sy: 0.92, n: 11 }); }
        m.esfera(1, '#fffdf8', { y: 22, sx: 24, sy: 14, sz: 21, n: 13 });
        conchita(m, 9.4, { y: 1, z: 26.4, rx: -0.05 }, [CAL, MIEL, CAL, CRUDO]);
      });
    },
    /** Abuela: el mismo pelo, los mismos lentes y el mismo vestido vino; falda de olas, sandalias y un chal hecho de red, con corchitos en la orilla y una concha que lo prende. */
    abuela(m) {
      const antes = m.tinte, de = (c) => ({ '#e06a86': '#7fded2', [ORO]: CAL, '#2d3163': '#1f5f7a', '#c74f6e': '#b04263' })[c] ?? c, otra = (c) => (typeof c === 'string' ? de(antes ? antes(c) : c) : antes ? antes(c) : c);
      m.tinte = otra; laAbuela(m); m.tinte = antes;
      sandalias(m, CORAL); olita(m, vueloDe(27, 7), 17.6, 1.1, '#7fded2', 13, 0.8);
      const baja = (a) => 37 - 9.4 * (0.5 - 0.5 * cos(a)) ** 1.6 - 5 * Math.exp(-((min(a, ARO - a) / 0.42) ** 2)), en = (a, v) => { const y = mezcla(51, baja(a), v), r = mezcla(14, 27.4, v ** 0.6) + 5.6 * abs(sin(a)) ** 5 * sin(PI * min(1, v * 0.8 + 0.08)); return [sin(a) * r, y, cos(a) * r * (cos(a) > 0 ? 0.86 : 0.95)]; };
      const fino = m.detalle; m.detalle *= 0.7; m.sin(() => red(m, (u, v) => en(u * ARO, v), 20, 4, { r: 0.66, c: SOGA, filo: null }));
      const orilla = (v, n, k = 0) => Array.from({ length: n }, (_, i) => { const p = en((i / n) * ARO, v); return [p[0] * (1 + k), p[1], p[2] * (1 + k)]; });
      m.tubo(orilla(1, 40), 1.15, SOGA2, { n: 6, tramos: 56, cerrado: true }).torno([[13, 47.4], [18.6, 47.6], [19.6, 49.6], [17, 52], [12.6, 52.6]], SOGA2, { sz: 0.95, n: 26 });
      for (let i = 0; i < 16; i++) { if (i === 0) continue; const a = (i / 16) * ARO, [x, y, z] = en(a, 1); m.esfera(1, i % 2 ? CORCHO : CAL, { x: x * 1.02, y: y - 1.8, z: z * 1.02, ry: a, sx: 2.1, sy: 2.6, sz: 1.8, n: 8 }); }
      m.detalle = fino; conchita(m, 7.6, { y: 36.6, z: 21.6, rx: -0.2 }, [CORAL, MIEL, CAL, CRUDO]);
    },
    /** Globero: el mismo chaleco rojo y un gorro de gajos, como una pelota de playa; camisa de manga corta, bermuda de poza, sandalias y cinco globos de pez. */
    globero(m) {
      deTela(m, { orejas: 'ala', bigote: true, brazos: [{ manga: CAL, puno: POZA, largo: 0.5 }, { manga: CAL, puno: POZA, largo: 0.5, codo: [28, 38, 5], agarra: { p: [33, 52, 14], eje: [0.15, 1, 0.05] }, dedos: [0.2, 0.5, 1], palmas: true }] }, () => {
        sandalias(m, '#e0503a'); bermuda(m, POZA, CAL); prenda(m, CAL, 15);
        saco(m, '#e0503a', { abre: 0.24, y0: 15.4, escote: 33, filo: '#b93a28' });
        for (const y of [22, 29, 36]) boton(m, 0, y, 1.5, MIEL, 0.3);
        collar(m, MIEL, 7, 43.4);
        m.sin(() => { for (const [a, y] of [[-1, 24], [1, 24], [2.2, 34], [-2.2, 34], [3.14, 25]]) { const p = enRopa(a, y, 1.2); m.en({ x: p[0], y: p[1], z: p[2], ry: a, rx: 0 }, () => conchita(m, 6.4, { y: -3 }, [MIEL, '#fff3c4', CAL, MIEL])); } });
      });
      bigote(m, '#7a4526', 1);
      m.hueso = CABEZA;
      // Gorro de tela de gajos, como una pelota de playa: copa redonda y ala corta que cae pareja.
      m.en({ y: 87, z: -1.6, rx: -0.12 }, () => {
        for (let k = 0; k < 6; k++) m.pon(sabana(5, 7, (u, v) => { const a = ((k + u) / 6) * ARO, t = v * PI / 2, r = 28.6 * sin(t) ** 0.72; return [sin(a) * r, 20.5 * cos(t) ** 0.72, cos(a) * r * 0.93]; }), [CAL, MIEL, CAL, '#1f9d95', CAL, '#2f8fd0'][k]);
        ala(m, CAL, { r0: 26, r1: 35.4, sz: 0.93, grueso: 2.2, n: 32, alza: (a, v) => -9.4 * v ** 1.1 + 0.5 * sin(a * 6) * v });
        for (const [r, y, g, c] of [[28.9, 0.8, 1.5, POZA2], [35.2, -9.4, 1.1, POZA2]]) m.tubo(Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * ARO; return [sin(a) * r, y, cos(a) * r * 0.93]; }), g, c, { n: 5, tramos: 44, cerrado: true });
        m.esfera(2.8, POZA2, { y: 20.6, sy: 0.7, n: 9 });
      });
      m.hueso = SUELTO; const fino = m.detalle; m.detalle *= 0.66;
      for (const [x, y, z, c, c2, k, l] of [[25, 126, -2, '#2f8fd0', '#ffd45c', 0.94, -1], [57, 130, -5, '#ffb52c', '#f0663c', 0.94, 1], [38, 107, 15, '#f58aa2', '#fff3e0', 0.96, -1], [70, 108, 5, '#1f9f86', '#ffd45c', 0.92, 1], [55, 90, 19, '#e4442f', '#fff3e0', 0.88, 1]]) {
        pez(m, x, y, z, c, c2, k, l);
        m.sin(() => m.tubo([[33, 52, 14], [mezcla(33, x, 0.45), mezcla(52, y - 12, 0.55), mezcla(14, z, 0.5)], [x + 0.5 * l, y - 11.4 * k, z]], 0.42, '#5a3320', { n: 3, tramos: 8, tapas: false }));
      }
      m.detalle = fino;
    },
    /** Maestra: vestido lila de tirante ancho con olas en el ruedo, collar de conchitas, sandalias, su flor de siempre y el cuaderno de la marea. */
    maestra(m) {
      deTela(m, { cola: false, pestanas: true, copete: true, brazos: [-1, 1].map((l) => ({ manga: LILA, puno: CAL, largo: 0.5, codo: [27 * l, 31, 7], mano: [15.5 * l, 22.5, 19.5], dedos: [-0.42 * l, 0.88, 0.2], palma: [0, 0.1, 1], cierra: 0.2 })) }, () => {
        sandalias(m, MIEL); prenda(m, LILA, 26);
        falda(m, LILA, { r: 30, y: 9, capas: [[11, 2.2, LILA2], [29.5, 2.4, MIEL]] });
        const r = vueloDe(30, 9); olita(m, r, 16.4, 1.5, CAL, 12, 1.05); olita(m, r, 20.6, 1.1, '#8fe6d8', 12, 0.75);
        m.torno([[13, 44.5], [19.4, 45], [19, 48], [12, 52]], CAL, { sz: 0.95, n: 26 }); collar(m, CORAL, 9, 39.6);
        m.hueso = SUELTO; // lo guarda cuando toca otra cosa
        m.en({ x: 0, y: 33, z: 26.5, rx: -0.35 }, () => { for (const l of [-1, 1]) m.bloque(12, 15.5, 1.3, POZA, { x: 5.9 * l, rz: 0.03 * l, ry: -0.3 * l, r: 0.5 }).bloque(10.8, 14, 1.5, '#fff8e6', { x: 5.6 * l, z: 1, ry: -0.3 * l, r: 0.5 }); m.sin(() => m.en({ x: -6, y: -1, z: -1.1, ry: PI + 0.3 }, () => { for (const [y, c] of [[-3, '#8fe6d8'], [0, CAL], [3, '#8fe6d8']]) m.tubo(Array.from({ length: 9 }, (_, i) => [i * 1.05 - 4.2, y + 0.9 * sin(i * 1.57), 0.2]), 0.55, c, { n: 4, tramos: 12 }); })); }); // la tapa: tres olas, las de la marea
      });
      lentes(m, '#6b3a24', 7);
      m.hueso = CABEZA;
      m.en({ x: -19, y: 92, z: 13, rz: 0.35, ry: -0.5, rx: -0.4 }, () => {
        for (let i = 0; i < 6; i++) m.esfera(1, '#f0574a', { x: cos(i * 1.047) * 6, y: sin(i * 1.047) * 6, sx: 4.4, sy: 4.4, sz: 2, n: 12 });
        m.esfera(3.1, ORO, { z: 1.8, sz: 0.7, n: 12 }).esfera(1, '#2f8a5a', { x: 9.5, y: -6, z: -0.8, sx: 6, sy: 2.7, sz: 1, rz: -0.5, n: 10 });
      });
    },
    /** Osezna: vestido rosa de vuelos, sandalias, collar y en el moño una conchita. */
    osezna(m) {
      deTela(m, { cola: false, pestanas: true, cejas: '#d2ab8c', brazos: [-1, 1].map((l) => ({ manga: '#f389ab', largo: 0.32, codo: [26 * l, 33, 2], mano: [27.6 * l, 22, 7], dedos: [0.3 * l, -0.9, 0.3], palma: [-0.35 * l, -0.2, -0.9], cierra: 0.42 })) }, () => {
        sandalias(m, '#fff1f4', '#d8436f'); prenda(m, '#f389ab', 26);
        falda(m, '#f389ab', { r: 26, y: 13 }); m.torno([[24.6, 21], [30, 17.4], [30.4, 18.8], [24.2, 25.6]], '#fff1f4', { sz: 0.9, n: 30 }).torno([[25, 13.4], [31, 9.6], [31.4, 11], [25.4, 18.4]], '#f389ab', { sz: 0.9, n: 30 });
        olita(m, () => 31.1, 10.8, 0.5, '#fff1f4', 12, 0.95); collar(m, MIEL, 7, 42);
        m.sin(() => { for (const [x, y] of [[-8, 30], [8, 30], [0, 34]]) m.en({ x, y, z: enTorso()(x, y) + 0.8, rx: -0.1 }, () => conchita(m, 5.4, { y: -2.4 }, ['#fff1f4', '#ffd3de', '#fff1f4', '#f389ab'])); });
      });
      m.hueso = CABEZA;
      m.en({ x: -13, y: 97, z: 8, rz: 0.32, rx: -0.2, s: 1.15 }, () => {
        for (const l of [-1, 1]) m.esfera(1, '#f0608c', { x: 8 * l, y: 1, sx: 8, sy: 6, sz: 3.6, rz: 0.35 * l, n: 14 }).esfera(1, '#d8436f', { x: 4 * l, y: -6, sx: 2.4, sy: 5, sz: 1.8, rz: 0.4 * l, n: 10 });
        conchita(m, 11, { y: -4, z: 2 }, [MIEL, CAL, CAL, CRUDO]);
      });
    },
    /** Osezno: camiseta de agua a rayas, bermuda de poza con su cordón, descalzo, anteojitos de nadar en la frente y el rehilete hecho de conchas. */
    osezno(m) {
      const R = { rayas: [CAL, '#e0503a'], vueltas: 3, manga: CAL, largo: 0.62 };
      deTela(m, { boca: 'diente', copete: true, cejas: '#d2ab8c', brazos: [R, { ...R, codo: [28, 35, 7], agarra: { p: [31, 43, 19], eje: [0, 1, 0] }, palmas: true }] }, () => {
        prenda(m, CAL, 20); rayada(m, [CAL, '#e0503a'], 4); bermuda(m, POZA, MIEL);
        m.torno([[anchoTorso(20) + 1.6, 19.4], [anchoTorso(21) + 2.9, 20.2], [anchoTorso(24) + 2.8, 24], [anchoTorso(24.6) + 1.4, 24.8]], POZA2, { sz: SZ, n: 28 });
        m.sin(() => { for (const l of [-1, 1]) m.tubo([[0, 22.4, 23.6], [2.8 * l, 19.6, 22.3], [3.4 * l, 15.4, 21.6]], 0.7, CAL, { n: 5, tramos: 6 }); });
      });
      // Los anteojitos, sobre la frente: el elástico pasa por detrás de las orejas y por debajo del copete. Con el gorro de Navidad o un sombrero, se guardan: una sola cosa en la cabeza.
      m.hueso = 50; m.piezas = [null]; m.mueve = enLaFrente;
      m.tubo(Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * ARO, y = 85.4 + 3 * cos(a), k = Math.sqrt(1 - ((y - 71) / 26.5) ** 2); return [sin(a) * (30 * k + 0.7), y, cos(a) * (27 * k + 0.7)]; }), 1.35, '#22333c', { n: 6, tramos: 40, cerrado: true });
      m.en({ y: 87.4, z: 0, rx: -0.12 }, () => { for (const l of [-1, 1]) m.en({ x: 7.6 * l, y: 0.6, z: 22.4, ry: 0.34 * l, rx: -0.5 }, () => m.cil(6, 6.6, 3.4, '#ff8f2e', { rx: PI / 2, n: 16 }).sin(() => m.esfera(1, '#1f7fae', { z: 1.6, sx: 4.9, sy: 4.9, sz: 1.2, n: 12 }).esfera(1, '#d9fbff', { x: -1.6, y: 1.8, z: 2.6, sx: 1.4, sy: 0.9, sz: 0.4, rz: 0.6, n: 6 }))); });
      m.hueso = SUELTO; // las conchas giran; el palito es una prenda (`palo`), para poder guardarlo entero
      for (let i = 0; i < 6; i++) m.en({ x: 31, y: 74, z: 21, rz: (i * PI) / 3 }, () => m.en({ y: 1.4, ry: 0.5, s: 12.6 }, () => valva(m, { ancho: 0.52, rayos: 3, n: 3, filas: 4, onda: 0.05, hondo: 0.24, orejas: false, C: [['#e0503a', MIEL, '#2f8fd0'][i % 3], CAL, CAL, [CORAL, MIEL, '#8fd0f2'][i % 3]] })));
      m.esfera(2.4, MIEL, { x: 31, y: 74, z: 23, n: 10 });
    },
    /** Cartero de playa: camisa celeste de manga corta, short de manta, sandalias, visera abierta con su sobre, una bolsa de lona con botellas y, en la mano, la botella que trae carta. */
    cartero(m) {
      const A = '#63bfe6', A2 = '#3f98c4', MAR2 = '#27406f', LONA = '#ecd9ab', LONA2 = '#c9a86c', VIDRIO = '#a9ecdc', VIDRIO2 = '#5cc7b2';
      // La botella que llega con el mar: panzona, de vidrio claro, con el corcho grande y la carta enrollada adentro, amarrada con su cinta.
      const botella = (k = 1) => m.en({ s: k }, () => {
        m.torno([[0, -7.4], [4.4, -7.2], [6, -5.6], [6.3, -1.4], [5.4, 2.4], [3, 4.8], [2.3, 7], [2.9, 7.3], [2.9, 8.6], [0, 8.8]], (_x, y) => (y > 6.8 ? VIDRIO2 : VIDRIO), { n: 14 }).cil(2.4, 2, 3.6, CORCHO, { y: 10, n: 8 });
        m.sin(() => { for (const f of [0, PI]) m.en({ ry: f, z: f ? -4.3 : 4.3 }, () => m.cil(2.5, 2.5, 8.4, '#fff7e0', { y: -1.4, rz: 0.5, sz: 0.94, n: 9 }).cil(1.5, 1.5, 8.7, '#d8bd86', { y: -1.4, rz: 0.5, n: 7 }).cil(2.72, 2.72, 1.5, ROJO, { y: -1.4, rz: 0.5, sz: 0.94, n: 9 })); m.esfera(1, '#ffffff', { x: -4.2, y: 1.6, z: 3.6, sx: 0.7, sy: 1.9, sz: 0.5, rz: 0.5, n: 6 }); });
      });
      deTela(m, { orejas: 'lado', cejas: false, brazos: [{ manga: A, puno: CAL, largo: 0.5 }, { manga: A, puno: CAL, largo: 0.5, codo: [28, 32, 8], mano: [25, 28, 21], dedos: [-0.3, 0.94, 0.1], palma: [-0.15, 0, 1], cierra: 0.5 }] }, () => {
        sandalias(m, MAR2); bermuda(m, '#e0b36b', MAR2); prenda(m, A, 15);
        m.sin(() => [22, 29, 36].forEach((y) => boton(m, 0, y, 1.5, MIEL)));
        m.sin(() => tela(m, [4.6, 7, 9.6, 12], () => 40, () => 33.6, enTorso(), 0.5, A2));
        correa(m, [[-1.1, 50.2], [-0.65, 47.4], [0, 38], [0.45, 30], [0.95, 23], [1.5, 20.5], [2.1, 24], [2.9, 33.5], [3.6, 43], [4.4, 49.6], [5.18, 50.2]], 2.2, LONA2);
        m.torno([[12, 45.4], [18.6, 45.8], [19.2, 48], [16.8, 51], [12, 52]], CAL, { sz: 0.95, n: 24 });
        // La bolsa: de lona, blandita, con su franja, un sobre bordado y tres botellas asomadas.
        m.en({ x: 31, y: 3.4, z: 0.5, rz: -0.05 }, () => {
          m.pon(sabana(24, 6, (u, v) => { const a = -u * ARO, c = cos(a), s = sin(a), k = 1 - 0.1 * v + 0.06 * sin(v * PI), q = v < 0.001 ? 0.8 : 1; return [Math.sign(c) * abs(c) ** 0.6 * 7.4 * k * q, v * 20.5 + 0.5 * cos(a * 2) * v, -Math.sign(s) * abs(s) ** 0.6 * 12.6 * k * q]; }), (_x, y) => (y > 3.2 && y < 8 ? CORAL : LONA));
          m.pon(new T.CircleGeometry(1, 20).rotateX(-PI / 2), '#8d7443', { y: 18.4, sx: 6.2, sz: 11 });
          m.tubo(Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * ARO, c = cos(a), s = sin(a); return [Math.sign(c) * abs(c) ** 0.6 * 6.9, 20.4 + 0.5 * cos(a * 2), -Math.sign(s) * abs(s) ** 0.6 * 11.6]; }), 1.1, LONA2, { n: 5, tramos: 34, cerrado: true });
          m.en({ x: 7.4, y: 13.6, z: 0, ry: PI / 2, rx: -0.04 }, () => m.bloque(9.4, 6.4, 0.9, '#fff8e6', { r: 0.4 }).sin(() => m.tubo([[-4, 2.4, 0.7], [0, -0.6, 0.7], [4, 2.4, 0.7]], 0.5, CORAL, { n: 5, tramos: 8 })));
        });
        for (const [x, y, z, rx, rz] of [[30.6, 22.6, 8.6, 0.24, -0.1], [31.4, 23.4, 0.6, 0, -0.16], [30.6, 22, -7, -0.26, -0.06]]) m.en({ x, y, z, rx, rz }, () => botella(0.8));
      });
      // La visera de playa, abierta por arriba: se le ve la coronilla. Al frente, el sobre de siempre.
      m.hueso = CABEZA;
      m.en({ y: 83, z: -0.6, rx: -0.09 }, () => {
        m.torno([[27.4, -1], [29.2, -0.4], [28.6, 5], [27, 9], [25.4, 9.4]], MAR2, { sz: 0.92, n: 32 }).torno([[28.7, 6.2], [28.6, 7.6], [27.2, 8.4]], MIEL, { sz: 0.92, n: 32 });
        visera(m, MAR2, 0.4, 28.6, 15.5, 0.92, MIEL);
      });
      m.en({ y: 89.6, z: 26.4, rx: -0.24 }, () => m.bloque(12.4, 8.6, 1.6, '#fff0c4', { r: 0.6 }).sin(() => m.tubo([[-5.2, 3.3, 1.1], [0, -0.7, 1.1], [5.2, 3.3, 1.1]], 0.55, CORAL, { n: 5, tramos: 8 })));
      m.hueso = SUELTO; m.en({ x: 23.4, y: 36.4, z: 29.2, rx: 0.06, rz: 0.32 }, () => botella(1.02));
      m.hueso = CUERPO;
    },
  });
  /** Una red de pesca al hombro izquierdo, en bandolera, con sus corchos y sus plomos. */
  const redAlHombro = (m) => {
    const C = new T.CatmullRomCurve3([[-1.1, 50.4], [-0.65, 47], [0, 38], [0.45, 31], [0.95, 25.6], [1.5, 24], [2.1, 26.4], [2.9, 34], [3.6, 43], [4.4, 49.6], [5.18, 50.4]].map(([a, y]) => new T.Vector3(a * 12, y, 0))), en = (u, v) => { const p = C.getPointAt(u); return enRopa(p.x / 12, p.y + (0.5 - v) * 8, 2.6 + sin(v * PI) * 1.3); };
    m.sin(() => red(m, en, 26, 2, { r: 0.62, c: SOGA, filo: null }));
    for (const v of [0, 1]) m.tubo(Array.from({ length: 25 }, (_, i) => en(i / 24, v)), 0.95, SOGA2, { n: 5, tramos: 34 });
    for (const u of [0.12, 0.22, 0.32, 0.42, 0.56, 0.7]) { const [x, y, z] = en(u, 1); m.esfera(1, CORCHO, { x, y: y - 1.4, z: z + 0.6, sx: 2.8, sy: 2.4, sz: 2.2, n: 9 }); }
  };
  /** Guayabera: recta, por fuera del pantalón, con alforzas a los dos lados, botones y dos bolsas. */
  const guayabera = (m, c, c2) => {
    prenda(m, c, 13.6);
    m.torno([[anchoTorso(15) + 1, 11.6], [anchoTorso(15) + 3.1, 11.8], [anchoTorso(17) + 2.4, 16.4], [anchoTorso(19), 19]], c, { sz: SZ, n: 30 });
    for (const a of [-0.62, -0.46, 0.46, 0.62, PI - 0.3, PI, PI + 0.3]) m.tubo([12.6, 20, 28, 36, 44].map((y) => enRopa(a * (1 - 0.1 * (y - 12) / 32 * (abs(a) < 1 ? 1 : 0)), y, 0.75)), 0.72, c2, { n: 4, tramos: 8 });
    m.sin(() => { for (const y of [16, 23, 30, 37, 43]) boton(m, 0, y, 1.3, c2, 0.3); });
    for (const l of [-1, 1]) { pano(m, l > 0 ? 0.72 : -1.16, l > 0 ? 1.16 : -0.72, () => 24, () => 15.4, 1.4, '#3b72aa', 5, 4); m.en({ x: 0 }, () => { const p = enRopa(0.52 * l, 45.6, 1.6); m.esfera(1, c, { x: p[0] * 0.86, y: 47, z: p[2] * 0.92, ry: 0.6 * l, rz: -0.55 * l, sx: 7.4, sy: 2.6, sz: 2, n: 10 }); }); }
    m.torno([[12.6, 46.4], [18.6, 46.8], [18.4, 50], [12.6, 52.2]], c, { sz: 0.95, n: 24 });
  };
  /** Gorra de lancha: copa baja de paneles, visera larga y el paño que cubre la nuca, abierto a los lados de la cara. */
  const gorraDeLancha = (m, c, c2) => {
    m.hueso = CABEZA;
    // El paño de la nuca: nace fruncido en la banda, se arrima al cuello y se abre sobre los hombros en pliegues hondos, cada uno de su ancho. Lo hondo del pliegue va en sombra y la orilla sube y baja con él.
    const hoja = (a) => (cos(a * 4.4 + 0.75 * sin(a * 2.1 + 0.6)) ** 2 * 0.94 + 0.06) ** 0.42, cae = (v) => 0.3 * paso(0, 0.1, v) + 0.7 * paso(0.1, 0.9, v);
    const en = (u, v, k = 0) => {
      const lado = u * 2 - 1, a = mezcla(1.36, ARO - 1.36, u) + 0.05 * sin(v * 2.6 + u * 9) * v, h = hoja(a), r = mezcla(27.6, 29.6, paso(0, 0.05, v)) + 3.7 * paso(0.04, 0.45, v) - 1.1 * paso(0.45, 0.72, v) + 3.4 * paso(0.7, 1, v) + 3.9 * (h - 0.36) * cae(v) + 1.7 * paso(0.72, 1, abs(lado)) * paso(0.1, 0.4, v) + k;
      return [sin(a) * r, mezcla(86, 46 + 1.8 * h + 6.5 * abs(lado) ** 3, v), cos(a) * r * 0.93 - 0.6];
    };
    const NU = 72, NV = 8, tinte = (claro, hondo) => { const A = new T.Color(claro), B = new T.Color(hondo), l = new Float32Array((NU + 1) * (NV + 1) * 3); for (let i = 0; i <= NU; i++) for (let q = 0; q <= NV; q++) { const v = q / NV, c3 = B.clone().lerp(A, tope(1 - (1 - hoja(mezcla(1.36, ARO - 1.36, i / NU))) ** 1.5 * (0.35 + 0.65 * cae(v)) - 0.2 * (1 - paso(0, 0.14, v)))); l.set([c3.r, c3.g, c3.b], (i * (NV + 1) + q) * 3); } return l; };
    m.pon(sabana(NU, NV, (u, v) => en(u, v)), tinte('#ffe6a6', '#cf9a3c')).pon(sabana(26, 5, (u, v) => en(1 - u, v, -0.9)), '#d9a632');
    m.tubo(Array.from({ length: 44 }, (_, i) => en(i / 43, 1)), 0.95, c2, { n: 5, tramos: 58 });
    m.en({ y: 84, z: -0.6, rx: -0.08 }, () => {
      m.torno([[26.6, -1], [28.6, 0], [28.6, 5], [27.8, 10], [25, 15.4], [19.6, 19.6], [11, 22], [0, 22.6]], c, { sz: 0.92, n: 34 });
      m.torno([[28.4, -0.8], [29.7, 0], [29.7, 4.4], [28.6, 5.2]], c2, { sz: 0.92, n: 34 });
      visera(m, c2, 0.4, 28.8, 18.5, 0.92, c);
      m.sin(() => { for (let i = 0; i < 6; i++) { const a = (i / 6) * ARO + 0.52; m.tubo([[28.5, 5.6], [27.9, 10.2], [25.1, 15.6], [19.7, 19.9], [11, 22.3], [1, 22.9]].map(([r, y]) => [sin(a) * r, y, cos(a) * r * 0.92]), 0.5, '#d99f1f', { n: 4, tramos: 7, tapas: false }); } });
      m.esfera(2.2, c2, { y: 22.6, sy: 0.7, n: 10 });
      m.en({ y: 8.8, z: 26.4, rx: -0.3 }, () => m.sin(() => { m.esfera(1, '#fff3e0', { sx: 5, sy: 2.6, sz: 1, n: 10 }).esfera(1, '#fff3e0', { x: 5.6, sx: 1.4, sy: 2.6, sz: 0.8, n: 8 }).esfera(0.6, '#22333c', { x: -3, y: 0.5, z: 0.9, n: 6 }); })); // un pescadito bordado
    });
  };

  // La abuela va de sandalias, y su bastón es de palo lavado por el mar.
  PIEZAS.abuela.bota = undefined;
  PIEZAS.abuela.baston = [(t) => 1.9 + 0.22 * sin(t * 26), (_x, _y, _z, i) => (i % 9 < 5 ? '#cdb08a' : '#a58868')];
  Object.assign(suyos, {
    /** Músico: guayabera azul carey de manga corta, bermuda de manta, sandalias, un sombrero de palma de ala corta y la guitarra de madera lavada, con una concha por puente. */
    musico(m) {
      const B = { manga: CAREY, puno: CAL, largo: 0.5 };
      deTela(m, { orejas: 'ala', bigote: true, ojos: 'felices', brazos: [{ ...B, codo: [-29, 32, 12], mano: [-11, 31, 31.5], dedos: [0.86, -0.5, -0.06], palma: [0, -0.1, -1], cierra: 0.4 }, { ...B, codo: [29, 32, 6], agarra: { p: [28.5, 37, 25.4], eje: [0.932, 0.362, 0.02] }, dedos: [0, 0, 1], palma: [-0.3, 1, 0] }] }, () => {
        sandalias(m, CORAL); bermuda(m, '#ead3a0', CORAL); guayabera(m, CAREY, CAL);
        m.en({ x: -4, y: 24.5, z: 24, rz: -1.2, rx: -0.12 }, () => {
          const f = new T.Shape();
          f.moveTo(0, -17).bezierCurveTo(13, -17, 16, -5, 9.5, 1).bezierCurveTo(7, 4, 13, 9, 9, 14).bezierCurveTo(5, 18.5, -5, 18.5, -9, 14).bezierCurveTo(-13, 9, -7, 4, -9.5, 1).bezierCurveTo(-16, -5, -13, -17, 0, -17);
          m.placa(f, 4.5, '#d6a870', { z: -2.5, bisel: 0.9, curva: 10 });
          m.sin(() => m.cil(4, 4, 0.6, '#3a1c14', { y: 5, z: 3.1, rx: PI / 2, n: 18 })); conchita(m, 8, { y: -12.4, z: 2.4 });
          m.bloque(4, 34, 2.4, '#6b3a20', { y: 31, z: 1.8, r: 0.6 }).bloque(7, 9.5, 2.2, '#4a2415', { y: 51, z: 1.4, r: 0.8 });
          m.sin(() => [-1, 0, 1].forEach((x) => m.cil(0.28, 0.28, 56, '#fff1cf', { x: x * 1.1, y: 19, z: 3.6, n: 4 })));
          for (const l of [-1, 1]) for (const y of [48.5, 51.5, 54.3]) m.esfera(1.3, ORO, { x: 4.7 * l, y, z: 1.4, n: 8 });
        });
      });
      bigote(m, '#4a2618', 1.1);
      sombrero(m, { ala: (x, _y, z) => (Math.floor(Math.hypot(x, z) / 4) % 2 ? '#e8c787' : '#d3a85f'), copa: (_x, y) => (Math.floor(y / 3.4) % 2 ? '#e8c787' : '#dcb673'), cinta: CORAL, r1: 38.5, alto: 18, punta: 0.86, alza: (a, v) => v * v * (3.4 * sin(a) ** 2 - 1.6 * cos(a) ** 2) });
    },
    /** Pescador: overol verde de hule, camisa a rayas coral, botas azules, una red al hombro con sus corchos y la gorra de lancha. */
    pescador(m) {
      const R = { rayas: [CAL, CORAL], vueltas: 3, manga: CAL };
      deTela(m, { orejas: 'lado', cejas: '#a9a2b4', pantalon: '#2f7552', bota: CAREY, suela: CAREY2, canaMas: 7, bigote: true, brazos: [{ ...R, codo: [-27, 33, 4], mano: [-20.5, 25, 13.5], dedos: [0.75, -0.55, 0.36], palma: [0.4, 0, -0.9], cierra: 0.3 }, { ...R, codo: [27, 34, 6], agarra: { p: [23.8, 28.8, 20.6], eje: [4, 11, 10] }, dedos: [-0.35, -0.5, 0.6] }] }, () => {
        rayada(m, [CAL, CORAL], 4);
        peto(m, '#3f9468', { alto: 41, hebilla: MIEL }); redAlHombro(m);
        m.sin(() => tela(m, reparte(-8, 8, 6), () => 27, (x) => 17.5 + 0.03 * x * x, enTorso(), 1.2, '#2f7552'));
      });
      m.hueso = CABEZA;
      for (const [x, y, z, a, b, c] of [[0, 45, 18, 14, 13, 9], [-13, 51, 15, 11, 12, 9], [13, 51, 15, 11, 12, 9], [-21, 58, 9, 8, 12, 9], [21, 58, 9, 8, 12, 9]]) m.esfera(1, '#c9c2d0', { x, y, z, sx: a, sy: b, sz: c, n: 16 });
      bigote(m, '#e2dce6', 0.9);
      gorraDeLancha(m, '#ffcb3f', '#2f7552');
    },
  });
  return suyos;
}

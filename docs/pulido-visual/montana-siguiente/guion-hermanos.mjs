// El guion de «un día de los tres hermanos», en tomas para bocetos.mjs: `node guion-hermanos.mjs volcan > tomas/hermanos-volcan.json` (o `reino`); con un nombre y tiempos, una tira: `node guion-hermanos.mjs volcan pozas 0,0.4,0.8`.
// Cada escena es una función del tiempo: a la misma hora, lo mismo en todos los aparatos. Así se puede pasar casi tal cual a `momentos.js`.
const { sin, cos, PI, abs, floor, min, max } = Math, paso = (a, b, x) => { const k = min(1, max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); }, mezcla = (a, b, k) => a + (b - a) * k, tope = (x) => min(1, max(0, x));
/** Las dos tallas: de grandes, solo arriba; de la talla de los vecinos, en todo lo demás. Entre una y otra siempre hay una puerta. */
export const ARRIBA = { guia: 6.7, camisita: 5.4, chiquitin: 4.5 }, ABAJO = { guia: 3.5, camisita: 2.85, chiquitin: 2.4 };
const CUERPO = { guia: 'guiaPie', camisita: 'camisitaPie', chiquitin: 'andariego' }, SIN = ['guia', 'camisita', 'chiquitin'];
/** Uno de los tres. `o`: [x, y, z] (con y nula, sobre el suelo), `ry`, `pose`, `manos`, `da`, `junto`, `prendas`. */
const uno = (quien, talla, p, ry, o = {}) => ({ quien: CUERPO[quien], alto: talla[quien], p, ry, fase: { guia: 0.4, camisita: 1.8, chiquitin: 3.1 }[quien], ...o });
/** Sentado en un borde a la altura `y`: el cuerpo baja hasta apoyarse. */
const sentado = (quien, talla, [x, y, z], ry, o = {}) => uno(quien, talla, [x, y - 0.115 * talla[quien], z], ry, { ...o, pose: { sienta: 1, ...o.pose } });
const cosa = (que, p, o = {}) => ({ que, p, ...o });

const HOMBROS = 0.615; // a qué altura del guía va sentado el chiquitín
/** La siesta, igual en los dos mapas: la banca bajo el árbol de la plaza. */
const SIESTA = (t) => ({ horas: ['dia'], sin: ['abuela', 'cartero', 'osezno', 'globero'], p: [-35, 5.6, 123], o: [-34.4, 2.7, 102], fov: 24, osos: [
  { quien: 'abuela', alto: 3.2, p: [-39.6, 0.76, 102], ry: 0.12, fase: 1, pose: { sienta: 1, mece: 0.1, baja: 0.3 } },
  sentado('chiquitin', ABAJO, [-37.8, 1.16, 102.1], 0.1, { pose: { duerme: 1, ladea: 0.5, baja: 0.3 }, manos: ['panza', 'panza'], rz: 0.24 }),
  uno('guia', ABAJO, [-31.8, null, 104.2], -0.4, { manos: ['caja', 'caja'], da: [[1, cosa('caja', undefined, { con: ['#c98d4b', '#fff1dc'] })]], pose: { anda: 0.6, zanco: 0.6 + t } }),
  { quien: 'cartero', alto: 3.55, p: [-28.4, null, 103.2], ry: -0.5, fase: 2, pose: { saluda: 1, brazo: -1, anda: 0.6, zanco: 0.1 + t } },
], cosas: [cosa('bancaDeTabla', [-38.7, 0.4, 102], { con: [4.6, 0.74] })] });
/** El atajo del volcán, por el tubo de lava: `t` de 0 a 6 segundos. Hasta 2.9, arriba y grandes; después, abajo y de la talla de los vecinos. */
const BOCA = { arriba: [9.9, 27.2, 7, -0.36], abajo: [3.2, 0.9, 81.6, -0.62] }, ARRIBA_BOCA = cosa('bocaDeLava', BOCA.arriba.slice(0, 3), { con: [1, 1, 10], r: [0, BOCA.arriba[3], 0] });
const enBoca = ([x, y, z, ry], de, lado = 0) => [x + sin(ry) * de + cos(ry) * lado, y, z + cos(ry) * de - sin(ry) * lado];
const bocas = [ARRIBA_BOCA, cosa('bocaDeLava', BOCA.abajo.slice(0, 3), { con: [0.54], r: [0, BOCA.abajo[3], 0] })];
const ATAJO = (t) => {
  const A = BOCA.arriba, B = BOCA.abajo, alta = t < 3.6, L = alta ? ARRIBA : ABAJO, osos = [];
  if (alta) {
    // El de la camisita llega corriendo, se sienta y se deja ir; el chiquitín va detrás, con las patitas arriba; el guía mira que no falte nadie y entra de último.
    const entra = (quien, a, dura, lejos, lado, o = {}) => { const k = tope((t - a) / dura), q = paso(0, 1, k), s = paso(0.42, 0.62, q); if (k >= 1) return; const p = enBoca(A, mezcla(lejos, -2.6, q), mezcla(lado, 0, paso(0, 0.42, q))); osos.push(uno(quien, L, [p[0], A[1] + 0.42 - 0.115 * L[quien] * s - 0.5 * paso(0.7, 1, q), p[2]], mezcla(o.mira ?? 0.5, A[3] + PI, paso(0, 0.36, q)), { rx: -0.16 * s, ...(k <= 0 && o.manos ? { manos: o.manos } : {}), pose: { anda: k > 0 ? 1 - s : 0, zanco: t * (o.paso ?? 1.7), sienta: s, ...(s > 0 || (k <= 0 && !o.manos) ? { saluda: k > 0 ? s : 1, brazo: 0 } : {}) } })); };
    entra('camisita', 0.1, 1.1, 5.6, 0.6, { mira: A[3] + 2.4, paso: 2.4 });
    entra('chiquitin', 1.1, 1.2, 6, -3.4);
    entra('guia', 2.2, 1.4, 4.4, -7.4, { manos: [null, 'senala'], paso: 1.1 });
  } else {
    // Abajo sale uno, se levanta y los espera; después el chiquitín, y al final el guía.
    const sale = (quien, t0, lado, fin, o) => { const c = paso(t0, t0 + 0.8, t), f = paso(t0 + 0.8, t0 + 1.4, t); if (c > 0) { const p = enBoca(B, mezcla(-0.6, fin, c), lado * f); osos.push(uno(quien, L, [p[0], B[1] - 0.1 * (1 - f) + 0.4 * sin(PI * c), p[2]], B[3] + o.mira * f, { rx: -0.22 * (1 - f), pose: { sienta: 1 - f, saluda: o.saluda ?? 1 - f, brazo: 0 }, ...(f > 0.5 && o.manos ? { manos: o.manos } : {}) })); } };
    sale('camisita', 3.7, 3.7, 5.2, { mira: -1, manos: [null, 'recibe'] });
    sale('chiquitin', 4.7, 1.75, 6.1, { mira: 0.3, saluda: 1 });
    sale('guia', 5.9, -2.2, 3.4, { mira: 0.9, manos: ['recibe', null] });
  }
  return { horas: ['dia'], extra: { tala: [[0.6, 84.6, 4.6]] }, p: alta ? [-1, 34, 32] : [-9, 6.4, 99], o: alta ? [6.4, 30.8, 6] : [1.2, 2.4, 83.6], fov: alta ? 34 : 24, osos, cosas: [...bocas, cosa('mantaTres', [2.6, 27.62, 9.3], { con: [7.6, 3.1] })] };
};
const VOLCAN = {
  // 5:45. Amanece. El guía se estira, el de la camisita ya está saltando y el chiquitín no se quiere levantar.
  despiertan: (t) => ({ horas: ['amanecer'], p: [3, 34, 36], o: [5, 30.4, 8], fov: 28, osos: [
    uno('guia', ARRIBA, [3.8, 27.7, 7.7], 0.02, { pose: { saluda: 1, brazo: 0, cielo: 0.4 } }),
    uno('camisita', ARRIBA, [-0.6, 27.7, 9.2], 0.3, { pose: { brinca: 0.38 }, manos: ['alas', 'alas'] }),
    uno('chiquitin', ARRIBA, [7.2, 28.5, 10], 0.1, { pose: { duerme: 1, sienta: 0.5, baja: 0.4 }, manos: ['junta', 'junta'], rz: -1.42 }),
  ], cosas: [ARRIBA_BOCA, cosa('mantaTres', [5, 27.62, 9.3], { con: [9, 3.1] })] }),
  // 7:30. Bajan. El chiquitín va a hombros; el de la camisita se adelanta a saludar a «Tú».
  saludan: (t) => ({ horas: ['dia'], altitud: 0.35, p: [0, 20, 80], o: [-0.6, 15.4, 44], fov: 30, osos: [
    uno('guia', ARRIBA, [-9.4, null, 47.4], 0.7, { pose: { anda: 0.8, zanco: t * 0.9 }, manos: ['sube', 'sube'] }),
    uno('chiquitin', ARRIBA, [-9.4, 12 + 6.7 * HOMBROS, 47.3], 0.7, { pose: { monta: 1, saluda: 1, brazo: 1 } }),
    uno('camisita', ARRIBA, [-3.4, null, 47.6], 0.9, { pose: { saluda: 1, brazo: 1, brinca: 0.3 } }),
  ], cosas: [] }),
  // 8:30. Las pozas.
  pozas: (t) => {
    // Toma impulso, salta de la poza de arriba y cae en la de abajo; la ola mece la tina del chiquitín.
    const v = tope((t - 0.5) / 0.95), h = t - 1.45, k = tope(h / 0.9), ola = h > 0 ? Math.exp(-h * 0.9) * sin(h * 4.6) : 0, X = mezcla(35.4, 33.2, v), Z = mezcla(20.9, 25.6, v), Y = v < 1 ? mezcla(18.25, 16.1, v) + 3.4 * 4 * v * (1 - v) : 16.1 - 2.9 * paso(0, 0.22, h) + 1.1 * paso(0.35, 0.9, h);
    return { horas: ['dia'], p: [25, 27.5, 52], o: [26.6, 19.6, 24], fov: 30, osos: [
      sentado('guia', ARRIBA, [18.4, 17.7, 26.4], 0.75, { pose: { patalea: 1, ...(h > 0.1 ? { saluda: paso(0.1, 0.4, h), brazo: 0 } : { saluda: 0 }), gira: 0.2 } }),
      uno('camisita', ARRIBA, [X, Y, Z], mezcla(-0.35, -0.5, v), { rx: v > 0 && v < 1 ? 0.12 : 0, pose: { sienta: 0.75 * sin(PI * tope(v)) , baja: t < 0.5 ? paso(0.1, 0.45, t) * 0.8 : 0 }, manos: ['alas', 'alas'] }),
      uno('chiquitin', ARRIBA, [27 - 0.5 * paso(0, 1, h), 16.62 + 0.3 * ola, 25.4], 0.1, { rz: 0.16 * ola, pose: { saluda: 1, brazo: 0, gira: h > 0 ? 0.3 : 0.5 } }),
    ], cosas: [cosa('barrica', [27 - 0.5 * paso(0, 1, h), 15.9 + 0.3 * ola, 25.4], { con: [2.1], r: [0, 0, 0.16 * ola] }), ...(k > 0 && k < 1 ? [cosa('salpica', [33.2, 16.05, 25.6], { con: [k, 1.7] })] : [])] };
  },
  // 10:00. El café: cada quien ayuda a su modo.
  cafe: (t) => ({ horas: ['dia'], p: [-36.6, 9.4, 143], o: [-39, 2.4, 117], fov: 25, osos: [
    uno('camisita', ABAJO, [-41.6, 0.74, 117.6], 0.1, { manos: ['escobaB', 'escobaA'], da: [[1, cosa('rastrillo')]], pose: { barre: 1, baja: 0.3 } }),
    uno('guia', ABAJO, [-32.8, null, 124.4], -0.5, { manos: ['cuna', 'cuna'], da: [[1, cosa('canastoDeCereza', undefined, { con: [11], p: [-10.5, -9, 4] })]], pose: { baja: 0.2 } }),
    uno('chiquitin', ABAJO, [-37.6, 1.3, 123.4], 0.1, { pose: { duerme: 1, sienta: 0.9, ladea: 0.2, baja: 0.5 }, manos: ['panza', 'panza'] }),
  ], cosas: [cosa('canastoDeCereza', [-37.6, null, 123.4], { con: [1.35] })] }),
  // 12:15. Comen en la plaza, y la panadera les trae el pan que les guardó.
  comen: (t) => ({ horas: ['dia'], sin: ['panadera', 'cartero', 'globero', 'osezno', 'abuela'], p: [-33, 5, 113.4], o: [-32, 2.3, 103.4], fov: 38, osos: [
    sentado('camisita', ABAJO, [-36, 1.14, 103], 0.15, { pose: { saluda: 1, brazo: -1 } }),
    sentado('chiquitin', ABAJO, [-33.7, 1.4, 103], 0, { manos: ['boca', 'boca'] }),
    sentado('guia', ABAJO, [-31.3, 1.14, 103], 0.35, { manos: [null, 'recibe'], pose: { gira: 0.35 } }),
    { quien: 'panadera', alto: 3.55, p: [-27.9, 0.4, 103.6], ry: -0.95, fase: 2, manos: ['bandeja', null], da: [[0, cosa('panDulce', undefined, { con: [1.2], p: [0, 4, 0] })]], pose: { baja: 0.2 } },
  ], cosas: [cosa('mesaDePupusas', [-33.7, 0.4, 104.5], { con: [6] }), cosa('bancaDeTabla', [-33.7, 0.4, 103], { con: [6.4, 0.7] })] }),
  // 13:30. Cada quien por su lado: el chiquitín se durmió con la abuela; el guía acompaña al cartero.
  siesta: (t) => SIESTA(t),
  // 15:00. Buscan al gato entre el café, y el gato está detrás de ellos.
  gato: (t) => ({ horas: ['dia'], milpa: 1, p: [20, 6.6, 121], o: [13.4, 2, 101], fov: 28, osos: [
    uno('guia', ABAJO, [8.8, null, 102.6], -2.5, { manos: ['asombra', null], pose: { gira: 0.5 } }),
    uno('camisita', ABAJO, [12.2, null, 101.6], 3.1, { manos: ['abre', 'abre'], pose: { baja: 0.8 } }),
    uno('chiquitin', ABAJO, [15.4, null, 103.6], 0.75, { manos: ['boca', 'senala'], pose: { baja: 0.1 } }),
  ], cosas: [cosa('bancaDeTabla', [18.6, null, 108.6], { con: [2, 0.7], r: [0, 0.3, 0] }), cosa('animal', [18.6, null, 108.6], { con: ['gato', { alto: 1.75 }], r: [0, 0.4, 0], sube: 0.77 })] }),
  // 17:20. Suben al mirador a ver irse el sol. El chiquitín, a hombros; el de la camisita, por fin quieto.
  atardecer: (t) => ({ horas: ['tarde'], altitud: 0.3, p: [6.6, 60.6, 6], o: [8.6, 57.4, -18], fov: 32, osos: [
    sentado('guia', ARRIBA, [7.6, 54.5, -17.4], PI + 0.02, { pose: { ladea: 0.04 }, manos: ['sube', 'sube'] }),
    uno('chiquitin', ARRIBA, [7.6, 54.5 + 6.7 * (HOMBROS - 0.115), -17.3], PI + 0.02, { pose: { monta: 1, ladea: 0.14 } }),
    sentado('camisita', ARRIBA, [11.3, 54, -17.2], PI + 0.05, { pose: { ladea: 0.12, cielo: 0.2 } }),
  ], cosas: [cosa('mantaTres', [8.6, 54.24, -16], { con: [5.8, 2.6] })] }),
  // Mientras andan abajo: lo suyo se queda, y la tablita dice dónde están.
  vacia: (t) => ({ horas: ['dia'], p: [3, 34, 36], o: [5, 30.4, 8], fov: 28, osos: [], cosas: [ARRIBA_BOCA, cosa('mantaTres', [5, 27.62, 9.3], { con: [9, 3.1] }), cosa('tablita', [1.4, 27.6, 7.6], { r: [0, 0.1, 0] }), cosa('tazasTres', [6, 27.7, 9.8]), cosa('animal', [0.2, 32.35, 7.6], { con: ['torogoz', { alto: 2 }], r: [0, 0.5, 0] })] }),
};
/** La primera calle del reino, por metros de camino: [metro, x, y, z]. */
const CALLE = [[108.6, 14.6, 14.1, 24.6], [117, 22.7, 15, 24.2], [126.1, 31.3, 15.9, 21.3], [135.2, 40, 16.9, 19], [144.3, 47.7, 17.7, 14.6]];
const enCalle = (s) => { const i = max(0, min(CALLE.length - 2, CALLE.findIndex((q) => q[0] > s) - 1)), [a, ...A] = CALLE[i], [b, ...B] = CALLE[i + 1], k = (s - a) / (b - a); return A.map((v, j) => mezcla(v, B[j], k) + (j === 1 ? 0.18 : 0)); };
const REINO = {
  // 7:30. Salen por la casa de la guardia, y «Tú» viene entrando al reino.
  saludan: (t) => ({ horas: ['dia'], altitud: 0.325, p: [6, 18.6, 68], o: [-0.6, 16.4, 34], fov: 27, osos: [
    uno('guia', ABAJO, [-5.2, null, 36.4], 0.8, { manos: ['sube', 'sube'] }),
    uno('chiquitin', ABAJO, [-5.2, 12.35 + 3.5 * HOMBROS, 36.35], 0.8, { pose: { monta: 1, saluda: 1, brazo: 1 } }),
    uno('camisita', ABAJO, [-2.6, null, 37.6], 0.9, { pose: { saluda: 1, brazo: 0, brinca: 0.3 } }),
  ], cosas: [] }),
  // 8:30. La ronda, detrás del guardia. Cuando él se voltea, los tres se cuadran.
  ronda: (t) => {
    const V = 1.5, d = V * min(t, 2.4), para = paso(2.3, 2.5, t), voltea = paso(2.6, 3.2, t), firme = paso(3.3, 3.6, t), va = (quien, s0, alto, o = {}) => { const s = s0 + d, [x, y, z] = enCalle(s), [a, , b] = enCalle(s + 0.6); return { quien, alto, p: [x, y, z], ry: Math.atan2(a - x, b - z), fase: s0, ...o, pose: { anda: 1 - para, zanco: s / (0.55 * alto), ...o.pose } }; };
    const G = va('guarda', 121.4, 3.6), saludo = (m) => (firme > 0.5 ? m : undefined);
    return { horas: ['dia'], altitud: 0.15, p: [45, 27.5, 42], o: [24.6, 18.5, 21.8], fov: 20, osos: [
      { ...G, ry: G.ry - 1.72 * voltea, pose: { ...G.pose, saluda: firme, brazo: -1 } },
      va(CUERPO.camisita, 116.6, ABAJO.camisita, { manos: [firme > 0.5 ? 'reposa' : null, 'vara'], da: [[1, cosa('escobaDeRonda')]], pose: { cielo: 0.3 * firme } }),
      va(CUERPO.chiquitin, 112.9, ABAJO.chiquitin, { manos: saludo([null, 'asombra']), pose: { ladea: 0.12 * sin(t * 5) * (1 - para) } }),
      va(CUERPO.guia, 108.9, ABAJO.guia, { manos: saludo([null, 'asombra']), pose: { gira: 0.25 * (1 - para) } }),
    ], cosas: [] };
  },
  // 10:00. En la puerta del castillo: hoy manda el de la camisita.
  castillo: (t) => ({ horas: ['dia'], p: [33, 45, 18], o: [35.4, 41.6, -8], fov: 26, osos: [
    uno('camisita', ABAJO, [35.5, 39.35, -7], 0, { manos: ['reposa', 'senala'], junto: [cosa('coronaDePapel', [0, 86, -1], { r: [-0.08, 0, 0.06] })], pose: { cielo: 0.2 } }),
    uno('guia', ABAJO, [31.4, 39.4, -4.6], 0.9, { manos: ['cruza', null], pose: { baja: 0.9 }, rx: 0.22 }),
    uno('chiquitin', ABAJO, [39.2, 39.4, -5], -0.6, { manos: ['vara', null], da: [[0, cosa('escobaDeRonda')]] }),
  ], cosas: [] }),
  // 11:30. El guía ayuda al cartero; el chiquitín ya se cansó.
  cartero: (t) => ({ horas: ['dia'], altitud: 0.15, p: [15, 40.5, 42], o: [17.6, 30.2, 11], fov: 26, osos: [
    { quien: 'cartero', alto: 3.55, p: [23.4, 29.6, 11.9], ry: 0.6, fase: 1, pose: { anda: 0.8, zanco: 0.2 + t, saluda: 1, brazo: -1 } },
    uno('guia', ABAJO, [12.4, 28.3, 12.6], 0.9, { manos: ['caja', 'caja'], da: [[1, cosa('caja', undefined, { con: ['#c98d4b', '#fff1dc'] })]], pose: { anda: 0.8, zanco: 0.7 + t } }),
    uno('chiquitin', ABAJO, [7.6, 27.75, 11.8], 0.5, { pose: { saluda: 1, brazo: 0 } }),
    uno('camisita', ABAJO, [29.6, 30.5, 10], -0.6, { pose: { brinca: 0.4 }, manos: ['alas', 'alas'] }),
  ], cosas: [] }),
  siesta: (t) => SIESTA(t),
  // 15:00. El gato, encima del pozo; ellos, por todos lados menos arriba.
  gato: (t) => ({ horas: ['dia'], altitud: 0.15, p: [6.6, 37, 33], o: [4.4, 30.5, 6], fov: 24, osos: [
    uno('guia', ABAJO, [9.2, 27.8, 9.4], 0.7, { manos: [null, 'asombra'], pose: { gira: 0.3 } }),
    uno('camisita', ABAJO, [5.9, 27.65, 7.4], 3.5, { pose: { baja: 1 }, manos: ['agarra', 'agarra'], rx: 0.12 }),
    uno('chiquitin', ABAJO, [1.4, 27.6, 8.6], 0.7, { manos: ['boca', 'senala'], pose: { cielo: 0.6 } }),
  ], cosas: [cosa('animal', [4.4, 33.35, 5], { con: ['gato', { alto: 1.7 }], r: [0, 0.2, 0] })] }),
  // 17:20. En la cumbre, entre las puntas de la corona.
  atardecer: (t) => ({ horas: ['tarde'], altitud: 0.15, p: [20.6, 55.2, -1], o: [24.2, 53.9, -13], fov: 36, osos: [
    sentado('guia', ABAJO, [23, 51.62, -10.4], PI, { pose: { ladea: 0.04 }, manos: ['sube', 'sube'] }),
    uno('chiquitin', ABAJO, [23, 51.62 + 3.5 * (HOMBROS - 0.115), -10.35], PI, { pose: { monta: 1, ladea: 0.14 } }),
    sentado('camisita', ABAJO, [25.3, 51.6, -10.5], PI, { pose: { ladea: 0.12 } }),
  ], cosas: [] }),
  // 19:30. El cuento, en el balcón de la torre de los libros. El chiquitín no llegó al final.
  cuento: (t) => ({ horas: ['noche'], altitud: 0.3, p: [52.4, 42.4, 32], o: [57, 39.6, 0], fov: 27, osos: [
    sentado('guia', ARRIBA, [57.4, 36, 0.2], -0.05, { manos: ['libroA', 'libroB'], junto: [cosa('libroGrande', [0, 40, 40], { r: [0.62, 0, 0], con: [0.95] })], pose: { baja: 0.7 } }),
    sentado('camisita', ARRIBA, [54, 36, 1], 0.35, { manos: ['senala', null], pose: { cielo: 0.3, gira: 0.2 } }),
    sentado('chiquitin', ARRIBA, [60.6, 36, 1], -0.1, { pose: { duerme: 1, ladea: 0.4 }, manos: ['panza', 'panza'], rz: 0.2 }),
  ], cosas: [] }),
  vacia: (t) => ({ horas: ['dia'], p: [52.4, 46.4, 32], o: [57, 38.4, 0], fov: 27, osos: [], cosas: [cosa('mantaTres', [57.4, 35.84, 1.4], { con: [8.6, 3] }), cosa('tablita', [60.4, 35.8, -0.4], { r: [0, -0.2, 0], con: [[[-0.5, -0.4], [0, 0], [0.5, 0.3]], '#aab2bd'] }), cosa('tazasTres', [56.6, 35.92, 1.8])] }),
};
export const GUION = { volcan: VOLCAN, reino: REINO };
/** Lo que solo sale como tira. */
const TIRAS = { volcan: { atajo: ATAJO }, reino: {} };
/** De una escena a su toma. */
const toma = (nombre, { osos, cosas, horas, p, o, fov, altitud = 0.62, milpa, sin: otros = [], extra = {} }, t, an = 1600, al = 900) => ({ nombre, an, al, dia: milpa ? { temporada: { milpa: 'tapisca', brote: 1, faena: '', azacuanes: '' } } : {}, foto: { t: 5 + t, horas, altitud, p, o, fov, reparto: { sin: [...SIN, ...otros], ...extra, osos: osos.map((x) => ({ t: 5 + t, ...x })), cosas } } });
if (process.argv[1]?.endsWith('guion-hermanos.mjs')) {
  const [, , mapa, cual, tiempos] = process.argv, E = GUION[mapa], T = { ...E, ...TIRAS[mapa] };
  const L = cual ? (tiempos ?? '0').split(',').flatMap((t) => cual.split(',').map((c) => toma(tiempos ? `${c}-${t}` : c, T[c](Number(t)), Number(t)))) : Object.entries(E).map(([n, f]) => toma(n, f(0), 0));
  console.log(JSON.stringify(L));
}

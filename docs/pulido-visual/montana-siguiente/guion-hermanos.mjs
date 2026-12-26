// El guion de «un día de los tres hermanos», en tomas para bocetos.mjs: `node guion-hermanos.mjs volcan > tomas/hermanos-volcan.json` (o `reino`, u `hoy`, el valle de siempre); con un nombre y tiempos, una tira: `node guion-hermanos.mjs volcan pozas 0,0.4,0.8`.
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
/** El que no se quiere levantar: echado de lado, con la cabeza en la almohada y la cobija hasta el pecho. `c`: el centro de su cama, en el suelo. */
const ARROPADO = ([x, y, z], L = ARRIBA) => { const a = L.chiquitin; return {
  osos: [uno('chiquitin', L, [x + 0.5 * a, y + 0.27 * a, z], 0, { rx: 0, rz: PI / 2 - 0.04, pose: { duerme: 1 }, manos: ['junta', 'junta'] })],
  cosas: [cosa('almohada', [x - 0.28 * a, y + 0.02, z]), cosa('cobijaTres', [x + 0.3 * a, y, z + 0.03 * a], { con: [0.56 * a, 0.36 * a] })],
}; };
/** La siesta, igual en todos los mapas: la banca bajo el árbol de la plaza. */
const SIESTA = (t) => ({ horas: ['dia'], sin: ['abuela', 'cartero', 'osezno', 'globero'], p: [-35, 5.6, 123], o: [-34.4, 2.7, 102], fov: 24, osos: [
  { quien: 'abuela', alto: 3.2, p: [-39.6, 0.76, 102], ry: 0.12, fase: 1, pose: { sienta: 1, mece: 0.1, baja: 0.3 } },
  sentado('chiquitin', ABAJO, [-37.95, 1.2, 102.1], 0.1, { pose: { duerme: 1, ladea: 0.5, baja: 0.3 }, manos: ['panza', 'panza'], rz: 0.13 }),
  uno('guia', ABAJO, [-31.8, null, 104.2], -0.4, { manos: ['caja', 'caja'], da: [[1, cosa('caja', undefined, { con: ['#c98d4b', '#fff1dc'] })]], pose: { anda: 0.6, zanco: 0.6 + t } }),
  { quien: 'cartero', alto: 3.55, p: [-28.4, null, 103.2], ry: -0.5, fase: 2, pose: { saluda: 1, brazo: -1, anda: 0.6, zanco: 0.1 + t } },
], cosas: [cosa('bancaDeTabla', [-38.7, 0.4, 102.1], { con: [4.6, 0.74, 1.5] })] });
/** El atajo del volcán, por el tubo de lava: `t` de 0 a 6 segundos. Hasta 2.9, arriba y grandes; después, abajo y de la talla de los vecinos. */
const BOCA = { arriba: [9.9, 27.2, 7, -0.36], abajo: [5.2, 3.45, 73.4, 0.12] }, ARRIBA_BOCA = cosa('bocaDeLava', BOCA.arriba.slice(0, 3), { con: [1, 1, 10], r: [0, BOCA.arriba[3], 0] });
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
    const sale = (quien, t0, lado, fin, o) => { const c = paso(t0, t0 + 0.8, t), f = paso(t0 + 0.8, t0 + 1.4, t); if (c > 0) { const p = enBoca(B, mezcla(-0.6, fin, c), lado * f); osos.push(uno(quien, L, [p[0], mezcla(B[1], o.y, c) - 0.1 * (1 - f) + 0.4 * sin(PI * c), p[2]], B[3] + o.mira * f, { rx: -0.22 * (1 - f), pose: { sienta: 1 - f, saluda: o.saluda ?? 1 - f, brazo: 0 }, ...(f > 0.5 && o.manos ? { manos: o.manos } : {}) })); } };
    sale('camisita', 3.7, 3, 5.4, { y: 4.61, mira: -0.9, manos: [null, 'recibe'] });
    sale('chiquitin', 4.7, 1.25, 6.5, { y: 3.4, mira: 0.2, saluda: 1 });
    sale('guia', 5.9, -2.6, 3.6, { y: 2.1, mira: 0.6, manos: ['recibe', null] });
  }
  return { horas: ['dia'], extra: { tala: [[6.2, 76, 5.4]] }, p: alta ? [-1, 34, 32] : [2.6, 9.2, 98], o: alta ? [6.4, 30.8, 6] : [7.4, 5.3, 76], fov: alta ? 34 : 25, osos, cosas: [...bocas, cosa('mantaTres', [2.6, 27.62, 9.3], { con: [7.6, 3.1] })] };
};
const VOLCAN = {
  // 5:45. Amanece. El guía se estira, el de la camisita ya está saltando y el chiquitín no se quiere levantar.
  despiertan: (t) => ({ horas: ['amanecer'], p: [3, 34, 36], o: [5, 30.4, 8], fov: 28, osos: [
    uno('guia', ARRIBA, [3.4, 27.7, 7.4], 0.02, { pose: { saluda: 1, brazo: 0, cielo: 0.4 } }),
    uno('camisita', ARRIBA, [-1, 27.7, 9.2], 0.3, { pose: { brinca: 0.38 }, manos: ['alas', 'alas'] }),
    ...ARROPADO([3.5, 27.62, 8.95]).osos,
  ], cosas: [ARRIBA_BOCA, cosa('mantaTres', [5, 27.62, 9.3], { con: [9, 3.6] }), ...ARROPADO([3.5, 27.62, 8.95]).cosas] }),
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
    sentado('chiquitin', ABAJO, [-33.7, 1.2, 103], 0, { manos: ['boca', 'boca'] }),
    sentado('guia', ABAJO, [-31.3, 1.28, 103], 0.35, { manos: [null, 'recibe'], pose: { gira: 0.35 } }),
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
  // 11:30. Bajan del tren del café en la playa negra y hacen su volcán de arena: el guía le da forma, el chiquitín le echa el agua y, cuando rebosa, el de la camisita salta.
  playa: (t) => { const c = [-64.6, 0.02, -43.4]; return { horas: ['dia'], p: [-61.6, 5.6, -19.5], o: [-64.7, 1.95, -44], fov: 24, osos: [
    sentado('guia', ABAJO, [-66.95, 0.06, -43.5], 1.05, { pose: { baja: 0.75 }, manos: ['agarra', 'agarra'] }),
    uno('camisita', ABAJO, [-59.9, 0.24, -44.7], -0.45, { pose: { brinca: 0.3, mece: 0.2 * sin(t * 3) }, manos: ['alas', 'alas'] }),
    uno('chiquitin', ABAJO, [-61.9, -0.18, -41.2], -0.95, { pose: { baja: 0.5 }, manos: ['caja', 'caja'], da: [[1, cosa('cubetaTres')]] }),
  ], cosas: [cosa('volcanDeArena', c, { con: [1] }), cosa('huellas', [0, 0, 0], { con: [[[-62.6, -0.3, -39.9, 0.4], [-63.2, -0.33, -39.5, 0.5], [-61.4, -0.25, -40.4, 0.3], [-60.6, -0.1, -41.4, 0.3], [-60.3, 0, -42.5, 0.2]]] })] }; },
  // 17:20. Suben al mirador a ver irse el sol. El chiquitín, a hombros; el de la camisita, por fin quieto.
  atardecer: (t) => ({ horas: ['tarde'], altitud: 0.3, p: [6.6, 60.6, 6], o: [8.6, 57.4, -18], fov: 32, osos: [
    sentado('guia', ARRIBA, [7.6, 54.5, -17.4], PI + 0.02, { pose: { ladea: 0.04 }, manos: ['sube', 'sube'] }),
    uno('chiquitin', ARRIBA, [7.6, 54.5 + 6.7 * (HOMBROS - 0.115), -17.3], PI + 0.02, { pose: { monta: 1, ladea: 0.14 } }),
    sentado('camisita', ARRIBA, [11.3, 54, -17.2], PI + 0.05, { pose: { ladea: 0.12, cielo: 0.2 } }),
  ], cosas: [cosa('mantaTres', [8.6, 54.24, -16], { con: [5.8, 2.6] })] }),
  // Mientras andan abajo: lo suyo se queda, y la tablita dice dónde están.
  vacia: (t) => ({ horas: ['dia'], p: [3, 34, 36], o: [5, 30.4, 8], fov: 28, osos: [], cosas: [ARRIBA_BOCA, cosa('mantaTres', [5, 27.62, 9.3], { con: [9, 3.1] }), cosa('tablita', [1.4, 27.6, 7.6], { r: [0, 0.1, 0] }), cosa('tazasTres', [6, 27.7, 9.8]), cosa('animal', [0.2, 32.35, 7.6], { con: ['torogoz', { alto: 2 }], r: [0, 0.5, 0] })] }),
};
/** La curva del pozo, en el reino: ahí no hay murete que tape los pies. Por metros de camino: [metro, x, y, z]. La altura es la de las losas, medida con un rayo (PIES=1). */
const CALLE = [[231, -7.38, 27.8, 16.25], [236, -7.41, 27.84, 11.29], [238.6, -6.3, 27.86, 9.1], [241, -4.59, 27.88, 7.58], [243.5, -2.2, 27.88, 7.5], [246, 0.24, 27.88, 8.2], [251, 4.74, 27.87, 10.36], [256, 9.37, 28.01, 12.23], [261, 14.3, 28.66, 12.56]];
const enCalle = (s) => { const i = max(0, min(CALLE.length - 2, CALLE.findIndex((q) => q[0] > s) - 1)), [a, ...A] = CALLE[i], [b, ...B] = CALLE[i + 1], k = (s - a) / (b - a); return A.map((v, j) => mezcla(v, B[j], k) + (j === 1 ? 0.04 : 0)); };
const REINO = {
  // 7:30. En el camino, a 5 y a 10 metros delante de «Tú», que acaba de entrar al reino. La misma regla que en el valle de siempre.
  saludan: (t) => ({ horas: ['dia'], altitud: 0.34, p: [19, 21.5, 60], o: [23.4, 17.6, 24], fov: 34, osos: [
    uno('guia', ARRIBA, [28.6, 15.91, 22.1], -0.75, { manos: ['sube', 'sube'] }),
    uno('chiquitin', ARRIBA, [28.67, 15.91 + 6.7 * HOMBROS, 22.03], -0.75, { pose: { monta: 1, saluda: 1, brazo: 1 } }),
    uno('camisita', ARRIBA, [23.9, 15.5, 23.7], -0.85, { pose: { saluda: 1, brazo: 1 } }),
  ], cosas: [] }),
  // 8:30. La ronda, detrás del guardia. Cuando él se voltea, los tres se cuadran.
  ronda: (t) => {
    const V = 1.5, d = V * min(t, 2.4), para = paso(2.3, 2.5, t), voltea = paso(2.6, 3.2, t), firme = paso(3.3, 3.6, t), va = (quien, s0, alto, o = {}) => { const s = s0 + d, [x, y, z] = enCalle(s), [a, , b] = enCalle(s + 0.6); return { quien, alto, p: [x, y, z], ry: Math.atan2(a - x, b - z), fase: s0, ...o, pose: { anda: 1 - para, zanco: s / (0.55 * alto), ...o.pose } }; };
    const G = va('guarda', 251, 3.6), saludo = (m) => (firme > 0.5 ? m : undefined);
    return { horas: ['dia'], altitud: 0.15, p: [17.6, 36.8, 28.6], o: [2.7, 29.3, 9.8], fov: 24, osos: [
      { ...G, ry: G.ry - 1.15 * voltea, pose: { ...G.pose, saluda: firme, brazo: -1, gira: -0.45 * voltea } },
      va(CUERPO.camisita, 246.8, ABAJO.camisita, { manos: [firme > 0.5 ? 'reposa' : null, 'vara'], da: [[1, cosa('escobaDeRonda')]], pose: { cielo: 0.3 * firme } }),
      va(CUERPO.chiquitin, 243.2, ABAJO.chiquitin, { manos: saludo([null, 'asombra']), pose: { ladea: 0.12 * sin(t * 5) * (1 - para) } }),
      va(CUERPO.guia, 239.8, ABAJO.guia, { manos: saludo([null, 'asombra']), pose: { gira: 0.25 * (1 - para) } }),
    ], cosas: [] };
  },
  // 10:00. En la puerta del castillo: hoy manda el de la camisita.
  castillo: (t) => ({ horas: ['dia'], p: [33, 45, 18], o: [35.4, 41.6, -8], fov: 26, osos: [
    uno('camisita', ABAJO, [36.2, 39.31, -5], 0, { manos: ['reposa', 'senala'], junto: [cosa('coronaDePapel', [0, 86, -1], { r: [-0.08, 0, 0.06] })], pose: { cielo: 0.2 } }),
    uno('guia', ABAJO, [33.5, 39.52, -4], 0.75, { manos: ['cruza', null], pose: { baja: 0.9 }, rx: 0.22 }),
    uno('chiquitin', ABAJO, [39.3, 39, -4.6], -0.5, { manos: ['vara', null], da: [[0, cosa('escobaDeRonda')]] }),
  ], cosas: [] }),
  // 11:30. El guía ayuda al cartero; el chiquitín ya se cansó.
  cartero: (t) => { const en = (s, l = 0) => { const [x, y, z] = enCalle(s), [a, , b] = enCalle(s + 0.6), d = Math.hypot(a - x, b - z); return [x + (l * (b - z)) / d, y, z - (l * (a - x)) / d]; }; return { horas: ['dia'], altitud: 0.15, p: [10.4, 41.2, 31.8], o: [17.3, 30.4, 11.2], fov: 33, osos: [
    { quien: 'cartero', alto: 3.55, p: [22.4, 29.89, 11.5], ry: 0.3, fase: 1, pose: { anda: 0.8, zanco: 0.2 + t, saluda: 1, brazo: -1 } },
    uno('guia', ABAJO, en(258.6, 0.5), 0.75, { manos: ['caja', 'caja'], da: [[1, cosa('caja', undefined, { con: ['#c98d4b', '#fff1dc'] })]], pose: { anda: 0.8, zanco: 0.7 + t } }),
    uno('chiquitin', ABAJO, en(254.6, 0.4), 0.35, { pose: { saluda: 1, brazo: 0 } }),
    uno('camisita', ABAJO, [27.7, 30.38, 10.2], -0.6, { pose: { brinca: 0.4 }, manos: ['alas', 'alas'] }),
  ], cosas: [] }; },
  siesta: (t) => SIESTA(t),
  // 15:00. El gato, encima del pozo; ellos, por todos lados menos arriba.
  gato: (t) => ({ horas: ['dia'], altitud: 0.15, p: [6.6, 37, 33], o: [4.4, 30.5, 6], fov: 24, osos: [
    uno('guia', ABAJO, [9.2, 27.72, 9.4], 0.7, { manos: [null, 'asombra'], pose: { gira: 0.3 } }),
    uno('camisita', ABAJO, [5.9, 27.6, 7.4], 3.5, { pose: { baja: 1 }, manos: ['agarra', 'agarra'], rx: 0.12 }),
    uno('chiquitin', ABAJO, [1.4, 27.9, 8.6], 0.7, { manos: ['boca', 'senala'], pose: { cielo: 0.6 } }),
  ], cosas: [cosa('animal', [4.4, 33.35, 5], { con: ['gato', { alto: 1.7 }], r: [0, 0.2, 0] })] }),
  // 17:20. En la cumbre, entre las puntas de la corona.
  atardecer: (t) => ({ horas: ['tarde'], altitud: 0.15, p: [20.6, 55.2, -1], o: [24.2, 53.9, -13], fov: 36, osos: [
    sentado('guia', ABAJO, [23, 51.78, -10.4], PI, { pose: { ladea: 0.04 }, manos: ['sube', 'sube'] }),
    uno('chiquitin', ABAJO, [23, 51.78 + 3.5 * (HOMBROS - 0.115), -10.35], PI, { pose: { monta: 1, ladea: 0.14 } }),
    sentado('camisita', ABAJO, [25.3, 51.67, -10.5], PI, { pose: { ladea: 0.12 } }),
  ], cosas: [] }),
  // 19:30. El cuento, en el balcón de la torre de los libros. El chiquitín no llegó al final.
  cuento: (t) => ({ horas: ['noche'], altitud: 0.3, p: [52.4, 42.4, 32], o: [57, 39.6, 0], fov: 27, osos: [
    sentado('guia', ARRIBA, [57.4, 36.05, 0.2], -0.05, { manos: ['libroA', 'libroB'], junto: [cosa('libroGrande', [0, 40, 40], { r: [0.62, 0, 0], con: [0.95] })], pose: { baja: 0.7 } }),
    sentado('camisita', ARRIBA, [54, 35.84, 1], 0.35, { manos: ['senala', null], pose: { cielo: 0.3, gira: 0.2 } }),
    sentado('chiquitin', ARRIBA, [60.6, 35.86, 1], -0.1, { pose: { duerme: 1, ladea: 0.4 }, manos: ['panza', 'panza'], rz: 0.2 }),
  ], cosas: [] }),
  vacia: (t) => ({ horas: ['dia'], p: [52.4, 46.4, 32], o: [57, 38.4, 0], fov: 27, osos: [], cosas: [cosa('mantaTres', [57.4, 35.84, 1.4], { con: [8.6, 3] }), cosa('tablita', [60.4, 35.8, -0.4], { r: [0, -0.2, 0], con: [[[-0.5, -0.4], [0, 0], [0.5, 0.3]], '#aab2bd'] }), cosa('tazasTres', [56.6, 35.92, 1.8])] }),
};
/** El valle de siempre. Los tres viven en el rellano de nieve, debajo del observatorio. El suelo está a 42.5 y ellos pisan el alero (`aleroDeNieve`), a 42.62. */
const NIDO = 42.62, ALERO = cosa('aleroDeNieve', [22.9, 42.5, 12.6]), GRADAS = cosa('gradasDeNieve', [14.9, 40.75, 12.4]), B2 = [-11.3, 6.75, 51.5, -0.42], TRAMPA = [25.7, NIDO - 0.02, 11], CERRADA = cosa('trampilla', TRAMPA), bodega = cosa('bodegaDeCabana', B2.slice(0, 3), { r: [0, B2[3], 0] });
/** El atajo del valle de siempre: por la trampilla del rellano se entra de grandes, y por la bodega de la cabaña se sale de la talla de los vecinos, con nieve en la cabeza. De 0 a 8.4 segundos; hasta 5, arriba. La trampilla se abre para que pasen y se cierra sola. */
const ATAJO_HOY = (t) => {
  const alta = t < 5, osos = [], T0 = TRAMPA, abierta = paso(0, 0.55, t) * (1 - paso(4.4, 4.8, t));
  if (alta) {
    // `va`: por dónde camina, [segundo, x, z]; en el último punto brinca de espaldas al hoyo, mirando a la cámara, y se va con los brazos arriba. Entra por el frente, donde no hay hoja.
    const cae = (quien, va, mira, o = {}) => {
      const L = ARRIBA[quien], a = va.at(-1)[0], i = max(1, va.findIndex((q) => q[0] > t)), [t0, x0, z0] = va[t >= a ? va.length - 1 : i - 1], [t1, x1, z1] = va[t >= a ? va.length - 1 : i], q = t1 > t0 ? paso(t0, t1, t) : 0, dx = x1 - x0, dz = z1 - z0, camina = Math.hypot(dx, dz) > 0.1 && q > 0 && q < 1;
      const u = tope((t - a) / 1.2), entra = paso(0, 0.45, u), baja = tope((u - 0.4) / 0.6), x = mezcla(mezcla(x0, x1, q), T0[0], entra), z = mezcla(mezcla(z0, z1, q), T0[2], entra);
      if (u >= 1) return;
      const rumbo = camina ? Math.atan2(dx, dz) : undefined, giro = rumbo === undefined ? mira : mezcla(mira, rumbo, sin(PI * min(1, q * 1.2) * 0.5) * (t1 === a ? 1 : 1 - paso(0.8, 1, q)));
      osos.push(uno(quien, ARRIBA, [x, NIDO + (o.alza ?? 1.5) * 4 * entra * (1 - entra) - (L + 1.4) * Math.pow(baja, 2.2), z], u > 0 ? mezcla(va.length > 1 ? 1.2 : mira, 0.1, paso(0, 0.35, u)) : giro, { piso: u > 0.3 ? false : NIDO, pose: { anda: camina ? 0.75 * sin(PI * q) ** 0.5 : 0, zanco: (Math.hypot(x - va[0][1], z - va[0][2]) / (0.5 * L)) * PI, saluda: u > 0 ? 1 : (o.saluda ?? 0) * (camina ? 0 : 1), brazo: 0, brinca: u > 0 || camina ? 0 : (o.brinca ? abs(sin(t * 5)) * 0.4 : 0) }, ...(u <= 0 && !camina && o.manos ? { manos: o.manos } : {}) }));
    };
    cae('camisita', [[0, 22.5, 15.4], [0.5, 22.5, 15.4], [0.9, 24.4, 15.3]], 0.3, { brinca: 1, manos: ['sube', 'sube'] });
    cae('chiquitin', [[0, 18.3, 14.2], [1.1, 18.3, 14.2], [1.95, 24.2, 15.3]], 0.7, { alza: 1.1, saluda: 1 });
    cae('guia', [[0, 20.4, 9.7], [1.95, 20.4, 9.7], [2.65, 20.9, 14], [3.3, 24.2, 15.3]], 0.35, { alza: 0.9, manos: ['senala', null] });
  } else {
    const sale = (quien, a, [x, y, z], mira, o = {}) => {
      const u = paso(a, a + 1.1, t), L = ABAJO[quien], s = u > 0 && u < 1; if (t < a) return;
      const p = [mezcla(B2[0] - sin(B2[3]) * 0.9, x, u), mezcla(B2[1] + 0.1, y, u), mezcla(B2[2] - cos(B2[3]) * 0.9, z, u)], sacude = paso(a + 1.1, a + 1.3, t) * (1 - paso(a + 1.9, a + 2.2, t));
      osos.push(uno(quien, ABAJO, p, mezcla(B2[3], mira, paso(0.55, 1, u)), { ...(o.manos && u > 0.7 ? { manos: o.manos } : {}), pose: { anda: s ? 0.9 : 0, zanco: t * 3.2 / L, ladea: 0.16 * sacude * sin(t * 19), ...(o.saluda && u > 0.7 ? { saluda: 1, brazo: 0 } : {}) } }));
    };
    sale('camisita', 5.1, [-16.8, 3.1, 54], 0.5, { saluda: 1 });
    sale('chiquitin', 6, [-14.4, 3.65, 55.6], 0.3, { manos: ['abre', 'abre'] });
    sale('guia', 6.9, [-12.8, 5.5, 53.4], -0.1, { manos: ['reposa', null] });
  }
  return { horas: ['dia'], altitud: 0.05, extra: { tala: [[-14, 55, 6.4], [-16, 50, 3.4], [-14, 61, 5]] }, p: alta ? [23, 55, 38] : [-20, 9.6, 77], o: alta ? [21.4, 45.2, 10.4] : [-12.6, 7.2, 52], fov: alta ? 32 : 26, osos, cosas: alta ? [ALERO, GRADAS, cosa('trampilla', TRAMPA, { con: [abierta] })] : [bodega] };
};
const HOY = {
  // 5:45. Amanece en la nieve.
  despiertan: (t) => ({ horas: ['amanecer'], p: [21.6, 48.6, 40], o: [22.2, 45.6, 9], fov: 27, osos: [
    uno('guia', ARRIBA, [21.8, NIDO, 10.2], 0, { pose: { saluda: 1, brazo: 0, cielo: 0.4 } }),
    uno('camisita', ARRIBA, [18.7, NIDO, 13], 0.2, { pose: { brinca: 0.38 }, manos: ['sube', 'sube'] }),
    ...ARROPADO([23.6, NIDO, 14.9]).osos,
  ], cosas: [ALERO, GRADAS, CERRADA, cosa('mantaTres', [23.2, NIDO - 0.02, 14.8], { con: [7, 3.2] }), ...ARROPADO([23.6, NIDO, 14.9]).cosas] }),
  // 7:30. Bajan a saludar a «Tú»: en el camino, a 5 y a 10 metros delante de él. Vale para cualquier saldo, y en el camino el suelo siempre es parejo.
  saludan: (t) => ({ horas: ['dia'], altitud: 0.332, p: [-3.4, 17.6, 88], o: [-3.4, 12, 52], fov: 30, osos: [
    uno('guia', ARRIBA, [1.6, 10.13, 55.14], -0.75, { manos: ['sube', 'sube'] }),
    uno('chiquitin', ARRIBA, [1.67, 10.08 + 6.7 * HOMBROS, 55.07], -0.75, { pose: { monta: 1, saluda: 1, brazo: 1 } }),
    uno('camisita', ARRIBA, [-3.1, 9.04, 55.08], -0.85, { pose: { saluda: 1, brazo: 1 } }),
  ], cosas: [] }),
  // 8:30. El muelle: el de la camisita cuenta de qué tamaño era, y el pescado se les va de la cubeta.
  pesca: (t) => {
    const v = tope((t - 0.7) / 1.15), h = t - 1.85, k = tope(h / 0.9), en = v > 0 && v < 1, x = mezcla(41.3, 41, v), z = mezcla(95.95, 99.6, v), y = mezcla(1.3, 0.1, v) + 4 * 2.5 * v * (1 - v), sigue = paso(0.75, 1.5, t);
    return { horas: ['dia'], altitud: 0.05, p: [40, 6.6, 114], o: [42.7, 2.5, 95.4], fov: 27, osos: [
      uno('chiquitin', ABAJO, [42.9, 0.64, 95.4], mezcla(-1.05, -0.1, sigue), { pose: { baja: 0.7 * (1 - paso(0.7, 0.9, t)), saluda: sigue, brazo: 0, brinca: en ? 0.3 * sin(PI * v) : 0 } }),
      uno('camisita', ABAJO, [44.8, 0.64, 94.9], mezcla(-0.35, 0, sigue), { manos: ['abre', 'abre'], pose: { gira: 0.35 * sigue } }),
      sentado('guia', ABAJO, [46.9, 0.7, 96.1], mezcla(-0.35, -0.55, sigue), { pose: { patalea: 1, gira: -0.2 - 0.25 * sigue, ladea: 0.05 * sigue }, manos: [null, null] }),
    ], cosas: [...(en ? [cosa('pescadito', [x, y, z], { con: [0.85], r: [0, -1.05, mezcla(1.1, -1.2, v)] })] : []), ...(k > 0 && k < 1 ? [cosa('salpica', [41, 0.02, 99.6], { con: [k, 0.8] })] : [])] };
  },
  // 10:00. La escuela: a ver cuánto creció el chiquitín.
  escuela: (t) => ({ horas: ['dia'], altitud: 0.05, p: [13.2, 9.8, 99], o: [15, 8.6, 77], fov: 23, osos: [
    uno('chiquitin', ABAJO, [13.35, 6.69, 79.1], 0.06, { pose: { cielo: 0.15 }, manos: ['junta', 'junta'] }),
    uno('guia', ABAJO, [15.1, 6.78, 79], -0.3, { manos: ['senala', null], da: [[0, cosa('lapizTres')]], pose: { baja: 0.25, gira: -0.3 } }),
    uno('camisita', ABAJO, [18.3, null, 79.9], -0.5, { manos: [null, 'asombra'], pose: { brinca: 0.12 } }),
  ], cosas: [] }),
  // 11:30. Las cartas, en la calle de atrás: el de la camisita toca la puerta y el guía carga lo que pesa.
  cartero: (t) => ({ horas: ['dia'], altitud: 0.05, sin: ['cartero'], extra: { tala: [[-47.6, 80, 4.2]] }, p: [-51.4, 9.6, 86.4], o: [-43.9, 3.3, 70.4], fov: 29, osos: [
    uno('camisita', ABAJO, [-44.4, null, 70.9], 2.8, { manos: [null, 'senala'], pose: { brinca: 0.15 + 0.1 * abs(sin(t * 4)) } }),
    uno('guia', ABAJO, [-41.4, null, 72], -0.4, { manos: ['caja', 'caja'], da: [[1, cosa('caja', undefined, { con: ['#c98d4b', '#fff1dc'] })]], pose: { gira: -0.3 } }),
    uno('chiquitin', ABAJO, [-38.8, null, 73.2], -0.55, { pose: { saluda: 1, brazo: 0 } }),
    { quien: 'cartero', alto: 3.55, p: [-47.9, null, 72.2], ry: 0.25, fase: 2, pose: { saluda: 1, brazo: -1 } },
  ], cosas: [] }),
  comen: (t) => VOLCAN.comen(t),
  siesta: (t) => SIESTA(t),
  // 15:00. El gato, encima del mural; ellos lo buscan por todos lados menos arriba.
  gato: (t) => ({ horas: ['dia'], altitud: 0.05, p: [24.6, 10.6, 95], o: [23.6, 8.9, 71], fov: 24, osos: [
    uno('guia', ABAJO, [20.2, null, 74.4], 0.5, { manos: [null, 'asombra'], pose: { gira: 0.3 } }),
    uno('camisita', ABAJO, [23.6, null, 72.6], 3.3, { pose: { baja: 1 }, manos: ['agarra', 'agarra'], rx: 0.12 }),
    uno('chiquitin', ABAJO, [26.2, null, 73.4], -0.4, { manos: ['senala', 'boca'], pose: { cielo: 0.6 } }),
  ], cosas: [cosa('animal', [24.6, 9.95, 70], { con: ['gato', { alto: 1.7 }], r: [0, -0.1, 0] })] }),
  // 17:20. La playa: el sol se va detrás del lago.
  atardecer: (t) => ({ horas: ['tarde'], altitud: 0.05, p: [-56.6, 5.7, -55.2], o: [-67, 5, -61.8], fov: 36, osos: [
    sentado('guia', ABAJO, [-66.5, 3.1, -59.6], PI + 1, { pose: { ladea: 0.04 }, manos: ['sube', 'sube'] }),
    uno('chiquitin', ABAJO, [-66.45, 3.1 + 3.5 * (HOMBROS - 0.115), -59.8], PI + 1, { pose: { monta: 1, ladea: 0.14 } }),
    sentado('camisita', ABAJO, [-65.5, 2.88, -61.5], PI + 1.02, { pose: { ladea: 0.12, cielo: 0.2 } }),
  ], cosas: [cosa('mantaTres', [-66, 2.86, -60.5], { con: [4.4, 2.2], r: [0, 1.02, -0.06] })] }),
  // 19:30. El cuento, en la nieve, con el farol.
  cuento: (t) => ({ horas: ['noche'], altitud: 0.05, p: [21, 48.4, 40], o: [22.4, 46, 9], fov: 26, osos: [
    sentado('guia', ARRIBA, [21.4, NIDO + 0.3, 13], 0.02, { manos: ['libroA', 'libroB'], junto: [cosa('libroGrande', [0, 40, 40], { r: [0.62, 0, 0], con: [0.95] })], pose: { baja: 0.7 } }),
    sentado('camisita', ARRIBA, [18.5, NIDO + 0.1, 14], 0.35, { manos: ['senala', null], pose: { cielo: 0.3, gira: 0.2 } }),
    sentado('chiquitin', ARRIBA, [24.3, NIDO + 0.13, 14.2], -0.1, { pose: { duerme: 1, ladea: 0.4 }, manos: ['panza', 'panza'], rz: 0.2 }),
  ], cosas: [ALERO, GRADAS, CERRADA, cosa('mantaTres', [21.4, NIDO, 14.4], { con: [8.6, 3.6] })] }),
  vacia: (t) => ({ horas: ['dia'], altitud: 0.05, p: [21.6, 48.6, 40], o: [22.2, 45.2, 9], fov: 27, osos: [], cosas: [ALERO, GRADAS, CERRADA, cosa('mantaTres', [21.8, NIDO, 14.6], { con: [7.4, 3.2] }), cosa('tablita', [18.6, NIDO, 11.8], { r: [0, 0.12, 0], con: [[[-0.7, -0.62], [0.1, -0.1], [0.5, 0.3]], '#aab8c6'] }), cosa('tazasTres', [21.6, NIDO + 0.08, 14.6]), cosa('osoDeNieve', [21.7, NIDO, 10.6], { con: [1.15], r: [0, -0.2, 0] })] }),
};
export const GUION = { volcan: VOLCAN, reino: REINO, hoy: HOY };
/** Lo que solo sale como tira. */
const TIRAS = { volcan: { atajo: ATAJO }, reino: {}, hoy: { atajo: ATAJO_HOY } };
/** En qué segundo se toma la foto de las que se mueven. */
const MOMENTO = { ronda: 3.7, pesca: 1.05, pozas: 1 };
/** De una escena a su toma. */
/** La sombra de los pies de cada uno de los tres, si está parado: en el suelo aunque brinque o vaya cayendo (`piso`). */
const sombras = (osos) => osos.filter((q) => Object.values(CUERPO).includes(q.quien) && !q.pose?.monta && !q.pose?.sienta && !q.pose?.duerme && q.piso !== false).map((q) => { const [x, y, z] = q.p, r = q.alto * 0.31; return y === null ? cosa('sombraDePies', [x, null, z], { con: [r, x, z] }) : cosa('sombraDePies', [x, q.piso ?? y, z], { con: [r] }); });
const toma = (nombre, { osos, cosas, horas, p, o, fov, altitud = 0.62, milpa, sin: otros = [], extra = {} }, t, an = 1600, al = 900) => ({ nombre, an, al, dia: milpa ? { temporada: { milpa: 'tapisca', brote: 1, faena: '', azacuanes: '' } } : {}, foto: { t: 5 + t, horas, altitud, p, o, fov, reparto: { sin: [...SIN, ...otros], ...extra, osos: osos.map((x) => ({ t: 5 + t, ...x })), cosas: [...cosas, ...sombras(osos)] } } });
if (process.argv[1]?.endsWith('guion-hermanos.mjs')) {
  const [, , mapa, cual, tiempos] = process.argv, E = GUION[mapa], T = { ...E, ...TIRAS[mapa] };
  const L = cual ? (tiempos ?? '0').split(',').flatMap((t) => cual.split(',').map((c) => toma(tiempos ? `${c}-${t}` : c, T[c](Number(t)), Number(t)))) : Object.entries(E).map(([n, f]) => toma(n, f(MOMENTO[n] ?? 0), MOMENTO[n] ?? 0));
  console.log(JSON.stringify(L));
}

// Los tres hermanos en la ceiba, en tomas para bocetos.mjs: `node guion-hermanos-ceiba.mjs > tomas/hermanos-ceiba.json`; con un nombre y tiempos, una tira: `node guion-hermanos-ceiba.mjs algodon 0,0.4,0.8`.
// Se fotografían con el vestido `h-ceiba`. Las horas, las tallas y los gestos son los de guion-hermanos.mjs; aquí solo cambian los lugares, la escena propia y el atajo.
import { ABAJO, ARRIBA, GUION } from './guion-hermanos.mjs';

const { sin, cos, PI, max, min } = Math, paso = (a, b, x) => { const k = min(1, max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); }, mezcla = (a, b, k) => a + (b - a) * k, tope = (x) => min(1, max(0, x));
const CUERPO = { guia: 'guiaPie', camisita: 'camisitaPie', chiquitin: 'andariego' }, SIN = Object.keys(CUERPO), HOMBROS = 0.615;
const uno = (quien, talla, p, ry, o = {}) => ({ quien: CUERPO[quien], alto: talla[quien], p, ry, fase: { guia: 0.4, camisita: 1.8, chiquitin: 3.1 }[quien], ...o });
const sentado = (quien, talla, [x, y, z], ry, o = {}) => uno(quien, talla, [x, y - 0.115 * talla[quien], z], ry, { ...o, pose: { sienta: 1, ...o.pose } });
const cosa = (que, p, o = {}) => ({ que, p, ...o });

/** Su rama: el piso, a 45 metros. `NUDO`: la puerta alta del atajo, donde la rama sale del tronco. `ROJA`: la puerta del pie del hueco, por donde salen. */
const RAMA = 45.02, NUDO = [5, 43.8, -2.4, -0.62], ROJA = [33.4, 15.2, -6.615, -0.79];
const NUDO_ = cosa('nudoHueco', NUDO.slice(0, 3), { con: [0.78], r: [0, NUDO[3], 0] }), NUDO_ABIERTO = cosa('nudoHueco', NUDO.slice(0, 3), { con: [0.78, 1], r: [0, NUDO[3], 0] }), MANTA = cosa('mantaTres', [-3, RAMA, 1.6], { con: [6.2, 3.4] });
/** Por dónde baja la cuerda del algodón (montes/ceiba-pueblo.js: CUERDA), y dónde va su canasto número `i` a los `t` segundos. */
const CUERDA = (t, b = 7.85) => [mezcla(-20, -21.9, t), mezcla(25.2, b, t) - 6 * t * (1 - t), mezcla(11.25, 78.4, t)];

const CEIBA = {
  // 5:45. Amanece en la rama. El chiquitín no se quiere levantar.
  despiertan: (t) => ({ horas: ['amanecer'], p: [-7, 49.5, 36], o: [-1.6, 48.1, 0], fov: 27, osos: [
    uno('guia', ARRIBA, [-0.7, RAMA, -0.9], 0.06, { pose: { saluda: 1, brazo: 0, cielo: 0.4 } }),
    uno('camisita', ARRIBA, [-5.6, RAMA, -0.5], -0.1, { pose: { brinca: 0.38 }, manos: ['alas', 'alas'] }),
    uno('chiquitin', ARRIBA, [-1.1, RAMA + 0.27 * 4.5, 1.9], 0, { rx: 0, rz: PI / 2 - 0.04, pose: { duerme: 1 }, manos: ['junta', 'junta'] }),
  ], cosas: [NUDO_, MANTA, cosa('almohada', [-4.6, RAMA + 0.02, 1.9]), cosa('cobijaTres', [-2, RAMA, 2.03], { con: [0.56 * 4.5, 0.36 * 4.5] })] }),
  // 7:30. Bajan a saludar a «Tú»: a 5 y a 10 metros delante, en la rampa.
  saludan: (t) => ({ horas: ['dia'], altitud: 0.35, p: [3.4, 22.2, 46], o: [11.4, 20.4, 11], fov: 30, osos: [
    uno('camisita', ARRIBA, [12.3, 17.92, 12], -0.8, { pose: { saluda: 1, brazo: 1 } }),
    uno('guia', ARRIBA, [17.7, 18.3, 11.5], -0.7, { manos: ['sube', 'sube'] }),
    uno('chiquitin', ARRIBA, [17.75, 18.3 + 6.7 * HOMBROS, 11.4], -0.7, { pose: { monta: 1, saluda: 1, brazo: 1 } }),
  ], cosas: [] }),
  // 8:30. La casa del algodón, la escena de aquí: el de la camisita avienta algodón, el guía busca al chiquitín… y el chiquitín sale del canasto.
  algodon: (t) => {
    const s = paso(0.9, 1.25, t), rebota = t > 1.25 ? 0.12 * Math.exp(-(t - 1.25) * 3) * sin((t - 1.25) * 14) : 0, C = [-11.1, 12.9], vuela = [], B = [];
    for (let i = 0; i < 8; i++) { const u = tope((t - 0.9 - i * 0.02) / 1.7), a = i * 0.785 + 0.3; if (u > 0 && u < 1) vuela.push([C[0] + sin(a) * 2 * u, 23.7 + 3 * 4 * u * (1 - u) * (0.7 + (i % 3) * 0.2) - 1.5 * u, C[1] + cos(a) * 1.3 * u, 0.4 + (i % 3) * 0.1, i]); }
    if (s > 0) for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.2; B.push([C[0] + sin(a) * 0.98, 23.54 + (i % 3) * 0.05, C[1] + cos(a) * 0.98, 0.62, i]); } // lo que quedó en la orilla
    return { horas: ['dia'], p: [-11, 26.6, 36], o: [-12.2, 24.3, 11], fov: 22, osos: [
      uno('chiquitin', ABAJO, [C[0], mezcla(21.72, 22.75, s) + rebota, C[1] - 0.1], -0.1, { pose: { cielo: 0.15 * s }, manos: ['sube', 'sube'] }), // escondido, con los brazos arriba, dentro del algodón
      uno('camisita', ABAJO, [-8.7, 22.1 + 0.25 * s, 12.6], mezcla(-0.05, -0.6, s), { manos: s > 0.4 ? ['asombra', 'abre'] : ['asombra', null], pose: { brinca: 0.3 * s, gira: 0.35 * sin(t * 2.4) * (1 - s) } }),
      uno('guia', ABAJO, [-15.1, 22.06, 13], 0.15 + 0.35 * s, { manos: ['cuna', 'cuna'], da: [[1, cosa('canastoEnBrazos', undefined, { con: [11], p: [-10.5, -9, 4] })]], pose: { gira: 0.4 * s - 0.3 * (1 - s) } }),
    ], cosas: [...(vuela.length ? [cosa('motasAlAire', [0, 0, 0], { con: [vuela] })] : []), ...(B.length ? [cosa('motasAlAire', [0, 0, 0], { con: [B] })] : [])] };
  },
  // 10:00. El patio del añil: cada uno deja su huella en un lienzo. La del chiquitín queda arriba de todas, porque lo cargan.
  anil: (t) => { const c = [-33.2, 0.42, 120]; return { horas: ['dia'], sin: ['cartero', 'globero', 'osezno', 'abuela', 'maestra', 'osezna'], p: [-34.6, 5.4, 138], o: [-35, 2.9, 119], fov: 27, osos: [
    uno('camisita', ABAJO, [-36.7, null, 121.2], 0.55, { manos: [null, 'senala'], pose: { brinca: 0.12 } }),
    uno('guia', ABAJO, [-30.4, null, 120.9], -0.9, { manos: ['sube', 'sube'] }),
    uno('chiquitin', ABAJO, [-30.4, 0.42 + 3.5 * HOMBROS, 120.8], -0.9, { pose: { monta: 1, saluda: 1, brazo: -1 } }),
  ], cosas: [cosa('lienzoDeHuellas', c, { con: [[[-0.75, 2.3, 0.62, '#d9553b', 0.12], [0.35, 1.9, 0.78, '#26428c', -0.1], ...(t > 0.4 ? [[1.1, 3.9, 0.46, '#4f8fd6', -0.2]] : [])]] })] }; },
  // 11:30, 12:15 y 13:30. Las cartas, la comida y la siesta: las mismas de los otros mapas.
  cartero: (t) => GUION.hoy.cartero(t), comen: (t) => GUION.hoy.comen(t), siesta: (t) => GUION.hoy.siesta(t),
  // 15:00. El gato: va en el canasto del algodón, por encima de ellos.
  gato: (t) => { const [x, y, z] = CUERDA(((5 + t) / 46 + 0.8) % 1); return { horas: ['dia'], altitud: 0.62, p: [-6, 5.4, 95], o: [-17.6, 5.1, 74], fov: 33, osos: [
    uno('guia', ABAJO, [-19.4, null, 77.2], 0.5, { manos: ['asombra', null], pose: { gira: 0.5 } }),
    uno('camisita', ABAJO, [-16.2, null, 75.2], 2.7, { manos: ['abre', 'abre'], pose: { baja: 0.8 } }),
    uno('chiquitin', ABAJO, [-12.6, null, 78.4], 0.35, { manos: ['boca', 'senala'], pose: { baja: 0.1 } }),
  ], cosas: [cosa('animal', [x, y - 0.95, z], { con: ['gato', { alto: 1.6 }], r: [0, 0.6, 0] })] }; },
  // 17:20. Desde la casa del algodón suben por el lomo de la raíz y se sientan en dos hongos, a ver cómo el sol se va detrás del lago. El chiquitín lo señala; la camisita voltea a verlo a él.
  atardecer: (t) => ({ horas: ['tarde'], altitud: 0.3, p: [-7.7, 32.2, 16.5], o: [-4.1, 31.35, 4.5], fov: 29.5, osos: [
    sentado('guia', ABAJO, [-1.4, 30, 4.6], PI + 0.12, { pose: { patalea: 0.4, ladea: 0.04, gira: 0.35 }, manos: ['sube', 'sube'] }),
    uno('chiquitin', ABAJO, [-1.4, 30 + 3.5 * (HOMBROS - 0.115), 4.65], PI + 0.02, { manos: [null, 'senala'], pose: { monta: 1, ladea: 0.1 } }),
    sentado('camisita', ABAJO, [-4.4, 29.05, 4.7], PI - 1.15, { pose: { patalea: 1, ladea: 0.08, gira: -0.7, cielo: 0.25 } }),
  ], cosas: [cosa('hongoDeSentarse', [-1.4, 30, 4.6], { con: [1.12, 0.85, 0] }), cosa('hongoDeSentarse', [-4.4, 29.05, 4.7], { con: [0.95, 0.75, 1] })] }),
  // 19:30. El cuento, en su rama.
  cuento: (t) => ({ horas: ['noche'], altitud: 0.3, p: [-7, 49, 36], o: [-1.8, 47.7, 0], fov: 26, osos: [
    sentado('guia', ARRIBA, [-3, RAMA + 0.28, 0], 0, { manos: ['libroA', 'libroB'], junto: [cosa('libroGrande', [0, 40, 40], { r: [0.62, 0, 0], con: [0.95] })], pose: { baja: 0.7 } }),
    sentado('camisita', ARRIBA, [-5.9, RAMA + 0.1, 1.4], 0.35, { manos: ['senala', null], pose: { cielo: 0.3, gira: 0.2 } }),
    sentado('chiquitin', ARRIBA, [-0.3, RAMA + 0.1, 1.5], -0.1, { pose: { duerme: 1, ladea: 0.4 }, manos: ['panza', 'panza'], rz: 0.2 }),
  ], cosas: [NUDO_, MANTA] }),
  // Mientras andan abajo.
  vacia: (t) => ({ horas: ['dia'], altitud: 0.3, p: [-7, 49.5, 36], o: [-1.6, 47.8, 0], fov: 27, osos: [], cosas: [NUDO_, MANTA, cosa('tablitaDeCeiba', [-3.6, RAMA, -0.6], { r: [0, -0.06, 0], con: [[[-0.72, -0.5], [-0.12, -0.12], [0.72, 0.62]]] }), cosa('tazasTres', [-3, RAMA + 0.08, 1.8]), cosa('animal', [-5, RAMA + 4.95, -0.5], { con: ['torogoz', { alto: 1.7 }], r: [0, 0.5, 0] })] }),
};
/** El atajo: se dejan ir por el nudo de su rama, por dentro del tronco, y salen por la puerta roja, ya de la talla de los vecinos. */
const en = ([x, y, z, ry], de, lado = 0) => [x + sin(ry) * de + cos(ry) * lado, y, z + cos(ry) * de - sin(ry) * lado];
const ATAJO = (t) => {
  const alta = t < 3.6, L = alta ? ARRIBA : ABAJO, osos = [];
  if (alta) {
    const entra = (quien, a, dura, lejos, lado, o = {}) => { const k = tope((t - a) / dura), q = paso(0, 1, k), s = paso(0.42, 0.62, q); if (k >= 1) return; const p = en(NUDO, mezcla(lejos, -2.6, q), mezcla(lado, 0, paso(0, 0.42, q))); osos.push(uno(quien, L, [p[0], RAMA + 0.3 * s - 0.115 * L[quien] * s - 0.36 * L[quien] * paso(0.66, 1, q), p[2]], mezcla(o.mira ?? 0.2, NUDO[3] + PI, paso(0, 0.36, q)), { rx: -0.16 * s, ...(k <= 0 && o.manos ? { manos: o.manos } : {}), pose: { anda: k > 0 ? 1 - s : 0, zanco: t * (o.paso ?? 1.7), sienta: s, ...(s > 0 || (k <= 0 && !o.manos) ? { saluda: k > 0 ? s : 1, brazo: 0 } : {}) } })); };
    entra('camisita', 0.1, 1.1, 4.1, -1.7, { paso: 2.4 }); entra('chiquitin', 1.1, 1.2, 6.8, -2.8); entra('guia', 2.2, 1.4, 6.5, -6.4, { manos: [null, 'senala'], paso: 1.1 });
  } else {
    // La puerta da a la grama de atrás de la pila: salen deslizándose, se levantan y dejan libre el paso al que sigue.
    const [ax, , az] = en(ROJA, 1.1), [bx, , bz] = en(ROJA, 4.3), A = [ax, 13.4, az], B = [bx, 13.52, bz], sale = (quien, t0, [fx, fy, fz], o) => {
      const c = paso(t0, t0 + 0.7, t), f = paso(t0 + 0.65, t0 + 1, t), w = paso(t0 + 1, t0 + 1.9, t); if (c <= 0) return;
      const rumbo = Math.atan2(fx - B[0], fz - B[2]), va = w > 0 && w < 1, h = c < 1 ? 0.3 * sin(PI * c) : 0;
      osos.push(uno(quien, L, [mezcla(mezcla(A[0], B[0], c), fx, w), mezcla(mezcla(A[1], B[1], c) - 0.115 * L[quien] * (1 - f) + h, fy, w), mezcla(mezcla(A[2], B[2], c), fz, w)], w > 0 ? mezcla(rumbo * paso(0, 0.2, w), o.mira, paso(0.75, 1, w)) : mezcla(ROJA[3], 0, f), { rx: -0.2 * (1 - f), pose: { sienta: 1 - f, anda: va ? 1 : 0, zanco: t * o.paso, ...(f < 0.5 || (w === 1 && o.saluda) ? { saluda: 1, brazo: 0 } : {}) }, ...(w === 1 && o.manos ? { manos: o.manos } : {}) }));
    };
    sale('camisita', 3.7, [27.3, 13.52, -2.2], { mira: 0.45, paso: 2.2, manos: [null, 'recibe'] }); sale('chiquitin', 4.8, [33, 13.5, -1.5], { mira: -0.25, paso: 2, saluda: 1 }); sale('guia', 6.85, [30.2, 13.52, -2.4], { mira: 0, paso: 1.4, manos: ['recibe', null] });
  }
  return { horas: ['dia'], altitud: 0.3, p: alta ? [-7, 49.5, 36] : [27.6, 18.2, 19], o: alta ? [-0.4, 47.9, 0] : [30.6, 15.2, -3], fov: alta ? 28 : 24.5, osos, cosas: [NUDO_ABIERTO, MANTA, cosa('puertaRojaAbierta', ROJA.slice(0, 3), { r: [0, ROJA[3], 0] })] };
};
const MOMENTO = { algodon: 1.7, anil: 1 }, TIRAS = { ...CEIBA, atajo: ATAJO };
const sombras = (osos) => osos.filter((q) => Object.values(CUERPO).includes(q.quien) && !q.pose?.monta && !q.pose?.sienta && !q.pose?.duerme && q.piso !== false).map((q) => { const [x, y, z] = q.p, r = q.alto * 0.31; return y === null ? cosa('sombraDePies', [x, null, z], { con: [r, x, z] }) : cosa('sombraDePies', [x, q.piso ?? y, z], { con: [r] }); });
const toma = (nombre, { osos, cosas, horas, p, o, fov, altitud = 0.62, sin: otros = [], extra = {} }, t, an = 1600, al = 900) => ({ nombre, an, al, dia: {}, foto: { t: 5 + t, horas, altitud, p, o, fov, reparto: { sin: [...SIN, ...otros], ...extra, osos: osos.map((x) => ({ t: 5 + t, ...x })), cosas: [...cosas, ...sombras(osos)] } } });
const [, , cual, tiempos] = process.argv;
console.log(JSON.stringify(cual ? cual.split(',').flatMap((c) => (tiempos ?? String(MOMENTO[c] ?? 0)).split(',').map((t) => toma(tiempos ? `${c}-${t}` : c, TIRAS[c](Number(t)), Number(t)))) : Object.entries(CEIBA).map(([n, f]) => toma(n, f(MOMENTO[n] ?? 0), MOMENTO[n] ?? 0))));

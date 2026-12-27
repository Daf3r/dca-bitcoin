// Los tres hermanos en la ola, en tomas para bocetos.mjs: `node guion-hermanos-ola.mjs > tomas/hermanos-ola.json`; con un nombre y tiempos, una tira: `node guion-hermanos-ola.mjs lomo 1,3,5`.
// Se fotografían con el vestido `h-ola`. Las horas, las tallas y los gestos son los de guion-hermanos.mjs; aquí solo cambian los lugares, la escena propia (bajar por el lomo) y el atajo.
import { ABAJO, ARRIBA, GUION } from './guion-hermanos.mjs';

const { abs, sin, cos, PI, max, min, floor, hypot } = Math, paso = (a, b, x) => { const k = min(1, max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); }, mezcla = (a, b, k) => a + (b - a) * k, tope = (x) => min(1, max(0, x));
const CUERPO = { guia: 'guiaPie', camisita: 'camisitaPie', chiquitin: 'andariego' }, SIN = Object.keys(CUERPO), HOMBROS = 0.615;
const uno = (quien, talla, p, ry, o = {}) => ({ quien: CUERPO[quien], alto: talla[quien], p, ry, fase: { guia: 0.4, camisita: 1.8, chiquitin: 3.1 }[quien], ...o });
const sentado = (quien, talla, [x, y, z], ry, o = {}) => uno(quien, talla, [x, y - 0.115 * talla[quien], z], ry, { ...o, pose: { sienta: 1, ...o.pose } });
const cosa = (que, p, o = {}) => ({ que, p, ...o });

/** Su barca: el piso de la cubierta, a 55 metros. Las dos escotillas: la de la proa del barco, por donde entran grandes, y la de la popa, por donde salen ya de la talla de los vecinos. [x, y, z, giro, tamaño] */
const BARCA = 55.41, PROA = [49.6, 57.3, -1.7, 0.42, 0.67], POPA = [36.4, 58.25, -3.3, -0.42, 0.62];
const puerta = ([x, y, z, ry, k], abierta = 0) => cosa('escotilla', [x, y, z], { con: [k, abierta], r: [0, ry, 0] }), LENGUA_ = () => cosa('lengua', [0, 0, 0], { con: [[24, 26].map((z) => { const k = 1 - tope((z + 2) / 37) ** 1.3; return [6 + 26.6 * k, z < 26 ? 29.15 : 26.45, z]; }).concat(LENGUA)] }), LAS_DOS = [], MANTA = cosa('mantaTres', [57.6, BARCA, -2.7], { con: [6.2, 3.4] });
const en = ([x, , z, ry], de, lado = 0) => [x + sin(ry) * de + cos(ry) * lado, z + cos(ry) * de - sin(ry) * lado];

/** El lomo: por dónde baja la cinta de nieve de la cresta, medida con rayos. A cada `z` entera, desde -4, su alto. */
const ALTO = [58.6, 58.6, 58.6, 58.3, 57.6, 56.9, 56.1, 55.2, 54.2, 53.4, 52.4, 51.4, 50.2, 49.1, 48, 46.8, 45.6, 44.3, 43.2, 42.1, 40.8, 39.3, 37.9, 36.7, 35.5, 34, 32.5, 31.1, 29.7, 28.2, 26.6, 25.1, 23.6, 22.1, 20.5, 18.8, 17.2, 15.7, 14.5, 14.3, 14.3];
for (let v = 0; v < 2; v++) ALTO.splice(0, ALTO.length, ...ALTO.map((a, i) => (ALTO[max(0, i - 1)] + 2 * a + ALTO[min(ALTO.length - 1, i + 1)]) / 4));
/** El recorrido: la cinta hasta z 27 y, de ahí, la lengua de nieve que la desvía de la pasarela y la acuesta sobre el hielo. Se anda por metros (`m`), no por z. */
const LENGUA = [[11.65, 22.2, 28.9], [10.75, 19.75, 30.6], [10.35, 17.85, 32.4], [10.6, 16.35, 34.6], [11.5, 15.2, 37], [12.9, 14.42, 39.6], [14.7, 14.33, 42.2], [16.7, 14.3, 44.8]];
const PASA = [...Array.from({ length: 31 }, (_, i) => { const z = i - 4, k = z > -2 ? 1 - tope((z + 2) / 37) ** 1.3 : 1; return [6 + 26.6 * k, ALTO[i], z]; }), ...LENGUA];
LAS_DOS.push(puerta(PROA), puerta(POPA), LENGUA_());
const FINO = []; for (let i = 0; i < PASA.length - 1; i++) for (let k = 0; k < 8; k++) { const [a, b, c, d] = [i - 1, i, i + 1, i + 2].map((q) => PASA[min(PASA.length - 1, max(0, q))]), u = k / 8; FINO.push([0, 1, 2].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * u + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * u * u + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * u * u * u))); }
const METROS = FINO.reduce((l, q, i) => [...l, i ? l[i - 1] + hypot(q[0] - FINO[i - 1][0], q[1] - FINO[i - 1][1], q[2] - FINO[i - 1][2]) : 0], []), LARGO = METROS.at(-1);
const por = (m) => { let i = 1; while (i < METROS.length - 1 && METROS[i] < m) i++; const k = tope((m - METROS[i - 1]) / (METROS[i] - METROS[i - 1])); return [0, 1, 2].map((e) => mezcla(FINO[i - 1][e], FINO[i][e], k)); };
/** El botecito cuando lleva `m` metros: va apoyado en los dos extremos de los patines. `dentro`: un punto suyo, en el mundo. */
const bote = (m, brinco = 0, cabeceo = 0) => { const a = por(m - 2.2), b = por(m + 2.2), c = por(m), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ry = Math.atan2(d[0], d[2]), rx = -Math.atan2(d[1], hypot(d[0], d[2])) + cabeceo, p = [(a[0] + b[0] + 2 * c[0]) / 4, max((a[1] + b[1]) / 2, c[1]) - 0.03 + brinco, (a[2] + b[2] + 2 * c[2]) / 4]; return { p, ry, rx, dentro: ([x, y, q]) => { const Y = y * cos(rx) - q * sin(rx), Z = y * sin(rx) + q * cos(rx); return [p[0] + x * cos(ry) + Z * sin(ry), p[1] + Y, p[2] - x * sin(ry) + Z * cos(ry)]; } }; };
/** El giro de una cosa, que se da en orden XYZ, para que quede como el de un oso, que gira primero y luego se inclina. */
const giro = (rx, ry) => { const c = cos(ry), s = sin(ry), C = cos(rx), Z = sin(rx); return [Math.atan2(Z, c * C), Math.asin(s * C), Math.atan2(-s * Z, c)]; };
const BANCOS = { guia: [0, 0.94, -2.15], camisita: [0, 0.94, -0.2], chiquitin: [0, 0.94, 1.55] };
/** Sentado en su banco: se inclina con el bote, un poco menos que él. `atras`: cuánto se echa para atrás. */
const enBanco = (quien, B, atras, o = {}) => { const h = 0.115 * ABAJO[quien], [x, y, z] = BANCOS[quien], rx = B.rx - atras, q = B.dentro([x, y, z]); return uno(quien, ABAJO, [q[0] - h * sin(rx) * sin(B.ry), q[1] - h * cos(rx), q[2] - h * sin(rx) * cos(B.ry)], B.ry, { ...o, rx, pose: { sienta: 1, ...o.pose } }); };
const SALE = 3.2, FRENA = LARGO - 4.4, T0 = 0.9, DURA = 7.6;
/** Por dónde va a los `t` segundos: arranca despacio, agarra vuelo en la cinta y se frena solo en el hielo. */
const va = (t) => { const k = tope((t - T0) / DURA), a = 0.62; return SALE + (FRENA - SALE) * (k < a ? (k / a) ** 1.7 * 0.6936 : 1 - 0.3064 * ((1 - k) / (1 - a)) ** 1.565); };
const ritmo = (t) => (va(t + 0.05) - va(t - 0.05)) / 0.1;
const polvo = (t) => { const l = []; for (let i = 0; i < 40; i++) { const a = ((i * 0.618) % 1) * 0.62, v = tope(ritmo(t - a) / 11); if (v < 0.12) continue; const s = i % 2 ? 1 : -1, q = bote(va(t - a)).dentro([s * (0.95 + a * (2.4 + (i % 5) * 0.5) * v), 0.1, -2.6 + (i % 7) * 0.5]); l.push([q[0], q[1] + (3.6 * a - 5.6 * a * a) * (0.55 + (i % 4) * 0.22) * v + 0.1, q[2], (0.16 + (i % 3) * 0.06) * (0.4 + v * 0.7) * (1 - a * 0.7)]); } return l; };
const surco = (t) => { const m = va(t), P = []; for (let q = SALE - 1.5; q < m - 1.5; q += 1.2) P.push(por(q)); return P; };
const LOS_DEL_BOTE = (t) => { const m = va(t), v = tope(ritmo(t) / 9), fin = paso(T0 + DURA - 0.5, T0 + DURA + 0.1, t), D = bote(m, 0.045 * abs(sin(m * 0.9)) * v, 0.02 * sin(m * 0.9 + 1) * v), echa = v * max(0, D.rx) * 0.55, grita = paso(0.25, 0.6, v) * (1 - fin);
  return { D, osos: [
    enBanco('guia', D, echa, { manos: [fin > 0.5 ? 'sube' : 'reposa', fin > 0.5 ? 'sube' : 'reposa'], pose: { cielo: 0.2 * v } }),
    enBanco('camisita', D, echa * 0.92, { manos: grita > 0.4 ? ['alas', 'alas'] : fin > 0.5 ? ['junta', 'junta'] : ['reposa', 'reposa'], pose: { cielo: 0.25 * v } }),
    enBanco('chiquitin', D, echa * 0.85, { manos: grita > 0.3 || fin > 0.5 ? ['sube', 'sube'] : [null, 'senala'], pose: { cielo: 0.3 * v } }),
  ], cosas: [cosa('botecito', D.p, { r: giro(D.rx, D.ry) }), cosa('surcos', [0, 0, 0], { con: [surco(t)] }), cosa('polvoDeNieve', [0, 0, 0], { con: [polvo(t)] })] }; };

const OLA = {
  // 5:45. Amanece en su barca. El chiquitín no se quiere levantar.
  despiertan: (t) => ({ horas: ['amanecer'], p: [52.6, 61, 31], o: [57.3, 58.4, -2.6], fov: 26.5, osos: [
    uno('guia', ARRIBA, [59.5, BARCA, -3.9], -0.06, { pose: { saluda: 1, brazo: 0, cielo: 0.4 } }),
    uno('camisita', ARRIBA, [54.75, BARCA, -3.2], -0.05, { pose: { brinca: 0.38 }, manos: ['alas', 'alas'] }),
    uno('chiquitin', ARRIBA, [60.4, BARCA + 0.27 * 4.5, -1.35], 0, { rx: 0, rz: PI / 2 - 0.04, pose: { duerme: 1 }, manos: ['junta', 'junta'] }),
  ], cosas: [...LAS_DOS, MANTA, cosa('almohada', [56.9, BARCA + 0.02, -1.35]), cosa('cobijaTres', [59.5, BARCA, -1.22], { con: [0.56 * 4.5, 0.36 * 4.5] })] }),
  // 7:30. Bajan a saludar a «Tú»: a 5 y a 10 metros delante, en la pasarela.
  saludan: (t) => ({ horas: ['dia'], altitud: 0.35, p: [14.6, 21.4, 51.2], o: [4.6, 17.5, 39.8], fov: 46, osos: [
    uno('camisita', ARRIBA, [7.2, 14.07, 41.1], -0.25, { pose: { saluda: 1, brazo: 1 } }),
    uno('guia', ARRIBA, [5.9, 14.5, 34.3], -0.25, { manos: ['sube', 'sube'] }),
    uno('chiquitin', ARRIBA, [5.95, 14.5 + 6.7 * HOMBROS, 34.2], -0.25, { pose: { monta: 1, saluda: 1, brazo: 1 } }),
  ], cosas: LAS_DOS }),
  // 8:30. Bajar por el lomo, la escena de aquí: los tres en su botecito, por la cinta de nieve de la cresta.
  lomo: (t) => { const { osos, cosas, D } = LOS_DEL_BOTE(t), q = D.p, w = paso(T0 + 3.4, T0 + DURA - 0.6, t), a = 1 - paso(0.6, 3, t); return { horas: ['dia'], altitud: 0.25, p: [q[0] + mezcla(1.5 + 5 * a, 11.8, w), q[1] + mezcla(2.6 + 1.2 * a, 4.4, w), q[2] + mezcla(16.5, 4.8, w)], o: [q[0] + mezcla(0.3, 0, w), q[1] + 1.7, q[2] - 0.5], fov: 33, osos, cosas: [...cosas, ...LAS_DOS] }; },
  // 10:00. La foca y su cría: el chiquitín le da un pescadito a la cría; la foca y el de la camisita aplauden.
  foca: (t) => { const [x, z] = [-7.2, 106]; return { horas: ['dia'], sin: ['cartero', 'globero', 'osezno', 'osezna', 'maestra'], p: [x - 1.5, 5.6, z + 20], o: [x + 0.1, 2.3, z], fov: 28, osos: [
    uno('chiquitin', ABAJO, [x - 0.9, null, z + 1.5], 0.95, { manos: [null, 'recibe'], da: [[1, cosa('pescadito', undefined, { con: [11], p: [0, 8, 6] })]], pose: { baja: 0.5 } }),
    uno('camisita', ABAJO, [x - 3.7, null, z - 0.3], 0.5, { manos: ['junta', 'junta'], pose: { brinca: 0.25 } }),
    uno('guia', ABAJO, [x + 6.4, null, z - 0.6], -0.6, { manos: ['asombra', null], pose: { baja: 0.4 } }),
  ], cosas: [cosa('animal', [x + 1.6, null, z + 1.7], { con: ['foca', { alto: 1.25, cria: true }], r: [0, -0.95, 0] }), cosa('animal', [x + 3.7, null, z - 1.1], { con: ['foca', { alto: 2.3 }], r: [0, -0.5, 0] })] }; },
  // 11:30, 12:15 y 13:30. Las cartas, la comida y la siesta: las mismas de los otros mapas.
  cartero: (t) => GUION.hoy.cartero(t), comen: (t) => GUION.hoy.comen(t), siesta: (t) => GUION.hoy.siesta(t),
  // 15:00. El gato: está en la boca redonda del bote volteado, detrás de ellos.
  gato: (t) => ({ horas: ['dia'], altitud: 0.62, p: [-15.6, 5.6, 140.5], o: [-17.4, 2.5, 119], fov: 27, osos: [
    uno('guia', ABAJO, [-22.6, null, 120.4], 0.35, { manos: ['asombra', null], pose: { gira: -0.5 } }),
    uno('camisita', ABAJO, [-13.6, null, 119.6], 0.6, { manos: ['abre', 'abre'], pose: { baja: 0.6 } }),
    uno('chiquitin', ABAJO, [-16.3, null, 122.4], -0.5, { manos: ['boca', 'senala'], pose: { baja: 0.1 } }),
  ], cosas: [cosa('animal', [-18.75, 0.62, 119.55], { con: ['gato', { alto: 1.5 }], r: [0, 0.3, 0] })] }),
  // 17:20. En la verga del palo grande, a ver cómo el sol se va detrás del lago. El chiquitín lo señala; la camisita voltea a verlo a él.
  atardecer: (t) => ({ horas: ['tarde'], altitud: 0.3, p: [-4.4, 43.2, 18.5], o: [1.2, 42.3, 0.6], fov: 31, osos: [
    sentado('guia', ABAJO, [1.25, 41.0, 0.85], PI + 0.1, { pose: { patalea: 0.4, ladea: 0.05, gira: 0.3 } }),
    sentado('chiquitin', ABAJO, [-0.62, 41.08, 0.9], PI + 0.02, { manos: [null, 'senala'], pose: { patalea: 1, ladea: 0.1, cielo: 0.2 } }),
    sentado('camisita', ABAJO, [4.3, 41.36, 0.3], PI + 0.5, { pose: { patalea: 0.8, ladea: -0.06, gira: 0.6, cielo: 0.15 } }),
  ], cosas: LAS_DOS }),
  // 19:30. El cuento, en su barca.
  cuento: (t) => ({ horas: ['noche'], altitud: 0.3, p: [52.6, 60.6, 31], o: [57.4, 58.1, -2.6], fov: 25.5, osos: [
    sentado('guia', ARRIBA, [57.5, BARCA + 0.28, -3.2], 0, { manos: ['libroA', 'libroB'], junto: [cosa('libroGrande', [0, 40, 40], { r: [0.62, 0, 0], con: [0.95] })], pose: { baja: 0.7 } }),
    sentado('camisita', ARRIBA, [54.5, BARCA + 0.1, -1.9], 0.35, { manos: ['senala', null], pose: { cielo: 0.3, gira: 0.2 } }),
    sentado('chiquitin', ARRIBA, [60.3, BARCA + 0.1, -1.9], -0.1, { pose: { duerme: 1, ladea: 0.4 }, manos: ['panza', 'panza'], rz: 0.2 }),
  ], cosas: [...LAS_DOS, MANTA] }),
  // Mientras andan abajo.
  vacia: (t) => ({ horas: ['dia'], altitud: 0.3, p: [52.6, 61, 31], o: [57.3, 58.2, -2.6], fov: 26.5, osos: [], cosas: [...LAS_DOS, MANTA, cosa('tablitaDeOla', [57.2, BARCA, -4.2], { r: [0, -0.06, 0], con: [[[-0.72, 0.1], [-0.3, 0.62], [0.2, -0.62]]] }), cosa('tazasTres', [57.6, BARCA + 0.08, -2.4]), cosa('animal', [62.5, BARCA + 1.42, -2.2], { con: ['frailecillo', { alto: 1.5 }], r: [0, -0.7, 0] })] }),
};
/** El atajo, en una sola toma: entran grandes por la escotilla de la proa, corren por debajo del barco y salen por la de la popa, ya chicos; ahí espera el botecito. */
const PISO_ = [[46, 58.55], [48, 58.2], [49, 57.9], [50, 57.55], [51, 57.1], [52, 56.5], [53, 55.9], [54, BARCA], [70, BARCA]], enCresta = (x, z) => { let i = 0; while (i < PISO_.length - 2 && x > PISO_[i + 1][0]) i++; const [a, u] = PISO_[i], [b, v] = PISO_[i + 1]; return max(BARCA, mezcla(u, v, tope((x - a) / (b - a))) - 0.8 * max(0, z + 1) + 0.15 * tope(-1 - z)); };
const ATAJO = (t) => {
  const osos = [], B = bote(SALE), ESTAN = { camisita: [54.15, -1.85], chiquitin: [60.25, -1.75], guia: [57.45, -3.2] };
  const entra = (quien, a, dura) => { const k = tope((t - a) / dura), q = paso(0, 1, k); if (k >= 1) return; const [ax, az] = en(PROA, 3.6), [bx, bz] = en(PROA, -1.9), L = ARRIBA[quien], u = tope(q / 0.55), w = tope((q - 0.55) / 0.45), x = w > 0 ? mezcla(ax, bx, w) : mezcla(ESTAN[quien][0], ax, u), z = w > 0 ? mezcla(az, bz, w) : mezcla(ESTAN[quien][1], az, u), s = paso(0.5, 0.72, q), rumbo = Math.atan2(ax - ESTAN[quien][0], az - ESTAN[quien][1]);
    osos.push(uno(quien, ARRIBA, [x, mezcla(enCresta(x, z), PROA[1] + 0.15, w) - 0.115 * L * s - 0.3 * L * paso(0.74, 1, q), z], k <= 0 ? 0.05 : mezcla(rumbo, PROA[3] - PI, paso(0.42, 0.6, q)), { rx: -0.16 * s, pose: { anda: k > 0 ? 1 - s : 0, zanco: t * 1.8, sienta: s, ...(k <= 0 ? { saluda: 1, brazo: 0 } : {}) } })); };
  entra('camisita', 0.2, 1.7); entra('chiquitin', 1.1, 2.0); entra('guia', 2.2, 2.0);
  // Salen, ya de la talla de los vecinos, y se sube cada uno a su banco.
  const sale = (quien, a, o = {}) => { const k = (t - a) / 1.5; if (k <= 0) return; if (k >= 1) { osos.push(enBanco(quien, B, 0.1, { manos: o.manos, pose: o.pose })); return; } const [ax, az] = en(POPA, -0.6), [bx, bz] = en(POPA, 2.3), F = B.dentro(BANCOS[quien]), s = 1 - paso(0.2, 0.42, k), u = paso(0, 0.42, k), w = paso(0.4, 1, k), x = w > 0 ? mezcla(bx, F[0], w) : mezcla(ax, bx, u), z = w > 0 ? mezcla(bz, F[2], w) : mezcla(az, bz, u), salto = paso(0.62, 1, k), y = mezcla(mezcla(POPA[1] + 0.12, 58.35, u), F[1], salto) + 0.75 * sin(PI * salto), sn = max(s, paso(0.8, 1, k));
    osos.push(uno(quien, ABAJO, [x, y - 0.115 * ABAJO[quien] * sn, z], w > 0 ? mezcla(Math.atan2(F[0] - bx, F[2] - bz), B.ry, paso(0.6, 1, k)) : POPA[3], { rx: -0.18 * s, pose: { sienta: sn, anda: w > 0 && salto < 0.2 ? 1 : 0, zanco: t * 2.4 } })); };
  sale('chiquitin', 3.3, { manos: ['sube', 'sube'] }); sale('camisita', 2.2, { pose: { saluda: 1, brazo: 0 } }); sale('guia', 4.6, { manos: ['reposa', 'senala'] });
  return { horas: ['dia'], altitud: 0.3, p: [39.5, 67.5, 36], o: [44.6, 59.6, -3], fov: 38, osos, cosas: [puerta(PROA, 1), puerta(POPA, 1), LAS_DOS[2], cosa('botecito', B.p, { r: giro(B.rx, B.ry) })] };
};
const MOMENTO = { lomo: 4.4 }, TIRAS = { ...OLA, atajo: ATAJO };
const sombras = (osos) => osos.filter((q) => Object.values(CUERPO).includes(q.quien) && !q.pose?.monta && !q.pose?.sienta && !q.pose?.duerme && q.piso !== false).map((q) => { const [x, y, z] = q.p, r = q.alto * 0.31; return y === null ? cosa('sombraDePies', [x, null, z], { con: [r, x, z] }) : cosa('sombraDePies', [x, q.piso ?? y, z], { con: [r] }); });
const toma = (nombre, { osos, cosas, horas, p, o, fov, altitud = 0.62, sin: otros = [], extra = {} }, t, an = 1600, al = 900) => ({ nombre, an, al, dia: {}, foto: { t: 5 + t, horas, altitud, p, o, fov, reparto: { sin: [...SIN, ...otros], ...extra, osos: osos.map((x) => ({ t: 5 + t, ...x })), cosas: [...cosas, ...sombras(osos)] } } });
const [, , cual, tiempos] = process.argv;
console.log(JSON.stringify(cual ? cual.split(',').flatMap((c) => (tiempos ?? String(MOMENTO[c] ?? 0)).split(',').map((t) => toma(tiempos ? `${c}-${t}` : c, TIRAS[c](Number(t)), Number(t)))) : Object.entries(OLA).map(([n, f]) => toma(n, f(MOMENTO[n] ?? 0), MOMENTO[n] ?? 0))));

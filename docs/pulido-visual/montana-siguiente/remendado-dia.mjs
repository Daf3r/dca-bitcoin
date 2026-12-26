// El día de los diez en su mundo: quién está en la plaza en cada rato, con los vecinos de siempre en su guion de verdad (guiones.js) y esta gente en el sitio de quien ese rato no está.
//   node remendado-dia.mjs /tmp/dia            una foto de cada rato, mirada desde la portada, y la revisión: cuántos hay, si dos se encima, si alguien le tapa la cara a otro y si a alguien le tocan más de dos descansos seguidos
//   SOLO=navidad PORTADA=1920x1080 node remendado-dia.mjs /tmp/f     una fiesta, en la portada entera (780x1688, el teléfono)
//   CERCA=-28,2,105,2 SOLO=martillo node remendado-dia.mjs /tmp/x     de cerca: qué se mira y con qué abertura
//   SOLO=siesta node remendado-dia.mjs /tmp/dia     un rato nada más
// La ficha, con las horas y lo que hace cada quien, está en remendado-guion.md.
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url)), carpeta = resolve(process.argv[2] ?? '/tmp/dia'), PISO = 0.32;
const enMundo = ([x, y, z], { p, ry, alto }) => { const s = alto / 100, c = Math.cos(ry), n = Math.sin(ry); return [p[0] + (x * c + z * n) * s, (p[1] ?? PISO) + y * s, p[2] + (z * c - x * n) * s]; };
/** Al revés: un punto del valle, en las medidas de ese oso. */
const aMedidas = ([x, y, z], { p, ry, alto }) => { const s = alto / 100, d = [(x - p[0]) / s, (y - (p[1] ?? PISO)) / s, (z - p[2]) / s], c = Math.cos(ry), n = Math.sin(ry); return [d[0] * c - d[2] * n, d[1], d[0] * n + d[2] * c]; };
const CAE = { en: [31, 24, 9], dedos: [0.05, -1, 0.15], palma: [-1, 0, 0.1], polo: [40, 30, -6] }, TAZA = { en: [24, 42, 30], dedos: [-0.5, 0.1, 0.86], palma: [-0.86, 0, -0.5], polo: [42, 28, 4] }, APOYA = { en: [41, 36.5, 20], dedos: [0.02, -0.45, 1], palma: [-0.1, -1, -0.4], polo: [48, 30, 0] };
const SIEN = { en: [33, 62, 5], dedos: [-0.3, 0.8, 0.42], palma: [-0.95, -0.2, -0.1], polo: [52, 40, -8] }, ALTO = { en: [50, 86, 5], dedos: [0.02, 0.3, 0.95], palma: [-0.92, 0.36, -0.1], polo: [50, 52, -4] }, PUNO = { en: [33, 25, 12], dedos: [0.1, -0.75, 0.6], palma: [-0.8, 0, -0.4], polo: [42, 28, -4] };
const OFRECE = { en: [30, 40, 30], dedos: [-0.1, 0, 1], palma: [-0.1, 1, 0], polo: [44, 28, 4] }, SALUDA = { en: [38, 72, 12], dedos: [0.2, 0.97, 0.1], palma: [-0.1, -0.1, 1], polo: [48, 34, -2] };
/** Alguien parado en `x`, `z`, mirando hacia `ry`. */
const de = (quien, alto, x, z, ry, mas = {}) => ({ quien, alto, p: [x, null, z], ry, t: 1.3, fase: 0, ...mas, pose: { mece: 0, ...mas.pose } });
const nino = (quien, x, z, ry, pose = {}, mas = {}) => de(quien, quien === 'osezno' ? 2.4 : 2.35, x, z, ry, { t: 3, fase: 0.4, guarda: true, ...mas, pose });
const AMBOS = ['osezna', 'osezno'];

const ALCANZA = { en: [47, 72, 18], dedos: [0.45, 0.75, 0.5], palma: [-0.5, -0.1, 0.85], polo: [48, 34, -2] };
// La patita del inventor pasa por encima de la osezna y llega al cerro pintado en la pizarra.
const PIZARRA = ((yo) => ({ en: aMedidas([-36.35, 3.35, 102.75], yo), via: [[-39.6, 3.3, 104.2], [-38.6, 4.7, 104.4], [-37.2, 4.6, 103.7]].map((w) => aMedidas(w, yo)), dedos: [0.93, 0.1, 0.35], palma: [0.2, -0.3, 0.93] }))({ p: [-41.2, null, 103.2], ry: 0.75, alto: 3.4 });

/** `turno`, el de la app; `sin`, los de siempre que ese rato no están (o que se dibujan aquí, en otra pose). */
export const RATOS = [
  { id: 'cafe', turno: 'amanece', horas: ['amanecer'], sin: ['maestra'], osos: [de('garras', 3.3, -40, 103.6, 0.5, { da: [[1, { que: 'cafeR' }]], manos: [CAE, TAZA], pose: { mira: [0.1, 0] } })] },
  { id: 'ciencias', turno: 'manana', horas: ['dia'], sin: ['maestra', 'cartero', 'abuela', 'globero', 'musico'], osos: [
    de('inventor', 3.4, -41.2, 103.2, 0.75, { manos: [CAE, OFRECE], pose: { alarga: { lado: 1, k: 1, firme: 1, ...PIZARRA }, mira: [0.3, 0.25] } }),
    de('maestra', 3.4, -25.6, 104.2, -0.7, { guarda: true, manos: ['junta', 'junta'], pose: { cielo: 0.15 } }), de('globero', 3.5, -21.6, 102.4, -0.6), de('abuela', 3.2, -50.8, 103, 0.8)] },
  { id: 'travesura', turno: '', horas: ['dia'], sin: ['panadera', 'cartero', 'maestra', 'globero', 'abuela', ...AMBOS], osos: [
    de('panadera', 3.4, -34.6, 103, 0.75, { pose: { mira: [0.35, 0.2], ladea: 0.08 } }), de('disfraz', 3.4, -30.6, 103, -0.12, { t: 1.7, pose: { mira: [-0.35, 0.05], ladea: 0.1 } }),
    nino('osezno', -27.4, 104.2, -0.95, { cielo: 0.6 }, { manos: [{ en: [33, 60, 24], dedos: [0.1, 0.75, 0.65], palma: [-0.95, 0.1, 0], polo: [46, 36, 0] }, null] }),
    de('cartero', 3.4, -40.6, 103.8, 0.6, { pose: { ladea: 0.06 } }), de('globero', 3.5, -23.6, 101.8, -0.5), de('maestra', 3.4, -44.4, 101.4, 0.6, { guarda: true, manos: ['junta', 'junta'] })] },
  { id: 'paso', turno: 'salida', horas: ['dia'], sin: ['panadera', 'cartero', 'globero', 'maestra', ...AMBOS], osos: [
    de('escudo', 3.5, -33.4, 104.6, 0.62, { da: [[1, { que: 'escudoR', p: [2, 2, 9] }]], manos: [{ en: [38, 40, 2], dedos: [0.8, -0.2, -0.35], palma: [0, -0.3, 1], polo: [46, 30, -8] }, { en: [47, 42, 20], dedos: [-0.85, 0.2, 0.3], palma: [-0.1, -0.05, -1], polo: [48, 30, 2] }], pose: { mira: [0.1, 0.05] } }),
    nino('osezna', -36.6, 103.4, -1.15, { anda: 0.8, zanco: 0.42 }), nino('osezno', -39, 103.8, -1.1, { anda: 0.8, zanco: 2.31 }, { t: 4.1 }),
    de('panadera', 3.3, -26.2, 104.2, -0.75, { t: 2, manos: Array(2).fill({ en: [17, 38, 32], dedos: [-0.1, -0.2, 1], palma: [-0.3, -0.9, 0], polo: [40, 24, 4] }) }), de('maestra', 3.4, -44.2, 101.4, 0.8, { guarda: true, manos: [CAE, SALUDA] }), de('cartero', 3.4, -22, 102.2, -0.6)], cosas: [{ que: 'bicipan', p: [-28.3, PISO, 105.9], r: [0, Math.PI, 0], s: 1 }] },
  { id: 'siesta', turno: 'siesta', horas: ['dia'], osos: [], trepa: { p: [-39.6, 6, 96.8], ry: 0.2, duerme: 1 } },
  { id: 'cartas', turno: 'tarde', horas: ['dia'], sin: ['cartero', 'maestra', 'panadera', 'globero'], osos: [de('globero', 3.5, -23.4, 101.8, -0.4), de('cartero', 3.4, -32.2, 98.8, -0.3, { guarda: true, da: [[0, { que: 'papel', p: [0, 12, 0], r: [0, 1.4, 0], s: 0.8 }]], manos: [ALCANZA, CAE], pose: { cielo: 0.3 } }), de('maestra', 3.4, -27.6, 102, -0.4, { guarda: true, manos: ['junta', 'junta'] })], trepa: { p: [-35.4, 4.1, 98], ry: 0.5 } },
  { id: 'poda', turno: '', horas: ['dia'], sin: ['globero', 'maestra', 'cartero', 'abuela', 'panadera', ...AMBOS], osos: [
    de('garras', 3.3, -32.4, 105.2, -1, { manos: [{ en: [25, 56, 33], dedos: [-0.2, 0.5, 0.85], palma: [-0.7, -0.6, 0.2], polo: [44, 34, 2] }, { en: [32, 45, 33], dedos: [-0.2, 0.1, 1], palma: [-0.8, -0.4, 0], polo: [46, 30, 2] }], pose: { mira: [-0.05, 0.1] } }),
    nino('osezna', -28.9, 105.8, -1, { cielo: 0.35, aplaude: 1 }), nino('osezno', -42.6, 106.2, 0.9, { cielo: 0.3 }), de('abuela', 3.2, -44.4, 101.2, 0.7), de('cartero', 3.4, -25, 102.4, -0.6), de('globero', 3.5, -21, 103.4, -0.7)], cosas: [{ que: 'setoR', con: [0], p: [-39.4, PISO, 104.6], s: 0.034 }, { que: 'setoR', con: [0.7], p: [-35.6, PISO, 105.2], s: 0.034 }, { que: 'hojasR', con: [16, 0.8, 34], p: [-34.6, 2.5, 106.2], s: 0.034 }] },
  { id: 'trono', turno: '', horas: ['dia', 'tarde', 0.3], sin: ['panadera', 'cartero', 'globero', 'abuela', 'maestra', ...AMBOS], rey: 1, osos: [
    nino('osezno', -35.75, 103.62, 0.12, { sienta: 1, gira: 0.4 }), nino('osezna', -32.1, 103.46, -0.02, { sienta: 1, gira: -0.4 }), de('maestra', 3.4, -27.2, 102.8, -0.5, { guarda: true, manos: ['junta', 'junta'] }), de('abuela', 3.2, -41.6, 102, 0.5), de('globero', 3.5, -22.8, 103.6, -0.6)] },
  { id: 'rasgadura', turno: '', horas: ['tarde', 'noche', 0.3], sin: ['panadera', 'cartero', 'globero', 'abuela', 'maestra', 'musico', ...AMBOS], faroles: 0, costura: 1, osos: [
    nino('osezno', -42, 106.9, 0.85, { cielo: 0.55 }), nino('osezna', -29.6, 106.6, -0.9, { cielo: 0.4 }), de('abuela', 3.2, -21, 104.8, -0.6), de('panadera', 3.4, -27.4, 103.6, -0.5), de('cartero', 3.4, -23.7, 104.2, -0.7), de('globero', 3.5, -51, 102.8, 0.7)] },
  { id: 'faroles', turno: '', horas: ['tarde', 'noche', 0.75], sin: ['panadera', 'cartero', 'globero', 'abuela', 'maestra', ...AMBOS], faroles: [0.6, 0, 1, 1, 1, 1], rayo: 1, osos: [
    nino('osezno', -37.7, 99.6, 1.1, { cielo: 0.5 }), nino('osezna', -33.4, 106.6, 0.6, { cielo: 0.5 }), de('farolero', 3.4, -45.4, 108.4, 0.7), de('cartero', 3.4, -29.9, 107, -0.2, { pose: { cielo: 0.25 } }), de('maestra', 3.4, -25.8, 106.8, -0.3, { guarda: true, manos: ['junta', 'junta'], pose: { cielo: 0.25 } })] },
  { id: 'martillo', turno: 'pupusas', horas: ['noche'], sin: ['abuela', 'osezna', 'globero', 'osezno', 'musico'], martillo: 1, osos: [de('globero', 3.5, -42.2, 103.8, 0.6), de('musico', 3.5, -52.4, 101.2, 0.5, { pose: { toca: 1 } }), de('martillo', 3.7, -23.4, 102.8, 0.12, { da: [[1, { que: 'cafeR', s: 1.4 }]], manos: [PUNO, TAZA], pose: { mira: [-0.4, -0.05] } })] },
  { id: 'fresca', turno: 'fresca', horas: ['noche'], sin: ['cartero', 'globero'], osos: [
    de('escudo', 3.5, -27.4, 101.8, -0.45, { da: [[0, { que: 'cafeR' }]], manos: [TAZA, CAE] }), de('armadura', 3.4, -23.4, 103.4, -0.1, { manos: [SALUDA, CAE], pose: { cielo: 0.1 } })], luzPecho: 'armadura' },
  { id: 'lluvia', turno: 'tp-lluvia', horas: ['lluvia'], sin: ['cartero', 'globero', 'musico', 'maestra'], tiempo: { lluvia: 1, gris: 1, viento: 0.6, charcos: 0.8, arco: 0, doble: 0, mar: 0 }, osos: [de('maestra', 3.4, -29.4, 101.6, -0.3, { guarda: true, da: [[1, { que: 'paraguas' }]], manos: [CAE, 'parasol'] }), de('globero', 3.5, -50.8, 103, 0.7, { guarda: true, da: [[1, { que: 'paraguas' }]], manos: [CAE, 'parasol'] }), de('martillo', 3.7, -25.2, 104.6, -0.3, { da: [[1, { que: 'martilloR' }]], manos: [PUNO, ALTO], pose: { cielo: 0.7, viento: 0.6 } })] },
];

// ── La gente de las fiestas: los adornos son de la montaña (montes/remiendo-fiestas.js); aquí, quién de los diez participa ──
const NAVIDAD = { navidad: true, regalos: true, hoy: '2026-12-24' }, FIN = { navidad: true, regalos: false, hoy: '2026-12-31' }, BUFANDA = ['bufanda', '#d9382f', '#fff1dc'], VERDE = ['bufanda', '#2f8f5b', '#fff1dc'];
// El inventor llega a la estrella del árbol desde el césped: la endereza.
const ESTRELLA = ((yo) => ({ en: aMedidas([-12.5, 9.5, 92.6], yo), via: [[-8.2, 4.6, 97], [-9.4, 7.6, 96], [-11, 9.2, 94.4]].map((w) => aMedidas(w, yo)), dedos: [-0.7, 0.6, -0.2], palma: [-0.5, 0.3, -0.8] }))({ p: [-8.6, null, 97.6], ry: -0.5, alto: 3.4 });
const BANDEJA = [{ en: [23, 38, 39], dedos: [-0.35, 0.05, 0.94], palma: [-0.3, 0.95, -0.05], polo: [42, 24, 4] }, { en: [23, 38, 39], dedos: [-0.35, 0.05, 0.94], palma: [-0.3, 0.95, -0.05], polo: [42, 24, 4] }];
// El de la armadura le saca brillo al farol de la orilla, en el aire.
const LIMPIA = { p: [-18.1, 3.05, 104.6], ry: -0.85, alto: 3.4 };
const CUELGA = { en: [22, 70, 34], dedos: [-0.1, 0.8, 0.6], palma: [-0.5, -0.1, 0.8], polo: [44, 40, 4] };
/** Una fiesta: `fiesta`, el día de la app; `tope`, cuántos caben ese día (la app ya junta a nueve). */
export const FIESTAS = [
  { id: 'navidad-dia', fiesta: { ...NAVIDAD, turno: 'nb-tamales' }, t: 5, horas: ['dia'], tope: 12, mira: [-29.4, 6, 102, 11], sin: AMBOS, osos: [
    de('cuernos', 3.5, -42.2, 102.7, 0.3, { junto: [{ que: 'esferasR' }], manos: [CAE, { en: [20, 30, 24], dedos: [-0.8, 0.2, 0.6], palma: [-0.3, -0.2, -0.9], polo: [40, 24, 2] }] }),
    nino('osezno', -39.6, 103.2, -1.15, { cielo: 0.55 }, { prendas: [['gorro']], da: [[0, { que: 'esferaR', p: [0, 6, 3] }]], manos: [CUELGA, CAE] }), nino('osezna', -44, 108.6, 0.5, { cielo: 0.45, aplaude: 1 }, { prendas: [VERDE] }),
    de('inventor', 3.4, -8.6, 97.6, -0.5, { prendas: [BUFANDA], manos: [CAE, CAE], pose: { alarga: { lado: 0, k: 1, firme: 1, ...ESTRELLA }, cielo: 0.4 } })] },
  { id: 'navidad-noche', fiesta: { ...NAVIDAD, turno: 'nb-cena' }, t: 5, horas: ['noche'], tope: 12, foquitos: 1, trepa: { p: [-41.4, 5.7, 97.6], ry: 0.3 }, osos: [
    de('rey', 3.7, -44.6, 108.6, 0.6, { junto: [{ que: 'ribeteR' }], da: [[0, { que: 'caja', con: ['#8c3b3b', '#f0bd45'] }]], manos: ['caja', 'caja'] })] },
  { id: 'fin-dia', fiesta: { ...FIN, turno: 'f31-limpia' }, t: 5, horas: ['dia'], tope: 12, sin: ['osezna', 'osezno'], osos: [
    de('garras', 3.3, -31.2, 105.8, -0.5, { prendas: [BUFANDA], manos: [{ en: [20, 22, 34], dedos: [-0.15, -0.8, 0.55], palma: [-0.4, -0.55, -0.75], polo: [44, 28, 4] }, { en: [26, 26, 32], dedos: [-0.2, -0.75, 0.6], palma: [-0.4, -0.55, -0.75], polo: [46, 28, 4] }], pose: { baja: 0.8, cielo: -0.2 } }),
    nino('osezno', -42.2, 106.2, 0.5, {}, { prendas: [['gorro']] }), nino('osezna', -28.2, 107.2, -1.1, { aplaude: 1 }, { prendas: [VERDE] }),
    de('armadura', 3.4, -18, 104.9, LIMPIA.ry, { p: LIMPIA.p, da: [[1, { que: 'trapoR', con: ['#ffe9b8'], p: [0, 2, 7], s: 1.25 }]], manos: [CAE, { en: [22, 50, 36], dedos: [-0.2, -0.35, 0.9], palma: [-0.35, -0.85, -0.3], polo: [46, 30, 4] }], pose: { vuela: 1, cielo: -0.15 } })],
    cosas: [{ que: 'montonR', p: [-33.2, PISO + 0.08, 107.4], s: 0.034 }] },
  { id: 'fin-noche', fiesta: { ...FIN, turno: 'f31-doce', cohetes: 1, doce: 45 }, t: 16, horas: ['noche'], tope: 13, osos: [
    de('escudo', 3.5, -30, 109.7, -0.3, { junto: [{ que: 'bandejaR', p: [0, 38, 43], r: [0.3, 0, 0] }], manos: BANDEJA, pose: { cielo: 0.25 } }),
    de('martillo', 3.7, -50.6, 102.8, 0.55, { da: [[1, { que: 'martilloR' }]], manos: [PUNO, ALTO], pose: { cielo: 0.5 } }),
    de('hechicero', 3.5, -21.5, 102.4, -0.35, { p: [-21.5, 0.9, 102.4], manos: [{ en: [33, 50, 30], dedos: [0.05, 0.6, 0.8], palma: [-0.2, -0.65, 0.65], polo: [46, 30, 2] }, { en: [40, 58, 18], dedos: [0.3, 0.9, 0.3], palma: [-0.1, -0.35, 0.95], polo: [50, 30, -4] }], pose: { vuela: 1, viento: 0.45, cielo: 0.4 } })], aros: 'hechicero' },
];
/** Las demás fechas, solo para comprobar el sitio: quién de los diez va y dónde se para (la tabla está en remendado-guion.md). Aquí salen de pie, sin su gesto. */
const FLOR = { da: [[1, { que: 'florR' }]], manos: [CAE, TAZA] }, QUIETO = { manos: ['junta', 'junta'], guarda: true, pose: { cielo: -0.2 } };
const otra = (id, dia, hora, osos, mas = {}) => ({ id: `f-${id}`, fiesta: dia, t: 20, horas: [hora], tope: 14, osos, ...mas });
export const OTRAS = [
  otra('posada', { navidad: true, turno: 'posada', hoy: '2026-12-09' }, 'noche', [], { foquitos: 1, trepa: { p: [-41.4, 5.7, 97.6], ry: 0.3 } }),
  otra('estrena', { ...NAVIDAD, turno: 'n25-estrena', hoy: '2026-12-25' }, 'dia', [de('armadura', 3.4, -44.6, 108.6, 0.6)]),
  otra('genesis', { navidad: true, turno: 'genesis', hoy: '2027-01-03' }, 'noche', [de('visor', 3.6, -44.6, 108.6, 0.6)]),
  otra('guarda', { navidad: true, turno: 'e6-guarda', hoy: '2027-01-06' }, 'dia', [de('inventor', 3.4, -8.6, 97.6, -0.5, { manos: [CAE, CAE], pose: { alarga: { lado: 0, k: 1, firme: 1, ...ESTRELLA }, cielo: 0.4 } })]),
  otra('abuelos', { turno: 'abuelos', hoy: '2027-01-17' }, 'dia', [de('escudo', 3.5, -22.2, 103.6, -0.6, FLOR)]),
  otra('amistad', { turno: 'amistad', hoy: '2027-02-14' }, 'dia', [de('cuernos', 3.5, -44.6, 108.6, 0.6)]),
  otra('boda', { turno: 'vi-boda', hoy: '2027-02-27' }, 'dia', [de('hechicero', 3.5, -49.2, 107.6, 0.6)]),
  otra('ramos', { turno: 'sr-ramos', hoy: '2027-03-21' }, 'dia', [de('trepa', 3.3, -28.4, 103.4, -0.5)]),
  otra('silencio', { turno: 'ss-silencio', hoy: '2027-03-26' }, 'dia', [de('escudo', 3.5, -22.4, 103.8, -0.5, QUIETO)]),
  otra('lectura', { turno: 'lectura', hoy: '2027-04-23' }, 'dia', [de('hechicero', 3.5, -22.2, 103.6, -0.5, { p: [-22.2, 0.9, 103.6], pose: { vuela: 1 } })]),
  otra('cruz', { turno: 'cruz', hoy: '2027-05-03' }, 'dia', [de('martillo', 3.7, -21.8, 103.6, -0.6)]),
  otra('mananitas', { turno: 'm10-flores', hoy: '2027-05-10' }, 'dia', [de('garras', 3.3, -41.6, 104.4, 0.7, FLOR)]),
  otra('pizza', { turno: 'pizza', hoy: '2027-05-22' }, 'dia', [de('cuernos', 3.5, -26.6, 103.4, -0.6)]),
  otra('padre', { turno: 'p17-hombros', hoy: '2027-06-17' }, 'dia', [de('martillo', 3.7, -44.6, 108.6, 0.6)]),
  otra('arbol', { turno: 'arbol', hoy: '2027-06-21' }, 'dia', [de('trepa', 3.3, -22.2, 103.6, -0.7)]),
  otra('maestro', { turno: 'maestro', hoy: '2027-06-22' }, 'dia', [de('inventor', 3.4, -22.4, 103.6, -0.7)]),
  otra('adorna', { turno: 'ag-adorna', hoy: '2027-08-05' }, 'dia', [], { trepa: { p: [-41.4, 5.7, 97.6], ry: 0.3 } }),
  otra('baile', { turno: 'ag-plaza', hoy: '2027-08-05' }, 'noche', [de('rey', 3.7, -44.8, 108.8, 0.6)]),
  otra('moneda', { turno: 'moneda', hoy: '2027-09-07' }, 'dia', [de('escudo', 3.5, -21.6, 102.4, -0.6)]),
  otra('ahuachapan', { turno: 'ahuachapan', hoy: '2027-09-07' }, 'noche', [de('visor', 3.6, -25, 106.4, -0.5)]),
  otra('antorcha', { turno: 'p14-antorcha', hoy: '2027-09-14' }, 'tarde', [de('armadura', 3.4, -29.8, 98.8, 0)]),
  otra('farolitos', { turno: 'p14-farolitos', hoy: '2027-09-14' }, 'noche', [de('visor', 3.6, -49.2, 107.6, 0.6)]),
  otra('desfile', { turno: 'desfile', hoy: '2027-09-15' }, 'dia', [de('escudo', 3.5, -44.6, 108.6, 0.6)]),
  otra('patria', { turno: 'p15-plaza', hoy: '2027-09-15' }, 'dia', [de('escudo', 3.5, -22, 103.6, -0.6)]),
  otra('cuelga', { turno: 'n1-cuelga', hoy: '2027-10-01' }, 'dia', [de('inventor', 3.4, -40, 103.4, 0.6)]),
  otra('pinata', { turno: 'n1-pinata', hoy: '2027-10-01' }, 'dia', [de('martillo', 3.7, -44.6, 108.6, 0.6)]),
  otra('dulces', { turno: 'n1-dulces', hoy: '2027-10-01' }, 'noche', [de('cuernos', 3.5, -44.6, 108.6, 0.6)]),
  otra('cartas', { turno: 'cartas', hoy: '2027-10-09' }, 'dia', [], { trepa: { p: [-41.4, 5.7, 97.6], ry: 0.3 } }),
  otra('difuntos', { turno: 'd-flores', hoy: '2026-11-01' }, 'dia', [de('rey', 3.7, -46.6, 108.8, 0.5, FLOR)]),
  otra('velitas', { turno: 'd-velitas', hoy: '2026-11-02' }, 'noche', [de('hechicero', 3.5, -44.6, 108, 0.5, QUIETO)]),
  otra('musicos', { turno: 'musicos', hoy: '2026-11-22' }, 'tarde', [de('martillo', 3.7, -22.6, 103.8, -0.5)]),
  otra('cumple', { turno: 'cumple', hoy: '2027-04-12' }, 'tarde', [de('visor', 3.6, -44.6, 108.6, 0.6)]),
  otra('meta', { meta: 'etapa', turno: 'tarde', hoy: '2027-06-08' }, 'tarde', [de('martillo', 3.7, -50.6, 102.8, 0.55), de('hechicero', 3.5, -44.6, 108.6, 0.5, { p: [-44.6, 0.9, 108.6], pose: { vuela: 1 } })]),
];
const TODOS = [...RATOS, ...FIESTAS, ...OTRAS];
/** DICIEMBRE=1: los ratos de siempre con el árbol y el portal puestos, del 1 de diciembre al 6 de enero. */
const EPOCA = process.env.DICIEMBRE ? { navidad: true, regalos: false, hoy: '2026-12-09' } : {};
/** Quién se corre esas semanas, porque el techo del portal le taparía la cara: [x, z], o nada si ese rato descansa. En la app va en `aparta` (momentos.js). */
const FUENTE = { x: -45.6, z: 104.2, ancho: 2.3, alto: 3 }, PORTAL = { x: -23.6, z: 107.6, ancho: 2.7, alto: 3.4 }, EN_DICIEMBRE = {
  travesura: { globero: [-20.6, 103.4], osezno: [-28.1, 104.9] }, cartas: { globero: [-20.6, 103.4], maestra: [-28.1, 102] }, poda: { cartero: [-27.2, 101.4] }, trono: { globero: [-20.6, 103.4], maestra: [-28, 102.6] },
  rasgadura: { cartero: null, panadera: [-28.1, 102.9], abuela: [-20.4, 104.4] }, fresca: { armadura: [-20.4, 103.6], escudo: [-28, 101.4] },
};

const toma = (r) => {
  const corre = (process.env.DICIEMBRE && EN_DICIEMBRE[r.id]) || {};
  const osos = r.osos.flatMap((o) => (corre[o.quien] === null ? [] : corre[o.quien] ? [{ ...o, p: [corre[o.quien][0], o.p[1], corre[o.quien][1]] }] : [o])), cosas = [...(r.cosas ?? [])], lamparas = [];
  if (r.trepa) {
    const a = 2.7, { p, ry, duerme } = r.trepa, o = { quien: 'trepa', alto: a, p, ry, t: 1.3, fase: 0, manos: [{ en: [7, 10, 25], dedos: [-0.5, -0.5, 0.6], palma: [-0.8, 0, -0.6], polo: [40, 18, 10] }, { en: [7, 20, 25], dedos: [-0.5, 0.4, 0.6], palma: [-0.8, 0, -0.6], polo: [40, 24, 10] }], pose: { voltea: 1, sienta: 1, mira: duerme ? [0, 0] : [0.15, 0], mece: 0 } };
    osos.push(o); cosas.push({ que: r.foquitos ? 'foquitosR' : 'hiloR', con: [62], p: enMundo([0, -20, 25], o), s: 0.027 });
  }
  if (r.rey) { const p = [-34, 1.17, 102]; osos.push({ quien: 'rey-trono', alto: 3.4, p, ry: 0.1, t: 1.2, fase: 0.0012, da: [[1, { que: 'cafeR' }]], manos: [APOYA, TAZA], pose: { mece: 0 } }); cosas.push({ que: 'tronoR', p, r: [0, 0.1, 0], s: 0.034 }); }
  if (r.costura) {
    const o = { quien: 'hechicero', alto: 3.5, p: [-34, 1.15, 105.2], ry: -0.5, t: 1.3, fase: 0, manos: [{ en: [33, 50, 30], dedos: [0.05, 0.6, 0.8], palma: [-0.2, -0.65, 0.65], polo: [46, 30, 2] }, { en: [40, 47, 18], dedos: [0.3, 0.9, 0.3], palma: [-0.1, -0.35, 0.95], polo: [50, 30, -4] }], pose: { vuela: 1, viento: 0.45, mira: [-0.2, 0.1], mece: 0 } };
    osos.push(o); cosas.push({ que: 'costuraR', con: [130, 0.55], p: [-38.1, 0.42, 106], r: [0, 0.12, 0], s: 0.035 }, { que: 'anilloR', con: [21, 0.4, 1], p: enMundo([-46, 63, 51], o), r: [-0.1, -0.5, 0], s: 0.035 }, { que: 'anilloR', con: [14, 1.1, 1], p: enMundo([53, 56, 30], o), r: [-0.1, -0.3, 0], s: 0.035 }, { que: 'sombraR', con: [30, 0.5], p: [-34, 0.43, 105.2], s: 0.035 });
  }
  if (r.rayo) {
    const F = [-19.2, 4.62, 105.4], o = de('visor', 3.6, -41.2, 101.2, Math.atan2(F[0] + 41.2, F[2] - 101.2), { manos: [SIEN, CAE], pose: { cielo: 0.42 } }), a = enMundo([0, 77.5, 31], o), d = F.map((n, i) => n - a[i]), l = Math.hypot(...d);
    osos.push(o); cosas.push({ que: 'rayoR', con: [l / 0.036, 40, 1], p: a, r: [Math.atan2(-d[1], d[2]), Math.asin(d[0] / l), 0], s: 0.036 }, { que: 'destelloR', con: [62, '#ffb070', 1], p: F, s: 0.036 });
  }
  if (r.martillo) {
    // El martillo, parado de cabeza en el suelo, y el osezno que quiere alzarlo: las dos patitas en el mango.
    const o = nino('osezno', -29, 106.1, 1.3, { baja: 0.5, cielo: 0.15 }, { manos: [47, 55].map((y) => ({ en: [5.5, y, 39], dedos: [-0.35, 0, 0.94], palma: [-0.94, 0, -0.35], polo: [40, 28, 2] })) }), [x, , z] = enMundo([0, 0, 45], o);
    osos.push(o); cosas.push({ que: 'martilloR', p: [x, PISO + 1.12, z], r: [Math.PI, -1.3, 0], s: 0.037 });
  }
  if (r.luzPecho) { const o = osos.find((q) => q.quien === r.luzPecho); cosas.push({ que: 'destelloR', con: [44, '#a8ecff', 0.8], p: enMundo([0, 34, 24], o), s: 0.035 }); }
  if (r.aros) { const o = osos.find((q) => q.quien === r.aros); cosas.push({ que: 'anilloR', con: [21, 0.4, 1], p: enMundo([-46, 66, 46], o), r: [-0.1, -0.3, 0], s: 0.035 }, { que: 'anilloR', con: [14, 1.1, 1], p: enMundo([53, 72, 26], o), r: [-0.1, -0.2, 0], s: 0.035 }, { que: 'sombraR', con: [30, 0.5], p: [o.p[0], 0.43, o.p[2]], s: 0.035 }); }
  const mas = { t: r.t ?? 34, horas: r.horas, reparto: { sin: r.fiesta ? (r.sin ?? []) : ['tu', ...(r.sin ?? [])], quita: [], borra: [], sinAgujas: true, lamparas, osos, cosas } };
  // Entera, como la portada de la app: PORTADA=1920x1080 (o 780x1688, el teléfono).
  if (process.env.PORTADA) { const [an, al] = process.env.PORTADA.split('x').map(Number); return { nombre: `dia-${r.id}`, an, al, dia: r.fiesta ?? { turno: r.turno, ...EPOCA }, foto: { altitud: 0.55, ...mas } }; }
  // Desde donde mira la app en un monitor, acercado a la plaza.
  const cerca = process.env.CERCA?.split(',').map(Number);
  return { nombre: `dia-${r.id}`, an: 1440, al: 600, dia: r.fiesta ?? { turno: r.turno, ...EPOCA, ...(r.tiempo && { tiempo: r.tiempo }) }, foto: { ...mas, p: [0, 23.82, 220], o: cerca?.slice(0, 3) ?? r.mira?.slice(0, 3) ?? [-36.2, 5.4, 103], fov: cerca?.[3] ?? r.mira?.[3] ?? 8.6, cerca: 60, altitud: 1, sinBichos: true, ...(Array.isArray(r.faroles) && { faroles: r.faroles }) } };
};

// ── La revisión: con los puestos que de verdad salieron en la foto ──
const OJOS = { monitor: [0, 23.82, 220], teléfono: [-102, 45, 200] };
const revisa = (nombre, sitios) => {
  const yo = TODOS.find((r) => `dia-${r.id}` === nombre), cabe = yo.tope ?? 8, mios = toma(yo).foto.reparto.osos, mio = (q) => mios.some((o) => Math.hypot(o.p[0] - q.x, o.p[2] - q.z) < 0.1), hoy = [];
  const G = sitios.map(([, x, y, z, , alto]) => ({ x, y: Math.max(y, 0), z, alto })).filter((q) => q.alto > 1.7 && q.alto < 10 && q.x > -60 && q.x < -16 && q.z > 94 && q.z < 116), mal = { push: (m) => (par.some(mio) ? malos : hoy).push(m) }, malos = []; let par;
  // La fuente: nadie se mete en ella, y la cara de quien queda detrás no la tapan ni el plato ni el agua.
  for (const q of G) if (mios.some((o) => Math.hypot(o.p[0] - q.x, o.p[2] - q.z) < 0.1)) {
    if (Math.hypot(q.x - FUENTE.x, q.z - FUENTE.z) < FUENTE.ancho + 0.7) malos.push(`(${q.x}, ${q.z}) se mete en la fuente`);
    for (const [cual, O] of Object.entries(OJOS)) {
      const l = Math.hypot(q.x - O[0], q.z - O[2]), lp = Math.hypot(FUENTE.x - O[0], FUENTE.z - O[2]), px = (x, z) => Math.atan2(x - O[0], O[2] - z) * 124, y = (h, a) => ((h - O[1]) / a) * 124;
      if (lp < l && Math.abs(px(q.x, q.z) - px(FUENTE.x, FUENTE.z)) < FUENTE.ancho * 0.6 + 0.2 * q.alto && y(FUENTE.alto, lp) > y(q.y + q.alto * 0.58, l)) malos.push(`${cual}: la fuente tapa a (${q.x}, ${q.z})`);
    }
  }
  if (process.env.DICIEMBRE) for (const q of G) for (const [cual, O] of Object.entries(OJOS)) {
    // El techo del portal, visto desde cada cámara: la cara de quien queda detrás no lo toca.
    const l = Math.hypot(q.x - O[0], q.z - O[2]), lp = Math.hypot(PORTAL.x - O[0], PORTAL.z - O[2]), px = (x, z) => Math.atan2(x - O[0], O[2] - z) * 124, y = (h, a) => ((h - O[1]) / a) * 124;
    if (lp < l && Math.abs(px(q.x, q.z) - px(PORTAL.x, PORTAL.z)) < PORTAL.ancho + 0.27 * q.alto * 0.8 && y(PORTAL.alto, lp) > y(q.y + q.alto * 0.6, l)) (mios.some((o) => Math.hypot(o.p[0] - q.x, o.p[2] - q.z) < 0.1) ? malos : hoy).push(`${cual}: el portal tapa a (${q.x}, ${q.z})`);
  }
  for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) {
    const [a, b] = par = [G[i], G[j]], d = Math.hypot(a.x - b.x, a.z - b.z), aire = a.alto > 3 && b.alto > 3 ? 2.2 : a.alto > 3 || b.alto > 3 ? 1.8 : 1.65, tope = Math.abs(a.y - b.y) > 2.4 ? 0 : aire;
    if (d < tope) mal.push(`muy juntos: (${a.x}, ${a.z}) y (${b.x}, ${b.z}), a ${d.toFixed(2)} m`);
    // La cara: un círculo a tres cuartos de la talla. El de adelante no lo pisa ni con la cabeza ni con el cuerpo.
    for (const [cual, O] of Object.entries(OJOS)) {
      const [cerca, lejos] = Math.hypot(a.x - O[0], a.z - O[2]) < Math.hypot(b.x - O[0], b.z - O[2]) ? [a, b] : [b, a], ve = (q, h) => { const x = q.x - O[0], y = q.y + q.alto * h - O[1], z = q.z - O[2], l = Math.hypot(x, z); return [0, (y / l) * 124, l]; };
      const c = ve(lejos, 0.72), k = 124 / c[2], px = (q) => Math.atan2(q.x - O[0], O[2] - q.z) * 124, dx = Math.abs(px(cerca) - px(lejos)), arriba = ve(cerca, 1.02)[1], abajo = ve(cerca, 0)[1], R = 0.27 * lejos.alto * k;
      if (dx < R + 0.3 * cerca.alto && arriba > c[1] - R * 0.45 && abajo < c[1] + R) mal.push(`${cual}: (${cerca.x}, ${cerca.z}) le tapa la cara a (${lejos.x}, ${lejos.z})`);
    }
  }
  console.log(`${nombre}: ${G.length} en la plaza${G.length > cabe ? ' ← MÁS QUE HOY' : ''}${malos.length ? `\n  ${malos.join('\n  ')}` : ' · nadie se encima ni le tapa la cara a otro'}${hoy.length ? ` (entre los vecinos, ${hoy.length} roces que ya están así en la app)` : ''}`);
  return { mal: malos.length + (G.length > cabe ? 1 : 0) };
};

// ── Los descansos: que ninguno de los ocho falte más de dos ratos seguidos ──
const OCHO = ['panadera', 'abuela', 'cartero', 'maestra', 'globero', 'musico', 'osezna', 'osezno'], EN_CASA = { siesta: ['maestra'], 'tp-lluvia': ['musico'] };
/** Los días, con los turnos que de verdad tiene la app (cielo.js y fechas-3d.js). Lo que no está en RATOS es de hoy, tal cual. */
const DIAS = {
  'De lunes a viernes': 'cafe clases ciencias travesura paso siesta cartas trono rasgadura faroles martillo fresca',
  Sábado: 'cafe mercado sombra siesta poda trono rasgadura faroles martillo fresca',
  Domingo: 'cafe misa voceador sombra siesta trompo mejenga pizarra martillo fresca',
  'De lunes a viernes, con lluvia': 'cafe clases ciencias travesura paso siesta lluvia charcos martillo fresca',
  'De lunes a viernes, sin escuela': 'cafe mananaLibre travesura sombra siesta cartas trono rasgadura faroles martillo fresca',
  'Diciembre, de lunes a viernes': 'cafe mananaLibre travesura sombra siesta cartas trono rasgadura posada fresca',
};
/** Quién falta en un rato: a quien se saca y no se vuelve a poner, y a quien el guion de la app deja en casa. Los ratos que son de la app tal cual están completos. */
const faltan = (id, dia = '') => { const r = RATOS.find((q) => q.id === id); return r ? OCHO.filter((q) => ((r.sin ?? []).includes(q) || EN_CASA[r.turno]?.includes(q) || (/^Dic/.test(dia) && EN_DICIEMBRE[id]?.[q] === null)) && (!r.osos.some((o) => o.quien === q) || (/^Dic/.test(dia) && EN_DICIEMBRE[id]?.[q] === null)) && !(r.martillo && q === 'osezno')) : []; };
const descansos = () => {
  let mal = 0;
  for (const [dia, l] of Object.entries(DIAS)) {
    const ratos = l.split(' '), seguidos = (q) => { let n = 0, m = 0; for (const id of [...ratos, ...ratos]) { n = faltan(id, dia).includes(q) ? n + 1 : 0; m = Math.max(m, n); } return m; };
    console.log(`${dia}, ratos que falta cada uno (y seguidos): ${OCHO.map((q) => `${q} ${ratos.filter((id) => faltan(id, dia).includes(q)).length} (${seguidos(q)})`).join(' · ')}`);
    for (const id of ratos) if (faltan(id, dia).length) console.log(`  ${id}: descansa ${faltan(id, dia).join(', ')}`);
    mal += OCHO.filter((q) => seguidos(q) > 2).length;
  }
  return mal;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await mkdir(carpeta, { recursive: true });
  const cuales = TODOS.filter((r) => (process.env.SOLO ? r.id.match(process.env.SOLO) : !r.id.startsWith('f-'))), sitios = cuales.some((r) => r.id.startsWith('f-'));
  const lista = process.env.CERCA || process.env.PORTADA || process.env.DICIEMBRE || sitios ? join(carpeta, 'cerca.json') : join(aqui, 'tomas/remendado-dia.json');
  await writeFile(lista, `[\n${(sitios ? cuales : TODOS.filter((r) => !r.id.startsWith('f-'))).map((r) => JSON.stringify(toma(r))).join(',\n')}\n]\n`);
  const h = spawn(process.execPath, [join(aqui, 'remendado-osos.mjs'), 'postales', 'g-remendado', lista, carpeta], { env: { ...process.env, DONDE: '1', SOLO: `^dia-(${cuales.map((r) => r.id).join('|')})$` } });
  let t = ''; h.stdout.on('data', (d) => { t += d; }); h.stderr.on('data', (d) => process.stderr.write(d));
  await new Promise((s) => h.on('close', s));
  let fallos = descansos();
  for (const l of t.split('\n')) { const m = l.match(/^(dia-[\w-]+) (\[\[.*)$/); if (m) fallos += revisa(m[1], JSON.parse(m[2])).mal; }
  console.log(fallos ? `${fallos} por arreglar` : 'todo en su sitio');
}

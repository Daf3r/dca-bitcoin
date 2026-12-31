// (691) Las tomas del equipo de «Tú» (app/static/equipo.js): `node equipo.mjs > lista.json`, después `node retratos.mjs lista.json <carpeta>` y
// `python3 equipo.py <carpeta>`. El guía de frente (quieto, parpadea y saluda) y dándose la vuelta, con la mochila vacía; y, con la misma cámara de la última,
// cada recuerdo, el cordón y sus cuentas, solos: así caen en su sitio encima de ella. Los recuerdos son los mismos en todos los mapas: van con el de siempre. (834, 902) La tortuga y las islas hacen su propia hoja: sus seis van en
// el renglón de los seis del remendado, y ahí cuelgan en otros sitios.
import { propios, REGIONES, regionDe } from '../app/static/orilla.js';

// Catorce puntos de más abajo, para la punta de la vara; los de arriba los quita equipo.py.
const vista = { an: 600, al: 518, x: 0, y: 68.6, d: 408, sube: 0.05, k: 2, linea: 0.0019, lente: 21.118 }, FRENTE = 0.14, tomas = [], REPOSO = 1.6;
const pon = (nombre, oso, v = {}) => tomas.push({ nombre: `equipo-${nombre}`, osos: [{ quien: 'caminante', t: REPOSO, ry: FRENTE, fase: 0, ...oso }], vista: { ...vista, ...v } });
// De frente: los ojos se cierran a los 3.49 s (gestos.js). La patita va y viene en 2π / 8.4 s: seis cuadros por vuelta.
pon('0');
pon('1', { t: 3.49 });
pon('2', { t: 11.2, pose: { saluda: 0.5 } });
for (let i = 0; i < 6; i++) pon(`${3 + i}`, { t: 11.2 + (i * 6.2832) / 8.4 / 6, pose: { saluda: 1 } });
// La media vuelta, por el lado de la mano libre: así lo que lleva en la otra no le pasa por delante. La última, de espaldas.
[0.6, 1.18, 1.82, 2.5, 3.02].forEach((ry, i) => pon(`v${i}`, { ry: -ry }));
if (['valle', 'tortuga', 'islas'].includes(process.env.MUNDO || 'valle')) {
  const SUYA = propios(['tortuga', 'islas'].includes(process.env.MUNDO) ? process.env.MUNDO : 'remiendo')[0].region, solo = (nombre, clave) => pon(nombre, { ry: -3.02, solo: true, prendas: [['recuerdo', clave]] }, { k: 6 });
  const suyos = [...REGIONES.map((r) => [r.id, r.lugares]), [SUYA, regionDe(SUYA).lugares.map((l) => [l.id, l.nombre, l.clase])]];
  for (const [region, lugares] of suyos) for (const [id, , clase] of lugares) solo(`r-${id}`, `${clase}_${id}_${region}`);
  for (const v of [0, 1]) solo(`cordon-${v}`, `cordon_${v}`);
  for (const c of [...suyos.map(([r]) => r), 'oro']) solo(`cuenta-${c}`, `cuenta_${c}_4`);
  for (let i = 0; i < 18; i++) solo(`sitio-${i}`, `cuenta_oro_${i}`);
}
console.log(`[\n${tomas.map((t) => JSON.stringify(t)).join(',\n')}\n]`);

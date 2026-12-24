// (573) La cápsula del tiempo: cuándo sale el cofre de la ceiba y qué cintas lleva. Cuentas puras: node tests/cofre.mjs
import assert from 'node:assert/strict';
import { cofre, momentoDelDia } from '../app/static/fechas-3d.js';

const dia = (ms) => new Date(ms - 6 * 36e5).toISOString().slice(0, 10), ts = (iso) => Date.parse(iso) / 1000, HOY = '2027-03-03';
const carta = (autor, x = {}) => ({ autor, abierta: false, abre_fecha: null, abierta_ts: null, texto: null, ...x });
const de = (l, h, f = HOY, cumple = false) => cofre(l, f, h, dia, cumple);
const abierta = { abierta: true, abre_fecha: HOY, abierta_ts: ts('2027-03-03T14:00:00Z') };

assert.deepEqual(de([], 18), { cintas: [], abre: 0, abierto: false }, 'sin cartas no hay cofre');
assert.deepEqual(de([carta('Daf3r'), carta('Ana'), carta('Daf3r')], 18), { cintas: [0, 1, 0], abre: 0, abierto: false }, 'una cinta por carta, del color de quien la escribió');
const l = [carta('Daf3r'), carta('Ana', abierta)];
assert.deepEqual(de(l, 9), { cintas: [0, 1], abre: 17, abierto: false }, 'hasta las cinco sigue enterrada, aunque en el libro ya se pueda leer');
assert.deepEqual(de(l, 18), { cintas: [0], abre: 17, abierto: true }, 'a las cinco sale');
assert.deepEqual(de(l, 18, '2027-03-04'), { cintas: [0], abre: 0, abierto: false }, 'al día siguiente solo quedan las selladas');
assert.equal(de(l, 17, HOY, true).abre, 18, 'si hoy alguien cumple años, después del pastel');
const saldo = (cuando) => [carta('Ana', { abierta: true, abierta_ts: ts(cuando) })];
assert.equal(de(saldo('2027-03-03T23:00:00Z'), 18).abre, 17, 'la de una meta, el día que se llegó');
assert.equal(de(saldo('2027-03-04T03:30:00Z'), 22).abre, 0, 'si se abrió pasadas las nueve de la noche…');
assert.equal(de(saldo('2027-03-04T03:30:00Z'), 18, '2027-03-04').abre, 17, '…espera al día siguiente');
assert.ok(!JSON.stringify(de(l.map((c) => ({ ...c, texto: 'secreto' })), 18)).includes('secreto'), 'al valle no llega lo que dice ninguna carta');

const m = (turno, h, carta_ = 0, cumple = false) => momentoDelDia(turno, HOY, h, cumple, '', false, '', carta_);
assert.equal(m('vuelta', 17, 17), 'capsula');
assert.equal(m('fresca', 20.9, 17), 'capsula');
assert.equal(m('vuelta', 16.9, 17), 'vuelta', 'antes de la hora, lo de siempre');
assert.deepEqual([16.9, 17].map((h) => momentoDelDia('vuelta', '2027-02-03', h, false, '', false, '', 17)), ['obra', 'capsula'], 'en febrero, la cuadrilla deja la obra a la hora del cofre');
assert.equal(m('fresca', 21, 17), 'fresca', 'a las nueve se guarda');
assert.equal(m('n25-cena', 18, 17), 'n25-cena', 'en Navidad manda la Navidad: el cofre espera abierto en su sitio');
assert.equal(m('tp-lluvia', 17, 17), 'tp-lluvia', 'y con lluvia, la lluvia');
assert.equal(m('vuelta', 17, 18, true), 'cumple', 'primero el pastel');
assert.equal(m('fresca', 18, 18, true), 'capsula', 'y después el cofre');
assert.equal(momentoDelDia('fresca', HOY, 20.7, false, '', false, 'apagon', 17), 'capsula', 'con una carta que abrir, la luz no se va');
console.log('cofre: OK');

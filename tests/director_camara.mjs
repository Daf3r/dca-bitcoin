// 465 · El director de cámara del Modo ambiental: con lo que pasa en el valle, adónde se mira. Sin navegador: se simulan paseos enteros, segundo a
// segundo, con el tren dando su vuelta cada 64.
import assert from 'node:assert/strict';
import { cartelDeLaguna, MOMENTOS } from '../app/static/dia-3d.js';
import { FIESTA, planoSiguiente } from '../app/static/director-camara.js';
import { nombreDeFiesta, planoDeTele } from '../app/static/director-tele.js';

/** Un paseo de `min` minutos. Devuelve los planos: lugar, segundos y si el tren se vio. */
function paseo(d, min = 60) {
  const planos = [];
  let antes = ['portada'], lleva = 0, toca = 60, vistos = 0, calma = 4.2;
  for (let t = 0; t < min * 60; t++, lleva++) {
    // Asoma a los 9.6 s de cada vuelta y entra al túnel 11 después (valle3d/fuente/tren.js).
    const s = (t + 14) % 64, tren = s >= 9.6 && s <= 20.9 ? (s - 9.6) / 11.3 : null, p = planoSiguiente({ ...d, tren, falta: (9.6 - s + 64) % 64 }, { antes, lleva, toca });
    if (tren !== null && lleva > 8) vistos++;
    if (!p) continue;
    planos.push({ lugar: antes.at(-1), dura: lleva, vistos, calma });
    antes = [...antes.slice(-20), p.lugar];
    [lleva, toca, vistos, calma] = [0, p.segundos, 0, p.calma];
  }
  return planos;
}
const parte = (l, k) => l.filter((p) => p.lugar === k).reduce((a, p) => a + p.dura, 0) / l.reduce((a, p) => a + p.dura, 0);
const media = (l, k) => { const x = l.filter((p) => p.lugar === k).map((p) => p.dura); return x.reduce((a, b) => a + b, 0) / x.length; };

const DIAS = {
  'un día cualquiera': { h: 10, milpa: 'jilote' }, 'sin milpa': { h: 10 }, 'el rastrojo': { h: 10, milpa: 'rastrojo' }, 'una fiesta': { h: 10, momento: 'desfile', milpa: 'jilote' }, 'la noche': { h: 20.5 }, 'la madrugada': { h: 2, momento: 'noche' },
  'la lluvia': { h: 15, momento: 'lluvia', lluvia: 0.7, milpa: 'jilote' }, 'la tapisca': { h: 8, milpa: 'tapisca', faena: 'tapisca' }, 'el alba': { h: 5.8, milpa: 'jilote' }, 'las doce': { h: 23.9, momento: 'doce', cohetes: 1 },
  'el arcoíris': { h: 16, momento: 'charcos', arco: 1, milpa: 'jilote' }, 'los azacuanes': { h: 9, milpa: 'doblada', azacuanes: 'sur' }, 'un día de playa': { h: 11, momento: 'playa', milpa: 'rastrojo' }, 'el Viernes Santo': { h: 10, momento: 'silencio' },
};
const P = Object.fromEntries(Object.entries(DIAS).map(([k, d]) => [k, paseo(d)]));
const PERMITE = { portada: ['plaza', 'tu', 'cumbre', 'laguna', 'playa', 'milpa', 'tren'], playa: ['portada'], plaza: ['portada'], tren: ['portada', 'playa'], tu: ['cumbre', 'portada'], cumbre: ['tu', 'portada'], laguna: ['milpa', 'portada'], milpa: ['laguna', 'portada'] };
for (const [k, l] of Object.entries(P)) {
  assert.ok(l.length > 25, `${k}: ${l.length} planos en una hora`);
  for (let i = 1; i < l.length; i++) assert.ok(PERMITE[l[i - 1].lugar].includes(l[i].lugar), `${k}: de ${l[i - 1].lugar} a ${l[i].lugar}`);
  assert.ok(l.every((p) => p.dura >= 12 && p.dura <= 120), `${k}: ni parpadea ni se duerme`);
  assert.ok(l.every((p) => p.calma >= 4.2), `${k}: ningún vuelo con prisa`);
  // El viaducto, solo con el tren cruzándolo: el cartel dice que pasa, y pasa.
  assert.ok(l.filter((p) => p.lugar === 'tren').every((p) => p.vistos >= 10), `${k}: se fue al viaducto sin tren`);
  assert.deepEqual(paseo(DIAS[k]), l, 'con lo mismo, el mismo paseo');
}
const dia = P['un día cualquiera'];
assert.deepEqual([...new Set(dia.map((p) => p.lugar))].sort(), ['cumbre', 'laguna', 'milpa', 'playa', 'plaza', 'portada', 'tren', 'tu'], 'un día cualquiera se ve todo');
assert.ok(parte(P['un día de playa'], 'playa') > 0.35 && parte(P['un día de playa'], 'playa') > 4 * parte(dia, 'playa') && parte(P['un día de playa'], 'plaza') < 0.15, 'si el pueblo está en la playa, a la playa (554)');
assert.ok(parte(P['una fiesta'], 'plaza') > 0.45 && parte(dia, 'plaza') < 0.2 && media(P['una fiesta'], 'plaza') > 1.7 * media(dia, 'plaza'), 'con fiesta, a la plaza, y se queda más');
assert.ok(parte(P['la noche'], 'portada') > parte(dia, 'portada') + 0.1 && parte(P['la noche'], 'laguna') > 1.7 * parte(dia, 'laguna') && !P['la noche'].some((p) => p.lugar === 'milpa'), 'de noche, de lejos y al lago');
assert.ok(parte(P['la madrugada'], 'portada') + parte(P['la madrugada'], 'laguna') > 0.8);
assert.ok(parte(P['la tapisca'], 'milpa') > 1.8 * parte(dia, 'milpa') && !P['sin milpa'].some((p) => p.lugar === 'milpa') && parte(P['el rastrojo'], 'milpa') < parte(dia, 'milpa'), 'la milpa, en su temporada');
assert.ok(parte(P['la lluvia'], 'plaza') > 1.5 * parte(dia, 'plaza'), 'con lluvia, donde hay techo');
assert.ok(parte(P['el alba'], 'cumbre') > 1.4 * parte(dia, 'cumbre'), 'al salir el sol, arriba');
assert.ok(!P['las doce'].some((p) => p.lugar === 'tren') && parte(P['las doce'], 'portada') + parte(P['las doce'], 'plaza') > 0.8, 'los cohetes, de lejos y en la plaza');
for (const k of ['el arcoíris', 'los azacuanes']) assert.ok(Math.max(...P[k].filter((p) => p.lugar === 'portada').map((p) => p.dura)) >= 75, `${k}, de lejos y sin prisa`);
assert.ok(dia.filter((p) => p.lugar === 'tren').length >= 3, 'el tren sale varias veces por hora');
// (519) En la tele, además, se cruza a la orilla del lago; de madrugada, no. Sin decirlo (el Modo ambiental), nunca.
const tele = paseo({ ...DIAS['un día cualquiera'], orilla: true });
assert.ok(parte(tele, 'orilla') > 0.06 && parte(tele, 'orilla') < 0.2 && tele.every((p, i) => p.lugar !== 'orilla' || tele[i + 1]?.lugar === 'portada' || i === tele.length - 1), 'la orilla, una escena más, y se vuelve de lejos');
assert.ok(tele.some((p) => p.lugar === 'milpa') && tele.some((p) => p.lugar === 'tu') && !paseo({ ...DIAS['la madrugada'], orilla: true }).some((p) => p.lugar === 'orilla'));
// (553) En el Modo ambiental, además, uno se sienta en la cumbre: más al irse el sol y de noche. Sin decirlo (la tele), nunca.
const cima = (k) => paseo({ ...DIAS[k], cima: true });
for (const k of ['un día cualquiera', 'la noche']) {
  const l = cima(k), n = parte(l, 'arriba');
  assert.ok(n > 0.04 && n < 0.3 && l.every((p, i) => p.lugar !== 'arriba' || l[i - 1].lugar === 'portada' && [undefined, 'portada'].includes(l[i + 1]?.lugar)), `${k}: ${n}`);
}
assert.ok(parte(cima('la noche'), 'arriba') > parte(cima('un día cualquiera'), 'arriba') && !dia.some((p) => p.lugar === 'arriba'));
// (731, 732) La cena de los tres se va a ver a la cumbre, aunque en la plaza haya pupusas; cuando Puppy cocina, a la plaza. Igual en la tele que en el Modo ambiental.
for (const op of [{ orilla: true }, { cima: true }]) {
  const cena = paseo({ h: 19, momento: 'pupusas', cena: true, ...op }, 30), sin = paseo({ h: 19, momento: 'pupusas', ...op }, 30);
  assert.ok(parte(cena, 'cumbre') > 0.2 && parte(cena, 'plaza') > 0.1 && parte(sin, 'cumbre') < 0.1, `la cena: ${parte(cena, 'cumbre')} y ${parte(sin, 'cumbre')}`);
  assert.ok(parte(paseo({ h: 18, momento: 'cocina', ...op }), 'plaza') > 0.33, 'la cocina de Puppy, en la plaza');
}
// Elegir un lugar a mano: se queda lo que le tocó y el paseo sigue desde ahí.
assert.equal(planoSiguiente({ h: 10, tren: null, falta: 8 }, { antes: ['portada', 'cumbre'], lleva: 119, toca: 120 }), null);
assert.equal(planoSiguiente({ h: 10, tren: null, falta: 30 }, { antes: ['portada', 'gira'], lleva: 120, toca: 120 }).lugar, 'portada');
assert.deepEqual([...FIESTA].filter((m) => !MOMENTOS[m]), [], 'una fiesta que no existe');
// (807) En el paseo de la tele no se lee nada, salvo el nombre de una fiesta: tres palabras o menos.
const nombres = Object.keys(MOMENTOS).map((m) => [m, nombreDeFiesta(m, MOMENTOS[m][0])]).filter(([, x]) => x);
assert.deepEqual(nombres.filter(([, x]) => x.split(' ').length > 3), []);
assert.ok(nombres.some(([m]) => m === 'posada') && !nombres.some(([m]) => ['', 'cocina', 'reparten', 'lluvia', 'siesta'].includes(m)) && nombres.length < 45, `${nombres.length} con nombre`);
// El letrero dice lo que se ve: con el pescador en el muelle, en la milpa o en la plaza.
const muelle = (faena, pesca) => { globalThis.window = /** @type {any} */ ({ libroCielo: { dia: () => '2026-11-10', hora: () => 9, temporadaDelPueblo: () => ({ milpa: faena }) } }); return cartelDeLaguna(pesca)[1]; };
assert.match(muelle('', true), /^El pescador tantea la caña desde el muelle/);
assert.match(muelle('', false), /^Ahora el muelle está solo/);
assert.match(muelle('tapisca', false), /anda en la milpa/);
// ── (807) La tele: va a donde alguien hace algo ──
/** Lo que pasa a una hora, como lo dice el valle (actos.js): los hermanos en lo suyo, los vecinos en grupos que se arman y se deshacen, y en el reino la tarima, de telón a telón. */
function pasa({ hermanos = 'pelota', nieve = false, funcion = false, mas = (/** @type {number} */ _t) => [] }, t) {
  const l = [], grupo = (/** @type {string} */ id, /** @type {number} */ cada, /** @type {number} */ lejos) => l.push({ id: `con:${id}`, clase: 'vecinos', viveza: 0.35 + 0.4 * Math.abs(Math.sin(t / cada)), lleva: 30, falta: Infinity, lejos });
  if (hermanos) l.push({ id: nieve ? `cumbre:${hermanos}` : `tres:${hermanos}`, clase: 'hermanos', lugar: nieve ? 'cumbre' : 'tres', viveza: nieve ? 0.5 : 0.95, lleva: 600, falta: Infinity });
  if (hermanos && !nieve) l.push({ id: 'con:a+b+c', clase: 'hermanos', viveza: 0.8, lleva: 30, falta: Infinity, lejos: 40, con: ['a', 'b', 'c'] });
  // (810) Y un rato con cada uno, si andan abajo.
  if (hermanos && !nieve) for (const [i, k] of ['a', 'b', 'c', 'd', 'e'].entries()) l.push({ id: `rato:${k}`, clase: 'hermanos', rato: k, viveza: 0.45 + 0.3 * Math.abs(Math.sin(t / 70 + i)), lleva: 30, falta: Infinity, con: [k] });
  grupo('panadera+cartero', 90, 25); grupo('musico', 150, 45); grupo('osezna+osezno', 60, 30);
  if (funcion) { const s = t % 28; l.push({ id: `funcion:${Math.floor(t / 28) % 11}`, clase: 'funcion', viveza: 0.9, lleva: s - 1, falta: 25 - s, lejos: 70 }); }
  return [...l, ...mas(t)];
}
/** Un rato de tele, segundo a segundo. Devuelve los planos y de qué parte del reparto es cada uno. */
function sala(d, que = {}, min = 90) {
  /** @type {any[]} */
  const vistos = [{ id: 'casa', parte: 'casa', lugar: 'portada', desde: 0, hasta: Infinity }];
  let toca = 45;
  for (let t = 0; t < min * 60; t++) {
    const s = (t + 14) % 64, tren = s >= 9.6 && s <= 20.9 ? (s - 9.6) / 11.3 : null, actos = pasa(que, t), aqui = actos.find((a) => a.id === vistos.at(-1).id);
    const p = planoDeTele({ orilla: true, ...d, tren, falta: (9.6 - s + 64) % 64, actos, este: vistos.at(-1).lugar === 'acto' ? { viveza: aqui?.viveza ?? 0, cabe: Boolean(aqui) } : null, lejos: () => 45 }, { vistos: vistos.slice(-60), ahora: t, toca });
    if (!p) continue;
    Object.assign(vistos.at(-1), { hasta: t });
    vistos.push({ ...p, con: p.acto?.con, desde: t, hasta: Infinity });
    toca = p.segundos;
  }
  return vistos.slice(0, -1).map((v) => ({ ...v, dura: v.hasta - v.desde }));
}
const cuota = (l, k) => l.filter((v) => v.parte === k).reduce((a, v) => a + v.dura, 0) / l.reduce((a, v) => a + v.dura, 0);
/** A cada hora, entre cuánto y cuánto le toca a cada parte: [la portada, los hermanos y Puppy, la plaza y sus vecinos]. Con la regla de los diez minutos (810) los
 * hermanos se quedaban en 22 de cada cien: con un rato con cada uno vuelven a ser de 24 a 36. */
const HORAS = [
  ['la mañana, con los hermanos fuera', { h: 10, milpa: 'jilote' }, {}, [0.25, 0.36], [0.24, 0.36], [0.18, 0.3]],
  ['la mañana en el reino, con la tarima', { h: 10 }, { funcion: true }, [0.25, 0.36], [0.22, 0.36], [0.16, 0.28]],
  ['la mañana, con ellos en su nieve', { h: 6.5, milpa: 'jilote' }, { hermanos: 'descansan', nieve: true }, [0.25, 0.4], [0.1, 0.3], [0.2, 0.42]],
  ['el almuerzo', { h: 12.7, momento: 'comen' }, { hermanos: 'comen' }, [0.25, 0.36], [0.24, 0.36], [0.18, 0.3]],
  ['la tarde', { h: 16, milpa: 'doblada' }, { hermanos: 'alas' }, [0.25, 0.36], [0.24, 0.36], [0.18, 0.3]],
  ['una fiesta en la plaza', { h: 11, momento: 'desfile' }, {}, [0.22, 0.34], [0.06, 0.2], [0.4, 0.6]],
  ['la cena de los tres', { h: 19, momento: 'fresca', cena: true }, { hermanos: 'cenan', nieve: true }, [0.34, 0.5], [0.08, 0.28], [0.1, 0.3]],
  ['la noche', { h: 20.5, momento: 'fresca' }, { hermanos: 'cuento', nieve: true }, [0.34, 0.5], [0.08, 0.28], [0.1, 0.3]],
];
for (const [k, d, que, casa, hermanos, plaza] of /** @type {any[]} */ (HORAS)) {
  const l = sala(d, que), q = ['casa', 'hermanos', 'plaza', 'funcion', 'otros'].map((x) => cuota(l, x)), di = `${k}: ${q.map((x) => Math.round(x * 100)).join(' · ')}`;
  for (const [i, [a, b]] of [casa, hermanos, plaza].entries()) assert.ok(q[i] >= a && q[i] <= b, `${di} (la ${i + 1}.ª, entre ${a} y ${b})`);
  assert.ok(l.every((v) => v.dura >= 10 && v.dura <= 130), `${di}: ni parpadea ni se duerme (${l.map((v) => v.dura).sort((a, b) => a - b).slice(0, 3)})`);
  assert.ok(l.every((v, i) => !i || v.id !== l[i - 1].id), `${di}: no repite el mismo plano`);
  // (810) Nada vuelve antes de diez minutos; con fiesta en la plaza, ella y los suyos sí.
  for (const [i, v] of l.entries()) { const y = v.parte === 'casa' || (d.momento === 'desfile' && v.parte === 'plaza') ? null : l.slice(0, i).findLast((x) => x.id === v.id); assert.ok(!y || v.desde - y.hasta >= 600, `${di}: ${v.id} vuelve a los ${y && v.desde - y.hasta} s`); }
  // Los datos están en la portada: nunca más de un minuto y medio sin ella. (816)
  let sin = 0;
  for (const v of l) { sin = v.parte === 'casa' ? 0 : sin + v.dura; assert.ok(sin < 100, `${di}: ${sin} s sin ver la portada`); }
  // Lo que está lejos, desde la portada y de vuelta a ella.
  for (const [i, v] of l.entries()) if (['playa', 'orilla', 'cumbre', 'laguna', 'tu', 'tren'].includes(v.lugar)) assert.ok((!i || l[i - 1].parte === 'casa') && (!l[i + 1] || l[i + 1].parte === 'casa'), `${di}: de ${l[i - 1]?.lugar} a ${v.lugar} y a ${l[i + 1]?.lugar}`);
  assert.deepEqual(sala(d, que).map((v) => v.id), l.map((v) => v.id), 'con lo mismo, el mismo paseo');
  if (process.env.DICE) console.log(di, l.length, 'planos');
}
// De madrugada, como siempre: de lejos y con calma.
const madruga = sala({ h: 2, momento: 'noche' }, { hermanos: 'duermen', nieve: true });
assert.ok(cuota(madruga, 'casa') > 0.5 && cuota(madruga, 'casa') + madruga.filter((v) => v.lugar === 'laguna').reduce((a, v) => a + v.dura, 0) / 5400 > 0.75 && !madruga.some((v) => ['tres', 'cumbre', 'acto', 'orilla'].includes(v.lugar)), `la madrugada: ${cuota(madruga, 'casa')}`);
// Un vecino que no existe en ningún lado, con algo que hacer: se le va a ver sin tocar la cámara. Uno que está ahí sin hacer nada, no hace falta.
for (const clase of ['vecinos', 'gente-de-manana']) {
  const nuevo = sala({ h: 10 }, { mas: (/** @type {number} */ t) => (t > 600 && t < 1500 ? [{ id: 'con:recien-llegado', clase, viveza: 0.9, lleva: t - 600, falta: 1500 - t, lejos: 30 }] : []) }, 40), van = nuevo.filter((v) => v.id === 'con:recien-llegado');
  assert.ok(van.length >= 1 && van[0].desde < 900 && van.every((v) => v.hasta < 1512), `al recién llegado (${clase}) se le va a ver: ${van.map((v) => [v.desde, v.hasta])}`);
}
assert.ok(!sala({ h: 10 }, { mas: () => [{ id: 'con:quieto', clase: 'vecinos', viveza: 0.05, lleva: 60, falta: Infinity, lejos: 30 }] }, 20).slice(0, 6).some((v) => v.id === 'con:quieto'), 'a quien no hace nada no se le busca');
// Se llega cuando empieza y se ve hasta el final: un rato de cincuenta segundos que empieza en el diez.
const corto = sala({ h: 10 }, { mas: (/** @type {number} */ t) => (t > 560 && t < 650 ? [{ id: 'con:entrega', clase: 'hermanos', viveza: 1, lleva: t - 600, falta: 650 - t, lejos: 40 }] : []) }, 14).find((v) => v.id === 'con:entrega');
assert.ok(!corto || (corto.desde >= 588 && corto.hasta >= 648 && corto.hasta <= 656), `la carta se ve entera: ${corto && [corto.desde, corto.hasta]}`);
console.log(`465 · El director de cámara: ${Object.keys(DIAS).length} paseos de una hora, sin repetir plano ni saltar la ladera; y el de la tele, ${HORAS.length} horas del día`);

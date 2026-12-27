// 465 · El director de cámara del Modo ambiental: con lo que pasa en el valle, adónde se mira. Sin navegador: se simulan paseos enteros, segundo a
// segundo, con el tren dando su vuelta cada 64.
import assert from 'node:assert/strict';
import { cartelDeLaguna, MOMENTOS } from '../app/static/dia-3d.js';
import { FIESTA, planoSiguiente } from '../app/static/director-camara.js';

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
// El letrero dice lo que se ve: con el pescador en el muelle, en la milpa o en la plaza.
const muelle = (faena, pesca) => { globalThis.window = /** @type {any} */ ({ libroCielo: { dia: () => '2026-11-10', hora: () => 9, temporadaDelPueblo: () => ({ milpa: faena }) } }); return cartelDeLaguna(pesca)[1]; };
assert.match(muelle('', true), /^El pescador tantea la caña desde el muelle/);
assert.match(muelle('', false), /^Ahora el muelle está solo/);
assert.match(muelle('tapisca', false), /anda en la milpa/);
console.log(`465 · El director de cámara: ${Object.keys(DIAS).length} paseos de una hora, sin repetir plano ni saltar la ladera`);

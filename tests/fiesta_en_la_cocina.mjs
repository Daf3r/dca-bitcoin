// (789) Si una meta cae mientras sirven la sopa, la cuchara y los tazones siguen la misma trayectoria que sin la visita de la reina.
import assert from 'node:assert/strict';
import { piezasDelMapa } from './piezas_del_mapa.mjs';
/** @type {any} */
const nada = new Proxy(() => nada, {
  get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada),
  set: () => true,
});
/** @type {any} */ (globalThis).document = {
  createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }),
  hidden: false,
  fonts: { status: 'loaded' },
};
async function corre(mapa) {
  const P = await piezasDelMapa(
    mapa,
    `
  export { llegan } from './osos.js';
  export { vida } from './vida.js';
  export { momentos } from './momentos.js';
  export { hay } from './aparte.js';`
  );
  const diez = P.hay('los-diez'),
    pel = P.hay('peluche');
  if (diez) P.llegan(diez.visten);
  P.llegan(pel.visten);

  function sirve({ hoy, nav, visita, tarde, clase, largo, inicio, prueba, sin }) {
    const g = P.vida(),
      m = P.momentos(
        g,
        false,
        t => 17.75 * 3600 + inicio + t,
        () => ({ hoy, hora: 18, turno: 'cocina' })
      );
    g.crecen(hoy);
    m.suma(P.hay('plaza-viva'));
    if (tarde) m.suma(pel);
    if (diez && !sin) m.suma(diez);
    if (!tarde) m.suma(pel);
    const dato = '17.75' + (nav ? ' diciembre' : '') + (visita ? ' visita' : '');
    m.pon('', true, '', nav);
    m.pon('cocina', true, dato, nav);
    const quienes = ['peluche', 'osezna', 'osezno', 'abuela'];
    const puestos = q => g.todos.find(s => s.quien === q);
    const servicio = [],
      llegan = new Set();
    // MANO_D en osos.js. Una copa extra puede atravesar el tazón sin alterar su posición.
    const mano = puestos('abuela').huesos[12],
      agarrados = [];
    let osos = Infinity,
      tren = Infinity;
    let campana = false,
      cohetes = false;
    for (let n = 0; n <= 5 * (largo + 26); n++) {
      const t = n / 5;
      if (prueba && t === 5) m.pon('meta', false, clase, nav);
      if (prueba && t === 5 + largo) m.pon('cocina', false, dato, nav);
      m.mueve(t);
      g.anima(t, [0, 0], false, null);
      m.remata(t);
      if (t > 5 && t < 5 + largo) {
        for (const s of g.todos) if (s.obj.visible && diez?.anchos?.[s.quien]) llegan.add(s.quien);
        campana ||= Boolean(m.campana);
        cohetes ||= m.cohetes > 0;
      }
      const lugar = quienes.map(q => {
        const s = puestos(q);
        assert.ok(s?.obj.visible, `${q} se fue de la cocina a los ${t} s`);
        return [q, ...s.obj.position.toArray()];
      });
      const platos = pel.revisa().map(o => [o.que, ...o.p.toArray()]);
      const uno = puestos('osezna').obj,
        otro = puestos('osezno').obj;
      osos = Math.min(osos, uno.position.distanceTo(otro.position));
      const globero = puestos('globero')?.obj,
        sombrerero = puestos('sombrerero')?.obj;
      if (visita && (t < 5 || t > 5 + largo + 14) && globero?.visible && sombrerero?.visible)
        tren = Math.min(tren, globero.position.distanceTo(sombrerero.position));
      servicio.push([...lugar, ...platos]);
      agarrados.push(mano.children.filter(o => o.visible).length);
    }
    return { servicio, llegan, campana, cohetes, tren, osos, agarrados };
  }

  let cuadros = 0;
  const casos = [
    ['campamento', 24, '2026-12-28', false, true, 51],
    ['millon', 24, '2027-05-21', true, false, 125],
  ];
  if (mapa === 'reino')
    casos.push(
      ['principal', 12, '2027-02-11', false, false, 40],
      ['intermedia', 6, '2027-05-21', true, true, 285],
      ['principal', 12, '2027-02-11', false, true, 40, true]
    );
  for (const [clase, largo, hoy, visita, tarde, inicio, sin = false] of casos) {
    const caso = { sin, hoy, nav: hoy.includes('-12-'), visita, tarde, clase, largo, inicio };
    const base = sirve({ ...caso, prueba: false }),
      con = sirve({ ...caso, prueba: true });
    if (mapa === 'remiendo') {
      assert.ok(con.llegan.has('hechicero') && con.llegan.has('martillo'));
    } else if (diez && !sin && largo > 6 && !['tortuga', 'islas'].includes(mapa)) {
      assert.ok(con.llegan.has('reina') && con.llegan.has('heraldo') && con.llegan.has('juglar'), `${clase} sin la comitiva`);
    } else assert.equal(con.llegan.size, 0, 'llegaron invitados sin comitiva');
    if (largo > 6) assert.ok(con.cohetes, `${clase} sin cohetes`);
    assert.deepEqual(con.agarrados, base.agarrados, 'la abuela cambió lo que lleva en la mano');
    for (const caso of [base, con]) {
      assert.ok(caso.osos > 2, `los dos oseznos se acercaron a ${caso.osos} m durante el servicio`);
      if (visita) assert.ok(Number.isFinite(caso.tren) && caso.tren > 3, `el sombrerero y el globero a ${caso.tren} m`);
    }
    assert.ok(con.campana, `${clase} sin la campana`);
    assert.ok(
      base.servicio.some(l => l.some(([q]) => q.startsWith('el tazón'))),
      'sin tazones en la comparación'
    );
    for (const [n, datos] of base.servicio.entries()) {
      const llega = con.servicio[n];
      assert.equal(llega.length, datos.length, `${clase} cambió la vajilla a los ${n / 5} s`);
      for (const [i, [q, x, y, z]] of datos.entries()) {
        const [otro, a, b, c] = llega[i];
        assert.equal(otro, q);
        const d = Math.hypot(a - x, b - y, c - z);
        assert.ok(d < 0.01, `${clase}, ${q} se desvió ${d} m en el segundo ${n / 5}`);
      }
      cuadros++;
    }
    console.log('ok', mapa || 'valle', clase, hoy, [...con.llegan].join(', '));
  }
  console.log('OK cocina, con y sin fiesta en', cuadros, 'cuadros');
}
for (const mapa of ['reino', '', 'remiendo', 'tortuga', 'islas']) await corre(mapa);

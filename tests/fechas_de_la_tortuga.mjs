// (848) Los diez vecinos de la montaña tortuga en las fechas del pueblo, de la posada al Año Nuevo, y en la fiesta de una meta. Que vayan a cada una sin que haya más osos que antes, que nadie se roce ni lleve dos
// sombreros, que lo que trae cada quien esté en las manos de alguien que se ve, que si su archivo llega tarde nadie salte, y que donde no van no vaya ninguno.
// Arma la plaza con las piezas del valle, sin navegador; necesita npm ci --prefix valle3d.
import assert from 'node:assert/strict';
import { build } from '../valle3d/mundos.mjs';

/** @type {any} */
const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
/** @type {any} */ (globalThis).document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false, fonts: { status: 'loaded' }, documentElement: { dataset: { mundo: 'tortuga' } } };
/** @type {any} */ (globalThis).DE_CORRIDO = true;
process.env.MUNDO = 'tortuga'; // mundos.mjs lo lee al empezar
const { outputFiles } = await build({
  stdin: { contents: "import './aparte.js'; export { vida } from './vida.js'; export { hay } from './aparte.js'; export { llegan } from './osos.js'; export { momentos } from './momentos.js'; export { aire } from './camina.js';", resolveDir: new URL('../valle3d/fuente', import.meta.url).pathname },
  write: false, bundle: true, format: 'esm', target: 'es2022', platform: 'node', logLevel: 'error',
});
const R = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`), diez = R.hay('los-diez'), pel = R.hay('peluche');
const DIEZ = ['cuidadora', 'nidera', 'coralero', 'buza', 'caracolero', 'lanchero', 'redera', 'coquera', 'vidriero', 'surfito'], NO_CUENTAN = ['guia', 'camisita', 'chiquitin', 'tu', 'peluche'], CABEZA = 2, FUENTE = [-45.6, 104.2], AFUERA = 30;
const ok = (/** @type {string} */ q) => console.log(`ok   ${q}`), epoca = (/** @type {string} */ f) => f.slice(5) >= '12-01' || f.slice(5) <= '01-06';

/** Las fechas: el guion, su día, su dato y quiénes van de los diez. @type {[string, string, string, string][]} */
const VAN = [
  ['posada', '2026-12-09', '', 'nidera'], ['compras', '2026-12-23', '', 'redera'], ['tamales', '2026-12-24', '', 'coquera lanchero'], ['cena', '2026-12-31', '', 'nidera lanchero'], ['estrena', '2026-12-25', '', 'lanchero surfito'],
  ['limpia', '2026-12-31', '', 'coquera lanchero'], ['limpia', '2027-01-01', '', 'redera'], ['finde', '2026-12-31', '', 'caracolero'], ['recalentado', '2027-01-01', '', 'lanchero'], ['genesis', '2027-01-03', '', 'vidriero'],
  ['guarda', '2027-01-06', '', 'lanchero'], ['abuelos', '2027-01-17', '', 'cuidadora lanchero'], ['cafe', '2027-02-06', '', 'cuidadora lanchero'], ['amistad', '2027-02-14', '', 'buza lanchero vidriero'], ['boda', '2027-02-27', '', 'caracolero redera'],
  ['ramos', '2027-03-21', '', 'coquera redera'], ['silencio', '2027-03-26', '', 'cuidadora nidera'], ['cumple', '2027-04-12', '', 'buza nidera lanchero'], ['cumple', '2027-04-12', 'cartero', 'buza nidera'], ['lectura', '2027-04-23', '', 'buza coralero'],
  ['cruz', '2027-05-03', '', 'coquera redera'], ['mananitas', '2027-05-10', '', 'cuidadora surfito'], ['almuerzo', '2027-05-10', '', 'redera lanchero'], ['pizza', '2027-05-22', '', 'buza lanchero'], ['padre', '2027-06-17', '', 'lanchero surfito'],
  ['arbol', '2027-06-21', '', 'coralero cuidadora'], ['maestro', '2027-06-22', '', 'buza cuidadora'], ['adorna', '2027-08-05', '', 'lanchero redera vidriero'], ['elotes', '2027-08-05', '', 'coquera lanchero'], ['baile', '2027-08-05', '', 'buza coquera lanchero'],
  ['moneda', '2027-09-07', '', 'lanchero vidriero'], ['ahuachapan', '2027-09-07', '', 'lanchero nidera'], ['antorcha', '2027-09-14', '', 'coralero surfito'], ['farolitos', '2027-09-14', '', 'lanchero nidera vidriero'], 
  ['patria', '2027-09-15', '', 'coralero lanchero'], ['cuelga', '2027-10-01', '', 'lanchero surfito'], ['pinata', '2027-10-01', '', 'coquera redera'], ['dulces', '2027-10-01', '', 'coquera surfito'], ['cartas', '2027-10-09', '', 'buza'],
  ['difuntos', '2027-11-01', '', 'cuidadora redera'], ['velitas', '2027-11-02', '', 'lanchero nidera'], ['musicos', '2027-11-22', '', 'buza coquera lanchero'], ['mangos', '2027-04-10', '', 'lanchero'], ['atolada', '2027-08-14', '', 'cuidadora'],
  ['mejenga', '2027-02-07', '', 'surfito'], ['domingo', '2027-02-07', '', 'redera'], ['telescopio', '2027-02-06', '', 'caracolero'], ['globos', '2027-02-06', '', 'coralero'], ['fotografo', '2027-02-06', '', 'buza lanchero'], ['inaugura', '2027-03-10', 'kiosco', 'cuidadora lanchero'],
];
/** A estas no va ninguno: son de los de siempre, o andan todos lejos. @type {[string, string][]} */
const NO_VAN = [['desfile', '2027-09-15'], ['calabiuza', '2027-10-31'], ['aniversario', '2027-06-08'], ['palmas', '2027-05-02'], ['playa', '2027-03-22'], ['concurso', '2027-10-24'], ['misa', '2027-03-07']];
/** Los días en que nadie toca, ni baila, ni brinca. */
const CALLADOS = ['silencio', 'difuntos', 'velitas'];

/** Una plaza de ese día. `SEG` va con el reloj del guion. @param {string} hoy */
const nueva = (hoy, conDiez = true, turno = '') => {
  const g = R.vida(); g.crecen(hoy); R.llegan(diez.visten); R.llegan(pel.visten);
  const m = R.momentos(g, false, (/** @type {number} */ t) => 36000 + t, () => ({ hoy, hora: 10, s: 0, turno })); if (conDiez) m.suma(diez); m.suma(pel);
  return [g, m];
};
const seVen = (/** @type {any} */ g) => g.todos.filter((/** @type {any} */ s) => s.obj.visible && Math.abs(s.obj.position.x + 33) < AFUERA && Math.abs(s.obj.position.z - 104) < AFUERA);
/** Cuánto mide de lado a lado lo que va en la cabeza: los bigotes y la boca que se mueven son chiquitos; un gorro, no. @param {any} o */
const ancho = (o) => { let a = 0; o.traverse((/** @type {any} */ h) => { if (h.geometry) { h.geometry.computeBoundingBox(); const b = h.geometry.boundingBox; a = Math.max(a, b.max.x - b.min.x); } }); return a; };
const anda = (/** @type {any} */ g, /** @type {any} */ m, /** @type {number} */ t) => { m.mueve(t); g.anima(t, [0, 0], false, null); m.remata(t); };

// 1. Van los que tienen que ir, sin que haya más osos que con los de siempre (o nueve), cada uno con un solo sombrero y fuera de la fuente. 2. Dos minutos seguidos, y nadie se roza.
{
  let peor = Infinity, justo = '', cerca = Infinity;
  for (const [k, hoy, dato, quienes] of VAN) {
    const cual = `${k}${dato ? ` (${dato})` : ''} del ${hoy}`, cuantos = /** @type {number[]} */ ([]);
    for (const con of [false, true]) {
      const [g, m] = nueva(hoy, con);
      m.pon(k, true, dato, epoca(hoy));
      for (const t of [40, 40.03, 40.06]) anda(g, m, t);
      const hay = seVen(g).filter((/** @type {any} */ s) => !NO_CUENTAN.includes(s.quien)); cuantos.push(hay.length);
      if (!con) continue;
      const van = hay.map((/** @type {any} */ s) => s.quien).filter((/** @type {string} */ q) => DIEZ.includes(q)).sort();
      if (process.env.LISTA) { if (String(van) !== String(quienes.split(' ').sort())) console.log(`     ${cual}: van ${van}, y decía ${quienes} (${cuantos})`); } else assert.deepEqual(van, quienes.split(' ').sort(), `${cual}: van ${van.join(', ') || 'ninguno'}`);
      if (process.env.LISTA) { if (cuantos[1] > Math.max(9, cuantos[0])) console.log(`     ${cual}: ${cuantos}: ${hay.map((/** @type {any} */ s) => s.quien)}`); } else assert.ok(cuantos[1] <= Math.max(9, cuantos[0]), `${cual}: ${cuantos[1]} osos, y antes ${cuantos[0]}`);
      g.grupo.updateMatrixWorld(true);
      for (const s of hay.filter((/** @type {any} */ x) => DIEZ.includes(x.quien))) {
        assert.equal(s.huesos[CABEZA].children.filter((/** @type {any} */ o) => !o.isBone && o.visible && ancho(o) > 24).length, 0, `${cual}: ${s.quien} lleva otra cosa en la cabeza`);
        const l = Math.hypot(s.obj.position.x - FUENTE[0], s.obj.position.z - FUENTE[1]); cerca = Math.min(cerca, l); assert.ok(l >= 3, `${cual}: ${s.quien} está a ${l.toFixed(1)} m del centro de la fuente`);
      }
      // Lo que cuelga de una mano es de alguien que está: si se fue, se lo llevó o se lo pasó a quien tomó su turno.
      g.grupo.traverse((/** @type {any} */ o) => { if (o.visible && /^de /.test(o.name ?? '')) { let p = o; while (p && !g.todos.some((/** @type {any} */ s) => s.obj === p)) p = p.parent; assert.ok(p?.visible, `${cual}: algo quedó en la mano de quien no está`); } });
      for (let t = 0; t < 120; t += 0.2) {
        anda(g, m, t);
        const ven = g.todos.filter((/** @type {any} */ s) => s.obj.visible && !['guia', 'camisita', 'chiquitin', 'tu'].includes(s.quien));
        for (const [i, a] of ven.entries()) for (const b of ven.slice(i + 1)) {
          if (!DIEZ.includes(a.quien) && !DIEZ.includes(b.quien)) continue;
          const p = a.obj.position, q = b.obj.position; if (Math.abs(p.y - q.y) > 2.4) continue;
          const l = Math.hypot(p.x - q.x, p.z - q.z) - R.aire(a, b); if (l < peor) { peor = l; justo = `${a.quien} y ${b.quien}, ${cual}`; }
          if (process.env.LISTA && l < -0.35) console.log(`     ${cual}: ${a.quien} y ${b.quien} a los ${t.toFixed(0)} s, ${l.toFixed(2)} m`);
          else assert.ok(l > -0.6, `${cual}: ${a.quien} y ${b.quien} se rozan a los ${t.toFixed(0)} s (${l.toFixed(2)} m)`);
        }
        if (CALLADOS.includes(k)) for (const s of ven) assert.ok(s.obj.position.y < 5.2, `${cual}: ${s.quien} brinca`);
      }
    }
  }
  ok(`en ${VAN.length} fechas van los que tienen que ir, con un solo sombrero y a ${cerca.toFixed(1)} m de la fuente o más; en dos minutos nadie se roza (lo más justo, ${justo}: ${peor.toFixed(2)} m)`);
}

// 3. Si su archivo llega con la fiesta empezada, el turno pasa de unos a otros andando: nadie salta.
{
  let salto = 0, quien = '';
  for (const [k, hoy, dato] of VAN) {
    const [g, m] = nueva(hoy, false), antes = new Map(), dt = 1 / 30;
    m.pon(k, true, dato, epoca(hoy));
    for (let n = 0; n * dt < 32; n++) {
      const t = n * dt;
      if (n === 120) { m.suma(diez); m.pon(k, false, dato, epoca(hoy)); }
      anda(g, m, t);
      const ven = seVen(g);
      for (const s of ven) {
        const p = s.obj.position.toArray(), l = antes.get(s) ?? [];
        if (l.length === 2 && n > 118 && p[2] > 95) { const d = Math.hypot(...p.map((/** @type {number} */ v, /** @type {number} */ i) => v - 2 * l[1][i] + l[0][i])); if (d > salto) { salto = d; quien = `${s.quien}, ${k}`; } assert.ok(d < 0.3, `${k}: al llegar tarde, ${s.quien} salta ${d.toFixed(2)} m a los ${(t - 4).toFixed(2)} s`); }
        antes.set(s, [...l, p].slice(-2));
      }
      for (const s of antes.keys()) if (!ven.includes(s)) antes.delete(s);
    }
  }
  ok(`si su archivo llega con la fiesta empezada, nadie salta (lo peor, ${quien}: ${(salto * 100).toFixed(0)} cm)`);
}

// 4. Donde no van, no va ninguno.
for (const [k, hoy] of NO_VAN) {
  const [g, m] = nueva(hoy); m.pon(k, true, '', epoca(hoy)); for (const t of [40, 40.03]) anda(g, m, t);
  const van = seVen(g).map((/** @type {any} */ s) => s.quien).filter((/** @type {string} */ q) => DIEZ.includes(q)); assert.deepEqual(van, [], `a ${k} va ${van}`);
}
ok(`a ${NO_VAN.map(([k]) => k).join(', ')} no va ninguno`);

// 5. Una meta cruzada mientras los hermanos están en la plaza: nadie se mueve de su sitio, nadie se va y todos lo celebran.
{
  let mas = 0, quien = '';
  const RATO = { reparten: 'correo', comen: 'almuerzoplaya', siestaTres: 'siestaplaya' };
  for (const [turno, k] of Object.entries(RATO)) for (const hoy of ['2027-02-03', '2026-12-10']) for (const clase of ['intermedia', 'principal', 'campamento']) {
    const cual = `meta (${clase}) en ${k} del ${hoy}`, [g, m] = nueva(hoy, true, turno); m.pon(k, true, '', epoca(hoy)); for (const t of [40, 40.03, 40.06]) anda(g, m, t);
    g.grupo.updateMatrixWorld(true); const alto = (/** @type {any} */ s) => s.huesos[CABEZA].matrixWorld.elements[13], altos = new Map(g.todos.map((/** @type {any} */ s) => [s.quien, alto(s)])), antes = new Map(seVen(g).map((/** @type {any} */ s) => [s.quien, s.obj.position.clone()])), diezAntes = [...antes.keys()].filter((q) => DIEZ.includes(q)); assert.ok(diezAntes.length >= 2, `${cual}: había ${diezAntes}`);
    m.pon('meta', false, clase, epoca(hoy)); const brincan = new Set();
    for (let t = 40.1; t < 58; t += 1 / 15) {
      anda(g, m, t); g.grupo.updateMatrixWorld(true); const ven = seVen(g); assert.deepEqual(ven.map((/** @type {any} */ s) => s.quien).sort(), [...antes.keys()].sort(), `${cual}: cambió quién está, a los ${(t - 40).toFixed(1)} s`);
      for (const s of ven) {
        if (k === 'correo' && /^osezn/.test(s.quien)) continue; // a esa hora los dos chicos corretean por toda la plaza
        const p = s.obj.position, a = antes.get(s.quien), l = Math.hypot(p.x - a.x, p.z - a.z); if (l > mas) { mas = l; quien = `${s.quien}, ${cual}`; } assert.ok(l < 0.6, `${cual}: ${s.quien} se fue ${l.toFixed(2)} m de su sitio`); if (alto(s) - altos.get(s.quien) > 0.3) brincan.add(s.quien);
      }
    }
    assert.ok(brincan.size >= 2, `${cual}: solo brinca ${[...brincan]}`);
  }
  ok(`si se cruza una meta con los hermanos en la plaza, cada quien celebra en su sitio${quien && ` (el que más se movió, ${quien}: ${(mas * 100).toFixed(0)} cm)`}`);
}

// 6. Del 25 de diciembre al 6 de enero los Reyes van por la orilla de la plaza: no le pasan por encima a nadie.
{
  let cerca = 99, quien = '';
  for (let n = 0; n < 13; n++) for (const k of ['marea', 'correo', 'almuerzoplaya', 'siestaplaya', 'hamaca', 'tendedero', 'frascos', 'limpia']) {
    const hoy = new Date(Date.UTC(2026, 11, 25 + n)).toISOString().slice(0, 10), [g, m] = nueva(hoy); m.pon(k, true, '', true); m.ponDias({ tren: false, reyes: n / 12 }); for (const t of [40, 40.03]) anda(g, m, t);
    for (const s of seVen(g)) for (const r of m.reyes) { const l = Math.hypot(s.obj.position.x - r.x, s.obj.position.z - r.z); if (l < cerca) { cerca = l; quien = `${s.quien}, ${k} del ${hoy}`; } assert.ok(l > 2.6, `${k} del ${hoy}: un rey está a ${l.toFixed(2)} m de ${s.quien}`); }
  }
  // Esos días la redera tiende la red en otro sitio, y ahí tampoco le pasa nadie por encima.
  for (const k of ['marea', 'siestaplaya', 'hamaca']) {
    const [g, m] = nueva('2026-12-29'), re = () => g.todos.find((/** @type {any} */ s) => s.quien === 'redera'); m.pon(k, true, '', true);
    for (let t = 0; t < 120; t += 0.2) { anda(g, m, t); for (const s of seVen(g)) if (s !== re()) { const l = Math.hypot(s.obj.position.x - re().obj.position.x, s.obj.position.z - re().obj.position.z) - R.aire(s, re()); assert.ok(l > -0.4, `${k} con los Reyes: ${s.quien} roza a la redera a los ${t.toFixed(0)} s (${l.toFixed(2)} m)`); } }
  }
  ok(`los Reyes pasan a ${cerca.toFixed(1)} m o más de cada quien (${quien})`);
}
console.log('OK');

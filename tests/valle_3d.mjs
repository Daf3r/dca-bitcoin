// El valle en 3D: que cada momento del año se arme sin errores, que ningún turno del calendario se quede sin guion y que las fechas que solo
// cuenta el 3D no le quiten el sitio a una fiesta ni a la lluvia. Libros de prueba, sin red.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { circoDelDia, diaDelHuerto, huertoDelDia, obraDelDia, turnoDelCirco, turnoDelHuerto, turnoDeObra, turnoDeVisita, visitaDelDia } from '../app/static/en-el-pueblo.js';
import { escenaSonora } from '../app/static/escenas-sonoras.js';
import { fechaEspecial, frente, invierno, laLuz, luces, momentoDelDia, tiempoDelValle } from '../app/static/fechas-3d.js';
import { pagina, servidor } from './segunda_base.mjs';
import { sinTarjeta } from './sin_tarjeta.mjs';

// ---------------------------------------------------------------- las cuentas, sin navegador
assert.equal(fechaEspecial('2027-05-22', 12), 'pizza');
assert.equal(fechaEspecial('2027-05-22', 21), '', 'a las 21:00 ya recogieron');
assert.equal(fechaEspecial('2027-02-15', 9), 'cafe');
assert.equal(fechaEspecial('2027-02-16', 9), '', 'el café, cada tercer día');
assert.equal(momentoDelDia('tarde', '2027-09-07', 15), 'moneda');
assert.equal(momentoDelDia('tp-lluvia', '2027-09-07', 15), 'tp-lluvia', 'si llueve, llueve');
// (580) La noche del 7, los farolitos: ningún poste se prende, el farolero no sale y a las diez vuelve la luz. Con cumpleaños, el pastel y con luz.
assert.deepEqual([17.7, 17.75, 21.9, 22].map((h) => momentoDelDia(h < 22 ? 'fresca' : 'duerme', '2027-09-07', h)), ['moneda', 'ahuachapan', 'ahuachapan', 'duerme']);
const sinApagon = { apagon: () => false }, papel = (f, h, otra) => { const l = luces(f, h, 'fresca', laLuz(sinApagon, f, h, otra)); return [l.sale, l.apagon ?? 0]; };
assert.deepEqual([papel('2027-09-07', 17.6), papel('2027-09-07', 21), papel('2027-09-07', 22), papel('2027-09-07', 17.6, true), papel('2027-09-08', 17.6)], [[false, 0.01], [false, 0.01], [false, 0], [true, 0], [true, 0]]);
assert.equal(luces('2027-09-07', 21.5, 'fresca', 'papel').ventanas, 1, 'esa noche nadie apaga su ventana');
// (581) El 15 de septiembre, antes y después del desfile se van a casa a cambiarse.
assert.deepEqual([['p15-banderitas', 6.6], ['p15-banderitas', 6 + 40 / 60], ['p15-banderitas', 6 + 50 / 60], ['desfile', 7], ['desfile', 11 + 50 / 60], ['desfile', 11 + 51 / 60], ['desfile', 11 + 54 / 60], ['p15-plaza', 12], ['p15-plaza', 12 + 10 / 60]].map(([t, h]) => momentoDelDia(t, '2027-09-15', h)),
  ['p15-banderitas', 'visten', 'vistiendose', 'desfile', 'desfile', 'guardan', 'vistiendose', 'visten', 'p15-plaza']);
// (583) Flores y Palmas: el primer domingo de mayo, de tres a cinco y tres cuartos; si alguien pide lluvia para ese día, no salen.
assert.deepEqual([2027, 2028, 2029, 2030].map((y) => Array.from({ length: 31 }, (_x, i) => `${y}-05-${String(i + 1).padStart(2, '0')}`).filter((f) => momentoDelDia('tp-mejenga', f, 15.5) === 'palmas').join()), ['2027-05-02', '2028-05-07', '2029-05-06', '2030-05-05']);
assert.deepEqual([['tarde', 14.9], ['vi-globos', 15], ['siembra', 17.7], ['pupusas', 17.75]].map(([t, h]) => momentoDelDia(t, '2028-05-07', h)), ['tarde', 'palmas', 'palmas', 'pupusas']);
assert.equal(momentoDelDia('tp-lluvia', '2028-05-07', 15.5, false, 'lluvia'), 'tp-lluvia');
// (582) El concurso de piscuchas: cuatro tardes al año, si no llueve ni hay otra cosa.
const vuelan = (y) => Array.from({ length: 61 }, (_x, i) => new Date(Date.UTC(y, 9, 1 + i)).toISOString().slice(0, 10)).filter((f) => momentoDelDia('tarde', f, 15.5) === 'concurso');
assert.deepEqual(vuelan(2026), ['2026-10-18', '2026-10-25', '2026-11-14', '2026-11-28']);
assert.deepEqual(vuelan(2027), ['2027-10-24', '2027-10-31', '2027-11-13', '2027-11-27']);
assert.deepEqual([['tarde', 14.4], ['tarde', 14.5], ['tp-mejenga', 16.9], ['vuelta', 17], ['vi-globos', 15.5], ['tp-lluvia', 15.5]].map(([t, h]) => momentoDelDia(t, '2026-10-25', h)), ['tarde', 'concurso', 'concurso', 'pizarra', 'vi-globos', 'tp-lluvia'], 'y el domingo, después, la pizarra');
assert.equal(momentoDelDia('d-flores', '2027-11-01', 9), 'd-flores', 'la fiesta del calendario manda');
assert.equal(momentoDelDia('pupusas', '2027-11-01', 18), 'calabiuza');
assert.equal(momentoDelDia('siesta', '2027-03-02', 13), 'siesta');
assert.equal(momentoDelDia('fresca', '2027-03-02', 17, true), 'cumple');
assert.equal(momentoDelDia('siesta', '2027-03-02', 13, true), 'siesta', 'el pastel, por la tarde');
assert.equal(momentoDelDia('tp-lluvia', '2027-03-02', 17, true), 'tp-lluvia');
assert.deepEqual([15.4, 15.5, 17.7].map((h) => momentoDelDia('f31-estreno', '2026-12-31', h)), ['f31-estreno', 'f31-foto', 'f31-foto'], 'la foto de fin de año, desde las tres y media');
assert.equal(momentoDelDia('f31-cena', '2026-12-31', 18), 'f31-cena');
// La fogata, los viernes por la noche y solo si no toca otra cosa.
assert.deepEqual([['fresca', '2027-03-05'], ['fresca', '2027-03-04'], ['tp-cuentos', '2027-03-05'], ['duerme', '2027-03-05']].map(([t, f]) => momentoDelDia(t, f, 20.7)), ['fogata', 'fresca', 'tp-cuentos', 'duerme']);
assert.equal(momentoDelDia('fresca', '2027-03-05', 20.7, true), 'cumple');
assert.ok(escenaSonora({ h: 20.7, lugar: 'plaza', momento: 'fogata' }).capas.brasas > 0.9);
// El voceador, los domingos de diez a once y media, si la mañana está libre.
assert.deepEqual([['mananaLibre', '2027-03-07', 10], ['mananaLibre', '2027-03-07', 7.2], ['mananaLibre', '2027-03-06', 10], ['misa', '2027-03-07', 10], ['tp-lluvia', '2027-03-07', 10.5]].map(([t, f, h]) => momentoDelDia(t, f, h)), ['voceador', 'mananaLibre', 'mananaLibre', 'misa', 'tp-lluvia']);
// (540) La biblioteca: 24 tardes de febrero de 2027, de lunes a sábado; el domingo 28 se inaugura y ya se queda para siempre.
assert.deepEqual([['2027-01-31', 20], ['2027-02-01', 17.7], ['2027-02-01', 17.8], ['2027-02-07', 12], ['2027-02-27', 17.7], ['2027-02-27', 18], ['2027-02-28', 9], ['2031-07-01', 3]].map(([f, h]) => obraDelDia(f, h)), [0, 0, 1, 6, 23, 24, 24, 24]);
assert.deepEqual([['2027-02-01', 14], ['2027-02-01', 13.9], ['2027-02-07', 15], ['2027-02-28', 11], ['2027-02-28', 15], ['2027-03-01', 15], ['2027-01-30', 15]].map(([f, h]) => turnoDeObra(f, h)), ['obra', '', '', 'inaugura', '', '', '']);
assert.deepEqual([['tarde', '2027-02-10', 15], ['tp-lluvia', '2027-02-10', 15], ['mananaLibre', '2027-02-28', 11]].map(([t, f, h]) => momentoDelDia(t, f, h)), ['obra', 'tp-lluvia', 'inaugura']);
// (541) El huerto: se corta el primer día desde el 8 con la tarde libre; en abril no hay nada que cortar y en mayo se siembra desde el 3.
const libre = (f, h) => !f.endsWith('-08') || h > 17;
assert.deepEqual(['2027-06-01', '2027-05-20'].map((f) => diaDelHuerto(f, libre)), ['2027-06-09', '2027-05-03']);
assert.deepEqual([['2027-06-09', 15.9], ['2027-06-09', 16], ['2027-06-09', 17], ['2027-06-09', 17.75], ['2027-06-10', 16.5], ['2027-05-03', 17.2], ['2027-04-08', 16.5]].map(([f, h]) => turnoDelHuerto(f, h, libre)), ['', 'cosecha', 'reparte', '', '', 'siembra', '']);
assert.deepEqual([['2027-06-07', 9], ['2027-06-08', 9], ['2027-06-09', 17], ['2027-05-02', 9], ['2027-05-04', 9], ['2027-04-20', 9]].map(([f, h]) => huertoDelDia(f, h, libre).fase), [0, 1, 2, 0, 2, 0]);
// (542) El circo, del 8 al 14 de enero: la carpa sube y baja a la vista, y la función empieza al anochecer.
assert.deepEqual([['01-08', 13.9], ['01-08', 14], ['01-08', 15.5], ['01-08', 17], ['01-11', 9], ['01-14', 14], ['01-14', 15.5], ['01-14', 17.7], ['01-14', 17.8], ['01-15', 9]].map(([d, h]) => circoDelDia(`2027-${d}`, h)?.alza), [undefined, 0.05, 0.5, 1, 1, 1, 0.55, 0.05, undefined, undefined]);
assert.deepEqual([['01-08', 14], ['01-09', 14.9], ['01-09', 15], ['01-09', 18], ['01-10', 17.75], ['01-13', 19.9], ['01-13', 20], ['01-14', 17.7], ['01-15', 16]].map(([d, h]) => turnoDelCirco(`2027-${d}`, h)), ['carpa', '', 'ensayo', '', 'funcion', 'funcion', '', 'carpa', '']);
// (545) Al escampar, los charcos; desde las seis y cinco, los barquitos.
assert.deepEqual([['tp-charcos', 18], ['tp-charcos', 18.1], ['tp-charcos', 18.45], ['pupusas', 18.1]].map(([t, h]) => momentoDelDia(t, '2027-09-08', h)), ['tp-charcos', 'barquitos', 'barquitos', 'pupusas']);
// (543) Las visitas del tren: de jueves a domingo, cuatro veces al año. El domingo se van a las cuatro.
assert.deepEqual([['01-21', 9.9], ['01-21', 10], ['01-21', 10.3], ['01-23', 5], ['01-24', 16], ['01-24', 16.3], ['01-14', 12], ['02-18', 12], ['05-23', 9], ['07-08', 11], ['11-21', 9]].map(([d, h]) => { const v = visitaDelDia(`2027-${d}`, h); return v && `${v.dia}${v.anden}`; }), [undefined, '0llega', '0', '2', '3sale', undefined, undefined, undefined, '3', '0', '3']);
assert.deepEqual([['01-21', 10.1], ['01-21', 11], ['01-21', 11.5], ['01-22', 9], ['01-23', 14], ['01-23', 16], ['01-24', 15.5], ['01-24', 16.2], ['01-24', 17]].map(([d, h]) => turnoDeVisita(`2027-${d}`, h)), ['anden', 'bienvenida', '', '', 'sombreros', '', 'despedida', 'anden', '']);
// La tormenta se ve venir: crece de la una y cuarto a las dos y, desde y media, el viento ya se nota en la plaza.
assert.deepEqual([13, 13.25, 13.625, 13.99, 14].map((h) => Math.round(frente('frente', h) * 100)), [0, 2, 50, 99, 0]);
assert.equal(frente('nubes', 13.6), 0, 'si no va a llover, no viene nada');
assert.deepEqual([['siesta', 13.4, 'frente'], ['siesta', 13.5, 'frente'], ['siesta', 13.5, 'nubes'], ['vi-boda', 13.5, 'frente']].map(([t, h, c]) => momentoDelDia(t, '2027-09-08', h, false, c)), ['siesta', 'chubasco', 'siesta', 'vi-boda']);
const seco = tiempoDelValle({ tiempo: 'despejado', viento: 'calma', arcos: '0', suelo: '' });
assert.ok(seco.lluvia === 0 && seco.gris === 0 && seco.charcos === 0 && seco.arco === 0);
const agua = tiempoDelValle({ tiempo: 'aguacero', viento: 'fuerte', arcos: '0', suelo: 'saltos' });
assert.ok(agua.lluvia === 1 && agua.gris === 1 && agua.viento === 1);
const arco = tiempoDelValle({ tiempo: 'escampa', viento: 'calma', arcos: '2', suelo: 'charcos' });
assert.ok(arco.lluvia === 0 && arco.arco === 1 && arco.doble === 1 && arco.charcos === 1);
for (const v of [seco, agua, arco]) for (const [k, n] of Object.entries(v)) assert.ok(n >= 0 && n <= 1, `${k} va de 0 a 1`);
// (468) El frío: abajo no nieva nunca; arriba, del 1 de diciembre al 31 de enero. La neblina, unas mañanas sí y otras no, y nunca pasa de las nueve.
assert.deepEqual([invierno('2026-12-24', 20).nieva, invierno('2026-12-24', 20).nevada, invierno('2026-11-30', 20).nevada, invierno('2027-02-01', 9).nevada], [1, 1, 0, 0]);
assert.ok(invierno('2026-12-20', 5).frio === 1 && invierno('2026-12-20', 13).frio === 0 && invierno('2026-07-20', 5).frio === 0, 'el vaho, en las madrugadas frías');
const brumas = Array.from({ length: 31 }, (_, i) => invierno(`2027-01-${String(i + 1).padStart(2, '0')}`, 6.2).neblina), nevadas = Array.from({ length: 31 }, (_, i) => invierno(`2027-01-${String(i + 1).padStart(2, '0')}`, 8).nieva);
for (const [que, l] of [['neblina', brumas], ['nieve', nevadas]]) { const n = l.filter((v) => v > 0.5).length; assert.ok(n > 4 && n < 24, `${que}: ${n} de 31 mañanas`); }
assert.ok(Array.from({ length: 31 }, (_, i) => invierno(`2027-01-${String(i + 1).padStart(2, '0')}`, 9).neblina).every((v) => v === 0));
// (468, 815) Las luces: a las 22:54 quedan tres de cada ocho ventanas, las que la tele apaga en «Buenas noches», y la de la maestra; pasadas las once, ninguna de las del
// pueblo. En una noche de fiesta no se apaga nadie; el horno, de madrugada y nunca en lunes.
assert.deepEqual([22.9, 23.1].map((h) => luces('2027-03-02', h).ventanas), [3 / 8, 0]);
assert.deepEqual([luces('2027-03-02', 22.9).maestra, luces('2027-03-02', 23.5).maestra, luces('2026-12-24', 23, 'nb-misa').ventanas], [1, 0, 1]);
assert.ok(luces('2027-03-02', 5).horno === 1 && luces('2027-03-01', 5).horno === 0 && luces('2027-03-02', 17.6).sale && !luces('2027-03-02', 16).sale);
// Cada momento tiene su ficha (docs/valle-3d-guiones.md): regla del dueño.
const ficha = await readFile(new URL('../docs/valle-3d-guiones.md', import.meta.url), 'utf8');

const lanza = () => chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const srv = await servidor('largo');
// Cuánto tarda cada tramo: si el CI se queda corto, se ve cuál fue.
let desde = Date.now();
const tramo = (que) => { console.log(`  ${que}: ${((Date.now() - desde) / 1000).toFixed(0)} s`); desde = Date.now(); };

/** Una página para mirar el valle sin pintarlo, para las dos partes de abajo. Se cuenta qué se dibujaría, sin pintar ni borrar un solo píxel (vaciar
 * las sombras y el espejo en cada cuadro, sin tarjeta gráfica, era casi todo lo que tardaba). */
async function sinPintar(b) {
  const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 1100, height: 700, hora: '10', config: { 'valle.precio': '0' } });
  await abrir('/?motor=svg');
  await p.evaluate(() => { for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'clear', 'clearBufferfv', 'clearBufferfi', 'clearBufferiv', 'blitFramebuffer', 'invalidateFramebuffer']) WebGL2RenderingContext.prototype[f] = () => {}; });
  // Los tramos de después solo miran quién está dónde: van con una tarjeta de mentira que a todo dice que sí. Con la de verdad, en el CI esperaban
  // quince minutos a una gráfica simulada que no tenía nada que pintar. Los sombreadores se compilan de verdad en el primer tramo.
  await p.evaluate(sinTarjeta);
  return { p, cerrar };
}

/** El calendario: cada turno del año con su momento, su cartel, su ficha y su sonido, y lo que dibuja cada uno. */
async function losVecinos(b) {
  const { p, cerrar } = await sinPintar(b);
  // Todos los turnos de un año entero, cada media hora.
  const { turnos, sabe, malos, pesa, tapados, campo, toca, trenes, familia, reloj } = await p.evaluate(async () => {
    const C = window.libroCielo, turnos = new Set(), malos = [], /** @type {string[]} */ reloj = []; let va = performance.now();
    const marca = (/** @type {string} */ que) => { reloj.push(`${que} ${((performance.now() - va) / 1000).toFixed(1)}`); va = performance.now(); };
    for (let i = 0; i < 365; i++) for (let h = 0; h < 24; h += 0.5) turnos.add(C.turno(new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10), h));
    marca('el calendario');
    const V = await import('/valle-3d.js'), lienzo = document.createElement('canvas'), sabe = V.TURNOS, pesa = {}, tapados = [], toca = [], CARA = 3, QUIENES = ['La panadera', 'La abuela', 'El globero', 'La maestra', 'El músico', 'El cartero', 'La osezna', 'El osezno'];
    document.body.append(lienzo);
    // Todo se mide con el pueblo que crece ya lleno (631): es lo más que va a pesar.
    const lleno = { n: 16, parte: null, nuevo: '', recien: '', obras: 6, lleva: 0, arbol: 12 };
    const v = await V.montar(lienzo, { caja: () => [320, 180], hora: 'dia', vista: 'portada', t: 0, foto: true, fijo: true, dia: { hoy: '2027-02-03', pueblo: lleno } });
    marca('armar el valle');
    const uno = {};
    for (const [t, m] of Object.entries(sabe)) uno[m] ??= t; // un turno por cada momento
    for (const [m, turno] of [...Object.entries(uno), ...['fresco', 'abrigo', 'aire', 'plaza'].map((a) => [a, '']), ...['intermedia', 'campamento', 'millon'].map((a) => [`meta ${a}`, '']), ...['panadera', 'abuela', 'maestra', 'osezno', 'cartero', 'musico', 'globero', 'pescador'].map((q) => [`cumple ${q}`, 'cumple'])]) {
      try {
        const meta = m.startsWith('meta ') ? m.slice(5) : '';
        v.ponDia({ sopla: m.startsWith('cumple ') ? m.slice(7) : undefined, navidad: /^(posada|nb-|n25-|f31-|e1-|e6-)/.test(turno), turno, animo: turno || meta ? '' : m, meta, obra: m === 'obra' ? 10 : 24, huerto: { mes: 10, fase: 1 }, circo: /^(carpa|ensayo|funcion)$/.test(m) ? { alza: 1 } : undefined, tiempo: { lluvia: 0, gris: 0, viento: 0.1, charcos: 0, arco: 0, doble: 0, mar: 0, ...(m === 'lluvia' && { lluvia: 1, gris: 1 }), ...(m === 'charcos' && { charcos: 1, arco: 1 }) } });
        const cerca = {};
        for (const t of [0.5, 6, 14]) {
          v.cuadro({ t, horas: ['dia'] });
          const P = QUIENES.map((q) => [q, v.cabezaDe(q)]).filter((x) => x[1]);
          for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (Math.hypot(P[i][1][0] - P[j][1][0], P[i][1][1] - P[j][1][1]) < CARA) cerca[`${P[i][0]} y ${P[j][0]}`] = (cerca[`${P[i][0]} y ${P[j][0]}`] ?? 0) + 1;
        }
        // Quien se queda quieto no le tapa la cara a otro (el osezno en la hamaca, con la abuela al lado, es a propósito).
        for (const [k, n] of Object.entries(cerca)) if (n === 3 && m !== 'siesta') tapados.push(`${m}: ${k}`);
        pesa[m] = v.info.calls;
        if (v.suena.musica) toca.push(m);
      } catch (e) { malos.push(`${m}: ${e.message}`); }
    }
    marca('cada momento');
    // (574) Con los ositos de la familia no se dibuja nada más: cambian la ropa y el color de las puertas. Y al dejarlos libres, todo vuelve.
    const familia = [];
    for (const f of [[], [{ quien: 'maestra', ropa: 'lila', casa: 'libreria' }, { quien: 'cartero', ropa: 'rojo', casa: 'libreria' }, { quien: 'osezna', ropa: 'suya', casa: 'rosada' }], []]) {
      v.ponDia({ turno: '', animo: '', meta: '', navidad: false, sopla: undefined, familia: f });
      v.cuadro({ t: 3, horas: ['dia'] });
      familia.push([v.info.calls, v.info.triangles, Boolean(v.cabezaDe('casa:libreria'))]);
    }
    // (458) La milpa en sus cinco etapas, con quien la trabaja, los azacuanes y el pez que salta al tocar el agua.
    const campo = {};
    for (const [milpa, faena, azacuanes] of [['siembra', 'siembra', 'norte'], ['jilote', '', ''], ['doblada', 'dobla', 'sur'], ['tapisca', 'tapisca', ''], ['rastrojo', '', ''], ['', '', '']]) {
      try {
        v.ponDia({ temporada: { milpa, brote: 0.4, faena, azacuanes } });
        for (const t of [2, 22]) v.cuadro({ t, horas: ['dia'] });
        campo[milpa] = v.info.calls;
      } catch (e) { malos.push(`milpa ${milpa}: ${e.message}`); }
    }
    // (540) La obra, tarde a tarde: la cadena, la pintura y la biblioteca terminada.
    for (let obra = 0; obra <= 24; obra++) {
      try { v.ponDia({ turno: obra < 24 ? 'obra' : '', obra }); for (const t of [1, 9.5]) v.cuadro({ t, horas: ['dia'] }); campo[`obra ${obra}`] = v.info.calls; } catch (e) { malos.push(`obra ${obra}: ${e.message}`); }
    }
    // (541) El huerto, mes a mes y en sus tres estados, con quien lo trabaja.
    for (let mes = 1; mes <= 12; mes++) for (const fase of [0, 1, 2]) {
      const turno = ['', mes === 5 ? 'siembra' : 'cosecha', mes === 5 ? '' : 'reparte'][fase]; // en mayo no hay qué repartir (en-el-pueblo.js: turnoDelHuerto)
      try { v.ponDia({ turno, obra: 24, huerto: { mes, fase } }); for (const t of [1.2, 12]) v.cuadro({ t, horas: ['dia'] }); campo[`huerto ${mes} ${fase}`] = v.info.calls; } catch (e) { malos.push(`huerto ${mes} ${fase}: ${e.message}`); }
    }
    // (542) El circo: la carpa a medio subir, el ensayo y la función entera.
    for (const [turno, alza, ts] of [['carpa', 0.05, [2]], ['carpa', 0.6, [2, 4]], ['', 1, [1]], ['ensayo', 1, [1, 10, 13]], ['funcion', 1, [2, 14, 26, 43, 46]]]) {
      try { v.ponDia({ turno, obra: 24, huerto: { mes: 1, fase: 0 }, circo: { alza } }); for (const t of ts) v.cuadro({ t, horas: ['noche'] }); campo[`circo ${turno} ${alza}`] = v.info.calls; } catch (e) { malos.push(`circo ${turno}: ${e.message}`); }
    }
    v.ponDia({ turno: '', obra: 0, huerto: undefined, circo: undefined });
    // (634) El pueblo que crece, con un vecino y con los once en la calle: se dibujan todos de una vez, así que once cuestan como uno.
    for (const [k, n] of [['solo uno', 1], ['los once', 16]]) {
      v.ponDia({ pueblo: { ...lleno, n, obras: 0, arbol: 0 } });
      v.cuadro({ t: 150, horas: ['dia'], aguja: 16 });
      campo[`pueblo ${k}`] = v.info.calls;
    }
    v.ponDia({ pueblo: lleno });
    // (465) Por dónde va el tren, para quien lo oye y quien lo mira: una vuelta entera, segundo a segundo.
    const trenes = [];
    for (let t = 20; t < 84; t++) { v.cuadro({ t, horas: ['dia'] }); const { tren, falta } = v.suena; trenes.push([tren, falta]); }
    marca('milpa, obra, huerto, circo y pueblo');
    return { turnos: [...turnos], sabe, malos, pesa, tapados, campo, toca, trenes, familia, reloj };
  });
  tramo(`los momentos (${reloj.join(' · ')})`);
  assert.deepEqual(malos, [], 'cada momento se arma y se mueve sin errores');
  assert.deepEqual(tapados, [], 'un oso le tapa la cara a otro');
  assert.deepEqual(familia[1], familia[0], 'los ositos de la familia no añaden nada que dibujar');
  assert.deepEqual(familia[2], familia[0]);
  // (465) El sonido y el 3D cuentan el mismo día: cada turno suena como el momento que se ve.
  const suena = (d) => { const { capas, aire, campana } = escenaSonora({ h: 10, lugar: 'plaza', ...d }); return { capas, aire, campana }; };
  for (const [turno, momento] of Object.entries(sabe)) assert.deepEqual(suena({ turno }), suena({ turno, momento }), `${turno} se ve como ${momento} y suena distinto`);
  if (process.env.TOCA) console.log(toca.join(' '));
  assert.ok(['baile', 'plaza', 'noche'].every((m) => toca.includes(m)) && !toca.includes('silencio') && !toca.includes('lluvia'), `cuándo toca el músico: ${toca}`);
  const pasa = trenes.filter(([x]) => x !== null);
  assert.ok(pasa.length > 8 && pasa.length < 20 && pasa.every(([x], i) => x >= 0 && x <= 1 && (!i || x > pasa[i - 1][0])), `el tren cruza una vez en cada vuelta: ${pasa.map(([x]) => x.toFixed(2))}`);
  assert.ok(trenes.every(([x, falta], i) => falta >= 0 && falta <= 64 && (x !== null || !trenes[i + 1] || trenes[i + 1][0] === null || falta <= 1)), 'y avisa de cuánto le falta');
  // Cada momento tiene su cartel en «Recorrer el valle».
  const carteles = await readFile(new URL('../app/static/dia-3d.js', import.meta.url), 'utf8');
  assert.deepEqual([...Object.values(sabe), 'fresco', 'abrigo', 'aire', 'plaza', 'meta'].filter((m) => !carteles.includes(`\n  ${m}: [`)), [], 'un momento sin cartel en dia-3d.js');
  // Estos turnos son de cada quien en lo suyo (vida.js); cualquier otro nuevo necesita su guion.
  const SUYO = ['mananaLibre', 'e1-visitas', 'e1-fresca', 'e1-polvora', 'sg-vuelven', 'd-vacio', 'i12-plaza', 'i12-vuelta', 'vi-viajero', 'vi-aguacero', 'n25-polvora', 'n25-paseo', 'n25-fresca', 'nb-madruga', 'f31-estreno'];
  assert.deepEqual(turnos.filter((t) => t && !sabe[t] && !SUYO.includes(t)), [], 'un turno del calendario sin guion en 3D');
  const nombres = [...new Set(Object.values(sabe))];
  assert.deepEqual(nombres.filter((m) => !ficha.includes(`\`${m}\``)), [], 'un momento sin ficha en docs/valle-3d-guiones.md');
  const [mas, cuantas] = Object.entries(pesa).sort((x, y) => y[1] - x[1])[0];
  if (process.env.PESA) console.log(Object.entries(pesa).sort((x, y) => y[1] - x[1]).map(([k, n]) => `${k} ${n}`).join(" · "));
  assert.ok(cuantas <= 320, `el momento que más dibuja (${mas}) pasa de 320 llamadas por cuadro: ${cuantas}`);
  assert.ok(campo.siembra > campo[''] && Object.values(campo).every((n) => n <= 320), JSON.stringify(campo));
  assert.ok(campo['pueblo los once'] - campo['pueblo solo uno'] < 8, `los once vecinos se dibujan cada uno por su lado: ${campo['pueblo solo uno']} y ${campo['pueblo los once']}`);
  if (process.env.PESA) console.log(JSON.stringify(campo));
  await cerrar();
  console.log(`Valle en 3D: ${Object.keys(pesa).length} momentos armados, ${turnos.length} turnos del calendario revisados; el que más dibuja, ${mas} (${cuantas} llamadas).`);
}

/** De la plaza de siempre a cada momento y de vuelta, caminando: a medio paso las manos llevan dos posturas a la vez y nada se rompe. */
async function losCaminos(b) {
  const { p, cerrar } = await sinPintar(b);
  const aCada = await p.evaluate(async () => {
    const V = await import('/valle-3d.js'), lienzo = document.createElement('canvas'), mal = {}, uno = {};
    document.body.append(lienzo);
    const v = await V.montar(lienzo, { gl: window.sinTarjeta(lienzo), caja: () => [64, 36], hora: 'dia', vista: 'portada', t: 0, foto: true, fijo: true, dia: { navidad: true } });
    for (const [t, m] of Object.entries(V.TURNOS)) uno[m] ??= t;
    let t = 40;
    for (const [m, turno] of Object.entries(uno)) for (const va of ['', turno]) {
      v.ponDia({ navidad: true, turno: va, apie: true });
      for (let i = 0; i <= 30; i++, t += 0.2) try { v.cuadro({ t, horas: ['dia'] }); } catch (e) { mal[va ? `a ${m}` : `antes de ${m}`] = e.message; }
    }
    v.destruye(); lienzo.remove();
    return mal;
  });
  tramo('a cada momento');
  assert.deepEqual(aCada, {}, 'camino de un momento, algo se rompe');
  await cerrar();
  console.log('Valle en 3D: el camino a cada momento y de vuelta, en orden.');
}

/** Cómo andan: los tres de la cumbre, un día entero de una escena a otra, los animales, los detalles vivos, el teléfono y los letreros. */
async function comoAndan(b) {
  const { p, cerrar } = await sinPintar(b);
  // (553) Desde la cumbre se ven las tres cabezas enteras y separadas, y al acomodarse ninguno se le encima a otro.
  const tres = await p.evaluate(async () => {
    const V = await import('/valle-3d.js'), T = ['El guía', 'El de la camisita', 'El chiquitín'], sale = {};
    for (const [an, al] of [[1920, 1080], [1240, 700], [844, 390], [390, 844]]) {
      const lienzo = document.createElement('canvas');
      document.body.append(lienzo);
      const v = await V.montar(lienzo, { gl: window.sinTarjeta(lienzo), caja: () => [an, al], hora: 'dia', vista: 'arriba', t: 0, foto: true, fijo: true, dia: {} });
      let junto = 9;
      for (let t = 40; t < 60; t += 2.5) {
        v.cuadro({ t, horas: ['dia'], arriba: 1 });
        const P = T.map((q) => v.cabezaDe(q));
        for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) junto = Math.min(junto, Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) / al);
        if (P.some(([x, y]) => x < 0.05 * an || x > 0.95 * an || y < 0.4 * al || y > 0.9 * al)) junto = -1;
      }
      sale[`${an}x${al}`] = Number(junto.toFixed(3));
      lienzo.remove();
    }
    return sale;
  });
  assert.ok(Object.values(tres).every((d) => d > 0.12), `las cabezas de los tres, vistas desde la cumbre: ${JSON.stringify(tres)}`);
  // (467) De un momento a otro se va a pie: nadie aparece de golpe en otro sitio, nadie sube o baja de un salto y dos vecinos no se enciman.
  const aPie = await p.evaluate(async () => {
    const V = await import('/valle-3d.js'), lienzo = document.createElement('canvas'), mal = [];
    document.body.append(lienzo);
    const v = await V.montar(lienzo, { gl: window.sinTarjeta(lienzo), caja: () => [64, 36], hora: 'dia', vista: 'portada', t: 0, foto: true, fijo: true, dia: { navidad: true } });
    let t = 40, anduvo = 0;
    v.cuadro({ t, horas: ['dia'] });
    for (const [turno, dura] of [['manana', 20], ['posada', 22], ['nb-cena', 22], ['nb-misa', 24], ['', 24], ['tp-lluvia', 20], ['tarde', 2], ['nb-cena', 24], ['obra', 26], ['', 24], ['inaugura', 24], ['fogata', 26], ['', 26], ['cosecha', 24], ['reparte', 40], ['', 24], ['carpa', 24], ['funcion', 26], ['fogata', 24], ['mide', 34], ['pinta', 24], ['', 26]]) {
      v.ponDia({ navidad: true, turno, apie: true, obra: turno === 'inaugura' ? 24 : 15, circo: /^(carpa|funcion|fogata)$/.test(turno) ? { alza: 1 } : undefined });
      let antes = null;
      for (let i = 0; i <= dura * 10; i++, t += 0.1) {
        v.cuadro({ t, horas: ['dia'] });
        const S = v.sitios, Q = Object.keys(S);
        for (const q of Q) {
          const [x, y, z] = S[q], w = antes?.[q];
          if (w) { const d = Math.hypot(x - w[0], z - w[2]); anduvo += d; if (d > 0.75 || Math.abs(y - w[1]) > 0.5) mal.push(`${turno || 'nada'} a los ${(i / 10).toFixed(1)} s: ${q} salta ${d.toFixed(2)} (alto ${(y - w[1]).toFixed(2)})`); }
          for (const r of Q) if (r < q && Math.hypot(x - S[r][0], z - S[r][2]) < 0.75) mal.push(`${turno || 'nada'} a los ${(i / 10).toFixed(1)} s: ${q} encima de ${r}`);
        }
        antes = S;
      }
    }
    v.destruye(); lienzo.remove();
    return { mal: mal.slice(0, 12), anduvo: Math.round(anduvo) };
  });
  tramo('a pie');
  assert.deepEqual(aPie.mal, [], 'los vecinos caminan de una escena a otra');
  assert.ok(aPie.anduvo > 600, `casi nadie caminó: ${aPie.anduvo}`);
  // (468) El perro sigue al cartero, el gato visita a la abuela y la venada llega con su cría: nadie da un salto ni se mete dentro de otro.
  const animales = await p.evaluate(async () => {
    const V = await import('/valle-3d.js'), lienzo = document.createElement('canvas'), mal = [], junto = {}, anduvo = {};
    document.body.append(lienzo);
    const v = await V.montar(lienzo, { gl: window.sinTarjeta(lienzo), caja: () => [64, 36], hora: 'dia', vista: 'portada', t: 0, foto: true, fijo: true, dia: { turno: '' } });
    let antes = null;
    for (let t = 0; t < 230; t += 0.1) {
      v.cuadro({ t, horas: ['dia'] });
      const A = v.animales(t), S = v.sitios, P = { ...A, ...Object.fromEntries(Object.entries(S).map(([k, [x, y, z]]) => [k, { x, y, z, ry: 0 }])) };
      for (const k of Object.keys(A)) {
        const a = A[k], w = antes?.[k], d = w ? Math.hypot(a.x - w.x, a.z - w.z) : 0, g = w ? Math.abs(Math.atan2(Math.sin(a.ry - w.ry), Math.cos(a.ry - w.ry))) : 0;
        anduvo[k] = (anduvo[k] ?? 0) + d;
        if (d > 0.55 || g > 0.7 || (w && Math.abs(a.y - w.y) > 0.5)) mal.push(`${k} a los ${t.toFixed(1)} s: ${d.toFixed(2)} de lado, ${g.toFixed(2)} de giro`);
        for (const q of Object.keys(P)) if (q !== k) junto[`${k} y ${q}`] = Math.min(junto[`${k} y ${q}`] ?? 99, Math.hypot(a.x - P[q].x, a.z - P[q].z));
      }
      antes = A;
    }
    v.destruye(); lienzo.remove();
    return { mal: mal.slice(0, 12), junto: Object.fromEntries(Object.entries(junto).filter(([, d]) => d < 3).map(([k, d]) => [k, +d.toFixed(2)])), anduvo };
  });
  tramo('los animales');
  if (process.env.JUNTO) console.log(JSON.stringify(animales));
  assert.deepEqual(animales.mal, [], 'los animales se mueven sin saltos');
  assert.ok(Object.values(animales.anduvo).every((n) => n > 8), `alguno no se movió: ${JSON.stringify(animales.anduvo)}`);
  assert.deepEqual(Object.entries(animales.junto).filter(([, d]) => d < 1.05), [], 'un animal se mete dentro de otro o de un vecino');
  // (468) Los detalles vivos: el ratón quieto, las huellas, los pájaros que vuelven y los animales de la plaza. El reloj corre sin pintar.
  const vivo = await p.evaluate(async () => {
    const V = await import('/valle-3d.js'), lienzo = document.createElement('canvas'), R = {}, espera = (ms) => new Promise((s) => setTimeout(s, ms));
    Object.assign(lienzo.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', zIndex: 99 });
    document.body.append(lienzo);
    // El reloj de los cuadros es de la prueba: cada uno son 50 ms de escena y no espera a la pantalla. En tiempo real, con la máquina
    // ocupada, un minuto de valle llegaba a costar diez.
    const cuadroDeVerdad = window.requestAnimationFrame; let ahora = performance.now();
    window.requestAnimationFrame = (f) => setTimeout(() => { ahora += 50; f(ahora); }, 0);
    const v = await V.montar(lienzo, { gl: window.sinTarjeta(lienzo), caja: () => [420, 260], hora: 'dia', vista: 'plaza', t: 20, fijo: true, altitud: 0.4, dia: { turno: '', tiempo: {} } });
    const corre = async (s) => { const t0 = v.suena.t, e = Date.now(); while (v.suena.t - t0 < s) { if (Date.now() - e > 60000) throw new Error(`el valle no avanza: ${(v.suena.t - t0).toFixed(1)} de ${s} s en un minuto`); await espera(5); } };
    const busca = (quien) => { for (let y = 40; y < 250; y += 5) for (let x = 8; x < 415; x += 5) if (v.quien(x, y)?.quien === quien) return [(x / 420) * 2 - 1, 1 - (y / 260) * 2]; return null; };
    const abuela = busca('abuela');
    v.raton(...abuela);
    await corre(0.4); R.pronto = v.mira;
    await corre(1.2); R.mira = v.mira;
    await corre(5); R.despues = v.mira;
    v.raton(abuela[0] + 0.02, abuela[1]); await corre(1.5); R.otraVez = v.mira; // sigue encima de la misma: no insiste
    R.antes = v.huellas; v.sube(0.46, 2000); await corre(3); R.huellas = v.huellas;
    v.ponDia({ tiempo: { lluvia: 1, gris: 1, charcos: 0.5 } }); await corre(6); R.lloviendo = v.pajaros;
    v.ponDia({ tiempo: { charcos: 1 } });
    R.vuelven = [];
    for (let i = 0; i < 12; i++) { await corre(2.4); R.vuelven.push(v.pajaros); }
    v.ponDia({ tiempo: { lluvia: 1, charcos: 0.5 } }); await corre(13); R.seVan = v.pajaros;
    v.destruye(); lienzo.remove(); window.requestAnimationFrame = cuadroDeVerdad;
    return R;
  });
  tramo('los detalles vivos');
  assert.deepEqual([vivo.pronto, vivo.mira, vivo.despues, vivo.otraVez], ['', 'La abuela', '', ''], 'con el ratón quieto, voltea una vez');
  assert.ok(vivo.antes === 0 && vivo.huellas >= 2 && vivo.huellas < 30, `huellas: ${vivo.huellas}`);
  assert.deepEqual([vivo.lloviendo, vivo.vuelven.at(-1), vivo.seVan], [0, 5, 0], JSON.stringify(vivo));
  assert.ok(vivo.vuelven.every((n, i) => !i || (n >= vivo.vuelven[i - 1] && n - vivo.vuelven[i - 1] <= 1)), `vuelven de uno en uno: ${vivo.vuelven}`);
  // (473) En un teléfono está todo lo mismo, pero cuesta menos: ni un pino, ni una mata, ni un vecino menos.
  const ligero = await p.evaluate(async () => {
    const R = {};
    for (const si of [false, true]) {
      const V = await import(`/valle-3d.js?para=${si ? 'telefono' : 'pc'}`); // aparte: los osos se hacen una vez, con el detalle del primero que los pide
      const lienzo = document.createElement('canvas'); document.body.append(lienzo); let sembrado = 0, vecinos = 0, triangulos = 0;
      const v = await V.montar(lienzo, { gl: window.sinTarjeta(lienzo), caja: () => [215, 280], hora: 'dia', vista: 'portada', t: 0, foto: true, fijo: true, ligero: si, dia: {}, alArmar: (a) => { a.e.traverse((o) => { if (o.isInstancedMesh) sembrado += o.count; else if (o.isMesh) triangulos += (o.geometry.index ?? o.geometry.attributes.position).count / 3; }); vecinos = a.osos.todos.length; } });
      v.cuadro({ t: 3, horas: ['dia'] });
      R[si ? 'telefono' : 'pc'] = { ligero: v.ligero, sembrado, vecinos, triangulos };
      v.destruye(); lienzo.remove();
    }
    return R;
  });
  tramo('en un teléfono');
  assert.deepEqual([ligero.pc.ligero, ligero.telefono.ligero], [false, true]);
  assert.deepEqual([ligero.telefono.sembrado, ligero.telefono.vecinos], [ligero.pc.sembrado, ligero.pc.vecinos], 'en el teléfono no falta nada');
  // (Los triángulos de osos, casas y enseres; el bosque es el mismo en los dos.)
  assert.ok(ligero.telefono.triangulos < ligero.pc.triangulos * 0.95, `el teléfono no dibuja menos: ${JSON.stringify(ligero)}`);
  // (854) El camino de la tortuga es más largo y ahí caben los veintiocho; que no se peguen se mide igual.
  // (489) Los letreros del camino: con muchas etapas, solo los que caben; ninguno encima de otro ni de «Tú», y salen conforme se pasa.
  const avisos = await p.evaluate(async () => {
    const V = await import('/valle-3d.js'), lienzo = document.createElement('canvas'); document.body.append(lienzo);
    const v = await V.montar(lienzo, { gl: window.sinTarjeta(lienzo), caja: () => [320, 200], hora: 'dia', vista: 'portada', t: 0, foto: true, fijo: true, altitud: 0.97, dia: {} });
    const sinNada = v.letreros.length;
    v.ponLetreros(Array.from({ length: 28 }, (_, i) => ({ a: 0.34 + i * 0.023, cifra: `${i}`, dia: '1 ene 2026', rango: [0, 13].includes(i) ? 3 : [6, 20].includes(i) ? 2 : Number(i === 27) })));
    const S = v.letreros.map((q) => [q.x, q.y, q.z]), cuales = v.letreros.map((q) => q.i), lejos = (a, b) => Math.hypot(...a.map((n, k) => n - b[k]));
    let cerca = 99; for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) cerca = Math.min(cerca, lejos(S[i], S[j]));
    const miras = S.map((q, i) => { const m = v.poseLetrero(i); return lejos([m.p.x, m.p.y, m.p.z], q); });
    const pasados = [0.3, 0.6, 0.97].map((a) => { v.sube(a); return v.letreros.length; });
    v.ponLetreros([]); const vacio = v.letreros.length;
    v.destruye(); lienzo.remove();
    return { sinNada, cuales, cerca, miras, pasados, vacio };
  });
  tramo('los letreros');
  assert.deepEqual([avisos.sinNada, avisos.vacio], [0, 0]);
  assert.ok([0, 6, 13, 20, 27].every((i) => avisos.cuales.includes(i)) && avisos.cuales.length > 8 && avisos.cuales.length < (process.env.MUNDO === 'tortuga' ? 29 : 20), `campamentos, principales y el último, siempre: ${avisos.cuales}`);
  assert.ok(avisos.cerca > 2.4, `dos letreros pegados: ${avisos.cerca.toFixed(1)}`);
  assert.ok(avisos.miras.every((d) => d > 5 && d < 17), `la cámara, cerca de cada uno: ${avisos.miras.map((d) => d.toFixed(0))}`);
  assert.ok(avisos.pasados[0] === 0 && avisos.pasados[1] > 2 && avisos.pasados[1] < avisos.pasados[2] && avisos.pasados[2] === avisos.cuales.length, `salen conforme se pasa: ${avisos.pasados}`);
  await cerrar();
  console.log('Valle en 3D: el paso de una escena a otra, los animales y los detalles vivos, en orden.');
}

/** En la app: se enciende, sigue al reloj con la página abierta, se recorre y no deja errores. Y la entrada. */
/** (517) La orilla: todos sus lugares, de día y en Navidad, de pie y a lo ancho. Nada pasa de 320 llamadas, nadie le tapa la cara a otro, el letrero deja
 * ver a «Tú» y, al irse de un lugar, no queda nada suyo en la memoria de la gráfica. */
async function laOrilla(b) {
  const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 900, height: 700, hora: '10', config: { 'valle.precio': '0' } });
  await abrir('/?motor=svg');
  await p.evaluate(sinTarjeta);
  const { pesa, tapados, sobra, sueltos, lejos } = await p.evaluate(async () => {
    const V = await import('/valle-3d.js'), O = await import('/orilla.js'), pesa = {}, tapados = [], sueltos = [], lejos = [], sobra = {};
    // Los lugares ya hechos, seguidos: los de parada y las dos etapas.
    const ids = ['faro', 'molino', 'embarcadero', 'arco', 'garzas', 'vado', 'escalinata', 'ninfas'];
    let x = -9;
    const lugares = ids.map((id) => { const ancho = id === 'arco' || id === 'escalinata' ? O.HITO : O.PARADA, q = { id, nombre: id, cifra: '1', abajo: '2', region: 'lago', ancho, x: x + ancho / 2, hecho: false }; x += ancho; return q; });
    for (const [forma, caja, ligero] of [['de pie', [195, 422], true], ['a lo ancho', [320, 180], false]]) {
      let r = null;
      const lienzo = document.createElement('canvas');
      const v = await V.montar(lienzo, { gl: window.sinTarjeta(lienzo), caja: () => caja, hora: 'noche', vista: 'orilla', t: 3, foto: true, fijo: true, ligero, altitud: 0.6, orilla: { lugares, tu: 9, traje: 'faro', banderines: [2] }, alArmar: (a) => { r = a.r; } });
      while (!v.orilla.prepara()) await new Promise((s) => setTimeout(s, 50)); // (665) en el mundo remendado, los lugares vienen en su propio archivo
      const pasea = (navidad) => {
        for (const [i, q] of lugares.entries()) {
          const tu = q.x - q.ancho / 2 - 0.5;
          v.ponOrilla({ lugares: lugares.map((l, k) => ({ ...l, hecho: k < i })), tu, traje: 'faro', banderines: [tu - 2.6] });
          v.orilla.prepara();
          v.cuadro({ t: 3 + i, horas: ['noche'] });
          const n = `${q.id}, ${forma}${navidad ? ', en Navidad' : ''}`;
          pesa[n] = v.info.calls;
          if (!v.orilla.listo()) lejos.push(n);
          // Quién tapa a quién, vistos desde la cámara (quien queda fuera del cuadro no se dibuja): la cara de uno contra la cabeza y el cuerpo de los que están más cerca.
          const cam = v.ojo(), en = (o, a, k) => cam.en(o.obj.getWorldPosition(cam.v()).setY(o.obj.getWorldPosition(cam.v()).y + a * o.alto), k * o.alto);
          for (const l of v.orilla.lista) {
            const g = (l.O ? l.osos : []).filter((o) => o.obj.visible).map((o) => ({ o, cara: en(o, 0.62, 0.2), cabeza: en(o, 0.66, 0.33), cuerpo: en(o, 0.25, 0.24), mira: Math.cos(o.obj.rotation.y) > 0 }));
            for (const u of g) for (const w of g) if (u !== w && w.mira && u.cabeza[2] < w.cara[2]) {
              let tapa = 0;
              for (let a = 0; a < 40; a++) { const d = w.cara[3] * Math.sqrt((a + 0.5) / 40), X = w.cara[0] + Math.cos(a * 2.4) * d, Y = w.cara[1] + Math.sin(a * 2.4) * d; if ([u.cabeza, u.cuerpo].some((c) => Math.hypot(X - c[0], Y - c[1]) < c[3])) tapa++; }
              if (tapa > 12) tapados.push(`${n}: ${u.o.quien} le tapa la cara a ${w.o.quien}`);
            }
            for (const o of l.O ? l.osos : []) if (o.obj.children.filter((c) => c.isGroup).length) sueltos.push(`${l.id}: ${o.quien} lleva algo aparte`);
          }
          // El letrero de la que sigue, entero en el cuadro y a la derecha de «Tú».
          const s = v.orilla.lista.find((l) => l.x === q.x), c = cam.en(s.cartel.G.getWorldPosition(cam.v()).setY(2.3), 2.66), yo = cam.en(v.orilla.tu.oso.obj.getWorldPosition(cam.v()).setY(2), 1.2);
          if (c[0] - c[3] < yo[0] + yo[3] * 0.4 || c[0] + c[3] > caja[0] + 1 || yo[0] - yo[3] < 0) tapados.push(`${n}: el letrero (${c.map(Math.round)}) y «Tú» (${yo.map(Math.round)}) no caben`);
        }
      };
      pasea(false);
      const una = r.info.memory.geometries;
      pasea(false);
      sobra[forma] = [una, r.info.memory.geometries];
      v.ponDia({ navidad: true });
      pasea(true);
      v.destruye();
    }
    return { pesa, tapados, sobra, sueltos: [...new Set(sueltos)], lejos };
  });
  if (process.env.PESA) console.log(pesa, sobra);
  const [mas, cuantas] = Object.entries(pesa).sort((x, y) => y[1] - x[1])[0];
  assert.ok(cuantas <= 320, `lo que más dibuja en la orilla (${mas}) pasa de 320 llamadas por cuadro: ${cuantas}`);
  assert.deepEqual(tapados, [], 'alguien queda tapado en la orilla');
  assert.deepEqual(sueltos, [], 'la ropa va cosida: cada oso, dos mallas');
  assert.deepEqual(lejos, [], 'falta armar algo que se ve');
  for (const [k, [a, z]] of Object.entries(sobra)) assert.ok(z <= a + 2, `${k}: al volver a pasar quedan piezas de más, de ${a} a ${z}`);
  await cerrar();
  tramo('la orilla');
  console.log(`Valle en 3D: la orilla, en orden. Lo que más pesa: ${mas}, ${cuantas} llamadas.`);
}

async function laApp(b) {
  const app = await pagina(b, srv.url, { width: 1100, height: 700, hora: '10' }), q = app.p;
  q.setDefaultTimeout(60000);
  await app.abrir('/?valle=3d');
  await q.waitForFunction(() => document.documentElement.hasAttribute('data-tresd'));
  await q.evaluate(() => { localStorage.setItem('libro.hora', '15.5'); localStorage.setItem('libro.dia', '2027-05-04'); window.libroCielo.aplicar(); });
  await q.waitForFunction(() => document.documentElement.dataset.turno === 'tp-lluvia');
  await q.waitForTimeout(2500);
  assert.ok(await q.evaluate(() => document.documentElement.hasAttribute('data-tresd')), 'la lluvia no apaga el valle');
  // Recorrer el valle (446): el lienzo pasa a la ventana, el cartel cuenta lo que pasa y al salir todo vuelve a su sitio.
  await q.evaluate(() => { const b = document.getElementById('m-pueblo'); b.focus(); b.click(); });
  await q.waitForSelector('#d-recorrido[open] > canvas');
  assert.match(await q.innerText('.rv-cartel'), /(Llueve|Truena) en el valle[\s\S]*Entrar a las casas/);
  for (const [k, dice] of [['tu', /Aquí vas\s+[\d,]+ sats/], ['cumbre', /La cumbre/], ['milpa', /La milpa\s+El maíz apenas asoma/], ['laguna', /salta un pez/], ['gira', /Arrastra/]]) {
    await q.evaluate((k) => document.querySelector(`[data-lugar=${k}]`).click(), k);
    assert.match(await q.innerText('.rv-cartel'), dice);
    assert.equal(await q.locator('.rv-barra [aria-pressed="true"]').count(), 1);
  }
  // (489) De letrero en letrero: el más reciente primero, hacia abajo hasta el primero y, pasado el último, de vuelta a donde va «Tú».
  await q.evaluate(() => document.querySelector('[data-lugar=tu]').click());
  const letrero = async (paso) => { await q.evaluate((k) => { const b = document.querySelector(`[data-paso="${k}"]`); b.focus(); b.click(); }, paso); return (await q.innerText('.rv-cartel')).replace(/\s+/g, ' '); };
  assert.match(await q.innerText('.rv-cartel'), /Aquí vas[\s\S]*Ver los letreros del camino/);
  const ultimo = await letrero(-1), [, cuantos] = /(\d+) de \1/.exec(ultimo) ?? [];
  assert.match(ultimo, /^[\d.,]+[kM]? sats Pasaste por aquí el \d+ \w+ \d{4}, .+\./);
  assert.ok(Number(cuantos) > 1, ultimo);
  assert.match(await letrero(-1), new RegExp(`${cuantos - 1} de ${cuantos}`));
  assert.equal(await q.evaluate(() => document.activeElement.dataset.paso), '-1', 'el foco se queda en el mismo botón');
  await letrero(1);
  assert.match(await letrero(1), /^Aquí vas/);
  assert.equal(await q.evaluate(() => document.getElementById('d-recorrido').dataset.lugar), 'tu');
  await q.evaluate(() => document.querySelector('[data-lugar=gira]').click());
  // (465) El altavoz: apagado hasta que se toca, y otra vez apagado al salir.
  const altavoz = () => q.getAttribute('.rv-sonido', 'aria-pressed');
  assert.equal(await altavoz(), 'false');
  await q.evaluate(() => { const De = window.AudioContext; window.contextos = []; window.AudioContext = class extends De { constructor(...a) { super(...a); window.contextos.push(this); } }; document.querySelector('.rv-sonido').click(); });
  await q.waitForFunction(() => window.contextos[0]?.state === 'running');
  assert.equal(await altavoz(), 'true');
  await q.keyboard.press('Escape');
  await q.waitForFunction(() => document.querySelector('.escena > .valle-3d') && !document.querySelector('#d-recorrido[open]'));
  assert.deepEqual(await q.evaluate(() => [document.activeElement.id, document.documentElement.hasAttribute('data-recorre')]), ['m-pueblo', false], 'al salir, el foco vuelve al pueblo');
  await q.waitForFunction(() => window.contextos.length === 1 && window.contextos[0].state === 'closed');
  assert.equal(await altavoz(), 'false', 'al salir se calla');
  // (575) Se toca la puerta de la cabaña y se entra: por la ventana está el valle vivo, que al salir vuelve a la portada.
  // Buscándola se roza la cascada, que abre la cueva y se lleva el valle a otra ventana: si esa vuelta no dio con la puerta, ya no hay dónde seguir. Mientras se busca, lo demás no se abre.
  await q.evaluate(() => { for (const k of ['teleferico', 'globo', 'mirador', 'cueva', 'cumbre', 'rockola']) document.addEventListener(`libro:${k}`, (e) => { if (window.soloLaCasa) e.stopImmediatePropagation(); }, true); });
  const soloLaCasa = (si) => q.evaluate((si) => { window.soloLaCasa = si; }, si);
  const tocaLaCasa = (donde) => q.waitForFunction((donde) => {
    const c = document.querySelector(`${donde} > .valle-3d`), dice = document.querySelector('.v3-dice');
    if (!c || document.getElementById('d-sala')?.open) return !!document.querySelector('#d-sala[open]');
    const r = c.getBoundingClientRect();
    for (let y = 0.3; y < 0.95; y += 0.03) for (let x = 0.2; x < 0.95; x += 0.02) {
      c.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + r.width * x, clientY: r.top + r.height * y }));
      if (dice.textContent === 'Tu casa') return true;
    }
    return false;
  }, donde, { polling: 700 });
  await soloLaCasa(true);
  await tocaLaCasa('.escena');
  await soloLaCasa(false);
  await q.waitForSelector('#d-sala[data-lista] .sa-ventana:not([data-foto]) > .valle-3d', { state: 'attached' });
  await q.keyboard.press('Escape');
  await q.waitForFunction(() => document.querySelector('.escena > .valle-3d') && !document.querySelector('dialog[open]'));
  // Y desde el sendero de «Recorrer», con su botón.
  await q.evaluate(() => document.getElementById('m-pueblo').click());
  await q.waitForSelector('#d-recorrido[open] > canvas');
  await q.evaluate(() => document.querySelector('[data-lugar=tu]').click());
  await q.locator('.rv-cartel button', { hasText: 'Entrar a tu casa' }).evaluate((x) => x.click());
  await q.waitForSelector('#d-sala[data-lista] .sa-ventana > .valle-3d', { state: 'attached' });
  assert.equal(await q.evaluate(() => document.getElementById('d-recorrido').open), false);
  await q.keyboard.press('Escape');
  await q.waitForFunction(() => document.querySelector('.escena > .valle-3d') && !document.querySelector('dialog[open]'));
  await app.cerrar();
  // La entrada (447): sin sesión, con la foto a su hora y el osito que se tapa los ojos mientras se escribe la clave. Sin montaña ni cifras.
  const fuera = await b.newContext({ viewport: { width: 1360, height: 800 } }), l = await fuera.newPage(), quejas = [];
  l.on('response', (r) => { if (r.status() >= 400) quejas.push(`${r.status()} ${new URL(r.url()).pathname}`); });
  l.on('pageerror', (e) => quejas.push(e.message));
  await l.addInitScript(() => { localStorage.setItem('libro.tresd', '3d'); localStorage.setItem('libro.hora', '18'); });
  for (const [width, height] of [[1360, 800], [390, 844]]) {
    await l.setViewportSize({ width, height });
    await l.goto(`${srv.url}/login`);
    const corrido = () => l.evaluate(() => Math.round(-new DOMMatrix(getComputedStyle(document.querySelector('#l-oso b')).transform).m41 / document.getElementById('l-oso').offsetWidth));
    await l.focus('#l-usuario');
    assert.notEqual(await corrido(), 6);
    await l.focus('#l-clave');
    await l.waitForFunction(() => !document.querySelector('#l-oso b').getAnimations().some((x) => x.playState === 'running'));
    assert.equal(await corrido(), 6, 'se tapa los ojos con la contraseña');
    assert.deepEqual(await l.evaluate(() => [document.querySelectorAll('#montana svg').length, document.documentElement.scrollWidth - innerWidth, /porton-(alta-)?tarde/.test(getComputedStyle(document.querySelector('.escena'), '::before').backgroundImage)]), [0, 0, true]);
    assert.doesNotMatch(await l.innerText('body'), /\d{3,}/, 'la entrada no enseña ningún dato');
  }
  assert.deepEqual(quejas, []);
  await fuera.close();
  console.log('Valle en 3D: la app, el recorrido y la entrada, en orden.');
}

// En el CI va por partes (PARTE=vecinos, PARTE=caminos, PARTE=andan, PARTE=orilla y PARTE=app); sin PARTE, todas. Cada una en un navegador limpio: sin tarjeta gráfica, una escena suelta tarda en irse.
try {
  for (const [parte, corre] of [['vecinos', losVecinos], ['caminos', losCaminos], ['andan', comoAndan], ['orilla', laOrilla], ['app', laApp]]) {
    if ((process.env.PARTE ?? parte) !== parte) continue;
    const b = await lanza();
    try { await corre(b); } finally { await b.close(); }
  }
} finally { srv.parar(); }

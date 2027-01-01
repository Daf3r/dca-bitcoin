// (683) El cartero de la tele, medido en los tres mapas y en cada rato del día: llega, cuelga la carta con la patita, se va y vuelve a lo suyo sin saltos y sin toparse con nadie;
// y no sale en una fiesta, con lluvia, con el farolero en la plaza ni si el letrero no está en su claro. Sin pintar un píxel.
//   node tests/cartero_tele.mjs            · MUNDO=reino, para uno solo
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { sinTarjeta } from './sin_tarjeta.mjs';

const { build } = await import('../valle3d/mundos.mjs');
const UNO = process.env.MUNDO;
let mal = 0;
const cumple = (/** @type {boolean} */ si, /** @type {string} */ que) => { console.log(`${si ? '✓' : '✗'} ${que}`); if (!si) mal++; };
const entrada = `import * as T from 'three';
import { montar } from './montar.js';
let v, a, t = 40, hora = 10;
const mano = new T.Vector3(), anda = (dt) => { t += dt; v.cuadro({ t, dt, ver: false }); };
window.arma = async () => { const c = document.createElement('canvas');
  v = await montar(c, { gl: window.sinTarjeta(c), caja: () => [1920, 1080], altitud: 0.6, hora: 'dia', fijo: true, letreros: [], doce: () => hora * 3600 + t, dia: { hoy: '2026-10-14', hora: 10, tiempo: {} }, alArmar: (x) => { a = x; } });
  v.tele.pon(true); v.tele.letrero.ve('a', true); };
/** Una visita entera. Se queda con lo peor: a cuánto anda, cuánto gira, de quién pasa cerca y a cuánto queda la patita del sobre al soltarlo. */
window.visita = (animo, h) => {
  hora = h; v.ponDia({ animo, hora: h, deUna: true });
  for (let i = 0; i < 10; i++) anda(0.1);
  const s = v.tele.gente.find((q) => q.quien === 'cartero'), r = { salio: false, colgo: null, dura: 0, corre: 0, gira: 0, cerca: [99], brinco: 0, queda: 0, espera: 0 };
  let t0 = t;
  let antes = null;
  const c = v.tele.cartero;
  const sal = () => v.tele.reparte(() => { const h = c.sobre(); s.obj.updateMatrixWorld(true); r.colgo = +(t - t0).toFixed(1); r.mano = +h.distanceTo(c.patita(mano)).toFixed(2); });
  // La app se lo pide cada cinco segundos hasta que el camino queda libre.
  for (let i = 0; i < 24 && !(r.salio = sal()); i++) { r.espera = 5 * (i + 1); for (let k = 0; k < 50; k++) anda(0.1); }
  r.esta = s.obj.visible && s.obj.position.x < -8 && s.obj.position.z > 90 && s.obj.position.y < 3;
  t0 = t;
  while (r.salio && c.horas && t - t0 < 170) {
    anda(0.05);
    const p = s.obj.position, y = s.obj.rotation.y;
    if (antes) {
      r.corre = Math.max(r.corre, Math.hypot(p.x - antes[0], p.z - antes[2]) / 0.05); r.brinco = Math.max(r.brinco, Math.abs(p.y - antes[1]));
      const g = Math.abs(Math.atan2(Math.sin(y - antes[3]), Math.cos(y - antes[3]))) / 0.05;
      if (g > r.gira) { r.gira = g; r.giraEn = +(t - t0).toFixed(1); }
    }
    antes = [p.x, p.y, p.z, y];
    // Nadie se borra por una cuenta que no da número, y lo que compró en el mercado se queda guardado: ni lo lleva colgando ni sale a buscarlo. (683)
    for (const o of v.tele.gente) if (o.obj.visible && !Number.isFinite(o.obj.rotation.y + o.huesos[11].matrixWorld.elements[12])) r.borra = o.quien;
    if (t > c.horas?.sale + 1.2 && !c.horas.vuelve && s.trae !== 0) r.trae = s.trae;
    if (t - t0 > 1.2 && c.horas && t < c.horas.fin - 1.3) for (const o of v.tele.gente) if (o !== s && o.obj.visible) { const d = Math.hypot(o.obj.position.x - p.x, o.obj.position.z - p.z); if (d < r.cerca[0]) r.cerca = [+d.toFixed(2), o.quien, +(t - t0).toFixed(1)]; }
  }
  r.dura = +(t - t0).toFixed(1); r.acabo = !c.horas && !s.suple; r.momento = v.momento;
  return r;
};
/** ¿Sale con ese día puesto? */
window.saldria = (d, claro = 'a') => { v.tele.letrero.ve(claro, true); v.ponDia({ animo: '', turno: '', tiempo: {}, ...d, deUna: true }); for (let i = 0; i < 10; i++) anda(0.1); let si = false; for (let i = 0; i < (Object.keys(d).length || claro === 'b' ? 1 : 24) && !si; i++) { si = Boolean(v.tele.reparte(() => {})); for (let k = 0; !si && k < 50; k++) anda(0.1); } if (si) { v.tele.pon(false); v.tele.pon(true); } v.tele.letrero.ve('a', true); return [si, v.momento]; };`;
/** Cada rato de un día cualquiera, con su hora. @type {[string, number][]} */
const RATOS = [['', 7.4], ['amanece', 5.4], ['clases', 9.4], ['mercado', 10.4], ['sombra', 12.4], ['siesta', 13.4], ['trompo', 16.4], ['fresca', 19.4]];
/** Los ratos de los diez, en el mundo remendado: si el cartero está en la plaza, va; si le cedió el sitio a otro, la carta espera. En la rasgadura (de 5 a 5:30) no hay por dónde pasar. @type {[string, number][]} */
const DE_LOS_DIEZ = [['primercafe', 5.4], ['ciencias', 9.4], ['travesura', 11.4], ['paso', 12.4], ['torres', 15.4], ['poda', 15.4], ['trono', 16.4], ['martillo', 18.6]];
/** Y los del reino. (720) @type {[string, number][]} */
const DEL_REINO = [['abrepuertas', 5.4], ['vidrio', 9.4], ['anuncio', 11.4], ['guardia', 12.1], ['comereal', 13.4], ['sobremesa', 14.4], ['malabares', 15.4], ['libros', 16.4], ['vuelo', 17.4], ['comal', 19.4], ['velada', 20.4]];
/** Y los de la tortuga. (834) @type {[string, number][]} */
const DEL_ARRECIFE = [['nidos', 5.4], ['marea', 6.4], ['vivero', 9.4], ['lanchas', 10.4], ['cocofrio', 12.4], ['hamaca', 13.4], ['cepillada', 15.4], ['equilibrio', 16.4], ['tendedero', 17.4], ['plancha', 18.6], ['frascos', 19.4]];
/** Y los de las islas: tres son arriba, con la plaza en su día de siempre. (901) @type {[string, number][]} */
const DE_LAS_ISLAS = [['reglaDelMuelle', 10.4], ['panDeTurno', 12.4], ['cuentoDeBruma', 13.6]];
const b = await chromium.launch();
try {
  await Promise.all((UNO ? [UNO === 'valle' ? '' : UNO] : ['', 'reino', 'remiendo', 'tortuga', 'islas']).map(async (mundo) => {
    process.env.MUNDO = mundo; // `build` lo lee al llamarlo
    const n = mundo || 'valle', { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: fileURLToPath(new URL('../valle3d/fuente', import.meta.url)) }, write: false, bundle: true, format: 'iife', target: 'es2022', logLevel: 'warning' });
    const p = await b.newPage(); p.on('pageerror', (e) => { mal++; console.error(e.stack?.slice(0, 600)); }); p.setDefaultTimeout(160_000);
    await p.evaluate(sinTarjeta);
    await p.addScriptTag({ content: outputFiles[0].text });
    await p.evaluate(() => /** @type {any} */ (window).arma());
    for (const [animo, h] of mundo === 'remiendo' ? [...RATOS, ...DE_LOS_DIEZ] : mundo === 'tortuga' ? [...RATOS.slice(3, 5), ...DEL_ARRECIFE] : mundo === 'islas' ? [...RATOS, ...DE_LAS_ISLAS] : mundo ? [...RATOS.slice(3, 5), ...DEL_REINO] : RATOS) {
      const r = await p.evaluate(([a, q]) => /** @type {any} */ (window).visita(a, q), /** @type {[string, number]} */ ([animo, h])), fallas = [];
      if (!r.salio && !r.esta) { console.log(`· ${n}, ${animo}: ese rato el cartero no está en la plaza, y se queda la carta de antes`); continue; }
      if (!r.salio) fallas.push('no salió');
      else {
        if (r.borra) fallas.push(`se borra ${r.borra}`);
        if (r.trae !== undefined) fallas.push(`de mandado y con sus compras (${r.trae})`);
        if (!r.colgo || r.mano > 0.5) fallas.push(`colgó a los ${r.colgo} s, con la patita a ${r.mano} m del sobre`);
        if (!r.acabo) fallas.push('no volvió a lo suyo');
        if (r.corre > 2.9) fallas.push(`va a ${r.corre.toFixed(1)} m/s`);
        if (r.gira > 5.5) fallas.push(`gira a ${r.gira.toFixed(1)} rad/s a los ${r.giraEn} s`);
        if (r.brinco > 0.12) fallas.push(`da un brinco de ${r.brinco.toFixed(2)} m`);
        if (r.cerca[0] < 1.75) fallas.push(`pasa a ${r.cerca[0]} m de ${r.cerca[1]} a los ${r.cerca[2]} s`);
      }
      cumple(!fallas.length, `${n}, ${animo || 'de ronda'}: ${fallas.join('; ') || `${r.espera ? `espera ${r.espera} s, ` : ''}cuelga a los ${r.colgo} s y vuelve a los ${r.dura}; lo más cerca, a ${r.cerca[0]} m de ${r.cerca[1]}`}`);
      if (process.env.DICE) console.log(JSON.stringify(r));
    }
    const no = await p.evaluate(() => [['una posada', { turno: 'posada', navidad: true, hoy: '2026-12-18' }], ['una fogata', { turno: 'fogata' }], ['lluvia', { tiempo: { lluvia: 1 } }]].map(([q, d]) => [q, .../** @type {any} */ (window).saldria(d)]).concat([['el letrero en el otro claro', .../** @type {any} */ (window).saldria({}, 'b')], ['un día cualquiera', .../** @type {any} */ (window).saldria({})]]));
    const debe = no.filter(([q, si]) => si !== (q === 'un día cualquiera'));
    cumple(!debe.length, `${n}: con ${no.slice(0, -1).map(([q]) => q).join(', ')} no sale; un día cualquiera, sí${debe.length ? `: ${JSON.stringify(debe)}` : ''}`);
    await p.close();
  }));
} finally { await b.close(); }
process.exit(mal ? 1 : 0);

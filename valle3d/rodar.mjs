// (800) Filma la app cuadro a cuadro: la tele, la película o lo que sea, con el valle en 3D de verdad y su reloj en la mano.
// Sin tarjeta gráfica cada cuadro tarda medio segundo; aquí el tiempo de la página no corre solo: avanza de a 20 ms, así que lo filmado va a la velocidad de siempre.
//   node rodar.mjs salida.mp4 --hora 10 --dura 40 --haz "tele.recuerda()"          un video
//   node rodar.mjs hoja.jpg   --hora 10 --dura 40 --cada 2 --columnas 5              una tira de cuadros
//   … --una "tele.actos($i)" --cuantas 6      un cuadro por cada cosa que se pide; se para con null
//   … --espera 3        segundos de la página antes de empezar a filmar      --de 12   solo desde el segundo 12 (lo de antes corre sin pintarse)
//   … --ancho 960 --alto 540 --por 12.5 --dia AAAA-MM-DD --ruta "/#tv" --mira "expresión"   lo que devuelve en cada cuadro, a la terminal
//   … --pinta 1        un video entero va tres veces más rápido: se pinta solo el cuadro que se guarda (en una tira, con cuadros sueltos, el agua y las sombras saldrían viejas)
//   … --antes archivo.js   se corre antes que la página; recorte.js pinta cada cuadro con el recorte de visible.js y sin él, y dice qué cambia
//   MUNDO=reino|remiendo, el mapa. NAVEGADOR=/ruta/a/chrome, si no es el de siempre.
// En la página: `valle` es el valle montado y `tele`, lo que se prestan la tele y él (tresd.js).
import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const aqui = dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(join(aqui, '../tests/'))('playwright');
const { servidor, pagina } = await import('../tests/segunda_base.mjs');
const [salida, ...resto] = process.argv.slice(2), op = {};
for (let i = 0; i < resto.length; i += 2) op[resto[i].slice(2)] = resto[i + 1];
const num = (k, si) => (op[k] === undefined ? si : Number(op[k]));
const ancho = num('ancho', 960), alto = num('alto', 540), dura = num('dura', 10), espera = num('espera', 1), de = num('de', 0), video = /\.(mp4|webm)$/.test(salida);
const PASO = 20, cada = op.cada ? Math.round((num('cada') * 1000) / PASO) : Math.max(1, Math.round(1000 / num('por', 12.5) / PASO));

/** El reloj de la página: de verdad hasta que se congela; después, el que diga `__pasa(ms)`. */
function relojDeCine(hora) {
  const R = { ahora: performance.now.bind(performance), fecha: Date.now.bind(Date), raf: requestAnimationFrame.bind(window), st: setTimeout.bind(window), ct: clearTimeout.bind(window) };
  const T = () => fijo ?? R.ahora(), lista = new Map(), cuadros = new Map(), vistas = new Map();
  let fijo = null, n = 1e6;
  // Los minutos del reloj de verdad son los de `hora`: lo que la tele hace cada diez cae donde se pide.
  const real = R.fecha() - R.ahora(), quiere = Math.round((((hora % 1) + 1) % 1) * 3600e3), base = real + ((((quiere - (R.fecha() % 3600e3)) % 3600e3) + 5400e3) % 3600e3) - 1800e3;
  performance.now = T;
  Date.now = () => base + T();
  const dispara = (id) => {
    const q = lista.get(id);
    if (!q) return;
    if (q.cada === null) lista.delete(id); else { q.toca = Math.max(q.toca + q.cada, T()); arma(id, q); }
    q.f(...q.a);
  };
  const arma = (id, q) => { if (fijo === null) q.real = R.st(() => dispara(id), Math.max(0, q.toca - T())); };
  const pon = (f, ms, a, cadaMs) => { const id = ++n, q = { f: typeof f === 'function' ? f : () => {}, a, toca: T() + Math.max(0, Number(ms) || 0), cada: cadaMs }; lista.set(id, q); arma(id, q); return id; };
  const quita = (id) => { const q = lista.get(id); if (q) { R.ct(q.real); lista.delete(id); } else R.ct(id); };
  window.setTimeout = (f, ms, ...a) => pon(f, ms, a, null);
  window.setInterval = (f, ms, ...a) => pon(f, ms, a, Math.max(1, Number(ms) || 0));
  window.clearTimeout = window.clearInterval = quita;
  window.requestAnimationFrame = (f) => { const id = ++n; cuadros.set(id, f); if (fijo === null) R.raf(() => { if (fijo === null && cuadros.delete(id)) f(T()); }); return id; };
  window.cancelAnimationFrame = (id) => { cuadros.delete(id); };
  window.__congela = () => { fijo = R.ahora(); for (const q of lista.values()) R.ct(q.real); };
  const respira = () => new Promise((f) => { R.st(f, 0); });
  window.__aguarda = (ms) => new Promise((f) => { R.st(f, ms); }); // tiempo de verdad: lo que hace la tarjeta no espera al reloj de la página
  window.__pasa = async (ms) => {
    const hasta = fijo + ms;
    for (;;) {
      let id = null, q = null;
      for (const [i, x] of lista) if (x.toca <= hasta && (!q || x.toca < q.toca)) [id, q] = [i, x];
      if (!q) break;
      fijo = Math.max(fijo, q.toca);
      dispara(id);
      await null;
    }
    fijo = hasta;
    const van = [...cuadros];
    cuadros.clear();
    for (const [, f] of van) f(fijo);
    for (const a of document.getAnimations()) {
      if (a.timeline !== document.timeline) continue; // las que van con el desplazamiento no llevan reloj
      let s = vistas.get(a);
      if (!s) { s = { t: Number(a.currentTime ?? 0) }; vistas.set(a, s); a.pause(); }
      s.t += ms;
      if (s.t >= Number(a.effect?.getComputedTiming().endTime ?? 0)) { a.finish(); vistas.delete(a); } else a.currentTime = s.t;
    }
    await respira();
    if (window.__tapa?.haciendo) await window.__aguarda(60); // el mapa de lo que tapa llega en una décima, no en un cuadro
  };
  // Lo que no se va a mirar no se pinta: la escena corre igual, y la tarjeta (o quien haga de ella) descansa.
  for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements', 'clear']) {
    const f = WebGL2RenderingContext.prototype[k];
    WebGL2RenderingContext.prototype[k] = function (...a) { if (!window.__aciegas || window.__tapa?.pinta) f.apply(this, a); };
  }
}

const t0 = Date.now(), dice = (...q) => console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`, ...q);
const b = await chromium.launch({ ...(process.env.NAVEGADOR && { executablePath: process.env.NAVEGADOR }), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await servidor(op.libro ?? 'anio'), papeles = await mkdtemp(join(tmpdir(), 'rodar-'));
try {
  const { p, abrir } = await pagina(b, s.url, { width: ancho, height: alto, escala: num('escala', 1), hora: op.hora ?? '10', dia: op.dia ?? '2026-12-12', efectos: op.efectos ?? 'todos', lector: op.quien === 'lector', movil: ancho < 500, config: { tresd: '3d', ...JSON.parse(op.config ?? '{}') } });
  p.setDefaultTimeout(240000);
  p.on('pageerror', (e) => dice('ERROR', String(e.stack).split('\n').slice(0, 4).join(' · ').slice(0, 600)));
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|WebGL-|Permissions-Policy/.test(m.text())) dice(m.text().slice(0, 300)); });
  await p.addInitScript(relojDeCine, num('hora', 10));
  if (op.antes) await p.addInitScript({ path: op.antes }); // lo que haga falta poner antes de que cargue la página
  await p.route('**/paisaje-3d.js*', async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replace('valle = v;', 'valle = window.valle = v;').replace('function alaTele() {', 'window.tele = tele; window.R = R; window.S = S;\nfunction alaTele() {') }); });
  // (809) `--sitios n`: los recuerdos del libro son uno mismo puesto en n lugares, de abajo a la cumbre, para mirar todo el camino. `--entre 0.4,0.7`, solo ese tramo.
  if (op.sitios) await p.route('**/tele-recuerdos.js*', async (r) => {
    const q = await r.fetch(), n = num('sitios'), [a, z] = (op.entre ?? '0.03,0.97').split(',').map(Number), antes = '  return l.filter((r, i) =>', texto = await q.text();
    if (!texto.includes(antes)) throw new Error('tele-recuerdos.js cambió: --sitios ya no sabe dónde entrar');
    await r.fulfill({ response: q, body: texto.replace(antes, `  if (l.length) return Array.from({ length: ${n} }, (_, i) => ({ ...l[l.length - 2] ?? l[0], campo: -1, m: i, alt: ${a} + (${z} - ${a}) * i / ${Math.max(1, n - 1)}, titulo: 'sitio ' + (${a} + (${z} - ${a}) * i / ${Math.max(1, n - 1)}).toFixed(3) }));
${antes}`) });
  });
  await abrir(op.ruta ?? '/#tv');
  // Se pregunta desde aquí: con el reloj cambiado, la espera de Playwright no vuelve.
  const hasta = async (f) => { for (const fin = Date.now() + 120000; !(await p.evaluate(f)); await new Promise((ya) => { setTimeout(ya, 300); })) if (Date.now() > fin) throw new Error(`No llegó: ${f}`); };
  await hasta('Boolean(window.valle)');
  dice('el valle ya está');
  // (807) Lo que la tele mira para no atravesar nada (tapado.js) sí se dibuja, aunque ese cuadro no se vea.
  await p.evaluate(() => { const V = window.valle.tele, f = V.actos; V.actos = () => { const l = f(); window.__tapa ??= V.mirones?.tapa; return l; }; });
  await p.evaluate(() => { window.__aciegas = true; window.__congela(); });
  const corre = (n) => p.evaluate(async ([n, ms]) => { window.__aciegas = true; for (let i = 0; i < n; i++) await window.__pasa(ms); }, [n, PASO]);
  // Hasta que el letrero del prado está plantado: lo que se baja después de abrir llega entre un paso y otro.
  if ((op.ruta ?? '/#tv') === '/#tv') for (let i = 0; i < 40 && !(await p.evaluate(() => Boolean(window.valle.tele.letrero?.en))); i++) await corre(25);
  // Y a que haya mirado el valle desde arriba (807), que sin tarjeta toma unos segundos de verdad.
  if ((op.ruta ?? '/#tv') === '/#tv') await p.evaluate(async () => { const V = window.valle.tele; for (let i = 0; i < 300 && !V.mirones?.tapa.mapa; i++) { V.actos(); await window.__pasa(20); await window.__aguarda(200); } });
  dice('listo');
  await corre(Math.round((espera * 1000) / PASO));
  if (op.haz) dice('haz →', JSON.stringify(await p.evaluate(op.haz)));
  if (de) await corre(Math.round((de * 1000) / PASO));
  const cuantas = op.una ? num('cuantas', 6) : 0; // con --una, no se filma: un cuadro por vez, después de pedir lo que diga (con $i, cuál va)
  const total = Math.floor(((dura - de) * 1000) / PASO / cada), fotos = [];
  for (let i = 0; i <= (cuantas ? cuantas - 1 : total); i++) {
    if (op.una) { const q = await p.evaluate(op.una.replaceAll('$i', String(i))); dice(i, JSON.stringify(q)); if (q === null) break; await corre(Math.round((num('aguarda', 1.5) * 1000) / PASO)); }
    await p.evaluate(async ([n, ms, pinta]) => {
      // Las sombras y el agua se rehacen cada dos o tres cuadros: se pintan los últimos.
      // Las sombras de lo quieto se guardan (sombras.js); hechas a ciegas quedarían vacías, así que se rehacen aquí.
      window.valle?.ahorra(true);
      for (let j = 0; j < n; j++) { window.__aciegas = j < n - pinta; await window.__pasa(ms); }
      window.__aciegas = true;
    }, [i ? cada : 3, PASO, i ? num('pinta', 3) : 3]);
    const f = join(papeles, `${String(i).padStart(5, '0')}.jpg`);
    await p.screenshot({ path: f, type: 'jpeg', quality: 92 });
    fotos.push(f);
    if (op.mira) console.log((de + (i * cada * PASO) / 1000).toFixed(1), JSON.stringify(await p.evaluate(op.mira)));
    if (i % 50 === 49) dice(`${i + 1} de ${total + 1}`);
  }
  await mkdir(dirname(salida), { recursive: true }).catch(() => {});
  const ff = (...a) => { const q = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...a], { encoding: 'utf8' }); if (q.status) throw new Error(q.stderr); };
  if (op.cuadros) { await mkdir(op.cuadros, { recursive: true }); for (const [i, f] of fotos.entries()) await writeFile(join(op.cuadros, `${(de + (i * cada * PASO) / 1000).toFixed(2).padStart(6, '0')}.jpg`), await (await import('node:fs/promises')).readFile(f)); }
  if (video) ff('-framerate', String(1000 / PASO / cada), '-i', join(papeles, '%05d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', op.crf ?? '24', '-movflags', '+faststart', salida);
  else {
    const col = num('columnas', 5), w = num('mini', 480);
    ff('-framerate', '1', '-start_number', '0', '-i', join(papeles, '%05d.jpg'), '-vf', `scale=${w}:-2,drawtext=text='%{eif\\:trunc(${de}+n*${(cada * PASO) / 1000}+0.05)\\:d}.%{eif\\:mod(trunc((${de}+n*${(cada * PASO) / 1000}+0.05)*10)\\,10)\\:d} s':x=8:y=8:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.5,tile=${col}x${Math.ceil(fotos.length / col)}:padding=4`, '-frames:v', '1', '-q:v', '3', salida);
  }
  dice(salida);
} finally { await b.close(); s.parar(); await rm(papeles, { recursive: true, force: true }); }

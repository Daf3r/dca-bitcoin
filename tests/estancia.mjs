// 890 · Una sesión real por invocación, sin reloj de prueba, sin suprimir dibujos ni forzar la recolección.
// node tests/estancia.mjs valle|reino|remiendo|portada > /ruta/privada/medidas.jsonl
// node tests/estancia.mjs desmontar [valle|reino|remiendo]   (diagnóstico aparte con la tarjeta de prueba)
// Es una medición manual de seis horas, aparte de la batería de regresión.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { setTimeout as esperar } from 'node:timers/promises';
import { chromium } from 'playwright';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';
import { pagina, servidor } from './segunda_base.mjs';

const destino = process.argv[2];
assert.ok(['valle', 'reino', 'remiendo', 'portada', 'desmontar'].includes(destino), 'Elige valle, reino, remiendo, portada o desmontar.');
assert.ok(!process.env.MUNDO, 'Inicia el ensayo sin MUNDO para medir el mapa seleccionado.');
const tv = !['portada', 'desmontar'].includes(destino);
const mundo = tv ? destino : destino === 'desmontar' ? process.argv[3] ?? 'valle' : 'valle';
assert.ok(['valle', 'reino', 'remiendo'].includes(mundo));
const anota = datos => console.log(JSON.stringify({ destino, utc: new Date().toISOString(), ...datos }));

// El observador de Three presta el contador del propio motor. La referencia débil no mantiene vivo el mapa al salir.
function observar() {
  localStorage.removeItem('libro.hora');
  localStorage.removeItem('libro.dia');
  let ref, tarjeta, generacion = 0, cuadros = 0, ultimo = 0, perdidas = 0, dias = 0, oculto = 0;
  window.addEventListener('libro:dia', () => dias++);
  document.addEventListener('visibilitychange', () => { if (document.hidden) oculto++; });
  const canal = new EventTarget();
  window.__THREE_DEVTOOLS__ = canal;
  canal.addEventListener('observe', ({ detail: r }) => {
    if (!r.isWebGLRenderer || !r.domElement.matches('canvas.valle-3d')) return;
    const gl = r.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
    tarjeta = gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
    ref = new WeakRef(r);
    generacion++;
    ultimo = 0;
    r.domElement.addEventListener('webglcontextlost', () => perdidas++);
  });
  // Un cuadro de pantalla puede pintar además sombras y reflejos. Contarlo una vez y solo si el motor avanzó.
  function cuenta() {
    const r = ref?.deref();
    if (r?.domElement.isConnected && r.info.render.frame !== ultimo) {
      ultimo = r.info.render.frame;
      cuadros++;
    }
    requestAnimationFrame(cuenta);
  }
  requestAnimationFrame(cuenta);
  window.tarjetaEstancia = () => tarjeta;
  window.muestraEstancia = () => {
    const r = ref?.deref(), d = document.documentElement.dataset;
    const activo = Boolean(r?.domElement.isConnected && 'tresd' in d);
    return {
      instante: Date.now(), reloj: performance.now(), cuadros, generacion, perdidas, dias, oculto,
      activo, mundo: d.mundo ?? 'valle', tv: 'tv' in d, duerme: 'tvDuerme' in d,
      paseo: 'tvPasea' in d, marco: !!document.querySelector('#tv-marco:not([hidden])'),
      calidad: Number(localStorage.getItem('libro.calidad')), fecha: window.libroCielo?.dia(),
      ...activo && { ...r.info.memory, programas: r.info.programs?.length, ancho: r.domElement.width, alto: r.domElement.height },
    };
  };
}

// En Linux, memoria residente anónima de los procesos del navegador (sin bibliotecas ni memoria compartida).
// Si un proceso sale durante el recuento o el sistema no ofrece la medida, no inventar un cero.
async function memoria(cdp) {
  if (process.platform !== 'linux') return null;
  const { processInfo } = await cdp.send('SystemInfo.getProcessInfo');
  const kb = await Promise.all(processInfo.map(async ({ id }) => {
    try {
      const texto = await readFile('/proc/' + id + '/status', 'utf8');
      return Number(/^RssAnon:\s+(\d+)/m.exec(texto)?.[1]);
    } catch { return NaN; }
  }));
  return kb.length && kb.every(Number.isFinite) ? kb.reduce((a, b) => a + b, 0) * 1024 : null;
}

// Prueba independiente y corta de la liberación de memoria. La escena y sus manejadores son los reales.
// Solo aquí se simula WebGL y se pide recolectar. La prueba larga nunca lo hace.
async function desmontar(b, url) {
  const { p, abrir, cerrar } = await pagina(b, url, { width: 1000, height: 720, muestra: true, hora: 12, config: { tresd: '3d', solas: '0' } });
  const cdp = await p.context().newCDPSession(p);
  const conFoto = mundo !== 'valle', pendientes = [];
  async function recoger() {
    // Medir en otro turno que el del último deref(), cuando ya se han repintado los rótulos.
    await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    for (let i = 0; i < 3; i++) await cdp.send('HeapProfiler.collectGarbage');
  }
  await p.addInitScript(sinTarjeta);
  await p.addInitScript(appSinTarjeta);
  await p.addInitScript(() => {
    window.rondas = [];
    window.__THREE_DEVTOOLS__ = new EventTarget();
    window.__THREE_DEVTOOLS__.addEventListener('observe', ({ detail: r }) => {
      if (r.isWebGLRenderer && r.domElement.matches('canvas.valle-3d')) window.motor = new WeakRef(r);
    });
  });
  await abrir('/');
  assert.equal(await p.evaluate(() => document.documentElement.dataset.mundo ?? 'valle'), mundo);
  await p.evaluate(async () => { window.paisaje = await import(document.querySelector('link[href^="/tresd.js"]').href); });
  for (let ronda = 1; ronda <= 5; ronda++) {
    if (ronda > 1) await p.evaluate(foto => {
      if (foto) window.respaldo = ['.v3-rotulos', '.ff-yo', '.ff-luz'].map(s => new WeakRef(document.querySelector(s)));
      window.paisaje.fijarTresD(true);
    }, conFoto);
    await p.waitForFunction(() => document.documentElement.hasAttribute('data-tresd') && window.motor?.deref()?.info.render.frame > 7 && !document.querySelector('.ff-yo, .ff-luz'));
    if (ronda > 1 && conFoto) {
      await recoger();
      if (!await p.evaluate(() => window.respaldo.every(ref => !ref.deref()))) pendientes.push([ronda, 'foto de respaldo']);
    }
    await p.evaluate(() => {
      window.rondas.push({
        motor: window.motor, lienzo: new WeakRef(document.querySelector('canvas.valle-3d')),
        escena: new WeakRef(window.paisaje.orilla3d.valle()), capa: new WeakRef(document.querySelector('.v3-rotulos')), control: new WeakRef({}),
      });
      window.paisaje.fijarTresD(false);
      window.motor = null;
    });
    await p.waitForFunction(foto => !document.documentElement.hasAttribute('data-tresd') && !document.querySelector('canvas.valle-3d') &&
      document.querySelectorAll('.v3-rotulos').length === Number(foto) && Boolean(document.querySelector('.ff-yo')) === foto, conFoto);
    await recoger();
    const heap = await cdp.send('Runtime.getHeapUsage');
    const vivos = await p.evaluate(() => Object.fromEntries(Object.keys(window.rondas[0]).map(q => [q, window.rondas.filter(r => r[q].deref()).length])));
    anota({ mundo, ronda, js: heap.usedSize, buffers: heap.backingStorageSize, ...vivos });
    assert.equal(vivos.control, 0, 'el recolector pasó');
    if (vivos.capa) pendientes.push([ronda, 'rótulos', vivos.capa]);
    if (vivos.escena) pendientes.push([ronda, 'interfaz del valle', vivos.escena]);
  }
  await cerrar();
  // Mostrar las cinco vueltas también en la versión anterior, para que se vea si se acumulan.
  assert.deepEqual(pendientes, [], 'siguieron en memoria elementos de la vista anterior');
}

async function estancia(b, s) {
  const { p, abrir, cerrar } = await pagina(b, s.url, {
    width: 1920, height: 1080, diaReal: true, muestra: true, config: { tresd: '3d', solas: '0' },
  });
  const navegador = await b.newBrowserCDPSession(), paginaCDP = await p.context().newCDPSession(p);
  let errores = 0, fuera = 0;
  p.on('pageerror', () => errores++);
  p.on('request', r => { if (r.url().startsWith('http') && !r.url().startsWith(s.url + '/')) fuera++; });
  p.setDefaultTimeout(240000);
  await p.addInitScript(observar);
  anota({ etapa: 'abrir' });
  await abrir(tv ? '/#tv' : '/');
  anota({ etapa: 'montaje' });
  // El primer programa de sombras puede tardar minutos en una PC sin GPU. No contar su preparación como parte del ensayo.
  const listo = () => p.evaluate(() => ({ ...window.muestraEstancia(), dialogo: Boolean(document.querySelector('dialog[open]')) }));
  for (let i = 0; ; i++) {
    const m = await listo();
    if (m.activo && m.cuadros >= 3 && m.geometries > 0 && m.textures > 0 && !m.dialogo) break;
    if (i % 10 === 0) anota({ etapa: 'preparando', ...m });
    assert.ok(m.reloj < 20 * 60000, 'No se llegó a dibujar el mapa');
    await esperar(2000);
  }
  const tarjeta = await p.evaluate(() => window.tarjetaEstancia());
  anota({ navegador: b.version(), tarjeta });
  const muestra = () => p.evaluate(() => window.muestraEstancia());
  let anterior = await muestra();
  assert.equal(anterior.mundo, mundo);
  assert.equal(anterior.tv, tv);
  assert.ok(anterior.activo && anterior.geometries && anterior.textures);
  if (process.env.POR_CPU === '1') assert.match(tarjeta, /llvmpipe/i);
  // El primer minuto proporciona una ventana completa de FPS en el punto cero.
  const minuto = 60000;
  let origen = performance.now() + minuto;
  let primero, fallos = 0;
  for (let i = 0; i <= 360; i++) {
    const objetivo = origen + minuto * i;
    while (performance.now() < objetivo) await esperar(objetivo - performance.now());
    const [m, heap, anonima] = await Promise.all([muestra(), paginaCDP.send('Runtime.getHeapUsage'), memoria(navegador)]);
    if (i === 0) { primero = m; origen = performance.now(); }
    const fps = (m.cuadros - anterior.cuadros) * 1000 / (m.reloj - anterior.reloj);
    anota({ minuto: i, ...m, fps, anonima, js: heap.usedSize, buffers: heap.backingStorageSize, dom: heap.embedderHeapUsedSize, errores, fuera });
    if (!m.activo || m.mundo !== mundo || m.tv !== tv || m.reloj <= anterior.reloj || m.cuadros < anterior.cuadros) fallos++;
    anterior = m;
  }
  anota({ duracionMs: anterior.reloj - primero.reloj, fallos, errores, fuera });
  await cerrar();
  assert.equal(fallos + errores + fuera, 0);
}

const s = await servidor('portafolio', undefined, 'al-dia', mundo);
let b;
try {
  // Sin GPU dedicada, la opción de Linux usa Mesa con un hilo de dibujo por sesión. Conservar WebGL 2.
  b = await chromium.launch(process.env.POR_CPU === '1' ? {
    args: ['--use-gl=angle', '--use-angle=gl-egl', '--ozone-platform=headless', '--ignore-gpu-blocklist', '--disable-accelerated-2d-canvas'],
    env: { ...process.env, EGL_PLATFORM: 'surfaceless', LIBGL_ALWAYS_SOFTWARE: '1', LP_NUM_THREADS: '1' },
  } : {});
  if (destino === 'desmontar') await desmontar(b, s.url);
  else await estancia(b, s);
} finally {
  s.parar();
  await b?.close();
}

// La prueba de la gráfica: el mismo valle de la app, con cada vez más carga, para saber qué pesa y hasta dónde aguanta un equipo.
// Se arma con `node compilar.mjs --grafica <carpeta>` y se abre sola. No guarda ni manda nada: el resultado se copia a mano.
import { montar } from './montar.js';

const $ = (s) => document.querySelector(s), lienzo = $('#lienzo'), espera = (ms) => new Promise((f) => setTimeout(f, ms));
const cuadroDe = () => new Promise((f) => requestAnimationFrame(f)), n1 = (x) => (x < 10 ? x.toFixed(1) : String(Math.round(x))), mediana = (l) => [...l].sort((a, b) => a - b)[l.length >> 1] ?? 0;
const HORA = 'dia';
let v, X, agua, sol, gl, ext, reloj = 40, ultimo = 0, vivo = [];

/** Lo que cambia de una medida a otra. `veces`: cuántas veces se dibuja todo (el doble de piezas es dibujarlo dos). */
const HOY = { nitidez: 1, sombra: 4096, espejo: 1, veces: 1, conSombra: true, conEspejo: true, oculta: [] };
let puesto = '';
function prepara(c) {
  const { r } = X, k = JSON.stringify([c.nitidez, c.sombra, c.espejo]);
  if (k === puesto) return;
  puesto = k;
  r.setPixelRatio(c.nitidez * base);
  r.setSize(innerWidth, innerHeight, false);
  if (sol.shadow.mapSize.x !== c.sombra) { sol.shadow.mapSize.setScalar(c.sombra); sol.shadow.map?.dispose(); sol.shadow.map = null; }
  agua.getRenderTarget().setSize(Math.round(Math.min(2048, innerWidth * 0.55 * c.espejo)), Math.round(Math.min(2048, innerHeight * 0.55 * c.espejo)));
}
let base = 1, refleja, dejaEspejo = true;
function dibuja(c) {
  const { r, e, cam } = X, ahora = performance.now();
  reloj += ultimo ? Math.min(0.05, (ahora - ultimo) / 1000) : 0.016;
  ultimo = ahora;
  for (const o of c.oculta) o.visible = false;
  dejaEspejo = c.conEspejo;
  r.autoClear = true;
  v.cuadro({ t: reloj, horas: [HORA], sombras: c.conSombra });
  for (let i = 1; i < c.veces; i++) { r.autoClear = false; r.shadowMap.needsUpdate = c.conSombra; r.clearDepth(); r.render(e, cam); }
  r.autoClear = true;
  for (const o of c.oculta) o.visible = true;
}
/**
 * Lo que tarda un cuadro, en milisegundos: la gráfica por un lado y el procesador por el otro. Con el cronómetro de la gráfica si el navegador lo
 * ofrece; si no, esperando a que termine de dibujar (sale el tiempo de los dos juntos).
 */
async function mide(c, dura) {
  prepara(c);
  for (let i = 0; i < 6; i++) { await cuadroDe(); dibuja(c); }
  const grafica = [], procesa = [], pend = [], pasos = [], px = new Uint8Array(4), t0 = performance.now();
  let antes = 0;
  while (performance.now() - t0 < dura || pasos.length < 12) {
    const t = await cuadroDe();
    if (antes) { pasos.push(t - antes); apunta(t - antes); }
    antes = t;
    const q = ext && gl.createQuery(), a = performance.now();
    if (q) gl.beginQuery(ext.TIME_ELAPSED_EXT, q);
    dibuja(c);
    if (q) { gl.endQuery(ext.TIME_ELAPSED_EXT); pend.push(q); procesa.push(performance.now() - a); }
    else { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); grafica.push(performance.now() - a); }
    if (performance.now() - t0 > dura * 4) break;
  }
  if (ext) {
    for (let i = 0; i < 90 && pend.length; i++) {
      await cuadroDe();
      while (pend.length && gl.getQueryParameter(pend[0], gl.QUERY_RESULT_AVAILABLE)) {
        const q = pend.shift();
        if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) grafica.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6);
        gl.deleteQuery(q);
      }
    }
  }
  const orden = [...pasos].sort((x, y) => x - y);
  return { gpu: mediana(grafica), cpu: mediana(procesa), fps: 1000 / (pasos.reduce((x, y) => x + y, 0) / pasos.length), lento: 1000 / orden[Math.floor(orden.length * 0.99)], muestras: grafica.length };
}
function apunta(ms) {
  vivo.push(ms);
  if (vivo.length > 40) vivo.shift();
  if (vivo.length % 8 === 0) $('#vivo').innerHTML = `${Math.round(1000 / (vivo.reduce((a, b) => a + b, 0) / vivo.length))} <small>fps</small>`;
}
let hechos = 0;
const TOTAL = 18;
function di(paso, detalle) {
  $('#paso').textContent = paso;
  $('#detalle').textContent = detalle;
  $('.riel i').style.width = `${Math.min(100, (100 * ++hechos) / TOTAL)}%`;
  vivo = [];
}
/** Los hercios de la pantalla: el paso más repetido con la página sin dibujar nada. */
async function hercios() {
  const l = [];
  let a = await cuadroDe();
  for (let i = 0; i < 90; i++) { const t = await cuadroDe(); l.push(t - a); a = t; }
  const ms = mediana(l), hz = 1000 / ms;
  return [60, 75, 90, 100, 120, 144, 165, 170, 175, 180, 200, 240, 280, 300, 360, 480].find((h) => Math.abs(h - hz) < h * 0.025) ?? Math.round(hz);
}

const NIVELES = [
  ['Como en la app', {}],
  ['Sombras y reflejo nuevos en cada cuadro', { cada: 1 }],
  ['Un 50 % más de nitidez', { cada: 1, nitidez: 1.5 }],
  ['El doble de nitidez, como en 4K', { cada: 1, nitidez: 2 }],
  ['4K y sombras el doble de finas', { cada: 1, nitidez: 2, sombra: 8192, espejo: 1.8 }],
  ['Todo eso y el doble de piezas', { cada: 1, nitidez: 2, sombra: 8192, espejo: 1.8, veces: 2 }],
  ['Todo eso y el triple de piezas', { cada: 1, nitidez: 2, sombra: 8192, espejo: 1.8, veces: 3 }],
  ['Todo eso y seis veces las piezas', { cada: 1, nitidez: 2, sombra: 8192, espejo: 1.8, veces: 6 }],
];

async function prueba() {
  hechos = 0; reloj = 40; ultimo = 0; puesto = '';
  $('#fin').hidden = $('#inicio').hidden = true;
  $('#marcha').hidden = false;
  v.pausa(true);
  await espera(500);
  v.mide();
  di('Mirando tu pantalla', 'Cuántas veces por segundo se refresca.');
  const hz = await hercios();
  // El bucle de la app tal cual: dibujando todo cada vez, como antes, y con lo que se ahorra ahora.
  const corre = async () => {
    await espera(900);
    const pasos = [];
    let a = await cuadroDe();
    for (const t0 = performance.now(); performance.now() - t0 < 5000;) { const t = await cuadroDe(); pasos.push(t - a); apunta(t - a); a = t; }
    const orden = [...pasos].sort((x, y) => x - y);
    return { fps: 1000 / (pasos.reduce((x, y) => x + y, 0) / pasos.length), lento: 1000 / orden[Math.floor(orden.length * 0.99)], tri: v.info.triangles };
  };
  v.ahorra(false);
  v.pausa(false);
  di('El valle, como estaba', 'Con sus sombras, su reflejo y sus vecinos.');
  const antes = await corre();
  v.ahorra(true);
  di('Preparando el valle ligero', 'Busca lo que no cabe en un punto de tu pantalla.');
  for (let i = 0; i < 150 && (i < 5 || v.ahorro.faltan); i++) await espera(200);
  di('El valle ligero', 'Todo sigue ahí: mira si notas algo distinto.');
  const app = await corre();
  v.pausa(true);
  await espera(120);
  const hijos = X.e.children, solo = { ...HOY, conSombra: false, conEspejo: false }, m = {};
  const PARTES = [
    ['base', 'Lo que se ve', 'Sin sombras nuevas ni reflejo.', solo],
    ['sombra', 'Las sombras', 'Se calculan desde el sol.', { ...solo, conSombra: true }],
    ['espejo', 'El reflejo de la laguna', 'La montaña, dibujada otra vez en el agua.', { ...solo, conEspejo: true }],
    ['media', 'La mitad de nitidez', 'Para separar los puntos de las piezas.', { ...solo, nitidez: 0.5 }],
    ['sinOsos', 'Sin ositos', 'Un momento: ya vuelven.', { ...solo, oculta: [X.osos.grupo] }],
    ['sinBosque', 'Sin bosque', 'También vuelve.', { ...solo, oculta: [hijos[11]] }],
  ];
  for (const [k, t, d, c] of PARTES) { di(t, d); m[k] = await mide(c, 1700); }
  const niveles = [];
  for (const [nombre, c] of NIVELES) {
    di(`Nivel ${niveles.length + 1}: ${nombre.toLowerCase()}`, 'Sube la carga.');
    let x;
    if (c.cada) x = await mide({ ...HOY, ...c }, 2200);
    else {
      // Las sombras y el reflejo se turnan: a cada cuadro le toca una parte.
      const cada = Math.max(2, Math.round(app.fps / 45)), g = m.base.gpu + (Math.max(0, m.sombra.gpu - m.base.gpu) + Math.max(0, m.espejo.gpu - m.base.gpu)) / cada;
      x = { gpu: g, cpu: (m.sombra.cpu + m.espejo.cpu) / 2, fps: app.fps, lento: app.lento };
    }
    x.nombre = nombre;
    // Sin el tope de la pantalla: lo que daría si mandara solo el equipo.
    x.daria = 1000 / Math.max(x.gpu, x.cpu, 0.01);
    niveles.push(x);
    if (x.daria < 50) break;
  }
  prepara(HOY);
  puesto = '';
  v.mide();
  v.pausa(false);
  ensena({ hz, antes, app, m, niveles });
}

function ensena({ hz, antes, app, m, niveles }) {
  const info = gl.getExtension('WEBGL_debug_renderer_info'), tarjeta = (info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)).replace(/^ANGLE \(([^,]+), /, '').replace(/ Direct3D.*| \(0x.*|, D3D.*|\)$/g, '');
  const hoy = niveles[0], holgados = niveles.filter((x) => x.daria >= 60), tope = holgados.at(-1), dibujo = { ancho: innerWidth, alto: innerHeight, dpr: Math.round(base * 100) / 100 };
  const parte = (k) => Math.max(0, m[k].gpu - m.base.gpu), quita = (k) => Math.max(0, m.base.gpu - m[k].gpu), puntos = Math.min(m.base.gpu, (quita('media') * 4) / 3);
  const mejora = Math.round(app.fps) > antes.fps * 1.04, hasta = !tope ? 'el valle le pide todo a esta gráfica' : holgados.length === NIVELES.length ? 'tu gráfica llegó hasta el final de la prueba' : `aguanta hasta el nivel ${holgados.length} de ${NIVELES.length}`;
  $('#veredicto').textContent = mejora ? `De ${Math.round(antes.fps)} a ${Math.round(app.fps)} cuadros por segundo` : `${hasta[0].toUpperCase()}${hasta.slice(1)}`;
  const cifra = (n, t) => `<div><b>${n}</b><span>${t}</span></div>`;
  $('#cifras').innerHTML = cifra(Math.round(antes.fps), 'cuadros por segundo antes') + cifra(Math.round(app.fps), 'cuadros por segundo ahora') + cifra(hz, 'hercios de tu pantalla') + cifra(`${n1(hoy.gpu)} ms`, 'trabaja la gráfica por cuadro') + (ext ? cifra(`${n1(hoy.cpu)} ms`, 'trabaja el procesador') : '');
  const barras = (l, mayor) => l.map(([t, x, dice, no]) => `<li${no ? ' class="no"' : ''}><span>${t}</span><i style="width:${Math.max(1, (100 * x) / mayor).toFixed(1)}%"></i><em>${dice}</em></li>`).join('');
  const PARTES = [['Los puntos de la pantalla', puntos], ['Las piezas (triángulos)', Math.max(0, m.base.gpu - puntos)], ['Rehacer las sombras', parte('sombra')], ['Rehacer el reflejo', parte('espejo')], ['Los ositos', quita('sinOsos')], ['El bosque', quita('sinBosque')]];
  $('#partes').innerHTML = barras(PARTES.map(([t, x]) => [t, x, `${x.toFixed(2)} ms`]), Math.max(...PARTES.map((x) => x[1]), 0.01));
  $('#nota-partes').textContent = `Para llegar a ${hz} cuadros por segundo, todo junto tiene que caber en ${(1000 / hz).toFixed(1)} ms. Los ositos y el bosque ya van dentro de los puntos y las piezas.${mejora ? ` Y ${hasta}.` : ''}`;
  $('#niveles').innerHTML = barras(niveles.map((x, i) => [`${i + 1}. ${x.nombre}`, Math.min(x.daria, 480), `${Math.round(x.daria)} fps`, x.daria < 60]), Math.max(...niveles.map((x) => Math.min(x.daria, 480))));
  $('#nota-niveles').textContent = 'Son los cuadros por segundo que daría sin el tope de la pantalla. En gris, lo que baja de 60.';
  $('#texto').value = [
    `Gráfica: ${tarjeta}`,
    `Pantalla: ${dibujo.ancho} × ${dibujo.alto} · escala ${dibujo.dpr} · ${hz} Hz · ${navigator.hardwareConcurrency || '?'} hilos · ${(navigator.userAgent.match(/(Edg|OPR|Firefox|Chrome|Version)\/[\d]+/g) || ['?']).at(-1)}`,
    `Antes: ${antes.fps.toFixed(0)} fps, los peores ${antes.lento.toFixed(0)}`,
    `Ahora: ${app.fps.toFixed(0)} fps, los peores ${app.lento.toFixed(0)} · gráfica ${hoy.gpu.toFixed(2)} ms · procesador ${hoy.cpu.toFixed(2)} ms${ext ? '' : ' (sin cronómetro de la gráfica)'}`,
    `Partes: ${Object.entries(m).map(([k, x]) => `${k} ${x.gpu.toFixed(2)}/${x.cpu.toFixed(2)}`).join(' · ')}`,
    ...niveles.map((x, i) => `${i + 1}. ${x.nombre}: ${x.gpu.toFixed(2)} ms de gráfica, ${x.cpu.toFixed(2)} de procesador, ${x.fps.toFixed(0)} fps`),
    `Triángulos: ${v.info.triangles.toLocaleString('en-US')} · llamadas: ${v.info.calls} · textura máxima ${gl.getParameter(gl.MAX_TEXTURE_SIZE)} · suavizado ${gl.getParameter(gl.SAMPLES)}×`,
  ].join('\n');
  $('#marcha').hidden = true;
  $('#fin').hidden = false;
  $('#fin').scrollTop = 0;
  $('#fin').focus({ preventScroll: true });
  window.resultado = { hz, antes, app, m, niveles };
}

(async () => {
  try {
    v = await montar(lienzo, {
      caja: () => [innerWidth, innerHeight], hora: HORA, vista: 'portada', t: 40, fijo: true, ligero: false, altitud: 0.55, parada: 0.6, dia: { navidad: true, turno: '' },
      margen: () => [innerHeight * 0.12, innerHeight * 0.08], alArmar: (x) => { X = x; },
      alPerder: () => { $('#marcha').hidden = true; $('#inicio').hidden = false; $('#intro').textContent = 'La gráfica se detuvo a media prueba: ese es su límite. Recarga la página para volver a intentarlo.'; $('#empezar').hidden = true; },
    });
  } catch (e) {
    console.warn(e);
    $('#intro').textContent = 'Este navegador no puede dibujar en 3D: hace falta la aceleración por hardware (Configuración → Sistema).';
    $('#empezar').hidden = true;
    return;
  }
  gl = X.r.getContext();
  ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  X.e.traverse((o) => { if (o.getRenderTarget) agua = o; if (o.isDirectionalLight && o.castShadow) sol = o; });
  refleja = agua.onBeforeRender;
  agua.onBeforeRender = (...a) => { if (dejaEspejo) refleja.apply(agua, a); };
  base = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5.2e6 / (innerWidth * innerHeight)));
  addEventListener('resize', () => { if (!$('#marcha').hidden) { puesto = ''; } base = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5.2e6 / (innerWidth * innerHeight))); v.mide(); });
  window.prueba = { ensena, para: () => v.pausa(true) }; // para mirar la hoja del final sin medir
  const b = $('#empezar');
  b.disabled = false;
  b.textContent = 'Empezar la prueba';
  const empieza = async () => { await document.documentElement.requestFullscreen?.()?.catch?.(() => {}); await espera(700); await prueba(); };
  b.addEventListener('click', empieza);
  $('#repetir').addEventListener('click', empieza);
  $('#copiar').addEventListener('click', async (ev) => {
    const t = $('#texto'), n = /** @type {HTMLElement} */ (ev.currentTarget);
    t.select();
    try { await navigator.clipboard.writeText(t.value); n.textContent = 'Copiado'; } catch { n.textContent = 'Selecciónalo y cópialo con Ctrl + C'; }
    setTimeout(() => { n.textContent = 'Copiar resultado'; }, 2600);
  });
})();

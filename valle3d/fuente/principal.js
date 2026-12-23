// La página de demostración: los controles, los rótulos y las cifras.
import { montar } from './montar.js';

const $ = (s) => document.querySelector(s), raiz = document.documentElement, q = new URLSearchParams(location.search);
const lienzo = $('#lienzo'), aviso = $('#aviso'), reposo = matchMedia('(prefers-reduced-motion: reduce)');
const FOTO = q.has('foto'); // un solo cuadro, para las capturas
const ROT = [['#r100', 'c100k'], ['#r1m', 'c1M'], ['#r10m', 'cima'], ['#rtu', 'tu']].map(([s, k]) => [$(s), k]);
const datos = $('#datos'), num = (x) => x.toLocaleString('en-US');
let v = null, cuadro = 0, maxC = 0, maxT = 0, tDi = 0;

function rotula() {
  if (!v) return;
  raiz.dataset.rotulos = v.enPortada ? '1' : '0';
  if (v.enPortada) for (const [n, k] of ROT) {
    const [x, y] = v.proyecta(k);
    n.style.transform = `translate(${k === 'tu' ? 0 : -100}%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  }
  if (!datos.hidden && ++cuadro % 12 === 0) escribe();
}
function escribe() {
  const i = v.info;
  maxC = Math.max(maxC * 0.98, i.calls);
  maxT = Math.max(maxT * 0.98, i.triangles);
  datos.textContent = `${reposo.matches ? 'en reposo' : `${i.fps.toFixed(0)} fps`} · ${num(Math.round(maxC))} llamadas · ${num(Math.round(maxT))} triángulos · ${i.ancho} × ${i.alto}${i.nivel ? ` · calidad ${3 - i.nivel} de 3` : ''}`;
}
function marca() {
  if (!v) return;
  raiz.dataset.hora = v.hora;
  raiz.dataset.vista = v.libre ? 'libre' : v.vista;
  document.querySelectorAll('[data-pon-hora]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ponHora === v.hora)));
  document.querySelectorAll('[data-vista]').forEach((b) => b.setAttribute('aria-pressed', String(!v.libre && b.dataset.vista === v.vista)));
  $('#libre').setAttribute('aria-pressed', String(v.libre));
}
function di(t) {
  const n = $('#dice');
  n.textContent = t;
  n.dataset.ver = '1';
  clearTimeout(tDi);
  tDi = setTimeout(() => delete n.dataset.ver, 3600);
}
const falla = (t) => { raiz.dataset.estado = 'sin'; aviso.textContent = t; };

async function arranca() {
  try {
    v = await montar(lienzo, {
      caja: () => [innerWidth, innerHeight], hora: q.get('hora'), vista: q.get('vista'), t: +(q.get('t') || 0), foto: FOTO, fijo: q.has('fijo'), altitud: q.has('alt') ? +q.get('alt') : undefined, campos: q.has('campos') ? +q.get('campos') : undefined, ver: q.get('ver')?.split(',').map(Number),
      alPintar: rotula, alCambiar: marca, alPerder: () => falla('La tarjeta gráfica se detuvo. Recarga la página para volver al valle.'),
    });
  } catch (e) {
    console.warn(e);
    falla('Este navegador no puede mostrar la escena en 3D: hace falta WebGL, con la aceleración por hardware activada.');
  }
  if (v) {
    marca();
    rotula();
    if (q.has('limpio')) raiz.dataset.limpio = '1';
    if (FOTO) raiz.dataset.foto = '1';
    raiz.dataset.estado = 'listo';
    window.listo = { ...v.info, ms: Math.round(performance.now()) };
    addEventListener('resize', v.mide);
    document.querySelectorAll('[data-pon-hora]').forEach((b) => b.addEventListener('click', () => v.cambiaHora(b.dataset.ponHora)));
    document.querySelectorAll('[data-vista]').forEach((b) => b.addEventListener('click', () => v.ve(b.dataset.vista)));
    $('#libre').addEventListener('click', () => {
      v.suelta();
      if (v.libre) di('Arrastra para girar, rueda o pellizco para acercarte y botón derecho para moverte.');
    });
    const llena = () => (document.fullscreenElement ? document.exitFullscreen() : raiz.requestFullscreen?.())?.catch?.(() => {});
    $('#pantalla').addEventListener('click', llena);
    if (!document.fullscreenEnabled) $('#pantalla').hidden = true;
    document.addEventListener('fullscreenchange', () => $('#pantalla').setAttribute('aria-pressed', String(!!document.fullscreenElement)));
    addEventListener('keydown', (ev) => {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const k = ev.key.toLowerCase();
      if (k === 'i') {
        datos.hidden = !datos.hidden;
        escribe();
      } else if (k === 'f') llena();
      else if (k === 'h') raiz.dataset.limpio = raiz.dataset.limpio ? '' : '1';
      else if (k === 'escape' && (v.libre || v.vista !== 'portada')) v.ve('portada');
      else if ('123'.includes(k)) v.cambiaHora(['dia', 'tarde', 'noche'][k - 1]);
    });
    let aqui = null, tCur = 0;
    addEventListener('pointermove', (ev) => {
      if (ev.pointerType === 'mouse') v.raton((ev.clientX / innerWidth) * 2 - 1, 1 - (ev.clientY / innerHeight) * 2);
    });
    document.addEventListener('pointerleave', () => v.raton(0, 0));
    lienzo.addEventListener('pointerdown', (ev) => (aqui = [ev.clientX, ev.clientY]));
    lienzo.addEventListener('pointerup', (ev) => {
      if (!aqui || Math.hypot(ev.clientX - aqui[0], ev.clientY - aqui[1]) > 6) return;
      const nombre = v.toca(ev.clientX, ev.clientY);
      if (nombre) di(nombre);
    });
    lienzo.addEventListener('pointermove', (ev) => {
      if (ev.pointerType !== 'mouse' || ev.timeStamp - tCur < 80) return;
      tCur = ev.timeStamp;
      lienzo.style.cursor = v.quien(ev.clientX, ev.clientY) ? 'pointer' : v.libre ? 'grab' : '';
    });
  }
}
arranca();

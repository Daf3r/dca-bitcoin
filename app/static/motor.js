// Campamento 72. Una sola sierra para la portada. El SVG sigue debajo hasta
// que tenemos el primer fotograma, también tras redimensionar la escena.
import { conAmbiente } from './movimiento.js';
import { costeDelLienzo, CRUCE, horarioTren, pintarSierra } from './sierra.js';

const raiz = document.documentElement;
const raton = matchMedia('(hover: hover) and (pointer: fine)');
const modo = new URLSearchParams(location.search).get('motor');
let vista, motor, iniciando, error = false;
let siguiente = 0, previo = 0, reloj = 0;
let deriva = 0;
let compas = null;

/**
 * (436) Quien pinta al compás de la sierra (los osos de la montaña): `f(host)` tras cada cuadro suyo, con sus mismas pausas, y `f(null)`
 * cuando la sierra se retira o la escena se dibuja de nuevo.
 */
export function acompanar(f) { compas = f; }
export function desplazarSierra(x) {
  deriva = x;
}
const permitido = () => modo !== 'svg' && !raiz.hasAttribute('data-tresd') && !raiz.hasAttribute('data-espera3d') && conAmbiente() && !error && !navigator.connection?.saveData
  && !raiz.hasAttribute('data-sin') && !raiz.hasAttribute('data-tv');
const visible = () => !document.hidden && !raiz.hasAttribute('data-escena-fuera') && !raiz.hasAttribute('data-reposo') && !raiz.hasAttribute('data-discreto')
  && !raiz.hasAttribute('data-am-pausa') && !raiz.hasAttribute('data-lente') && !vista.host.closest('[data-desliza]');

function parar() {
  cancelAnimationFrame(siguiente);
  siguiente = previo = 0;
  motor?.coste(0);
}

// Pixi también emite contextlost al liberar el renderer deliberadamente.
// Quitamos primero nuestro listener para que ese cierre no impida reactivarlo.
function retirar() {
  parar();
  compas?.(null);
  if (motor?.escena?.hayVia && vista.geo.hayVia) fijarVia(vista.host, vista.geo.trazado, motor.escena.fase());
  vista.host.removeAttribute('data-motor');
  if (!motor) return;
  const suelto = motor;
  motor = null;
  suelto.canvas.removeEventListener('webglcontextlost', perdido);
  suelto.escena?.destruir();
  apagar(suelto);
}
function perdido() {
  error = true;
  retirar();
}
function respaldo(e) {
  perdido();
  console.warn('Se conserva la sierra SVG.', e);
}

function avanzar(ahora) {
  siguiente = 0;
  if (!motor?.canvas.isConnected || !visible() || vista.host.hasAttribute('data-en-pueblo')) { parar(); return; }
  if (motor.renderer.gl.isContextLost()) { perdido(); return; }
  try {
    const factor=motor.coste(ahora);
    // 437 · Con ratón (un ordenador) y sin apuros, 60 cuadros por segundo; en el teléfono o si le cuesta, 30.
    if (ahora - previo >= 1000 / (raton.matches && factor === 1 && !raiz.hasAttribute('data-ligero') ? 60 : 30) - 1.5) {
      // Solo cambia el búfer de salida. Los sprites, los textos en SVG
      // y la velocidad del reloj son los mismos. Nunca bajar de 1×
      // salvo si ya lo exigía el límite de píxeles de la pantalla.
      const res=Math.min(motor.escala,Math.max(1,motor.escala*factor));
      if (res!==motor.resolucion) {
        motor.renderer.resize(motor.ancho,motor.alto,res);
        motor.resolucion=res;
      }
      if (previo) reloj += Math.min(100, ahora - previo) / 1000;
      previo = ahora;
      motor.escena.mover(reloj, deriva, motor);
      motor.renderer.render(motor.escena.raiz);
      compas?.(vista.host);
    }
    siguiente = requestAnimationFrame(avanzar);
  } catch (e) { respaldo(e); }
}

/** (435) Si aquí se puede pintar con la tarjeta gráfica: la sierra y los osos de la plaza siguen la misma regla. */
export const hayMotor = permitido;
/** Un lienzo de Pixi, o `null` sin aceleración o si `sigue()` ya dice que no. Lo usan la sierra y los osos de la plaza. */
export async function encender(clase, sigue) {
  const forzar = modo === 'pixi';
  // (499) Si al abrir ya se vio que no hay tarjeta gráfica, no se vuelve a mirar: abrir un contexto para eso cuesta.
  if (!forzar && window.libroEfectos?.sinTarjeta?.()) { error = true; return null; }
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.className = clase;
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power', stencil: true, failIfMajorPerformanceCaveat: !forzar });
  if (!gl) { error = true; return null; }
  // Algunos navegadores ofrecen WebGL por CPU incluso con la opción anterior.
  // Se descartan antes de descargar Pixi. No se guarda ni envía el modelo.
  const info = !forzar && gl.getExtension('WEBGL_debug_renderer_info');
  if (info && /SwiftShader|llvmpipe|softpipe|Software Rasterizer/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))) {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    error = true;
    return null;
  }
  const url = new URL('./pixi-valle.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  try {
    const pixi = await import(url.href);
    // La descarga diferida puede terminar tras un cambio de preferencias.
    // No construir el renderer si ya no va a usarse.
    if (!sigue()) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return null;
    }
    const renderer = new pixi.WebGLRenderer();
    await renderer.init({ canvas, context: gl, width: 1, height: 1, backgroundAlpha: 0, autoDensity: false, manageImports: false });
    return { canvas, renderer, pixi };
  } catch (e) {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    throw e;
  }
}
/** Suelta un lienzo de `encender` y su memoria. */
export function apagar({ canvas, renderer }) {
  canvas.remove();
  // Pixi 8 intenta perder el contexto al destruirse incluso si ya se perdió.
  if (renderer.gl.isContextLost()) renderer.context.extensions.loseContext = null;
  renderer.destroy();
  canvas.width = canvas.height = 0;
}

async function iniciar() {
  const lienzo = await encender('sierra-gl', () => permitido() && visible());
  if (!lienzo) return;
  motor = { ...lienzo, coste: costeDelLienzo() };
  motor.canvas.addEventListener('webglcontextlost', perdido, { once: true });
  if (motor.renderer.gl.isContextLost()) perdido();
}

function sincronizar() {
  const { host, geo } = vista;
  const { W, H, horizonte, sy } = geo;
  const media = host.querySelector('svg.par-medio');
  if (!permitido() || !media || H - horizonte < 72) { retirar(); return; }
  if (!visible()) { parar(); return; }
  if (!motor) {
    if (!iniciando) iniciando = iniciar().then(sincronizar).catch(respaldo).finally(() => { iniciando = null; });
    return;
  }
  try {
    const { cielo, epoca, flor, navidad, lluvia, turno } = raiz.dataset;
    const enPlaza = host.hasAttribute('data-tren-plaza');
    const cambiaTren = enPlaza !== motor.enPlaza;
    motor.enPlaza = enPlaza;
    motor.silencio = turno === 'ss-silencio' || turno === 'd-velitas';
    motor.lluvia = lluvia != null && raiz.dataset.suelo === 'saltos';
    motor.viento = raiz.dataset.viento;
    // La coronación nevada es SVG. El lienzo empieza justo por encima del
    // rellano para que nunca se abra una junta al redondear a píxeles.
    const techo = Math.max(0, Math.floor(sy) - 5);
    const alto = H - techo;
    // Si se eligieron todos los efectos en un equipo modesto se conserva
    // la misma coreografía con texturas más pequeñas. El texto sigue en SVG.
    const ligero = raiz.hasAttribute('data-ligero');
    const pixeles = ligero ? 900000 : 1500000;
    const escala = Math.min(devicePixelRatio, ligero ? 1.25 : 1.5, 4096 / Math.max(W, H), Math.sqrt(pixeles / (W * alto)));
    const clave = [W, H, techo, escala, cielo, epoca, flor, navidad != null, geo.silueta, geo.quebrada?.pts, horizonte, geo.trazado.via, geo.hayVia, geo.sol, ligero].join('/');
    // Un aviso de turno o visibilidad puede coincidir con un fotograma ya
    // programado. La animación toma las preferencias en ese mismo cuadro.
    if (!cambiaTren && clave === motor.firma && siguiente && motor.canvas.isConnected && host.dataset.motor === 'pixi') return;
    if (clave !== motor.firma) {
      if (W !== motor.ancho || alto !== motor.alto || escala !== motor.escala) {
        motor.canvas.style.height = `${alto}px`;
        motor.renderer.resize(W, alto, escala);
        Object.assign(motor, { ancho: W, alto, escala, resolucion: escala });
      }
      const faseTren = faseDelTren(host);
      motor.escena?.destruir();
      motor.escena = null;
      motor.escena = pintarSierra(motor.pixi, { geo, techo, escala, cielo, epoca, flor, navidad: navidad != null, faseTren, ligero });
      motor.firma = clave;
    }
    if (!motor.canvas.isConnected) media.before(motor.canvas);
    motor.escena.mover(reloj, deriva, motor);
    motor.renderer.render(motor.escena.raiz);
    // El evento de pérdida puede llegar después del primer render.
    // Conserva las capas SVG hasta tener un fotograma válido de esta vista.
    if (motor.renderer.gl.isContextLost()) { perdido(); return; }
    host.dataset.motor = 'pixi';
    compas?.(host);
    // Las variaciones del cielo, los efectos y la llegada del tren pintan
    // su cuadro también en segundo plano. El bucle espera al salir del pueblo.
    if (!siguiente && !host.hasAttribute('data-en-pueblo')) siguiente = requestAnimationFrame(avanzar);
  } catch (e) { respaldo(e); }
}

export function montarSierra(host, geo) {
  if (host.id !== 'montana') return;
  if (!vista) {
    const observador = new MutationObserver(sincronizar);
    observador.observe(raiz, { attributeFilter: ['data-tresd', 'data-espera3d', 'data-efectos', 'data-ligero', 'data-cielo', 'data-flor', 'data-lluvia', 'data-suelo', 'data-viento', 'data-turno', 'data-epoca', 'data-navidad', 'data-escena-fuera', 'data-reposo', 'data-am-pausa', 'data-discreto', 'data-tv', 'data-lente'] });
    const escena = host.closest('.escena');
    if (escena) observador.observe(escena, { attributeFilter: ['data-desliza'] });
    document.addEventListener('visibilitychange', sincronizar);
    window.addEventListener('pagehide', parar);
    window.addEventListener('pageshow', sincronizar);
  }
  host.removeAttribute('data-motor');
  compas?.(null);
  vista = { host, geo };
  // Evitar que crear el contexto WebGL prolongue la misma tarea que
  // compone el SVG. Al redibujar, un motor listo sigue el mismo fotograma.
  if (!motor && !iniciando && !error && modo !== 'pixi') setTimeout(sincronizar,0);
  else queueMicrotask(sincronizar);
}

function hayTren() {
  return vista?.geo.hayVia && !['ss-silencio','d-velitas'].includes(raiz.dataset.turno);
}

export function puntoDelTren() {
  if (!hayTren()) return null;
  const { tunel, via, k } = vista.geo.trazado;
  return { x: tunel * .5, y: via - 7 * k };
}

// 231 · Conservar el reloj, el lienzo y las texturas durante la visita.
// La plaza mantiene su propio movimiento. Al cerrar vuelve el único bucle.
export function puebloEnPrimerPlano(abierto) {
  if (!vista) return;
  vista.host.toggleAttribute('data-en-pueblo', abierto);
  if (abierto) parar();
  else if (motor && !siguiente && visible()) siguiente = requestAnimationFrame(avanzar);
}

// Leer la posición antes de reemplazar el SVG, ocultarlo al encender
// WebGL o reconstruir la textura. La espera también es parte del viaje.
function animacionTren(host) {
  return host.querySelector('.via-convoy')?.getAnimations().find(a=>a.animationName==='via-tren');
}
const fases = new WeakMap();
function faseDelTren(host) {
  const gl = vista?.host === host && motor?.escena?.hayVia;
  const fase = gl ? motor.escena.fase() : animacionTren(host)?.effect.getComputedTiming().progress;
  if (Number.isFinite(fase)) fases.set(host, fase);
  return fases.get(host);
}
function fijarVia(host, trazado, fase) {
  const horario = horarioTren(trazado);
  host.style.setProperty('--via-ancho', horario.ancho+'px');
  host.style.setProperty('--via-espera', horario.duracion+'s');
  host.style.setProperty('--via-inicio', -(fase ?? horario.fase)*horario.duracion+'s');
}
export function prepararVia(host, trazado) {
  const fase = faseDelTren(host);
  if (trazado) fijarVia(host, trazado, fase);
}

// Leer el convoy que ya cruza la sierra. El semáforo del pueblo
// también sigue las salidas adelantadas por la llegada de un bloque.
export function pasoDelTren(host) {
  if (!hayTren() || host !== vista.host || host.hasAttribute('data-tren-plaza')) return false;
  if (motor?.escena) return motor.escena.avance() < 1;
  const viaje = animacionTren(host);
  return viaje?.playState === 'running' && viaje.effect.getComputedTiming().progress < CRUCE;
}

// 222 · La estación y el paisaje se reparten el mismo tren. Al entrar
// se toma el punto del trayecto y al salir se deja el convoy en el túnel.
// El resto del valle no cambia de reloj. No se programa otro bucle.
export function trenEnPlaza(enPlaza) {
  if (!vista) return null;
  const {host} = vista;
  if (host.hasAttribute('data-tren-plaza') === enPlaza) return null;
  const anim = animacionTren(host);
  const t = anim?.effect.getComputedTiming();
  const avance = motor?.escena?.avance() ?? (t ? Math.min(1,t.progress/CRUCE) : null);
  // Un milisegundo dentro del túnel. Al pausar justo en el límite, el
  // navegador puede devolver 0.5999999999999999 y simular otra llegada.
  if (!enPlaza && t) anim.currentTime += (CRUCE - t.progress) * t.duration + 1;
  host.toggleAttribute('data-tren-plaza', enPlaza);
  if (motor) sincronizar();
  return avance;
}

// 96 · Si el tren está a mitad del puente se deja terminar el cruce.
// Adelantamos sólo la espera entre convoyes. Se conserva el reloj del
// agua, el bosque y el viento. Sin nodo se mantiene el horario de siempre.
document.addEventListener('libro:salida-tren', () => {
  if (!hayTren() || !visible() || !conAmbiente() || vista.host.hasAttribute('data-tren-plaza')) return;
  if (motor?.escena) { motor.escena.salida(); return; }
  const viaje = animacionTren(vista.host);
  if (viaje?.playState !== 'running') return;
  const { progress, duration } = viaje.effect.getComputedTiming();
  if (progress >= CRUCE) viaje.currentTime += (1-progress)*duration;
});

// (922) /medir en el valle en 3D: cuánto le cuesta cada cuadro al procesador y a la tarjeta, y cómo va en la tele. Se baja al empezar la prueba.
// Al procesador lo cuenta el propio valle (montar.js: `info.ms`). A la tarjeta se le pregunta, si el navegador deja: tres relojes, uno por cada dibujo (las sombras, el agua y el cuadro). Todo se
// engancha al empezar a medir y se quita al acabar.
import { elValle } from './paisaje-3d.js';
import { entrarTV, salirTV } from './tv.js';

const DIBUJA = ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced'];
const cuadro = () => new Promise((f) => { requestAnimationFrame(f); });

/** El reloj de la tarjeta. `null` donde el navegador no lo da. */
function relojDeLaTarjeta(gl, sombra) {
  const E = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  if (!E) return null;
  const esperan = [], ms = { cuadro: 0, agua: 0, sombras: 0 };
  let cual = 'cuadro', abierto = null, vale = true, cita = false;
  const cierra = () => { if (abierto) { gl.endQuery(E.TIME_ELAPSED_EXT); esperan.push(abierto); abierto = null; } };
  const recoge = () => {
    if (gl.getParameter(E.GPU_DISJOINT_EXT)) vale = false; // la tarjeta cambió de ritmo a media cuenta: esa no sirve
    while (esperan.length && gl.getQueryParameter(esperan[0].q, gl.QUERY_RESULT_AVAILABLE)) {
      const { q, de } = esperan.shift();
      ms[de] += gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6;
      gl.deleteQuery(q);
    }
  };
  /** Lo de siempre, por si ya hubiera algo enganchado: se vuelve a dejar igual. */
  const NOMBRES = ['bindFramebuffer', 'viewport', ...DIBUJA], P = Object.fromEntries(NOMBRES.map((n) => [n, gl[n]])), suyas = NOMBRES.filter((n) => Object.hasOwn(gl, n));
  gl.bindFramebuffer = function (a, b) { if (a !== gl.READ_FRAMEBUFFER) { cierra(); cual = b ? 'agua' : 'cuadro'; } return P.bindFramebuffer.call(this, a, b); };
  gl.viewport = function (x, y, an, al) { if (cual !== 'cuadro') { cierra(); cual = an === sombra ? 'sombras' : 'agua'; } return P.viewport.call(this, x, y, an, al); };
  for (const n of DIBUJA) {
    gl[n] = function (...a) {
      // En cuanto acaba este cuadro se para el reloj: si no, contaría también lo que la tarjeta descansa hasta el siguiente.
      if (!cita) { cita = true; queueMicrotask(() => { cita = false; cierra(); cual = 'cuadro'; recoge(); }); }
      if (!abierto) { const q = gl.createQuery(); gl.beginQuery(E.TIME_ELAPSED_EXT, q); abierto = { q, de: cual }; }
      return P[n].apply(this, a);
    };
  }
  return {
    async acaba() {
      cierra();
      for (const n of NOMBRES) if (suyas.includes(n)) gl[n] = P[n]; else delete gl[n];
      for (let i = 0; i < 40 && esperan.length; i++) { await cuadro(); recoge(); }
      return vale ? ms : null;
    },
  };
}

/** Empieza a contar; al acabar dice, por cuadro, lo que costó. `null` si no hay valle en 3D. */
export function cuentaCuadros() {
  const hay = elValle();
  if (!hay) return null;
  const { valle, lienzo } = hay, gl = lienzo.getContext('webgl2'), antes = valle.info, reloj = relojDeLaTarjeta(gl, antes.sombra);
  return async () => {
    const { cuadros, ms, calls } = valle.info, n = cuadros - antes.cuadros, tarjeta = await reloj?.acaba();
    if (!n) return null;
    return { cuadros: n, procesador: (ms - antes.ms) / n, dibujos: calls, tarjeta: tarjeta ? Object.fromEntries(Object.entries(tarjeta).map(([k, v]) => [k, v / n])) : null };
  };
}

/** Espera a que el valle llegue y a que acabe lo que prepara cuando ya se ve: medir antes sería medir la llegada. Dice si llegó. */
export async function yaLlego(sigue, tope = 25_000) {
  const esta = () => Boolean(elValle() && document.documentElement.hasAttribute('data-tresd'));
  for (const t0 = performance.now(); performance.now() - t0 < tope && sigue();) {
    if (esta() && elValle().valle.info.listo) break;
    await new Promise((f) => { setTimeout(f, 200); });
  }
  return esta();
}

/**
 * La tele: seis segundos quieta y seis con la cámara de «Tú» a la portada. `sigue()` dice si nadie ha tocado la pantalla; `alPasar`, en qué va.
 * @returns {Promise<{ quieta: number[], viaje: number[], costo: any } | null>} los instantes de cada cuadro, para que medir.js haga las cuentas
 */
export async function enLaTele(sigue, alPasar) {
  const graba = async (ms) => { const l = []; for (let t0 = 0; sigue();) { const t = await cuadro(); t0 ||= t; l.push(t); if (t - t0 >= ms) break; } return l; };
  await entrarTV({ pantallaCompleta: false });
  try {
    alPasar('La tele se acomoda');
    await graba(4000);
    const { valle } = elValle() ?? {};
    if (!valle || !sigue()) return null;
    const cuenta = cuentaCuadros();
    alPasar('Midiendo la tele, quieta');
    const quieta = await graba(6000);
    alPasar('Midiendo la tele, con la cámara de viaje');
    valle.ve('tu', 1, 3);
    const ida = await graba(3000);
    valle.ve('portada', 1, 3);
    const vuelta = await graba(3000), costo = await cuenta?.();
    return sigue() ? { quieta, viaje: [...ida, ...vuelta], costo } : null;
  } finally { salirTV(); }
}

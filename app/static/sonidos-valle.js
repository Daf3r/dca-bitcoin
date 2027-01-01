// El altavoz del valle (Modo ambiental, visitas y «Recorrer el valle»). Siempre apagado: nada se construye hasta que alguien lo toca, y no se
// recuerda. (465) Al encenderlo, cada pocas décimas mira qué pasa y se lo cuenta a la orquesta: la plaza, la lluvia en los techos, la guitarra
// cuando el músico toca, la campana a la hora en punto, los grillos, el tren.
const CADA = 300, ADELANTO = 1.6, MAR = ['tortuga', 'islas'].includes(document.documentElement.dataset.mundo ?? '');
/** Jueves y Viernes Santo: ni campana ni música en todo el día. */
export const diaSanto = () => ['jueves', 'viernes'].includes(window.libroCielo.fiestaDelAnio(window.libroCielo.dia()));

/**
 * @param {() => { lugar?: string, momento?: string, h?: number, musica?: boolean, cohetes?: number, tren?: number | null, clavados?: number, soplos?: number }} [donde] lo que solo sabe la
 *   pantalla: qué lugar se mira y, con el valle en 3D, qué se ve en él ahora mismo.
 */
export function sonidoValle(donde = () => ({})) {
  let ctx, orq, reglas, dia, latido = 0, antes = 0, silbo = false, clavados = -1, soplos = -1, /** @type {typeof import('./sonidos-del-mar.js') | null} */ mar = null, /** @type {any} */ banda = null;
  const activo = () => Boolean(ctx);

  /** Lo que se oye: el calendario (dia-3d.js) y lo que está a la vista. */
  function mira() {
    const C = window.libroCielo, f = C.dia(), h = C.hora();
    const { turno, animo, meta, tiempo, cohetes, temporada } = dia.diaDelValle(), ahora = { cohetes: Number(cohetes), ...donde() };
    return { h, santo: diaSanto(), turno, animo, meta, tiempo, milpa: temporada.milpa, lluviosa: C.epoca(f) === 'lluviosa', ...ahora, ...(banda && { musica: false }) };
  }
  // (891) En el recorrido las teclas ya tienen los instrumentos a mano. El primer golpe
  // puede llegar antes que el ambiente. Ambos comparten el mismo contexto y el mismo compresor.
  function enciende(crear) {
    if (orq) return;
    orq = crear(ctx);
    if (mar) orq.suma(mar.instrumentos);
    orq.abre();
  }
  function cambiar() {
    if (!orq || !reglas) return;
    clearTimeout(latido);
    const d = mira(), tren = d.tren ?? null;
    const e = reglas.escenaSonora(d);
    orq.pon(mar ? mar.escenaDelMar(e, d) : e);
    // La hora en punto, contada por la torre. Se mira un segundo antes, para que el primer golpe caiga a la vez que se ve.
    const luego = (d.h + 1 / 3600) % 24, uvas = reglas.momentoSonoro(d) === 'finde', toques = reglas.toquesDeHora(antes, luego, d.santo, uvas);
    antes = luego;
    if (toques) orq.hora(toques, ctx.currentTime + Math.max(0.03, 1 - (luego % 1) * 3600), uvas ? reglas.UVA : reglas.TOQUE);
    // El tren silba una vez, antes de entrar al túnel.
    if (tren !== null && tren > 0.72 && !silbo) orq.silba();
    silbo = tren !== null && tren > 0.72;
    // Un clavado en la laguna: suena cuando cae, si quien mira está cerca.
    const va = d.clavados ?? -1, fuerza = reglas.CLAVADO[d.lugar ?? 'portada'] ?? 0;
    if (va > clavados && clavados >= 0 && fuerza) orq.toque('chapuzon', undefined, fuerza);
    clavados = va;
    // (850) El caracol suena cuando el caracolero lo sopla. En los días santos lo levanta, pero calla.
    const sopla = d.soplos ?? -1, alli = mar?.CARACOLA[d.lugar ?? 'portada'] ?? 0;
    if (sopla > soplos && soplos >= 0 && alli && !d.santo) orq.toque('caracola', undefined, alli);
    soplos = sopla;
    orq.avanza(ctx.currentTime + ADELANTO);
    banda?.avanza(ctx.currentTime + ADELANTO);
    latido = setTimeout(cambiar, CADA);
  }
  async function empezar() {
    if (ctx) return;
    // El contexto se abre dentro del toque: algunos navegadores solo lo permiten ahí. Los instrumentos se piden después.
    const c = new (window.AudioContext ?? window.webkitAudioContext)();
    ctx = c;
    try {
      const pide = (n) => { const u = new URL(n, import.meta.url); u.search = new URL(import.meta.url).search; return import(u.href); };
      const [, o, e, d, m] = await Promise.all([c.resume(), pide('./orquesta.js'), pide('./escenas-sonoras.js'), pide('./dia-3d.js'), MAR ? pide('./sonidos-del-mar.js') : null]);
      if (ctx !== c) return;
      [reglas, dia, mar] = [e, d, m];
      // Si las teclas ya la habían encendido, se le suman ahora.
      if (orq && mar) orq.suma(mar.instrumentos);
      antes = mira().h;
      silbo = false;
      clavados = soplos = -1;
      enciende(o.orquesta);
      cambiar();
    } catch (e) {
      if (ctx === c) parar();
      throw e;
    }
  }
  /** Se apaga en un suspiro, sin clic. `ya`: la página se va y no hay tiempo. */
  function parar(ya = false) {
    clearTimeout(latido);
    const c = ctx, o = orq;
    ctx = orq = reglas = banda = mar = null;
    if (!c) return;
    if (ya || !o) { c.close().catch(() => {}); return; }
    o.cierra();
    setTimeout(() => c.close().catch(() => {}), 420);
  }
  /** (601) La rockola: enciende el altavoz si hacía falta y toca una canción. Devuelve la banda (rockola-musica.js), o nulo si no se pudo. */
  async function rockola(id) {
    if (!ctx) await empezar();
    const c = ctx, u = new URL('./rockola-musica.js', import.meta.url);
    u.search = new URL(import.meta.url).search;
    const m = await import(u.href);
    if (!orq || c !== ctx || diaSanto()) return null;
    callaRockola();
    banda = m.banda(orq.voces, id, ctx.currentTime + 0.25);
    cambiar();
    return banda;
  }
  function callaRockola() { banda?.para(); banda = null; }
  /** Lo que suena al tocar algo del paisaje dibujado. */
  function sonido(que) {
    if (!orq || ((que === 'campana' || que === 'fiesta') && diaSanto())) return;
    orq.toque(que);
  }
  // (777) Las teclas y la lluvia pasan por el mismo altavoz y compresor.
  // Aquí no se abre un contexto. Cada voz dura solo lo que dura ese golpe.
  function instrumento(tipo, nota, crear) {
    if (!ctx || document.hidden || diaSanto()) return;
    enciende(crear);
    const { c, bus, tono, soplo } = orq.voces, ahora = c.currentTime;
    if (tipo === 'marimba' && Number.isInteger(nota) && nota >= 1 && nota <= 5) {
      const hz = [261.63, 293.66, 329.63, 392, 440][nota - 1];
      tono(bus, ahora, hz, hz, .49, .085, { sube: .003 });
      tono(bus, ahora, 4.01 * hz, 4 * hz, .13, .023, { sube: .002 });
    } else if (tipo === 'lluvia' && nota > 0 && nota <= 1) {
      soplo(bus, ahora, 'bandpass', 1540 + 1570 * nota, 3.2, .083, .063 * nota);
      tono(bus, ahora, 1440, 1010, .042, .012 * nota, { sube: .001 });
    }
  }
  return { activo, cambiar, empezar, parar, sonido, instrumento, rockola, callaRockola };
}

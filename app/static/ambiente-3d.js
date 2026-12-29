// (453) El Modo ambiental con el valle en 3D: la misma pantalla de visitas, a toda la ventana y sin una sola cifra. La cámara pasea despacio por
// el valle, según lo que pasa en él (465, director-camara.js), y un cartel cuenta qué se ve. No importa el libro: el caminante sube con las horas del día, no con el saldo.
import { CAMBIAN, cartelDeEscuela, cartelDeLaguna, cartelDeMilpa, cartelDePlaza, conPizarra, desdeLasDoce, diaDelValle, GEMINIDAS, hiloDelDetalle, HORA } from './dia-3d.js';
import { cartelDeArriba, cartelDeLosTres, CENA, cumbreSola, seOyeDesde } from './arriba-3d.js';
import { cartelDeMaqueta, fundido, TECLAS } from './maqueta-3d.js';
import { cartelDePlaya } from './playa-3d.js';
import { planoSiguiente } from './director-camara.js';
import { calidad } from './tresd.js';

const $ = (id) => document.getElementById(id), raiz = document.documentElement, cielo = window.libroCielo;
/** @type {Record<string, [string, string]>} */
const LUGARES = {
  portada: ['El valle', ''],
  cumbre: ['La cumbre', 'Los hermanos guardan el lugar desde el primer día.'],
  tren: ['El viaducto', 'El tren cruza sobre el lago y silba antes de entrar al túnel.'],
  tu: ['El caminante', 'Sale con el alba y sube con las horas, hasta que se esconde el sol.'],
  gira: ['Mira por donde quieras', 'Arrastra para girar y acércate.'],
  maqueta: cartelDeMaqueta(),
};
/** (479) Desde un comprobante se llega a ese día con «Tú» donde iba: un punto del camino, de 0 a 1. Es una altura y no una cifra: aquí no hay
 * nada del libro. Si luego se viaja a otro día, vuelve a subir con las horas. */
const PEDIDO = new URLSearchParams(location.search), ALTO = Number(PEDIDO.get('alto'));
const alli = () => (ALTO > 0 && ALTO <= 1 && cielo.dia() === PEDIDO.get('dia') ? ALTO : 0);
const alturaDeHoy = () => alli() || alturaDelDia(cielo.hora());
const A_MANO = ['plaza', 'escuela', 'tu', 'tres', 'cumbre', 'arriba', 'milpa', 'laguna', 'playa', 'tren', 'gira', 'maqueta', 'portada'];

/** Hasta dónde ha subido el caminante: sale a las 5 y a las 18 llega a la torre, donde no tapa a los osos de la cumbre. Ahí se queda hasta
 * que el valle se duerme. */
export const alturaDelDia = (h) => (h < 5 ? 0.04 : 0.04 + 0.66 * Math.min(1, (h - 5) / 13));

/** Monta el valle encima del dibujo. Devuelve cómo se maneja, o lanza si este aparato no puede.
 * @param {{ host: HTMLElement, avisar: (t: string) => void, alPerder: () => void, alRepartir?: (quien: string) => void }} op */
export async function montarAmbiente({ host, avisar, alPerder, alRepartir }) {
  const lienzo = Object.assign(document.createElement('canvas'), { className: 'valle-3d' }), capa = Object.assign(document.createElement('div'), { className: 'v3-rotulos' });
  const dice = Object.assign(document.createElement('span'), { className: 'v3-dice' }), cartel = Object.assign(document.createElement('div'), { className: 'rv-cartel', id: 'am-cartel' });
  for (const n of [lienzo, capa]) n.setAttribute('aria-hidden', 'true');
  capa.append(dice);
  host.after(lienzo, capa, cartel);
  /** En qué andan los tres, para saber si el cartel ya no dice lo que pasa. */
  const clave = (/** @type {any} */ q) => `${q?.rato} ${q?.van}`;
  let valle, dia, lugar = 'portada', dicho = '', conQue = '', antes = ['portada'], desde = 0, toca = 60, porContar = false, reloj = 0, tCartel = 0, tDice = 0, tSuelta = 0, quieto = false, alto = alturaDeHoy();
  const fuera = () => { for (const n of [lienzo, capa, cartel, boton]) n.remove(); $('am-lente').hidden = false; if ($('am-foto')) $('am-foto').hidden = true; raiz.removeAttribute('data-tresd'); };

  // «Explorar el valle» aumenta el dibujo; con el 3D se va a los lugares.
  const boton = Object.assign(document.createElement('button'), { type: 'button', id: 'am-lugar', title: 'Ir a otro lugar' });
  boton.setAttribute('aria-label', 'Ir a otro lugar');
  boton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0c0 5 6.5 11 6.5 11Z"/><circle cx="12" cy="10" r="2.4"/></svg>';

  /** El título y la línea de un lugar que no es la plaza. */
  const letrero = () => (lugar === 'milpa' ? cartelDeMilpa() : lugar === 'escuela' ? cartelDeEscuela() : lugar === 'laguna' ? cartelDeLaguna(valle.suena.pesca, valle.momento) : lugar === 'playa' ? cartelDePlaya(valle.momento, cielo.hora()) : lugar === 'arriba' ? cartelDeArriba({ h: cielo.hora(), estrellas: valle.suena.estrellas, tres: valle.hermanos }) : lugar === 'tres' ? cartelDeLosTres(valle.hermanos) : lugar === 'cumbre' && valle.suena.estrellas ? GEMINIDAS : lugar === 'cumbre' && valle.hermanos?.cena ? CENA : lugar === 'cumbre' && valle.hermanos?.mira ? [LUGARES.cumbre[0], cumbreSola(valle.hermanos)] : lugar === 'tu' && alli() ? ['Hasta aquí', 'A esta altura del camino se llegó ese día.'] : LUGARES[lugar]);
  /** Lo que se ve: el momento de la plaza o el nombre del lugar. Se retira solo. */
  function cuenta() {
    const [titulo, linea] = lugar === 'plaza' ? cartelDePlaza(valle) : letrero(), caja = document.createElement('div'), h = document.createElement('h2'), p = document.createElement('p');
    clearTimeout(tCartel);
    dicho = valle.momento;
    conQue = clave(valle.hermanos);
    h.textContent = titulo;
    p.textContent = linea;
    caja.append(h, p);
    cartel.replaceChildren(...(linea ? [caja] : []));
    tCartel = setTimeout(() => cartel.replaceChildren(), 14_000);
  }
  /** Va a un lugar y se queda `segundos` en él, contados con el reloj del valle: en un aparato lento, la cámara también llega. `luego`: el letrero
   * espera a que esté llegando. */
  function ve(k, calma, segundos, luego = false) {
    const mesa = (k === 'maqueta') !== raiz.hasAttribute('data-am-maqueta');
    lugar = k;
    antes = [...antes.slice(-20), k];
    desde = valle.suena.t;
    toca = segundos;
    porContar = luego;
    if (mesa) alaMesa(k, calma);
    else if (k === 'gira') { if (!valle.libre) valle.suelta(); } else valle.ve(k, calma);
    raiz.toggleAttribute('data-am-gira', k === 'gira');
    if (luego) cartel.replaceChildren();
    else cuenta();
  }
  function marcaMesa(/** @type {boolean} */ si) {
    raiz.toggleAttribute('data-am-maqueta', si);
    boton.title = si ? 'Volver al valle' : 'Ir a otro lugar';
    boton.setAttribute('aria-label', boton.title);
  }
  /** (622) A la maqueta no se vuela, y de ella tampoco: el lienzo se funde. Ahí da la vuelta sola, y si alguien la mueve, espera a que la suelte. */
  function alaMesa(k, calma) {
    const si = k === 'maqueta';
    marcaMesa(si);
    const lista = si && valle.maqueta.prepara();
    fundido(lienzo, async () => {
      await lista;
      if (!valle || lugar !== k) return;
      if (k === 'gira') { valle.ve('portada', 0.01); valle.suelta(); } else valle.ve(k, calma);
      if (si) valle.maqueta.sola(3);
    });
  }
  const teclea = (/** @type {KeyboardEvent} */ e) => {
    if (lugar !== 'maqueta' || enFoto || !TECLAS[e.key] || e.key === 'ArrowDown' || e.altKey || e.ctrlKey || e.metaKey || $('am-mando')?.contains(document.activeElement)) return;
    e.preventDefault();
    e.stopImmediatePropagation(); // aquí las flechas giran la maqueta; la luz se cambia con su botón
    valle.maqueta.mueve(...TECLAS[e.key]);
  };
  document.addEventListener('keydown', teclea, true);
  let enFoto = false;
  const pausado = () => (!enFoto && quieto) || raiz.hasAttribute('data-reposo') || document.hidden;
  /** En pausa, la luz que se elige sí se ve: se mueve lo que tarda en cambiar y se vuelve a parar. Se cuenta con el reloj del valle: en un
   * equipo muy ocupado, 2.7 segundos pueden pasar sin un solo cuadro, y la luz se quedaba como estaba. */
  function dejaVer() {
    clearTimeout(tSuelta);
    valle.pausa(false);
    if (!quieto) return;
    const t0 = valle.suena.t, para = () => { if (!valle) return; if (valle.suena.t - t0 < 2.6) tSuelta = window.setTimeout(para, 300); else valle.pausa(true); };
    tSuelta = window.setTimeout(para, 2700);
  }
  function alDia(deUna = false) {
    if (!valle || enFoto) return; // en el modo foto nadie se mueve de donde está
    valle.cambiaHora(HORA[raiz.dataset.cielo]);
    dia = conPizarra(diaDelValle({ fauna: $('m-fauna')?.dataset.visita }), alDia);
    valle.ponDia(deUna ? { ...dia, deUna } : dia);
    // Lo que pasa en la plaza cambió mientras se miraba: se cuenta lo nuevo.
    if (lugar === 'plaza' && !porContar && dicho !== valle.momento) cuenta();
    const a = alturaDeHoy();
    // Unos pasos cada tres minutos. Al cambiar la luz a mano, camina hasta donde iría a esa hora; para bajar, no.
    if (Math.abs(a - alto) > 0.004) { valle.sube(a, a > alto ? 2600 + (a - alto) * 9000 : 0); alto = a; }
  }
  /** Cada segundo, por si asoma el tren: el director dice si toca ir a otro lugar, y a cuál. */
  function paseo() {
    if (!valle || enFoto || pausado()) return;
    // (681) La cámara va con los tres: si se fueron a otro lado, se cuenta a dónde; si volvieron a su nieve, ya está en la cumbre.
    const andan = valle.hermanos;
    if (lugar === 'tres' && !andan?.mira) antes[antes.length - 1] = lugar = 'cumbre';
    if (lugar === 'tres' && !porContar && conQue !== clave(andan)) cuenta();
    const { t, tren, falta, cohetes, estrellas } = valle.suena, lleva = t - desde, { milpa, faena, azacuanes } = dia.temporada, { lluvia, arco } = dia.tiempo;
    if (porContar && lleva > 4.5) { porContar = false; cuenta(); }
    const p = planoSiguiente({ h: cielo.hora(), momento: valle.momento, tren, falta, cohetes: cohetes > 0.05 ? cohetes : 0, milpa, faena, azacuanes, lluvia, arco, estrellas, cima: !estrellas, tres: Boolean(andan?.fuera && !andan.van), cena: andan?.cena }, { antes, lleva, toca });
    if (p) ve(p.lugar, p.calma, p.segundos, true);
  }
  boton.addEventListener('click', () => {
    if (!valle) return;
    // Quien elige un lugar se queda dos minutos en él; después, sigue el paseo.
    const sigue = A_MANO.filter((k) => k !== 'tres' || k === lugar || valle.hermanos?.mira);
    ve(sigue[(sigue.indexOf(lugar) + 1) % sigue.length], 1.8, 120);
    avisar(lugar === 'plaza' ? 'La plaza' : letrero()[0]);
    if (quieto) dejaVer();
  });
  lienzo.addEventListener('click', (e) => {
    const c = lienzo.getBoundingClientRect(), nombre = valle?.toca(e.clientX - c.left, e.clientY - c.top);
    if (!nombre) return;
    dice.textContent = nombre === 'Tú' ? 'El caminante' : nombre;
    dice.dataset.ver = nombre;
    clearTimeout(tDice);
    tDice = setTimeout(() => delete dice.dataset.ver, 2400);
  });
  const raton = (e) => { if (e.pointerType === 'mouse') valle?.raton((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2); };
  document.addEventListener('pointermove', raton, { passive: true });
  const mide = new ResizeObserver(() => valle?.mide()), mira = new MutationObserver(() => alDia());
  function destruye() {
    for (const t of [tCartel, tDice, tSuelta]) clearTimeout(t);
    clearInterval(reloj);
    mide.disconnect();
    mira.disconnect();
    document.removeEventListener('pointermove', raton);
    document.removeEventListener('keydown', teclea, true);
    valle?.destruye();
    valle = null;
    raiz.removeAttribute('data-am-gira');
    raiz.removeAttribute('data-am-maqueta');
    fuera();
  }
  try {
    const { montar } = await import(window.libroEfectos.moduloDelValle(import.meta.url)), alta = () => host.clientWidth < host.clientHeight;
    dia = diaDelValle({ fauna: $('m-fauna')?.dataset.visita });
    valle = await montar(lienzo, {
      hilo: hiloDelDetalle, nivel: calidad.nivel, alAjustar: calidad.alAjustar,
      caja: () => [host.clientWidth, host.clientHeight], pie: () => { const c = $('am-camara'), m = $('am-viaje')?.offsetHeight || (c?.getBoundingClientRect().left > innerWidth / 3 ? 0 : c?.offsetHeight); return m ? m + 14 : 0; }, hora: HORA[raiz.dataset.cielo], altitud: alto, campos: 3, dia, doce: desdeLasDoce,
      // De pie, la cumbre queda debajo del reloj y de los botones.
      margen: () => [alta() ? Math.max(...['am-reloj', 'am-mando'].map((k) => $(k).getBoundingClientRect().bottom)) + 26 : 40, 26],
      alPintar: () => { const p = dice.dataset.ver && valle?.cabezaDe(dice.dataset.ver); if (p) dice.style.transform = `translate(-50%, -50%) translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px)`; },
      alPerder: () => { destruye(); alPerder(); },
      // Si ya mirábamos la plaza, que el cartel siga al reparto aunque
      // la hora no vuelva a cambiar o estén las animaciones en pausa.
      alRepartir(quien) {
        if (!valle) return;
        if (!enFoto && lugar === 'plaza' && !porContar && dicho !== valle.momento) cuenta();
        if (quien !== 'plaza-viva') alRepartir?.(quien);
      },
    });
  } catch (e) {
    fuera();
    throw e;
  }
  $('am-lente').hidden = true;
  $('am-lente').after(boton);
  if ($('am-foto')) $('am-foto').hidden = location.pathname === '/ambiente/tv';
  raiz.toggleAttribute('data-tresd', true);
  reloj = window.setInterval(paseo, 1000);
  mide.observe(host);
  mira.observe(raiz, { attributeFilter: CAMBIAN });
  // (501) Desde «El pueblo» o el equipo del guía se pide un lugar: se empieza en él.
  const pedido = PEDIDO.get('lugar') ?? '';
  if (A_MANO.includes(pedido) && pedido !== 'portada' && !alli()) ve(pedido, 1.4, 120);
  return {
    destruye,
    /** Lo que se oye desde donde se mira. Con el paisaje en pausa, el tren no pasa. */
    oye: () => ({ lugar: lugar === 'tres' ? seOyeDesde(valle.hermanos) : lugar, momento: valle.momento, ...valle.suena, ...(pausado() && { tren: null }) }),
    paso: () => alDia(),
    get momento() { return valle.momento; },
    momentoDe: (turno, navidad, mas) => valle.momentoDe(turno, navidad, mas),
    pasaElDia: (h) => valle.pasaElDia(h),
    encuadra: () => valle.mide(),
    /** De viaje: a un lugar, y ahí se queda un rato. */
    mira(k, segundos = 120) { if (alli()) [k, segundos] = ['tu', 20]; if (lugar !== k || valle.libre) ve(k, 1.4, segundos); else { desde = valle.suena.t; toca = segundos; } },
    /** (476) El modo foto: todos quietos; se mueven la cámara y la luz. */
    foto: {
      empieza() { enFoto = true; clearTimeout(tSuelta); valle.pausa(pausado()); valle.retiene(true); valle.congela(true); },
      acaba() { enFoto = false; valle.retiene(false); valle.congela(false); valle.pasaElDia(null); valle.pausa(pausado()); ve(LUGARES[lugar] || ['plaza', 'escuela', 'arriba', 'playa', 'tres'].includes(lugar) ? lugar : 'portada', 1.4, 60); alDia(true); if (quieto) dejaVer(); },
      luz: (h) => valle.pasaElDia(h),
      /** (681) Si los tres hermanos andan fuera de su nieve: entonces hay de dónde escogerlos. */
      get andan() { return Boolean(valle.hermanos?.mira); },
      ve: (k) => { lugar = k; if (raiz.hasAttribute('data-am-maqueta')) { marcaMesa(false); fundido(lienzo, () => valle.ve(k, 0.01)); } else valle.ve(k, 0.8); },
      /** Se coge la cámara: desde aquí se mueve libre. */
      suelta: () => { if (!valle.libre) valle.suelta(); },
      gira: (...a) => valle.gira(...a),
      retrata: (...a) => valle.retrata(...a),
      /** (602) En el clip la gente se mueve: el valle vive mientras se encuadra, y al grabar lo mueve la grabación. */
      vive: (si) => valle.congela(!si),
      rodaje: (...a) => valle.rodaje(...a),
      caja: () => [host.clientWidth, host.clientHeight],
      lienzo,
    },
    pausa(si) { quieto = si; clearTimeout(tSuelta); valle?.pausa(pausado()); },
    /** La luz cambió a mano: se ve aunque el paisaje esté en pausa. */
    luz(deUna = false) { alDia(deUna); if (quieto) dejaVer(); },
  };
}

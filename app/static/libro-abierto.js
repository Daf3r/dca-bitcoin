// 485 · El libro que se abre: cada recuerdo es una página desplegable del valle. Las láminas son recortes del valle en 3D (hechos con
// `valle3d/libro.json` y `valle3d/laminas.py`); aquí se ponen de pie sobre la página con transformaciones de CSS, sin WebGL, así que se ve
// igual en el teléfono. Al pasar de recuerdo se acuestan, gira la hoja y se levantan las del siguiente.
import {serie} from './arte-relieve.js';
import {entero} from './lib.js';
import {MAPA} from './mapa.js';
import {ASOMA, CAMBIA, VA, conAmbiente, sinMovimiento} from './movimiento.js';

// `suelo` es el color impreso en la página, bajo las láminas. Cada lámina: su número, dónde va a lo ancho y a lo hondo de la página (de 0 a 1) y qué parte del ancho ocupa. De atrás adelante.
const ESCENAS = {
  primera: {suelo: '#9cc873', dice: 'Tú saludas al pie de la montaña, con todo el camino por delante.', laminas: [[0, .5, .04, .92], [1, .5, .26, .95], [2, .5, .5, .97], [3, .6, .74, .685, 'tu']]},
  campamento: {suelo: '#8fbd6d', dice: 'El caminante y el de la camisita saludan frente a la cabaña del campamento.', laminas: [[0, .5, .04, .92], [1, .5, .36, .97], [2, .3, .66, .455, 'tu'], [3, .69, .74, .165, 1]]},
  torre: {suelo: '#a9bcc4', dice: 'El guía y el chiquitín saludan junto a la torre del vigía.', laminas: [[0, .5, .04, .92], [1, .5, .36, .97], [2, .27, .68, .185, 1], [3, .72, .74, .15, 1]]},
  cumbre: {suelo: '#d5e4ec', dice: 'Los tres amigos se sientan en la nieve, bajo la bandera de la cumbre.', laminas: [[0, .5, .04, .92], [1, .52, .34, .97], [3, .5, .6, .2, 1], [2, .29, .72, .17, 1], [4, .7, .74, .15, 1]]},
  sendero: {suelo: '#7cc3c8', dice: 'El caminante mira la laguna desde el mirador.', laminas: [[0, .5, .04, .92], [1, .5, .4, .97], [2, .47, .66, .488, 'tu']]},
  muelle: {suelo: '#a3cb76', dice: 'El pescador espera junto al muelle, con la caña lista.', laminas: [[0, .5, .04, .92], [1, .5, .36, .97], [2, .62, .7, .23, 1]]},
  tren: {suelo: '#58b2b1', dice: 'El tren cruza el viaducto y el caminante lo saluda.', laminas: [[0, .5, .04, .92], [3, .5, .35, .97], [1, .5, .36, .97], [2, .66, .7, .453, 'tu']]},
  racha: {suelo: '#3a5480', dice: 'El guía lleva su farolito, y el sendero brilla de noche hasta la cumbre.', laminas: [[0, .5, .04, .92], [1, .5, .4, .97], ['nocturno-0', .6, .7, .21, 1]]},
  lluvia: {suelo: '#c7ab8d', dice: 'La abuela y la osezna comparten el paraguas en la plaza.', lluvia: true, laminas: [[0, .5, .04, .92], [1, .5, .38, .97], [2, .5, .7, .29, 1]]},
  bosque: {suelo: '#83b467', dice: 'Los oseznos juegan con un rehilete entre los pinos.', laminas: [[0, .5, .04, .92], [1, .5, .36, .97], [2, .36, .7, .28, 1]]},
  carta: {suelo: '#e2bd8c', dice: 'El cartero trae una carta a la plaza.', laminas: [[0, .5, .04, .92], [1, .5, .38, .97], [2, .6, .7, .2, 1]]},
};
// (656) En otro mapa, las mismas páginas con otros lugares.
const OTROS = {
  reino: {
    campamento: 'El caminante y el de la camisita saludan frente a la puerta del reino.',
    torre: 'El guía y el chiquitín saludan bajo el arco del árbol.',
    cumbre: 'Los tres amigos se sientan en su balcón, junto a la torre de los libros.',
    sendero: 'El caminante sube las gradas y mira el lago, con el faro al fondo.',
  },
  remiendo: {
    campamento: 'El caminante y el de la camisita saludan frente al taller de costura.',
    torre: 'El guía y el chiquitín saludan junto a la mano de plata.',
    cumbre: 'Los tres amigos se sientan en su repisa, junto a la capucha verde.',
    sendero: 'El caminante cruza el paso de hielo, con su aguja por bastón.',
    bosque: 'Los oseznos juegan con un rehilete, donde el mar se junta con la nieve.',
  },
  tortuga: {
    campamento: 'El caminante y el de la camisita saludan frente a la casa caracola.',
    torre: 'El guía y el chiquitín saludan junto a la almeja y su perla.',
    cumbre: 'Los tres amigos se sientan en su repisa, frente al mar.',
    sendero: 'El caminante sube por la aleta de la tortuga y mira el mar.',
    tren: 'El tren cruza el puente de madera y el caminante lo saluda.',
    bosque: 'Los oseznos juegan con un rehilete en la duna, junto al camino.',
  },
  islas: {
    campamento: 'El caminante y el de la camisita saludan frente a la casa de las amarras.',
    torre: 'El guía y el chiquitín saludan junto al farol de popa.',
    cumbre: 'Los tres amigos se sientan en su islote, frente al barco.',
    sendero: 'El caminante sube por la escalera del ancla y mira el puerto.',
  },
}[MAPA.id] ?? {};
for (const [k, dice] of Object.entries(OTROS)) ESCENAS[k].dice = dice;
export const escenasDelLibro = Object.keys(ESCENAS);
/** (604) Las láminas que se mueven con el ratón encima, por su número: cada una tiene su tira de cuadros (`viva-…webp`, hecha con valle3d/vivas.mjs). */
const VIVAS = {primera: [3], campamento: [1, 2, 3], torre: [1, 2, 3], cumbre: [1, 2, 3, 4], sendero: [2], muelle: [1, 2], tren: [2], racha: ['nocturno-0'], lluvia: [2], bosque: [2], carta: [2]};

const mes = new Intl.DateTimeFormat('es', {month: 'short', timeZone: 'UTC'});
const partesDe = (iso) => { const [a, , d] = iso.split('-'); return [`${Number(d)} ${mes.format(new Date(`${iso}T12:00:00Z`)).replace('.', '')}`, a]; };

/** El dibujo de una escena, sin colocar: lo coloca `colocar`, porque la CSP no admite `style` en el texto. @param {string} cual */
export function paginaAbierta(cual) {
  const {dice, laminas, lluvia} = ESCENAS[cual];
  const gotas = lluvia ? `<svg class="lb-agua" viewBox="0 0 560 308" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><path class="rv-gotas" fill="none" stroke="#e3f6ff" stroke-width="1.6" stroke-opacity=".6" d="${serie(64, (i) => `M${i * 103 % 560} ${i * 71 % 367 - 54}l-4 11`)}"/></svg>` : '';
  return {dice, html: laminas.map(([n, , , , actor]) => `${actor ? '<i class="lb-sombra"></i>' : ''}<i class="lb-pie${actor ? ' lb-actor' : ''}"><i class="lamina-${typeof n === 'string' ? n : `${cual}-${n}`}"></i></i>`).join(''), gotas};
}

function colocar(caja, cual) {
  const pies = [...caja.querySelectorAll('.lb-pie')];
  ESCENAS[cual].laminas.forEach(([, x, z, mide, actor], i) => {
    const pie = /** @type {HTMLElement} */ (pies[i]), sombra = pie.previousElementSibling;
    // (691) «Tú» mide lo mismo en todos los mapas, lleve lo que lleve: de él se dice cuánto ocupan mil puntos de su foto.
    const an = actor === 'tu' ? (Number(mide) * Number.parseFloat(getComputedStyle(/** @type {Element} */ (pie.firstChild)).aspectRatio)) / 1000 : mide;
    for (const e of sombra?.classList.contains('lb-sombra') ? [pie, /** @type {HTMLElement} */ (sombra)] : [pie]) {
      e.style.setProperty('--x', String(x));
      e.style.setProperty('--z', String(z));
      e.style.setProperty('--an', String(an));
    }
  });
  return pies;
}

/** La imagen de fondo de cada uno, ya lista para pintar. @param {Element[]} l */
const cargadas = (l) => Promise.all(l.map((e) => {
  const url = getComputedStyle(e).backgroundImage.match(/url\("(.+)"\)/)?.[1];
  if (!url) return null;
  const im = new Image();
  im.src = url;
  return im.decode().catch(() => null);
}));
/** Que las láminas estén listas antes de levantarse, o no más de un segundo. @param {HTMLElement[]} pies */
const listas = (pies) => Promise.race([
  cargadas(pies.map((p) => /** @type {Element} */ (p.firstChild))),
  new Promise((f) => setTimeout(f, 1000)),
]);

const DE_PIE = -78, ACOSTADA = -3;
const giro = (g) => `rotateX(${g}deg)`;

/** Monta el libro dentro de `raiz` y devuelve cómo cambiar de página. @param {HTMLElement} raiz */
export function abrirLibro(raiz) {
  raiz.innerHTML = '<div class="lb" role="img"><div class="lb-mesa"><i class="lb-tapa"></i><i class="lb-pag lb-izq"><b class="lb-dia"></b></i><i class="lb-pag lb-der"><b class="lb-sats"></b></i>' +
    '<i class="lb-suelo"></i><div class="lb-pop"></div><i class="lb-hoja"></i></div></div>';
  const lb = /** @type {HTMLElement} */ (raiz.firstElementChild), mesa = /** @type {HTMLElement} */ (lb.querySelector('.lb-mesa'));
  const pop = /** @type {HTMLElement} */ (lb.querySelector('.lb-pop')), hoja = /** @type {HTMLElement} */ (lb.querySelector('.lb-hoja'));
  const dia = /** @type {HTMLElement} */ (lb.querySelector('.lb-dia')), sats = /** @type {HTMLElement} */ (lb.querySelector('.lb-sats'));
  let turno = 0, puesta = '', pies = /** @type {HTMLElement[]} */ ([]);

  const escribir = (ficha) => {
    // Un año sin recuerdos trae solo el año (504).
    const [d, a] = ficha.fecha.length > 4 ? partesDe(ficha.fecha) : [ficha.fecha, ''];
    dia.innerHTML = `${d}<small>${a}</small>`;
    sats.innerHTML = ficha.sats ? `+${entero(ficha.sats)}<small>sats</small>` : '';
  };
  const dibujar = (cual) => {
    const {dice, html, gotas} = paginaAbierta(cual);
    pop.innerHTML = html;
    lb.querySelector('.lb-agua')?.remove();
    if (gotas) lb.insertAdjacentHTML('beforeend', gotas);
    lb.dataset.escena = cual;
    lb.style.setProperty('--suelo', ESCENAS[cual].suelo);
    lb.setAttribute('aria-label', dice);
    pies = colocar(pop, cual);
    puesta = cual;
    vivas = [];
    delete lb.dataset.vive;
  };
  const parar = () => { for (const a of lb.getAnimations({subtree: true})) if (!('animationName' in a)) a.cancel(); };
  const mover = (e, de, a, dura, espera, curva) => e.animate([{transform: giro(de)}, {transform: giro(a)}], {duration: dura, delay: espera, easing: curva, fill: 'both'}).finished;

  // (604) Con el ratón encima, o al tocarla, la página cobra vida: los osos saludan y parpadean, la bandera ondea y el agua corre. Las tiras se piden
  // entonces, y solo las de la página abierta.
  let vivas = /** @type {HTMLElement[]} */ ([]), quiere = false, quieta = true, apaga = 0;
  const moviendo = () => lb.getAnimations({subtree: true}).filter((a) => 'animationName' in a && /^lb-(saluda|corre|tren)$/.test(String(a.animationName)));
  async function revive() {
    if (!quiere || !quieta || !puesta || !conAmbiente()) return;
    if (vivas.length) { for (const a of moviendo()) a.effect.updateTiming({iterations: Infinity}); return; }
    vivas = VIVAS[puesta].map((n) => {
      const i = ESCENAS[puesta].laminas.findIndex(([k]) => k === n), actor = ESCENAS[puesta].laminas[i][4], v = document.createElement('i');
      v.className = `lb-viva viva-${typeof n === 'string' ? n : `${puesta}-${n}`}${actor ? '' : ' lb-sin-pausa'}`;
      v.append(document.createElement('i'));
      // La de un oso va dentro de su lámina y se mece con ella; la del fondo, al lado, en el hueco que le deja.
      if (actor) pies[i].firstElementChild.append(v); else pies[i].append(v);
      return v;
    });
    const estas = vivas;
    await cargadas(estas.map((v) => v.firstElementChild));
    if (vivas !== estas) return;
    if (quiere) lb.dataset.vive = ''; else descansa();
  }
  /** Cada uno termina su saludo y vuelve a quedarse como estaba. */
  async function descansa() {
    const estas = vivas;
    await Promise.all(moviendo().map((a) => {
      a.effect.updateTiming({iterations: (a.effect.getComputedTiming().currentIteration ?? 0) + 1});
      return a.finished.catch(() => null);
    }));
    if (quiere || vivas !== estas) return;
    delete lb.dataset.vive;
    for (const v of estas) v.remove();
    vivas = [];
  }
  const encima = (si) => { clearTimeout(apaga); if (quiere === si) return; quiere = si; if (si) revive(); else descansa(); };
  lb.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') encima(true); });
  lb.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') encima(false); });
  lb.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; encima(true); apaga = window.setTimeout(encima, 6000, false); });

  async function pon(ficha, sentido) {
    const mio = ++turno;
    quieta = false;
    await cambia(ficha, sentido, mio);
    if (mio !== turno) return;
    quieta = true;
    revive();
  }
  async function cambia(ficha, sentido, mio) {
    parar();
    if (sinMovimiento() || !raiz.checkVisibility?.() || document.hidden) {
      if (puesta !== ficha.arte) dibujar(ficha.arte);
      escribir(ficha);
      return;
    }
    try {
      if (puesta) {
        // Se acuestan de adelante atrás, y la hoja gira sobre el lomo.
        await Promise.all(pies.map((p, i) => mover(p, DE_PIE, ACOSTADA, 230, (pies.length - 1 - i) * 35, VA)));
        if (mio !== turno) return;
        const vuelta = hoja.animate(
          [{transform: `rotateY(${sentido < 0 ? -180 : 0}deg)`, opacity: 1}, {transform: `rotateY(${sentido < 0 ? 0 : -180}deg)`, opacity: 1}],
          {duration: 420, easing: CAMBIA});
        await new Promise((f) => setTimeout(f, 190));
        if (mio !== turno) return;
        dibujar(ficha.arte);
        escribir(ficha);
        for (const p of pies) p.style.setProperty('visibility', 'hidden');
        await Promise.all([vuelta.finished, listas(pies)]);
      } else {
        dibujar(ficha.arte);
        escribir(ficha);
        for (const p of pies) p.style.setProperty('visibility', 'hidden');
        await listas(pies);
      }
      if (mio !== turno) return;
      for (const p of pies) p.style.removeProperty('visibility');
      await Promise.all(pies.map((p, i) => mover(p, ACOSTADA, DE_PIE, 460, i * 85, ASOMA)));
      if (mio === turno) parar();
    } catch (error) {
      // Otra página pedida a mitad de esta cancela sus animaciones; la que manda es la última.
      if (error.name !== 'AbortError') throw error;
    }
  }
  // Con el ratón encima, el libro se ladea un poco: se ve que las láminas están de pie de verdad.
  let cuadro = 0;
  lb.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !conAmbiente()) return;
    const r = lb.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    cancelAnimationFrame(cuadro);
    cuadro = requestAnimationFrame(() => { mesa.style.transform = `rotateX(${56 - y * 5}deg) rotateZ(${-x * 5}deg)`; });
  });
  lb.addEventListener('pointerleave', () => { cancelAnimationFrame(cuadro); mesa.style.removeProperty('transform'); });
  return {pon};
}

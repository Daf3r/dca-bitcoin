// 590 · La luna del halving: tarda 210,000 bloques en llenarse. Se ve la cara que toca (una de 25, valle3d/luna.json) y la cifra va aparte, exacta.
// No es la luna del cielo: es de oro, lleva la ₿ y solo sigue a los bloques que da el nodo. La fecha es siempre aproximada.
import { $, S, vozLibro } from './estado.js';
import { HALVING_CADA, emisionRed, entero, fechaAprox, hitosDeRed, lineaHoyRed, textoRecompensa } from './lib.js';
import { foto, seVe } from './vivas.js';

const CARAS = 24, caja = $('luna-halving');
let clave;

export function pintarLuna() {
  const r = S.red, h = r?.bloque && emisionRed(r.bloque.altura).recompensa ? r.halving : null;
  if (!h) { sinDatos(r); return; }
  // El día del halving sale llena, aunque la cuenta del siguiente ya haya empezado. Al otro día vuelve a ser luna nueva.
  const ahora = r.ahora ?? Date.now() / 1000, hoy = hitosDeRed(r).find((b) => b.tipo === 'halving');
  const hechos = Math.max(0, Math.min(HALVING_CADA, HALVING_CADA - h.faltan)), llena = Boolean(hoy);
  const cara = llena ? CARAS : Math.min(CARAS - 1, Math.round(hechos * CARAS / HALVING_CADA));
  const antes = textoRecompensa(emisionRed(h.altura - 1).recompensa), despues = textoRecompensa(emisionRed(h.altura).recompensa);
  const textos = llena
    ? ['Llena', lineaHoyRed(hoy, ahora).join(''), `Ahora cada bloque emite ${antes} BTC. Mañana la luna empieza otra vez.`]
    : [`${Math.floor(hechos * 100 / HALVING_CADA)} %`, `Próximo halving, ${fechaAprox(h.ts, ahora, h.faltan)}`,
      `${h.faltan === 1 ? 'Falta 1 bloque' : `Faltan ${entero(h.faltan)} bloques`}. Ese día, lo que emite cada uno baja de ${antes} a ${despues} BTC y la luna empieza otra vez.`];
  const nueva = JSON.stringify([cara, textos]);
  if (nueva === clave) return;
  clave = nueva;
  if (!caja.querySelector('.lh-escena')) {
    caja.className = 'viva lh';
    caja.innerHTML = `<div class="lh-cuerpo"><div><h2 id="t-luna">La luna del halving</h2>
      <p class="viva-v"><b id="lh-v"></b><span id="lh-k"></span></p><p class="viva-f" id="lh-f"></p><p class="viva-t" id="lh-t"></p>
      <p class="viva-t">No es la luna de esta noche: se llena un poco con cada bloque y tarda unos cuatro años.</p></div>
      <div class="lh-escena" aria-hidden="true"><i class="lh-camino"><i></i><i></i></i><i class="lh-astro"><i></i></i><i class="lh-muelle"></i></div></div>`;
    seVe(caja);
  }
  delete caja.dataset.vacia;
  caja.dataset.fase = llena ? 'llena' : '';
  caja.style.setProperty('--luz', (cara / CARAS).toFixed(3));
  caja.querySelector('.lh-astro > i').style.backgroundImage = foto(`foto-luna-${String(cara).padStart(2, '0')}`);
  $('lh-v').textContent = textos[0];
  $('lh-k').textContent = llena ? '' : 'llena';
  $('lh-f').textContent = textos[1];
  $('lh-t').textContent = textos[2];
  caja.hidden = false;
}

/** Sin nodo, o si aún no ha dicho nada, un renglón: una luna sin bloques no enseñaría nada cierto. */
function sinDatos(r) {
  if (!r || (r.configurado && r.estado !== 'sin-conexion')) { if (!clave) caja.hidden = true; return; } // aún no contesta: ni renglón ni tarjeta
  clave = '';
  caja.className = 'viva-renglon';
  caja.innerHTML = '<p><b id="t-luna">La luna del halving.</b> <span></span></p>';
  caja.querySelector('span').textContent = r.configurado ? `Sin conexión con ${vozLibro() ? 'el nodo del libro' : 'tu nodo'}.` : 'Sale de los bloques, y este libro no está conectado a un nodo.';
  caja.hidden = false;
}

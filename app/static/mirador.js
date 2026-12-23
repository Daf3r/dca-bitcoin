// El primer plano de visitas. La misma familia de la tarjeta de metas llega al claro del bosque.
import { escenaCampistas, paradaTramo } from './arte-refugio.js';
import { puntoDelTren } from './motor.js';
import { gestoCumbre } from './montana.js';
import { saltarPez } from './laguna.js';
import { sinMovimiento } from './movimiento.js';
import { diaSanto } from './sonidos-valle.js';

const $ = (id) => document.getElementById(id);
function claro(a) {
  return `<svg viewBox="-36 0 146 78" class="tr-escena oso-ilu" focusable="false">
    <path fill="var(--am-hierba)" d="M-51 80Q-17 67 10 66T60 63T134 81Z"/>
    <path fill="var(--tr-verde)" d="M-45 81Q-16 61 1 69C21 77 61 56 94 72L127 80Z"/>
    <g class="am-pino">
      <path fill="#612f2b" d="M-18 67V39H-14V67Z"/>
      <path fill="var(--tr-tinta)" d="M-16 18L-24 36L-21 35L-28 49L-24 47L-32 62L-16 59L-1 62L-8 48L-5 50L-12 35L-8 37Z"/>
      <path fill="var(--tr-verde)" d="M-16 18L-16 29L-24 36ZM-12 31L-20 47L-28 49L-21 35ZM-16 45L-21 58L-32 62L-24 47Z"/>
      <path fill="var(--am-hierba)" d="M-16 18L-20 35L-24 36ZM-9 48L-20 57L-18 51L-32 62L-24 47Z"/>
    </g>
    <path fill="var(--tr-tinta)" d="M-45 78Q-32 68-19 69L-21 61L-14 67L-9 59L-8 68Q12 63 14 69T67 69L91 62Q106 68 126 80Z"/>
    <ellipse cx="42" cy="67" rx="34" ry="5" fill="#0c1728" opacity=".36"/>
    <g class="am-campistas">${escenaCampistas(a)}</g>
    <path fill="var(--tr-verde)" d="M-1 78L-8 67L2 72L5 64L7 73L15 69L14 78ZM69 79L67 73L73 75L80 64L79 72L90 64L85 79Z"/>
    <path fill="#ffc95d" d="M-5 69l-2-5 4 2 2-4 2 5-2 3Zm80 3-4-5 3-1 1-3 2 3 3 2-3 3Z"/>
    <path fill="#ff9d94" d="M6 75l-4-4 4-2 4 3ZM87 67l-5-6 6 1 4-4 1 6ZM-24 74l-5-5 4-2 5 4Z"/>
  </svg>`;
}

// Una reacción breve por toque. La frase permanece aunque se haya reducido el movimiento.
const reaccion = {
  campana: '<path fill="#ffe799" d="M38 38V12L68 6V32C52 43 49 24 63 26V15L43 19V43C29 53 23 35 38 38Z"/>',
  aves: '<path fill="var(--cielo-txt)" d="M17 28Q27 22 36 31Q42 20 56 22Q42 27 37 39Q30 28 17 28ZM54 17Q63 11 70 18Q73 12 86 9Q76 14 70 24Q64 16 54 17Z"/>',
  hogar: '<path fill="#ff8b76" stroke="#fff4dc" stroke-width="2" d="M50 40C21 23 38 9 50 21C62 9 79 23 50 40Z"/>',
  vapor: '<path fill="#fff7db" d="M58 43a7 6 0 1 0-13 0 7 6 0 1 0 13 0M43 29a11 9 0 1 0-22 0 11 9 0 1 0 22 0M37 13a17 10 0 1 0-34 0 17 10 0 1 0 34 0"/>',
  huella: '<path fill="#ffcd86" d="M29 42Q47 11 64 40Q69 54 48 48Q23 55 29 42M31 23a6 8 0 1 0-12 0 6 8 0 1 0 12 0M46 14a6 9 0 1 0-12 0 6 9 0 1 0 12 0M62 15a6 9 0 1 0-12 0 6 9 0 1 0 12 0M77 23a6 8 0 1 0-12 0 6 8 0 1 0 12 0"/>',
  hojas: '<path fill="#ffd279" d="M36 12Q54 13 53 30Q36 30 36 12ZM58 28Q59 12 74 12Q73 27 58 28ZM29 33Q44 34 45 48Q30 46 29 33Z"/>',
  chispas: '<path fill="#ffc349" d="M46 22L49 7L54 21L69 25L54 28L50 44L46 29L31 25ZM21 13L24 6L26 13L32 15L25 17L23 23L20 17L15 15ZM76 38L78 31L81 38L88 40L80 43L78 49L76 43L69 40Z"/>',
};

// 115 · Se reinicia el gesto, sin volver a poner a cero el reloj del paisaje.
const gestos = new Map();
function cancelarGesto(b) {
  for (const a of gestos.get(b) ?? []) a?.cancel();
  b.replaceChildren();
  gestos.delete(b);
}
function cancelarGestos() {
  for (const b of gestos.keys()) cancelarGesto(b);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) cancelarGestos(); });

function responder(b, pieza, dibujo, audio, mensaje, ambiente, avisar) {
  cancelarGesto(b);
  if (pieza === 'torre' && diaSanto()) { avisar('Hoy la campana guarda silencio.'); return; }
  avisar(mensaje);
  ambiente.sonido(audio);
  if (document.documentElement.hasAttribute('data-am-pausa') || sinMovimiento() || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (pieza === 'agua') { saltarPez(); return; }
  if (pieza === 'osos') gestoCumbre(false);
  if (pieza === 'tren') document.dispatchEvent(new Event('libro:salida-tren'));
  let real;
  const saltos = [];
  if (pieza === 'torre') {
    real = document.querySelector('.v-ig-campana')?.animate(
      [0, -20, 15, -9, 5, 0].map(deg => ({ rotate: deg + 'deg', transformOrigin: '50% 0%', transformBox: 'fill-box' })),
      { duration: 1050, easing: 'ease-in-out' });
  }
  if (pieza === 'gallinas') {
    const aves = [...document.querySelectorAll('.v-gallina, .v-capa-gallina use')]
      .filter(el => getComputedStyle(el).visibility === 'visible' && el.getBoundingClientRect().width);
    for (const [i,ave] of aves.entries()) {
      saltos.push(ave.animate([{ translate:'0 0' },{ translate:'0 -4px' },{ translate:'0 0' }], { duration: 340, iterations: 2, delay: i*70 }));
    }
  }
  if (pieza === 'perro') {
    const perro = [...document.querySelectorAll('.v-capa-perro-echado path, .v-animal, .v-vo-perro')].find(el => el.getBoundingClientRect().width);
    real = perro?.animate([{ translate:'0 0' },{ translate:'0 -5px' },{ translate:'0 0' }], { duration: 470, easing:'ease-out' });
  }
  b.innerHTML = `<svg viewBox="0 0 100 60" aria-hidden="true">${reaccion[dibujo]}</svg>`;
  const animado = b.firstElementChild;
  const a = animado.animate([
    { opacity: 0, transform: 'scale(.45)' }, { opacity: 1, transform: 'translateY(-5px)' },
    { opacity: 0, transform: 'translateY(-30px) scale(1.15)' },
  ], { duration: 1600, easing: 'ease-out' });
  gestos.set(b, [a, real, ...saltos]);
  a.onfinish = () => { if (gestos.get(b)?.[0] === a) cancelarGesto(b); };
}

export function dibujarMirador(host, ambiente, avisar) {
  cancelarGestos();
  const c = window.libroCielo, prado = $('am-prado'), capa = $('am-juegos');
  const raiz = document.documentElement;
  const { actividad } = paradaTramo(0, 0, raiz.dataset.cielo, raiz.dataset.faseLluvia === 'lluvia', c.fiesta(c.dia()), c.dia());
  const a = actividad === 'pesca' ? 'lectura' : actividad === 'siembra' ? 'mariposa' : actividad;
  prado.dataset.actividad = a;
  prado.innerHTML = claro(a);
  const enFoco = document.activeElement?.dataset?.sitio;
  const w = host.clientWidth, h = host.clientHeight;
  const lista = [];
  // Las nubes cruzan la pantalla. Medimos dónde están solo al tocar el cielo.
  host.closest('.escena').onclick = (e) => {
    if (!host.contains(e.target) && e.target !== host.parentElement) return;
    const nube = lista.find((b) => b.dataset.sitio === 'nube');
    if (!nube) return;
    for (const n of host.querySelectorAll('.nube')) {
      const r = n.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) continue;
      nube.style.left = `${e.clientX}px`;
      nube.style.top = `${e.clientY}px`;
      nube.click();
      return;
    }
  };
  function sitio(id, selector, nombre, dibujo, audio, mensaje, u = .5, v = .5) {
    let punto = id === 'tren' ? puntoDelTren() : null;
    if (id === 'gallinas') {
      // La estampa ya ocupa un sitio aunque la lámina siga de camino.
      const patio = host.querySelector('.v-gallina');
      if (!patio || getComputedStyle(patio).display === 'none') return;
      const m = patio.getScreenCTM();
      if (m) punto = new DOMPoint(patio.x.baseVal.value + patio.width.baseVal.value / 2,
        patio.y.baseVal.value + patio.height.baseVal.value / 2).matrixTransform(m);
    }
    const r = punto ? { left: punto.x, top: punto.y, width: 1, height: 1 }
      : [...document.querySelectorAll(selector)].map(el => el.getBoundingClientRect()).find(rect => rect.width && rect.height);
    if (!r) return;
    if (!r.width || !r.height) return;
    const x = Math.max(24, Math.min(w - 24, r.left + r.width * u));
    const y = Math.max(24, Math.min(h - 24, r.top + r.height * v - (id === 'casas' && w < 365 ? 26 : 0)));
    if (['perro','tren','gallinas'].includes(id) && lista.some(el => Math.abs(parseFloat(el.style.left)-x)<30 && Math.abs(parseFloat(el.style.top)-y)<30)) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.sitio = id;
    b.setAttribute('aria-label', nombre);
    b.title = nombre;
    b.style.left = `${Math.round(x)}px`;
    b.style.top = `${Math.round(y)}px`;
    b.addEventListener('click', () => responder(b, id, dibujo, audio, mensaje, ambiente, avisar));
    lista.push(b);
  }
  sitio('nube', '.nube.n1', 'Levantar una bandada', 'aves', 'aves', 'Una bandada cruza la sierra.', .7);
  sitio('meta', '.campo.es-cima .banderin', 'Celebrar en la cumbre', 'chispas', 'fiesta', '¡Llegamos a la cumbre!');
  sitio('osos', '#m-osos', 'Saludar a los osos', 'hogar', 'fiesta', 'Los osos te devuelven el saludo.');
  sitio('torre', '.v-ig-campana', 'Tocar la campana', 'campana', 'campana', 'La campana llama a la plaza.');
  sitio('casas', '.v-puerta', 'Visitar el pueblo', 'hogar', 'campana', 'Hay café caliente en el pueblo.');
  sitio('agua', '.lago-agua', 'Tocar el agua', 'lago', 'lago', 'Un pez salta sobre el lago.');
  sitio('pino', '.am-pino', 'Mover las ramas del pino', 'hojas', 'aves', 'El viento agita las ramas.');
  sitio('familia', '.am-campistas', 'Visitar el campamento', 'hogar', 'aves', 'La familia te guarda un lugar.', .68, .64);
  sitio('fuego', '.am-campistas .tr-fuego', 'Avivar la fogata', 'chispas', 'fogata', 'Saltan chispas de la fogata.');
  if (puntoDelTren()) sitio('tren', '.via-puente', 'Llamar al tren', 'vapor', 'tren', 'El tren saluda desde el puente.');
  sitio('perro', '.v-capa-perro-echado path, .v-animal, .v-vo-perro', 'Saludar al perro', 'huella', 'perro', 'El perro levanta las orejas.');
  sitio('gallinas', '.v-gallina, .v-capa-gallina use', 'Llamar a las gallinas', 'hojas', 'aves', 'La gallina reúne a sus pollitos.');
  capa.replaceChildren(...lista);
  if (enFoco) (lista.find((b) => b.dataset.sitio === enFoco) ?? $('am-luz')).focus({ preventScroll: true });
}

// 380 · Tres apariciones cortas, sin añadir otro temporizador a la vista.
// Las alas baten a destiempo y descansan en el planeo.
function golondrinas() {
  const ave = (x,y,k) => `<g transform="translate(${x} ${y}) scale(${k})">
    <path fill="#344969" d="M0 0Q-4-10 8-15L4-10L5-6L3 1Z"/>
    <path fill="#133444" d="M-5 0L-17-4L-11 1L-17 6L-5 3Q2 6 7 2L12 0L8-1Q5-6 1-3Z"/>
    <path fill="#fff1c7" d="M-6 2Q0 2 4 0L7 2Q3 6-6 2"/>
    <path fill="#ff9c54" d="M4 0L8-1L7 2L5 3Z"/><circle cx="5" cy="-1.7" r=".8" fill="#fff8e9"/>
    <g class="am-ala"><path fill="#173347" d="M-5 2Q-11-4-16-18L-8-13Q0-10 2 0Z"/>
      <path fill="#5987a4" d="M-14-15Q-2-10 1-2L-7-8Z"/></g>
  </g>`;
  return `<svg aria-hidden="true" focusable="false" class="am-vuelo" viewBox="0 0 120 56">
    ${ave(27,23,.78)}${ave(60,44,.86)}${ave(104,24,1.13)}
  </svg>`;
}

function luciernagas() {
  return `<svg aria-hidden="true" focusable="false" class="am-luces" viewBox="0 0 150 48">
    <defs><radialGradient id="am-halo"><stop stop-color="#ffe694"/><stop offset="1" stop-color="#ffac39" stop-opacity="0"/></radialGradient></defs>
    ${[[14,22],[37,34],[81,17],[101,29],[134,19]].map(([x,y],n)=>`<g transform="translate(${x} ${y})">
      <g class="am-bicho" style="animation-delay:${n*.48}s"><circle r="8" fill="url(#am-halo)"/>
        <circle r="1.8" fill="#fffac3"/></g></g>`).join('')}
  </svg>`;
}

function destello(lago) {
  const {width} = lago.viewBox.baseVal;
  const k = Math.min(2, width / 160);
  // Tras los patos y el embarcadero. Las ondas nacen en la lámina
  // real de agua también en vertical y durante el invierno.
  lago.insertAdjacentHTML('afterbegin',`<g class="am-ondas" transform="translate(${width*.055} 0) scale(${k})" fill="none">
    <ellipse rx="16" ry="3" stroke="#fff2b3"/><ellipse rx="14" ry="2.6" stroke="#b8ffff"/>
    <path fill="#fff5c0" d="M0-7Q.5-1 5 0Q.5 0 0 4Q-.5 0-5 0Q-.5-1 0-7Z"/>
  </g>`);
  return lago.firstElementChild;
}

export function detallesDelValle(host) {
  const raiz = document.documentElement;
  let anterior, restante = 12_000, turno = 0, detalle;
  function pausa() { anterior = undefined; }
  function retirar() {
    detalle?.remove();
    detalle = null;
    pausa();
  }
  function paso() {
    if (raiz.dataset.efectos !== 'todos' || raiz.matches('[data-ligero],[data-lente],[data-reposo],[data-escena-fuera]')) {
      retirar();
      return;
    }
    if (document.hidden || raiz.hasAttribute('data-am-pausa')) { pausa(); return; }
    const ahora = performance.now();
    if (anterior !== undefined) restante -= Math.min(ahora - anterior, 5_500);
    anterior = ahora;
    if (restante > 0) return;
    detalle?.remove();
    const lago = $('m-laguna');
    if (turno % 2 && lago?.viewBox.baseVal.width) {
      detalle = destello(lago);
    } else {
      const hora = window.libroCielo.hora();
      const noche = hora >= 18.25 || hora < 5.25;
      host.insertAdjacentHTML('afterend', noche ? luciernagas() : golondrinas());
      detalle = host.nextElementSibling;
    }
    // Un solo detalle puede estar vivo. Si desaparece la vista o hay
    // pausa no se acumulan los sucesos que tocarían durante la ausencia.
    const pieza = detalle;
    pieza.addEventListener('animationend', e => { if (e.target === pieza) pieza.remove(); });
    restante = [43_000, 53_000, 48_000, 58_000][turno++ % 4];
  }
  return { paso, pausa, retirar };
}

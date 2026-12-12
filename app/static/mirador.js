// El primer plano de visitas. La misma familia de la tarjeta de metas llega al claro del bosque.
import { escenaCampistas, paradaTramo } from './arte-refugio.js';
import { gestoCumbre } from './montana.js';
import { sinMovimiento } from './movimiento.js';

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
  lago: '<g fill="none" stroke="#b5fff3" stroke-width="2"><ellipse cx="50" cy="48" rx="35" ry="9"/><ellipse cx="50" cy="48" rx="21" ry="4"/></g><path fill="#ffca68" d="M39 36Q43 19 58 26Q67 20 68 19L66 35L58 31Q54 40 39 36Z"/><circle cx="46" cy="31" r="2"/>',
  campana: '<path fill="#ffe799" d="M38 38V12L68 6V32C52 43 49 24 63 26V15L43 19V43C29 53 23 35 38 38Z"/>',
  aves: '<path fill="var(--cielo-txt)" d="M17 28Q27 22 36 31Q42 20 56 22Q42 27 37 39Q30 28 17 28ZM54 17Q63 11 70 18Q73 12 86 9Q76 14 70 24Q64 16 54 17Z"/>',
  hogar: '<path fill="#ff8b76" stroke="#fff4dc" stroke-width="2" d="M50 40C21 23 38 9 50 21C62 9 79 23 50 40Z"/>',
  hojas: '<path fill="#ffd279" d="M36 12Q54 13 53 30Q36 30 36 12ZM58 28Q59 12 74 12Q73 27 58 28ZM29 33Q44 34 45 48Q30 46 29 33Z"/>',
  chispas: '<path fill="#ffc349" d="M46 22L49 7L54 21L69 25L54 28L50 44L46 29L31 25ZM21 13L24 6L26 13L32 15L25 17L23 23L20 17L15 15ZM76 38L78 31L81 38L88 40L80 43L78 49L76 43L69 40Z"/>',
};

function responder(b, pieza, dibujo, audio, mensaje, ambiente, avisar) {
  avisar(mensaje);
  ambiente.sonido(audio);
  if (sinMovimiento() || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (pieza === 'osos') gestoCumbre(false);
  b.innerHTML = `<svg viewBox="0 0 100 60" aria-hidden="true">${reaccion[dibujo]}</svg>`;
  const animado = b.firstElementChild;
  const subir = pieza === 'agua' ? -9 : -30;
  const a = animado.animate([
    { opacity: 0, transform: 'scale(.45)' }, { opacity: 1, transform: 'translateY(-5px)' },
    { opacity: 0, transform: `translateY(${subir}px) scale(1.15)` },
  ], { duration: 1600, easing: 'ease-out' });
  a.onfinish = () => animado.remove();
}

export function dibujarMirador(host, ambiente, avisar) {
  const c = window.libroCielo, prado = $('am-prado'), capa = $('am-juegos');
  const raiz = document.documentElement;
  const { actividad } = paradaTramo(0, 0, raiz.dataset.cielo, raiz.hasAttribute('data-lluvia') && c.hora() >= 14, c.fiesta(c.dia()), c.dia());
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
    const nodo = document.querySelector(selector);
    if (!nodo) return;
    const r = nodo.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const x = Math.max(24, Math.min(w - 24, r.left + r.width * u));
    const y = Math.max(24, Math.min(h - 24, r.top + r.height * v - (id === 'casas' && w < 365 ? 26 : 0)));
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
  capa.replaceChildren(...lista);
  if (enFoco) (lista.find((b) => b.dataset.sitio === enFoco) ?? $('am-luz')).focus({ preventScroll: true });
}

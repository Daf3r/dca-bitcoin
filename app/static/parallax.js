// Parallax por capas y cielo que se funde con la página al bajar (solo con todos los efectos; ver efectos.js).
// Con el desplazamiento y, en escritorio, con el puntero, las capas de la escena (cielo, sierra lejana, sierra media) se
// mueven a distinta velocidad; la montaña, el sendero y los campamentos no se mueven (son los datos).
// Rendimiento: cada capa recibe su `transform` directamente (y el velo su `opacity`), sin pasar por variables CSS. Una variable
// CSS heredada obliga a recalcular el estilo de todos los nodos de la escena (unos 400) en cada fotograma del desplazamiento,
// y eso se nota sobre todo en iPhone. Los cambios se agrupan en un solo `requestAnimationFrame`.
// (Rendimiento iPhone) Las capas `.par` son ahora `<svg>` propios, capas de la GPU (montana.js: `enCapas`; styles.css: `svg.capa`), y
// mover una capa no repinta nada. La escala (1.05) no cambia nunca: si cambiara, la capa se volvería a rasterizar. El velo también es
// una capa propia (`will-change: opacity`): cambiar su opacidad no repinta la escena que tapa.
import { desplazarSierra } from './motor.js';
import { conAmbiente } from './movimiento.js';

/** Cuánto se mueve cada capa: [píxeles con el puntero, fracción del desplazamiento]. Cada una va un 5 % más grande desde el centro. */
const CAPAS = { 'par-cielo': [5, 0.3], 'par-lejos': [9, 0.2], 'par-medio': [15, 0.1] };

export function instalarParallax() {
  const escena = document.querySelector('.escena');
  const host = document.getElementById('montana');
  if (!escena || !host) return;
  escena.addEventListener('click', (e) => {
    if (e.target !== host && e.target !== escena) return;
    const r = escena.getBoundingClientRect();
    brisa(escena, e.clientX - r.left, e.clientY - r.top);
  });
  const velo = document.createElement('div');
  velo.className = 'escena-velo'; // el cielo se funde con la página al bajar: un velo del color del fondo
  velo.setAttribute('aria-hidden', 'true');
  escena.append(velo); // al final, como el antiguo ::after: queda sobre la montaña y bajo los textos (z-index 1)
  let pendiente = false;
  let px = 0; // posición horizontal del puntero en la escena, de −1 a 1
  // Solo cambia la geometría al redimensionar y la lista al sustituir el dibujo.
  // No forzar layout ni rastrear el SVG desde el evento de desplazamiento.
  let alto = 0, capas = [], ultimoY = -1, ultimoX = NaN;
  let medir = !('ResizeObserver' in window), buscar = true, desplazamiento;
  const aplicar = () => {
    pendiente = false;
    if (buscar) {
      capas = [];
      for (const nodo of host.querySelectorAll('.par')) {
        const clave = Object.keys(CAPAS).find(k => nodo.classList.contains(k));
        if (clave) capas.push({ nodo, factor: CAPAS[clave] });
      }
      buscar = false;
      ultimoY = -1;
    }
    if (!conAmbiente()) { // fuera de «todos»: sin parallax ni velo
      ultimoY = -1;
      for (const { nodo } of capas) nodo.style.removeProperty('transform');
      velo.style.removeProperty('opacity');
      return;
    }
    // Al abrir, la primera notificación incluye la altura. Evitamos
    // una lectura síncrona del SVG antes de que llegue esa notificación.
    if(!medir && !alto)return;
    if (medir) {
      alto = escena.offsetHeight || 1;
      medir = false;
      ultimoY = -1;
    }
    desplazamiento ??= window.scrollY;
    const y = Math.min(Math.max(desplazamiento, 0), alto);
    if (y === ultimoY && px === ultimoX) return;
    if (px !== ultimoX || ultimoY < 0) desplazarSierra(-px * 12);
    ultimoX = px;
    ultimoY = y;
    for (const { nodo: c, factor: [dx, dy] } of capas) {
      c.style.transform = `translate(${(-px * dx).toFixed(2)}px, ${(y * dy).toFixed(1)}px) scale(1.05)`;
    }
    velo.style.opacity = ((y / alto) * 0.7).toFixed(3);
  };
  const pedir = () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(aplicar);
  };
  window.addEventListener('scroll', () => {
    desplazamiento = window.scrollY;
    if (conAmbiente() && (ultimoY !== alto || desplazamiento < alto)) pedir();
  }, { passive: true });
  const redimensionar = () => { medir = true; pedir(); };
  // La altura ya la conoce el observador. Reemplazar el SVG no cambia
  // la caja de la escena, ni obliga a medirla entre dos escrituras.
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(([e]) => {
    const nuevo = e.borderBoxSize?.[0]?.blockSize;
    if (!nuevo) { redimensionar(); return; }
    medir = false;
    alto = Math.round(nuevo);
    ultimoY = -1;
    pedir();
  }).observe(escena);
  else window.addEventListener('resize', redimensionar);
  window.addEventListener('efectos', pedir);
  // La escena se redibuja (otro ancho o alto): las capas nuevas reciben su transform sin esperar al siguiente desplazamiento.
  new MutationObserver(() => {
    buscar = true;
    if (typeof ResizeObserver === 'undefined') medir = true;
    pedir();
  }).observe(host, { childList: true });
  escena.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !conAmbiente()) return;
    const r = escena.getBoundingClientRect();
    px = ((e.clientX - r.left) / (r.width || 1) - 0.5) * 2;
    pedir();
  });
  escena.addEventListener('pointerleave', () => { px = 0; pedir(); });
  pedir();
}

// Una sola ráfaga por escena, incluso si se toca muy rápido. Los pétalos,
// destellos y gotas viven fuera del SVG grande y se retiran al terminar.
function brisa(escena, x, y) {
  const raiz = document.documentElement;
  if (!conAmbiente() || raiz.hasAttribute('data-tv') || raiz.dataset.mueve === 'fiesta-hito') return;
  const { cielo, flor, fiesta, epoca } = raiz.dataset;
  const motivo = fiesta || raiz.hasAttribute('data-navidad') ? 'papel'
    : cielo === 'noche' ? 'luceros' : flor || (raiz.hasAttribute('data-lluvia') && raiz.hasAttribute('data-tarde') ? 'agua'
      : epoca === 'lluviosa' ? 'hojas' : 'oro');
  const rafaga = document.createElement('span');
  rafaga.className = 'brisa efecto-ambiente';
  rafaga.dataset.motivo = motivo;
  rafaga.setAttribute('aria-hidden', 'true');
  rafaga.style.left = `${x}px`;
  rafaga.style.top = `${y}px`;
  for (let i = 0; i < 9; i++) {
    const hoja = document.createElement('i');
    const angulo = (i + 1) * Math.PI / 10;
    const radio = 40 + (i * 19) % 55;
    hoja.style.setProperty('--vuelo-x', `${Math.round(Math.cos(angulo) * radio)}px`);
    hoja.style.setProperty('--vuelo-y', `${-Math.round(Math.sin(angulo) * radio)}px`);
    hoja.style.animationDelay = `${(i % 4) * 65}ms`;
    rafaga.append(hoja);
  }
  escena.querySelector('.brisa')?.remove();
  escena.append(rafaga);
  setTimeout(() => rafaga.remove(), 2200);
}

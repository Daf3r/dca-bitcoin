// Parallax por capas y cielo que se funde con la página al bajar (solo con todos los efectos; ver efectos.js).
// Con el desplazamiento y, en escritorio, con el puntero, las capas de la escena (cielo, sierra lejana, sierra media) se
// mueven a distinta velocidad; la montaña, el sendero y los campamentos no se mueven (son los datos).
// Rendimiento: cada capa recibe su `transform` directamente (y el velo su `opacity`), sin pasar por variables CSS. Una variable
// CSS heredada obliga a recalcular el estilo de todos los nodos de la escena (unos 400) en cada fotograma del desplazamiento,
// y eso se nota sobre todo en iPhone. Cuando hay ScrollTimeline el navegador interpola el desplazamiento.
// En los demás navegadores las escrituras se agrupan en un solo `requestAnimationFrame`.
// (Rendimiento iPhone) Las capas `.par` son ahora `<svg>` propios, capas de la GPU (montana.js: `enCapas`; styles.css: `svg.capa`), y
// mover una capa no repinta nada. La escala (1.05) no cambia nunca: si cambiara, la capa se volvería a rasterizar. El velo también es
// una capa propia (`will-change: opacity`): cambiar su opacidad no repinta la escena que tapa.
import { desplazarSierra } from './motor.js';
import { conAmbiente } from './movimiento.js';

/**
 * Cuánto se mueve cada capa: [píxeles con el puntero, fracción del desplazamiento, escala]. (437) La montaña es el centro y no se mueve:
 * lo de atrás va más cuanto más lejos está, y el primer plano, al revés. Así el puntero parece rodearla. La escala da margen a los lados.
 */
const CAPAS = { 'par-cielo': [18, 0.3, 1.05], 'par-lejos': [15, 0.2, 1.05], 'par-medio': [9, 0.1, 1.05], 'par-frente': [-17, 0, 1.03] };
/** El valle con motor va entre la sierra lejana y la media; los haces, con el sol. */
const SIERRA = 12;

const trasladar = (x, y, [dx, dy, k]) => `translate(${(-x * dx).toFixed(2)}px, ${(y * dy).toFixed(1)}px) scale(${k})`;

export function instalarParallax() {
  const escena = document.querySelector('.escena');
  const host = document.getElementById('montana');
  if (!escena || !host) return;
  escena.addEventListener('click', (e) => {
    if ((e.target !== host && e.target !== escena) || raiz.hasAttribute('data-am-pausa')) return;
    const r = escena.getBoundingClientRect();
    brisa(escena, e.clientX - r.left, e.clientY - r.top);
  });
  const velo = document.createElement('div');
  velo.className = 'escena-velo'; // el cielo se funde con la página al bajar: un velo del color del fondo
  velo.setAttribute('aria-hidden', 'true');
  escena.append(velo); // al final, como el antiguo ::after: queda sobre la montaña y bajo los textos (z-index 1)
  let pendiente = false;
  let px = 0; // posición horizontal del puntero en la escena, de −1 a 1
  let meta = 0, reloj = 0; // (437) hacia dónde va `px`: llega con calma, sin saltos
  // Solo cambia la geometría al redimensionar y la lista al sustituir el dibujo.
  // No forzar layout ni rastrear el SVG desde el evento de desplazamiento.
  let alto = 0, capas = [], ultimoY = -1, ultimoX = NaN;
  let medir = !('ResizeObserver' in window), buscar = true, desplazamiento;
  // Las tres distancias y el fundido comparten el mismo tramo del documento.
  // El puntero solo modifica el eje horizontal. No se toca el SVG al deslizar.
  const raiz = document.documentElement;
  let nativo = typeof window.ScrollTimeline === 'function' && window.Animation &&
    'rangeEnd' in Animation.prototype && window.CSS?.supports('animation-range', '0px 800px') &&
    !document.body.matches('.pag-ambiente,.pag-visita') && !raiz.matches('[data-sin~="nativo"],[data-sin~="capas"],[data-sin~="velo"]');
  const animaciones = [];
  // animation-play-state del CSS solo controla las animaciones CSS. Las
  // cuatro de ScrollTimeline también descansan detrás de la minicabecera.
  const tapada = () => raiz.matches('[data-escena-fuera],[data-oculta]');
  const pausar = () => { for (const a of animaciones) a.pause(); };
  const cancelar = () => {
    for (const a of animaciones) a.cancel();
    animaciones.length = 0;
    desplazamiento = undefined;
  };
  const seguir = () => {
    if (!nativo || !capas.length || raiz.hasAttribute('data-tv')) return false;
    try {
      const cuadros = factor => [0, alto].map(y => ({ transform: trasladar(px, y, factor) }));
      if (!animaciones.length) {
        const timeline = new window.ScrollTimeline({ source: document.scrollingElement, axis: 'block' });
        const opciones = { timeline, rangeEnd: `${alto}px`, fill: 'both' };
        for (const { nodo, factor } of capas) animaciones.push(nodo.animate(cuadros(factor), opciones));
        animaciones.push(velo.animate([{ opacity: 0 }, { opacity: 0.7 }], opciones));
        if (animaciones.some(a => a.timeline !== timeline)) throw new Error('ScrollTimeline sin aplicar');
        if (tapada()) pausar();
      } else if (px !== ultimoX) {
        capas.forEach(({ factor }, i) => animaciones[i].effect.setKeyframes(cuadros(factor)));
      }
      return true;
    } catch {
      // También hay motores que aceptan la regla CSS pero no el rango de Web Animations.
      cancelar();
      nativo = false;
      return false;
    }
  };
  const aplicar = (ahora = 0) => {
    pendiente = false;
    if (px !== meta) {
      const paso = Math.min(50, reloj ? ahora - reloj : 16) / 1000;
      px += (meta - px) * (1 - Math.exp(-6 * paso));
      if (Math.abs(meta - px) < 0.003 || !conAmbiente()) px = meta;
      reloj = ahora;
      if (px !== meta) pedir(); else reloj = 0;
    }
    if (buscar) {
      const nuevas = [];
      for (const nodo of host.querySelectorAll('.par')) {
        const clave = Object.keys(CAPAS).find(k => nodo.classList.contains(k));
        if (clave) nuevas.push({ nodo, factor: CAPAS[clave] });
      }
      buscar = false;
      if (nuevas.length !== capas.length || nuevas.some(({ nodo }, i) => nodo !== capas[i].nodo)) {
        cancelar();
        capas = nuevas;
        ultimoY = -1;
      }
    }
    if (!conAmbiente()) { // fuera de «todos»: sin parallax ni velo
      cancelar();
      ultimoY = -1;
      for (const { nodo } of capas) nodo.style.removeProperty('transform');
      velo.style.removeProperty('opacity');
      return;
    }
    // Al abrir, la primera notificación incluye la altura. Evitamos
    // una lectura síncrona del SVG antes de que llegue esa notificación.
    if(!medir && !alto)return;
    if (medir) {
      cancelar();
      alto = escena.offsetHeight || 1;
      medir = false;
      ultimoY = -1;
    }
    if (ultimoY < 0 || px !== ultimoX) desplazarSierra(-px * SIERRA);
    if (seguir()) {
      ultimoX = px;
      ultimoY = 0;
      return;
    }
    desplazamiento ??= window.scrollY;
    const y = Math.min(Math.max(desplazamiento, 0), alto);
    if (y === ultimoY && px === ultimoX) return;
    ultimoX = px;
    ultimoY = y;
    for (const { nodo, factor } of capas) nodo.style.transform = trasladar(px, y, factor);
    velo.style.opacity = ((y / alto) * 0.7).toFixed(3);
  };
  const pedir = () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(aplicar);
  };
  window.addEventListener('scroll', () => {
    if (animaciones.length) return;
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
    if (alto === Math.round(nuevo)) return;
    cancelar();
    alto = Math.round(nuevo);
    ultimoY = -1;
    pedir();
  }).observe(escena);
  else window.addEventListener('resize', redimensionar);
  window.addEventListener('efectos', pedir);
  // La tele no se desplaza. Soltar las líneas de tiempo aunque el tamaño
  // de la pantalla no haya cambiado al entrar o salir de la sala.
  if (nativo) new MutationObserver(cambios => {
    if (cambios.some(c => c.attributeName === 'data-tv')) {
      cancelar();
      ultimoY = -1;
      pedir();
    } else if (tapada()) {
      pausar();
    } else {
      // play() por sí solo seguiría desde el píxel de la pausa. Soltar
      // ese instante y volver a tomar la posición actual del documento.
      for (const a of animaciones) { a.cancel(); a.play(); }
    }
  }).observe(raiz, { attributeFilter: ['data-tv', 'data-escena-fuera', 'data-oculta'] });
  // La escena se redibuja (otro ancho o alto): las capas nuevas reciben su transform sin esperar al siguiente desplazamiento.
  new MutationObserver(() => {
    // El lienzo de los paseantes y el tren llegan como hermanos de las
    // sierras. Un cambio de esos nodos deja intactas las tres referencias.
    if (capas.length > 2 && capas.every(c => host.contains(c.nodo))) return;
    buscar = true;
    if (typeof ResizeObserver === 'undefined') medir = true;
    pedir();
  }).observe(host, { childList: true });
  escena.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !conAmbiente() || raiz.hasAttribute('data-am-pausa')) return;
    const r = escena.getBoundingClientRect();
    meta = ((e.clientX - r.left) / (r.width || 1) - 0.5) * 2;
    pedir();
  });
  escena.addEventListener('pointerleave', () => {
    if (raiz.hasAttribute('data-am-pausa')) return;
    meta = 0;
    pedir();
  });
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

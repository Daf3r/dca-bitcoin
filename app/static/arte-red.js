// 464 · El tren de los bloques, en 3D. El puente, la locomotora y los vagones son fotos (styles.css: `.red-tren`); aquí va lo que se
// pone encima: el astro de cada hora, la vía de la última hora y el reloj de la emisión.

/** Una imagen del valle en 3D dentro de un SVG, con la versión de este módulo. */
const imagen = (cual, x, y, an, al) => {
  const url = new URL(`./${cual}.webp`, import.meta.url);
  url.search = new URL(import.meta.url).search;
  return `<image href="${url.pathname}${url.search}" x="${x}" y="${y}" width="${an}" height="${al}"/>`;
};

// 497 · El aro del último bloque y el arco de la emisión, modelados en 3D (valle3d/fuente/piezas-red.js). Cada uno tiene dos fotos en las
// mismas medidas: la vacía y la encendida. La encendida se ve solo donde ya pasó el trazo del dibujo, que sigue siendo el que lleva el dato
// (red.js: `#red-va`, `#red-e-i`, `#red-e-a`): aquí se copia dentro de una máscara.
const copia = (de) => `<mask id="re-m-${de}" class="re-mascara" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="120"><path data-copia="${de}"/></mask>`;
const encendida = (de, foto, an, al) => `<g mask="url(#re-m-${de})">${imagen(foto, 0, 0, an, al)}</g>`;
const DATOS = ['d', 'pathLength', 'transform', 'stroke-dasharray', 'stroke-dashoffset'];

/** El astrónomo del valle, de noche y dentro del arco (227), y el arco por encima. */
export const observatorio = `
<defs><clipPath id="re-ventana"><path d="M25 101V100a75 75 0 0 1 150 0v1Z"/></clipPath></defs>
<g class="re-observatorio">
  <g clip-path="url(#re-ventana)">
    <g class="re-lente">${imagen('foto-red-mirador', 25, 25, 150, 76)}
      <path class="re-astros" d="M64 40h.01M73 34h.01M94 31h.01M107 36h.01M118 30h.01M147 51h.01M156 66h.01"/></g>
  </g>
  ${imagen('red-arco', 0, 0, 200, 112)}
</g>`;

/**
 * Pone las fotos del aro y del arco en su sitio, bajo el trazo de hoy. `pinta` copia el dato en las máscaras y se llama cada vez que cambia.
 * @param {HTMLElement} red
 */
export function encender(red) {
  const aro = red.querySelector('.red-reloj'), arco = red.querySelector('.red-arco > svg');
  aro.insertAdjacentHTML('afterbegin', imagen('red-aro', 0, 0, 120, 120) + copia('va') + encendida('va', 'red-aro-luz', 120, 120));
  arco.querySelector('.ra-pista').insertAdjacentHTML('beforebegin', copia('eras') + encendida('eras', 'red-arco-eras', 200, 112) + copia('era') + encendida('era', 'red-arco-oro', 200, 112));
  const pares = [['va', '.rr-va'], ['eras', '.ra-va'], ['era', '.ra-era']].map(([de, s]) => [red.querySelector(`[data-copia="${de}"]`), red.querySelector(s)]);
  // El aro es un círculo y el arco, un trazo: la copia, siempre un trazo.
  const pinta = () => {
    for (const [a, de] of pares) {
      for (const k of DATOS) if (de.hasAttribute(k)) a.setAttribute(k, de.getAttribute(k));
      if (de.tagName === 'circle') a.setAttribute('d', 'M110 60A50 50 0 0 1 10 60A50 50 0 0 1 110 60');
    }
  };
  pinta();
  red.toggleAttribute('data-fotos', true);
  return pinta;
}

/** El astro de la hora, dentro del aro del último bloque: el sol o la luna, con la cara encendida de esa noche (red.js: `luzDelAnden`). */
export const sierra = `<svg viewBox="-60 -60 120 120" aria-hidden="true" focusable="false">
  <g class="re-sol"><circle r="40" opacity=".3"/>${imagen('red-sol', -34.3, -34.3, 68.6, 68.6)}</g>
  <g class="re-luna"><circle r="40" fill="#ffe8aa" opacity=".1"/>
    <mask id="re-cara" class="re-mascara" maskUnits="userSpaceOnUse" x="-36" y="-36" width="72" height="72"><g id="re-fase" transform="scale(1.58)"><circle class="astro" r="19"/></g></mask>
    <g class="re-penumbra">${imagen('red-luna', -34.3, -34.3, 68.6, 68.6)}</g><g mask="url(#re-cara)">${imagen('red-luna', -34.3, -34.3, 68.6, 68.6)}<circle class="re-cobre" r="30"/></g></g>
</svg>`;

/** La locomotora con su humo. El maquinista va aparte para que salude al llegar un bloque. */
export const locomotora = '<i class="re-humo"></i><i class="re-humo"></i><i class="re-maquina"></i><i class="re-conductor"><i class="re-cabeza"></i></i>';

// La vía de la última hora: cada vagón, en el segundo en que llegó su bloque. Los que casi se tocan comparten vagón y el número dice
// cuántos son. Se comparan con el primero del grupo, para no arrastrar una ráfaga de punta a punta.
function vagones(pts) {
  const grupos = [];
  for (const punto of pts.map((p, i) => ({ ...p, i })).sort((a, b) => a.x - b.x)) {
    const x = 18 + 324 * punto.x;
    if (!grupos.length || x - grupos.at(-1).x >= 34) grupos.push({ x, carga: [] });
    grupos.at(-1).carga.push(punto);
  }
  return grupos.map(({ x, carga }) => {
    const n = carga.length;
    return `<g class="re-grupo" transform="translate(${x} 0)">
      ${carga.some((p) => p.ultimo) ? '<ellipse class="rh-vivo" fill="url(#re-brillo)" cx="0" cy="33" rx="31" ry="19"/>' : ''}
      ${carga.map((p, i) => `<use href="#re-${p.ultimo ? 'bronce' : 'piedra'}" data-i="${p.i}"${p.ultimo ? ' class="rh-ultimo"' : ''} x="-21" y="${17 - (n > 1 ? 4 * (1 - i / (n - 1)) : 0)}" width="42" height="28"/>`).join('')}
      <rect class="re-borde" x="-21" y="17" width="42" height="28" rx="7"/>
      ${n > 1 ? `<g class="re-cuantos"><circle cy="10" r="9.5"/><text y="15.5" text-anchor="middle">${n}</text></g>` : ''}
    </g>`;
  }).join('');
}

export function viaducto(pts, latido) {
  return `<defs>${['piedra', 'bronce'].map((k) => `<symbol id="re-${k}" viewBox="0 0 60 40">${imagen(`foto-tren-${k}-dia`, 0, 0, 60, 40)}</symbol>`).join('')}
    <radialGradient id="re-brillo"><stop offset=".35" stop-color="#ffc34d" stop-opacity=".75"/><stop offset="1" stop-color="#ffc34d" stop-opacity="0"/></radialGradient></defs>
  <g class="re-puente">
    ${imagen('red-via', 0, 37.5, 360, 20)}
    <path class="rh-latido" transform="translate(18 53)" d="${latido}"/>
  </g>
  ${vagones(pts)}`;
}

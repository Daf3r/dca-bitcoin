// 464 · El tren de los bloques, en 3D. El puente, la locomotora y los vagones son fotos (styles.css: `.red-tren`); aquí va lo que se
// dibuja encima: el astro de cada hora, la vía de la última hora y el reloj de la emisión.

/** Una imagen del valle en 3D dentro de un SVG, con la versión de este módulo. */
const imagen = (cual, x, y, an, al) => {
  const url = new URL(`./${cual}.webp`, import.meta.url);
  url.search = new URL(import.meta.url).search;
  return `<image href="${url.pathname}${url.search}" x="${x}" y="${y}" width="${an}" height="${al}"/>`;
};

// 227 · En el reloj de la emisión la aguja es el sol. El paisaje se
// carga con la locomotora. La cifra y el arco funcionan sin esta lámina.
export const observatorio = `
<defs>
  <linearGradient id="re-bruma" x2="0" y2="1">
    <stop stop-color="var(--obs-alto,#193866)"/><stop offset=".54" stop-color="var(--obs-bajo,#47788f)"/>
    <stop offset=".9" stop-color="#f6ab76"/><stop offset="1" stop-color="#ffe7ac"/>
  </linearGradient>
  <clipPath id="re-ventana"><path d="M26 100a74 74 0 0 1 148 0v5H26Z"/></clipPath>
  <path id="re-abetos" d="M0 22 6 4l6 18 5-12 5 12 8-22 8 22 5-10 5 10v5H0Z"/>
  <path id="re-astro" d="M0-6 1-1 5 0 1 1 0 6-1 1-5 0-1-1Z"/>
  <symbol id="re-cal-ajuste" viewBox="0 0 60 62">
    <path fill="#456876" d="M10 51 28 20h6l17 31h-7L31 29 18 51Z"/>
    <path fill="#6ea29d" d="m15 53 27-15 3 4-23 12zm0-12 3-4 26 14-5 2z"/>
    <path fill="#754730" d="M5 51h50v6H5z"/><path fill="#bd8350" d="M9 48h42v5H9z"/>
    <g transform="translate(30 23)">
      <path fill="#965134" d="M-5-20H5l1 5 6 3 5-2 5 9-5 3v6l4 4-6 8-5-2-5 3-1 5h-9l-2-6-5-2-5 2-5-8 4-4v-6l-4-4 5-8 5 2 6-3Z"/>
      <circle r="17" fill="#ffc261"/><circle r="13" fill="#274451"/>
      <path fill="none" stroke="#ffcf6a" stroke-width="3.3" d="M-13 0h26M0-13v26m-9-22L9 9M9-9-9 9"/>
      <circle r="6" fill="#b96033"/><circle r="3.8" fill="#fff2ba"/>
    </g>
  </symbol>
  <symbol id="re-cal-millon" viewBox="0 0 60 62">
    <path fill="#245968" d="m1 54 21-33 9 9 8-7 19 31Z"/>
    <path fill="#5f9396" d="m4 54 24-39 13 39Z"/><path fill="#31505c" d="m28 15 6 22-5-5-2 22h28Z"/>
    <path fill="#ffedcd" d="m17 33 11-18 11 15-7-3-2 7-5-6Z"/>
    <path stroke="#9b5939" stroke-width="3" d="M28 19V2"/>
    <path fill="#ff833d" d="M27 3Q41-1 53 7l-7 3 3 6-22-3Z"/>
    <path fill="#ffe7a7" d="M35 6h4v6h-2V8h-2Z"/>
    <path fill="#df9748" d="M1 51h57v4H1z"/><path fill="#8c5030" d="M7 55h46v3H7z"/>
  </symbol>
  <symbol id="re-cal-halving" viewBox="0 0 60 62">
    <g transform="rotate(18 30 31)">
      <path fill="#ae6432" d="M27 7a25 25 0 0 0 0 50ZM33 7a25 25 0 0 1 0 50Z"/>
      <path fill="#ffbd59" d="M27 4a25 25 0 0 0 0 50Z"/>
      <path fill="#5da3a3" d="M33 4a25 25 0 0 1 0 50Z"/>
      <path d="M23 10a19 19 0 0 0 0 38ZM37 10a19 19 0 0 1 0 38Z" fill="none" stroke="#ffe6a0" stroke-width="2"/>
      <path fill="#fff2b6" d="M11 29 16 19 21 29 16 39ZM39 27l4-7 4 7-4 7Z"/>
    </g>
    <use href="#re-astro" fill="#fff0a6" transform="translate(51 9) scale(1.5)"/>
  </symbol>
</defs>
<g class="re-observatorio" clip-path="url(#re-ventana)">
  <path fill="url(#re-bruma)" d="M22 22h156v90H22Z"/>
  <path fill="#ffedbf" opacity=".5" d="M30 66q8-6 22-3l5-1q9-2 13 2h8l7 3H30Zm96 5q6-4 15-3 5-4 18-1l8 4Z"/>
  <g fill="#ffefbd" class="re-astros">
    <use href="#re-astro" transform="translate(73 44) scale(.75)"/>
    <use href="#re-astro" transform="translate(138 52) scale(.9)"/>
    <path d="M50 55h2v2h-2zm11-7h2v2h-2zm22-15h2v2h-2zm29-2h2v2h-2zm13 8h2v2h-2zm-6 10h2v2h-2zm36 13h2v2h-2z"/>
  </g>
  <path fill="#4d6682" d="m24 90 23-30 11 14 11-12 18 19 21-10 16 13 20-16 12 10 10-6 15 22v15H24Z"/>
  <path fill="#ffdec3" d="M39 71 47 60l11 14-8-4-3 3-2-5Zm94 6 11-9 12 10-11-4-4 3-3-2Z"/>
  <path fill="#225566" d="m20 80 34 8 12-7 27 12 22-8 14 5 22-10 39 14v14H20Z"/>
  <g fill="#103643"><use href="#re-abetos" x="20" y="79"/><use href="#re-abetos" x="136" y="82"/></g>
  <g class="re-lente">${imagen('oso-telescopio', 60, 32, 82, 71)}</g>
  <path fill="#a55435" d="M21 96h160v12H21Z"/>
  <path fill="#ffc077" d="M21 96h160v3H21Z"/>
  <path stroke="#693837" stroke-width="4" stroke-dasharray="4 13" d="M25 104h150"/>
</g>`;


/** El astro de la hora, dentro del aro del último bloque: el sol o la luna con la fase de esa noche (red.js: `luzDelAnden`). */
export const sierra = `<svg viewBox="-60 -60 120 120" aria-hidden="true" focusable="false">
  <g class="re-sol"><circle r="38" opacity=".3"/><circle r="25"/></g>
  <g class="re-luna"><circle r="38" fill="#ffe8aa" opacity=".1"/><g id="re-fase" transform="scale(1.36)"><circle r="19" fill="#fff5ca"/></g></g>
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
      ${carga.some((p) => p.ultimo) ? '<circle class="rh-vivo" cx="0" cy="31" r="11.5"/>' : ''}
      ${carga.map((p, i) => `<use href="#re-${p.ultimo ? 'bronce' : 'piedra'}" data-i="${p.i}"${p.ultimo ? ' class="rh-ultimo"' : ''} x="-21" y="${17 - (n > 1 ? 4 * (1 - i / (n - 1)) : 0)}" width="42" height="28"/>`).join('')}
      <rect class="re-borde" x="-21" y="17" width="42" height="28" rx="7"/>
      ${n > 1 ? `<g class="re-cuantos"><circle cy="10" r="9.5"/><text y="15.5" text-anchor="middle">${n}</text></g>` : ''}
    </g>`;
  }).join('');
}

export function viaducto(pts, latido) {
  return `<defs>${['piedra', 'bronce'].map((k) => `<symbol id="re-${k}" viewBox="0 0 60 40">${imagen(`foto-tren-${k}-dia`, 0, 0, 60, 40)}</symbol>`).join('')}</defs>
  <g class="re-puente">
    <path class="re-traviesas" d="M8 46.5H352"/>
    <path class="re-riel" d="M4 43.4H356"/>
    <path class="rh-latido" transform="translate(18 53)" d="${latido}"/>
  </g>
  ${vagones(pts)}`;
}

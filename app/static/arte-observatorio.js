import { foto } from './foto.js';

/** El astrónomo del valle, retratado en 3D (`valle3d/red.json`), con la versión de este módulo. */
const astronomo = () => {
  const url = new URL('./oso-astronomo.webp', import.meta.url);
  url.search = new URL(import.meta.url).search;
  return url.pathname + url.search;
};

const repetir = (n, fn) => Array.from({ length:n }, (_,i) => fn(i)).join('');
const estrellas = repetir(29,i=>`<circle cx="${(i*73+i*i*5)%388}" cy="${(i*i*2+11)%88}" r="${.62+i%3*.31}"/>`);

// 416 · La mira y el oso conservan su escala. Hacia la izquierda se
// descubre la cordillera según el ancho que deja la ventana.
function sierraNocturna() {
  const pinos = repetir(44,i=>{
    const x = -1550+i*34+(i*13)%23, y = Math.round(96+Math.sin(i*.67)*6);
    return `<path transform="translate(${x} ${y}) scale(${(41+(i*7)%11*4)/100})" d="M0-48 11-24H6L17-5H10L20 9H-19L-10-5H-16L-6-24H-11Z"/>`;
  });
  return `<defs>
      <linearGradient id="ob-aurora" x2=".1" y2="1">
        <stop stop-color="#101e40"/><stop offset=".54" stop-color="#225278"/>
        <stop offset=".78" stop-color="#58b5b1"/><stop offset="1" stop-color="#ffc27b"/>
      </linearGradient>
    </defs>
    <path fill="url(#ob-aurora)" d="M-1570 0H304V110H-1570Z"/>
    <path fill="#70dfed" opacity=".12" d="M-1570 88Q-1010-8-781 42T-432 29Q-224-30-10 19T304 17V40Q53 74-73 32T-451 46Q-603 94-792 67T-1570 109Z"/>
    <g fill="#fff3c7">${repetir(5,i=>`<g transform="translate(${-1560+372*i} -3)">${estrellas}</g>`)}</g>
    <g class="ob-firmamento">
      <path stroke="#c1ecff" stroke-width="1.3" stroke-opacity=".77" d="m-714 37 58-16 48 17 62-6 34 29 66-9 12-34-112 14" fill="none"/>
      <g fill="#ffdf90">${[[-714,37],[-656,21],[-608,38],[-546,32],[-512,61],[-446,52],[-434,18]].map(([x,y])=>`<path transform="translate(${x} ${y})" d="M0-7 2-2 7 0 2 2 0 7-2 2-7 0-2-2Z"/>`).join('')}</g>
    </g>
    <path fill="#347b93" d="M-1570 41 -1440 59 -1324 26 -1286 49 -1204 24 -1124 53 -1064 41 -934 82 -837 51 -783 33 -752 56 -735 51 -623 88 -490 71 -368 27 -325 54 -303 47 -248 80 -183 74 -103 43 -33 68 9 36 31 45 62 53 104 32 132 48 211 25 304 61V110H-1570Z"/>
    <path fill="#b7e6d8" d="m-837 51 54-18 31 23-32-11-8 5-4-6Zm400 0 69-24 43 27-37-14-10 8-7-6Zm500 2 41-21 5 5-18 4-5 7-4-3Z"/>
    <path fill="#1b4c67" d="M-1570 78Q-1310 19-975 67T-568 77Q-448 58-330 81T-32 71Q57 27 137 70T304 52V110H-1570Z"/>
    <g class="ob-cupula" transform="translate(-202 68)">
      <path d="M-39 2A39 39 0 0 1 39 2" fill="#ffeab4"/>
      <path d="M3-37Q39-30 39 2H15Q16-29 3-37Z" fill="#e79a65"/>
      <path d="M-17-34Q-2-41 5-37Q-5-29-4 3H-25Q-25-27-17-34Z" fill="#113646"/>
      <g transform="rotate(30 -15 -19)"><path d="M-22-46H-9V-12H-22Z" fill="#f6b159"/><path d="M-25-48H-6V-40H-25Z" fill="#0d2c42"/></g>
      <path fill="#fed296" d="M-36 3H36V28H-36Z"/><path fill="#be6844" d="M11 3H36V28H11Z"/>
      <path fill="#132e48" d="M-44 0H44V7H-44ZM-30 11H5V23H-30ZM16 11H31V23H16Z"/>
      <path stroke="#ffcf6a" stroke-dasharray="7 4" stroke-width="8" d="M-27 17H4M18 17H30"/>
    </g>
    <path fill="#112f46" d="M-1570 87Q-1312 60-1176 89T-665 85Q-440 67-295 91Q-224 78-159 86T-30 82Q57 51 151 79T304 70V110H-1570Z"/>
    <g fill="#092239">${pinos}</g>
    <path fill="#092239" d="M-1570 95Q-790 76-500 96T25 92Q82 80 159 94T304 92V110H-1570Z"/>
    <g fill="#ffda84">${repetir(18,i=>`<circle cx="${-582+(i*107)%464}" cy="${83+(i*7)%14}" r="1.9"/>`)}</g>`;
}

export function portadaObservatorio(paisaje = false) {
  if (!paisaje) return foto('observatorio', [169, 106]);
  const fondo = paisaje ? sierraNocturna() : `<g fill="#ffc76e">${estrellas}</g>
    <path fill="#54a4ae" d="M0 61 38 36 74 57 92 42 168 88V106H0Z"/>
    <path fill="#ffd8c5" d="M21 47 38 36 56 47 42 44 36 48 32 43Z"/>
    <path fill="#1f5a69" d="M0 52Q39 60 99 84L157 74V106H0Z"/>
    <path fill="#132f43" d="M0 78Q98 51 169 106H0Z"/>`;
  return `<svg viewBox="${paisaje?'-1570 0 1874 110':'0 0 169 106'}" focusable="false">
    ${fondo}
    <g transform="translate(0 ${paisaje?5:0})">
      <g class="ob-astro"><path fill="#ffe7a1" d="M29 4a18 18 0 1 0 18 24A18 18 0 0 1 29 4Z"/></g>
      <image href="${astronomo()}" x="30" y="19" width="64" height="79"/>
      <path stroke="#ffc07c" stroke-width="5" stroke-linecap="round" d="M114 46 89 96M114 46 119 96M114 46 145 95"/>
      <g class="ob-mira">
        <g transform="rotate(-26 114 46)">
          <path fill="#a85c31" d="M72 43H93V53H72ZM91 37H151V55H91Z"/>
          <path fill="#ffc462" d="M88 35H150V50H88Z"/>
          <path fill="#ffecae" d="M95 35H149V40H95Z"/>
          <path fill="#24506c" d="M88 35H96V56H88ZM133 33H138V55H133ZM145 30H155V58H145ZM75 42H79V54H75Z"/>
          <ellipse fill="#73ded3" cx="155" cy="44" rx="5" ry="14"/><ellipse fill="#eaffff" cx="157" cy="39" rx="2" ry="6"/>
        </g>
      </g>
      <circle cx="114" cy="50" r="7" fill="#26495a"/><circle cx="114" cy="50" r="4" fill="#ffc072"/>
    </g>
  </svg>`;
}

// Fechas equidistantes. La silueta de sats sigue los escalones reales.
// Un día sin cotización interrumpe la curva de valor. Solo se actualiza
// la guía al arrastrar, sin volver a calcular las coordenadas.
export function curvaObservatorio(dias, clave, prefijo = 'ob', inicial = null) {
  const comparada = clave === 'valor';
  const alto = 134, ancho = 374, escalera = clave !== 'valor';
  const marca = (d) => d[clave];
  const valores = dias.map(marca);
  const max = dias.reduce((m,d) => Math.max(m, marca(d) ?? 0, comparada ? d.base : 0), inicial ?? 0) || 1;
  const x = (i) => dias.length === 1 ? 200 : +(13 + i*ancho/(dias.length-1)).toFixed(2);
  const y = (v) => +(alto - 109 * v / max).toFixed(2);
  const trazar = (serie, escalon) => {
    let d = '', enCurso = false;
    for (let i = 0; i < serie.length; i++) {
      const v = serie[i];
      if (v == null) { enCurso = false; continue; }
      if (!enCurso) { d += `M${x(i)} ${y(v)}h.01`; enCurso = true; }
      else if (!escalon) d += `L${x(i)} ${y(v)}`;
      else if (v !== serie[i-1] || i === serie.length-1) d += `H${x(i)}V${y(v)}`;
    }
    return d;
  };
  const camino = trazar(valores, escalera);
  const area = clave === 'saldo' && dias.length > 1 ?
    `<path fill="url(#${prefijo}-lago)" d="${camino}V134H13Z"/>` : '';
  const base = comparada ? `<path d="${trazar(dias.map((d) => d.base),true)}" fill="none" stroke="#ffca76" stroke-width="2.8" stroke-dasharray="5 4"/>` : '';
  // Una compra al inicio habría conservado los mismos sats todo el periodo.
  // No hay línea si falta el cierre de esa primera fecha.
  const referencia = inicial == null ? '' : `<g class="ob-referencia" transform="translate(0 ${y(inicial)})">
    <path d="M13 0H387" stroke="#0e2541" stroke-opacity=".55" stroke-width="4"/>
    <path d="M13 0H387" stroke="#ffcf83" stroke-dasharray="6 5" stroke-width="2.5"/>
    <path d="m13-6 6 6-6 6-6-6Z" fill="#ffcf83" stroke="#102740"/>
  </g>`;
  const svg = `<svg viewBox="0 0 400 149" focusable="false">
    <defs>
      <linearGradient id="${prefijo}-lago" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="#5cebcb" stop-opacity=".82"/><stop offset="1" stop-color="#16a6bf" stop-opacity=".19"/>
      </linearGradient>
    </defs>
    <g class="ob-luceros" fill="#fffbc9">${estrellas}</g>
    ${clave === 'saldo' ? `<path fill="#658bbb" opacity=".22" d="M0 119 42 86 55 88 86 58 142 103 158 97 202 64 223 79 275 53 306 76 348 41 400 89V134H0Z"/>
      <path fill="#bfd3ef" opacity=".28" d="M65 79 86 58 112 80 91 72 88 78 81 69ZM324 61 348 41 371 62 347 54 342 60 337 56Z"/>` : ''}
    <path stroke="#c6dce7" opacity=".24" stroke-dasharray="2 5" d="M13 25H387M13 61H387M13 97H387M13 134H387"/>
    ${area}${base}${referencia}<path d="${camino}" fill="none" stroke="#78f5d6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="ob-guia" transform="translate(${x(dias.length-1)} 0)"><path stroke="#fff2bf" stroke-width="1.35" d="M0 17V135"/><g class="ob-marca" transform="translate(0 ${y(valores.at(-1) ?? 0)})">
      <circle r="10" fill="#ffbf6155"/><circle r="5.5" fill="#ffac4b" stroke="#fff7df" stroke-width="2"/></g></g>
  </svg>`;
  return { svg, x, y: (i) => valores[i] == null ? null : y(valores[i]) };
}

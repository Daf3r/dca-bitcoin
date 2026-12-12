import { pose } from './arte-osos-poses.js';

const repetir = (n, fn) => Array.from({ length:n }, (_,i) => fn(i)).join('');
const estrellas = repetir(29,i=>`<circle cx="${(i*73+i*i*5)%388}" cy="${(i*i*2+11)%88}" r="${.62+i%3*.31}"/>`);

export function portadaObservatorio() {
  return `<svg viewBox="0 0 169 106" focusable="false">
    <g fill="#ffc76e">${estrellas}</g>
    <g class="ob-astro"><path fill="#ffe7a1" d="M29 4a18 18 0 1 0 18 24A18 18 0 0 1 29 4Z"/></g>
    <path fill="#54a4ae" d="M0 61 38 36 74 57 92 42 168 88V106H0Z"/>
    <path fill="#ffd8c5" d="M21 47 38 36 56 47 42 44 36 48 32 43Z"/>
    <path fill="#1f5a69" d="M0 52Q39 60 99 84L157 74V106H0Z"/>
    <path fill="#132f43" d="M0 78Q98 51 169 106H0Z"/>
    <g transform="translate(28 24)">${pose('mochila',{ tam:76, plantar:false })}</g>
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
  </svg>`;
}

// Fechas equidistantes. La silueta de sats sigue los escalones reales.
// Un día sin cotización interrumpe la curva de valor. Solo se actualiza
// la guía al arrastrar, sin volver a calcular las coordenadas.
export function curvaObservatorio(dias, clave, prefijo = 'ob') {
  const comparada = clave === 'valor';
  const alto = 134, ancho = 374, escalera = clave !== 'valor';
  const marca = (d) => d[clave];
  const valores = dias.map(marca);
  const max = dias.reduce((m,d) => Math.max(m, marca(d) ?? 0, comparada ? d.base : 0), 0) || 1;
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
    ${area}${base}<path d="${camino}" fill="none" stroke="#78f5d6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="ob-guia" transform="translate(${x(dias.length-1)} 0)"><path stroke="#fff2bf" stroke-width="1.35" d="M0 17V135"/><g class="ob-marca" transform="translate(0 ${y(valores.at(-1) ?? 0)})">
      <circle r="10" fill="#ffbf6155"/><circle r="5.5" fill="#ffac4b" stroke="#fff7df" stroke-width="2"/></g></g>
  </svg>`;
  return { svg, x, y: (i) => valores[i] == null ? null : y(valores[i]) };
}

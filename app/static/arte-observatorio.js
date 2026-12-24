import { foto } from './foto.js';

/**
 * El botón del Observatorio lleva la foto del astrónomo en el mirador. La cabecera del informe (`paisaje`), el cielo de la torre y, aparte, el
 * astrónomo con su telescopio, que gira según el plazo (497: valle3d/red-tomas.json y red-piezas.json).
 */
export function portadaObservatorio(paisaje = false) {
  return paisaje ? '<i class="ob-cielo"></i><i class="ob-astro"><i class="ob-mira"></i></i>' : foto('observatorio', [169, 106]);
}

// La línea del Observatorio, encima de la foto del lago. Fechas equidistantes. La silueta de sats sigue los escalones reales.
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
    <path stroke="#c6dce7" opacity=".24" stroke-dasharray="2 5" d="M13 25H387M13 61H387M13 97H387M13 134H387"/>
    ${area}${base}${referencia}<path d="${camino}" fill="none" stroke="#78f5d6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="ob-guia" transform="translate(${x(dias.length-1)} 0)"><path stroke="#fff2bf" stroke-width="1.35" d="M0 17V135"/><g class="ob-marca" transform="translate(0 ${y(valores.at(-1) ?? 0)})">
      <circle r="10" fill="#ffbf6155"/><circle r="5.5" fill="#ffac4b" stroke="#fff7df" stroke-width="2"/></g></g>
  </svg>`;
  return { svg, x, y: (i) => valores[i] == null ? null : y(valores[i]) };
}

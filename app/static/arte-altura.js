// 238 · El pie es (0,0). La ladera libre y la luz se resuelven al colocar
// la casa. Su perfil y sus ventanas siempre se dibujan en estas unidades.
// Agrupar por pintura mantiene el número de piezas al cambiar de escala.
const CASAS = {
  // La chimenea asoma sobre la vertiente trasera. La puerta y el ventanal
  // dan al porche, justo bajo el caballete de tejas.
  cabana: {
    alto:14, frente:12.5, farol:-4.8, corona:[2,-9.4,1.62],
    tintas:['#78403b','#e79b52','#c4452e','#ffdb8b','#552f31'],
    sombra:'M-8.8 0v-6l5-6.4H2L-1.6 0ZM-6.8-9v-4.5h2.3V-9Z',
    luz:'M-4 0v-6.1l6-6.4 6 6.4V0Z',
    techo:'M-10.3-6.1l6.2-7.3H2l7.6 7.9H7.1L2-11l-5 5.6Z',
    filo:'M-10-6.4l5.9-7.1 6-.5 8.2 8.2-1.1.7L2-12l-6.1 6.7-1.6-.4L1-13l-4.6.5-5.1 6.4ZM-7.4-13.7h3.5v1.2h-3.5ZM-9.4-.9H9V0H-9Z',
    vigas:'M-10.2-6.1l6.2.7 6-6.5 7.2 6.8-1.3.1L2-10.2-3-4.5l-7.2-.5ZM0 0v-5.4h4V0ZM-4.7-5.3h1V0h-1Zm12 0h1V0h-1ZM-9.7-.8H9.8V.4H-9.7Z',
    lado:'M-7.4-4.3h2.1v2.1h-2.1ZM-3-4.3h1.8v2.1H-3Z',
    vidrio:'M.6-4.9h2.8V-1H.6ZM5-4.3h1.7v2.1H5ZM1-8h2v1.5H1Z',
  },
  // Balcón abierto sobre pilotes, barandilla de madera y dos aguas verdes.
  mirador: {
    alto:17.3, frente:17, farol:-10.4, corona:[0,-6,1.95],
    tintas:['#5a3941','#d8904c','#10706d','#ffe396','#462f39'],
    sombra:'M-6 0l1.4-8h-4.3v-3.1h2.1v-2.7L0-17l-.2 10h-2L-4 0ZM-1.9-8 5.8-.5H3.5l-7.4-6Z',
    luz:'M-1-17l7.6 3.7v2.2H9V-8H5L6.6 0H4L2-7h-3Zm-4.8 17 8-8h2L-3.7 0Z',
    techo:'M-10.6-12.3-3-16.9l5-.2 8.6 4.8L-1-11.7ZM-9.7-8.9H9.7L8-7.2H-8Z',
    filo:'M-10.4-12.4l7.5-4.9h5.1l7.7 4.4-8-3.1H-3ZM-10.7-12.5h21.3v1.1h-21ZM-10-9.8h20v1.1h-20ZM-8-.8h5.6V0H-8ZM3-.8h5V0H3Z',
    vigas:'M-7.9-11.5H8V-9H-8ZM-8.9-8.3H9v1H-9ZM-6.7-7.5h1.5L-6.5 0h-1.4ZM4-7.4h1.1L6.9 0H5.7ZM-9-11h1v2h-1ZM8-11h1v2H8Z',
    lado:'M-6.6-11.6h2v2.5h-2Zm3.3 0h2.4v2.5h-2.4Z',
    vidrio:'M.2-11.6h3.3v2.5H.2Zm4.3 0h2.2v2.5H4.5Z',
  },
  // El telescopio está recortado contra la nieve. Una abertura de cobre
  // divide la cúpula y llega a la galería de ventanas.
  observatorio: {
    alto:20.5, frente:17.8, farol:-6.4, corona:[-4.8,-4,1.82],
    tintas:['#345074','#77b1c1','#1a4167','#ffd27b','#172b48'],
    sombra:'M-9.2 0v-8.3h1.7v-2.3Q-7.5-17 0-17.9V0Z',
    luz:'M-.7-17.8Q7-17.3 7.6-10v1.7h1.6V0H-.7Z',
    techo:'M-8.4-9.8a8.35 8.35 0 0 1 16.7 0ZM-10-8.9h20L9-7.5H-9ZM-1.8 0v-3a1.8 1.8 0 1 1 3.6 0v3Z',
    filo:'M-9.5-10h19v1.5h-19ZM-1.6-10Q-2-17 2-18h1Q0-15.5.1-10ZM3-14.4l5.5-4.7 1.9 2.6-6.1 4ZM7.1-18.6l2.2-1.7 3 3.9-2.2 1.6ZM-10-1H10V0H-10Z',
    vigas:'M-9-7.8H9v3.3H-9ZM8.9-19.9l1-.6 3.1 3.9-1.1.7ZM-4-10q-.3-5.8 3.2-7.8Q-3-14-2.7-10ZM-10 0h20v.8h-20Z',
    lado:'M-8-7.3h2.2v2.2H-8Zm3.4 0h2.1v2.2h-2.1Z',
    vidrio:'M-1.3-7.3h2.6v2.2h-2.6Zm3.9 0h2.2v2.2H2.6Zm3.4 0h2v2.2H6ZM-1.2-.9v-2.2a1.2 1.2 0 1 1 2.4 0v2.2Z',
  },
};

export const perfil = tipo => CASAS[tipo];
const capas = ['sombra','luz','techo','filo','vigas'];
const clases = ['hito-sombra','campo-ico','hito-techo','hito-filo','hito-vigas'];

export function fachada(p) {
  return capas.map((k,i)=>`<path class="${clases[i]}" fill="${p.tintas[i]}" d="${p[k]}"/>`).join('');
}

// La placa y el mirador usan los mismos trazos. Los colores de las
// ventanas quedan dentro del propio dibujo, también en el tema claro.
export function casaEnColor(tipo, encendida = true) {
  const p = perfil(tipo);
  return fachada(p)
    + `<path fill="${encendida?'#ffb451':'#9f422c'}" d="${p.lado}"/>`
    + `<path fill="${encendida?'#fff6ad':'#ffae4b'}" d="${p.vidrio}"/>`;
}

// Esmalte azul, borde de latón y relieve. El cincel sigue dibujando
// la orla por fuera de la miniatura.
export function medallon(tipo) {
  const p = perfil(tipo);
  const k = Math.min(2.15,39/p.alto);
  return `<g transform="translate(49 61)">
    <circle cy="1" r="34" fill="#312c2a"/><circle r="32" fill="#ffdb90"/>
    <circle cy="1" r="29.5" fill="#b96935"/><circle r="28" fill="#183451"/>
    <path fill="#305468" d="M-26 9-17-6-12 1 1-15 12 3 17-4 26 10A28 28 0 0 1-26 9"/>
    <path fill="#ffda85" d="M-24 14h48a28 28 0 0 1-48 0Zm3.5-24 1-3.7.9 3.7 3.5.8-3.5.9-.9 3.5-1-3.5-3.1-.9ZM14-17l1-3 1 3 3 .9-3 1-1 3-1-3-3-1Z"/>
    <g transform="translate(0 14) scale(${k.toFixed(2)})">${casaEnColor(tipo)}</g>
    <path fill="#bb6033" d="M0 16l4 4-4 4-4-4ZM-14 19h9v1.4h-8ZM5 19h9l-1 1.4H5Z"/>
  </g>`;
}

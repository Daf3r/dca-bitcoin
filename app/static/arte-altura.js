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
  // 1 BTC · La linterna descansa sobre un balcón con canto de latón.
  faro: {
    alto:20.8, frente:18.5, farol:-15.5, corona:[0,-6.4,1.9],
    tintas:['#803833','#ffcb62','#bf442d','#fff0b0','#49303a'],
    sombra:'M-8.2 0l4.3-13h-.5v-5.5H.2V0Z',
    luz:'M-.6-18.5h5v5.5L8.3 0H-.6Z',
    techo:'M-6-17.7 0-20.8 6-17.7ZM-5.2-10l10-2 .8 2.6L-6-7.2ZM-6.6-5l13-2.3L7-5l-14.5 2.5Z',
    filo:'M-6.4-13.9H6.4v1.6H-6.4ZM-6.3-18.4H6.3v1H-6.3ZM-9.8-1.4H9.8V0H-9.8ZM.3-20.6l4.5 2.4H3Z',
    vigas:'M-6-12.7H6L4-11H-4ZM-9-.8H9V.5H-9ZM-1.9 0v-3a1.9 1.9 0 1 1 3.8 0v3ZM-4.2-17.5h8.4v3.6h-8.4Z',
    lado:'M-3.6-17.4h1.4v3.5h-1.4ZM-3.1-7.8h1.2v2.2h-1.2Z',
    vidrio:'M-1.4-17.4h3v3.5h-3ZM2.4-17.4h1.3v3.5H2.4ZM-1-.8v-2a1 1 0 1 1 2 0v2Z',
  },
  // La pequeña góndola roja cuelga al costado abierto de la terminal.
  estacion: {
    alto:19.7, frente:17, farol:-8.7, corona:[4,-12.5,1.75],
    tintas:['#445169','#80b4c1','#c93b31','#ffe49e','#232c46'],
    sombra:'M-2 0v-13l5-4v17ZM-10.4 0l1.4-5h1.8l.6 5Z',
    luz:'M2-17h4l4 4V0H2Z',
    techo:'M-4-12.8l5.8-5h4.6l5.3 5ZM-10.8-10h7.4v6h-7.4ZM-3-6H11v1.8H-3Z',
    filo:'M-12-14 8-19.7l.4 1L-12-13ZM-4-13.6h16v1.5H-4ZM-11-6.8h7.6v1.1H-11ZM-3-1h14.3v1.2H-3Z',
    vigas:'M-5-15.5v1.2L-6.6-12v2h-1.2v-2ZM-11.7-10.8h9v1.3h-9ZM-11.2-5h8v1.4h-8ZM-2-11h12v4H-2ZM1 0v-5h6v5Z',
    lado:'M-10.3-9.4h2.6v2.7h-2.6ZM-6.7-9.4h2.4v2.7h-2.4ZM-.8-10h2v2h-2Z',
    vidrio:'M2.4-10h2.7v2H2.4Zm4 0h2.4v2H6.4ZM2.4-4h3V0h-3Z',
  },
  jardin: {
    alto:18, frente:16.6, farol:-5.4, corona:[0,-12,1.83],
    tintas:['#176768','#70ccc0','#217d74','#ffeda1','#0d4147'],
    sombra:'M-10 0v-10.5l7-6.1h4V0Z',
    luz:'M-.7-16.6h4L10-10v10H-.7Z',
    techo:'M-10-10l7.7-7.7H3L10-10ZM-9 0v-6.8Q-4-6.7-4-2L-3 0ZM3 0Q4-5 9-8v8Z',
    filo:'M-11-9.4l8-8.6H3l8 8.6-1.4.4L2-16.5h-4L-9.7-9ZM-6-9l4-8h1l-4 8Zm12.4 0-4-8h-1l4 8ZM-6-9v8h1v-8ZM5.4-9v8h1v-8Z',
    vigas:'M-11-10h22v1.4h-22ZM-10-5.2h20v1.1h-20ZM-10.8-1.4h21.6V0h-21.6ZM-3 0v-6a3 3 0 0 1 6 0V0Z',
    lado:'M-9-8h2v2h-2Zm5.2 0h1.6v1.3h-1.6Z',
    vidrio:'M-1.6-1.3V-6a1.6 1.6 0 1 1 3.2 0v4.7ZM7.3-8h1.6v2H7.3ZM-1-13h2v1.9h-2Z',
  },
  biblioteca: {
    alto:17.6, frente:16, farol:-6, corona:[0,-13,1.9],
    tintas:['#83423b','#cb7761','#703141','#ffdd95','#412635'],
    sombra:'M-9 0v-11L0-16v16Z',
    luz:'M-.5-16 9-11V0H-.5Z',
    techo:'M-11.5-11 0-17.6 11.5-11ZM-9-3h18v1.6H-9Z',
    filo:'M-11.5-11l11-6.6 12 6.6L0-16ZM-11-11.6h22v1.6h-22ZM-10-2.5h20V-1h-20ZM-9-10h1.7v7.5H-9Zm5 0h1.8v8H-4Zm6.3 0H4v8H2.3ZM7.2-10H9v8H7.2Z',
    vigas:'M-11-1h22V.4h-22ZM-2-2.4v-5a2 2 0 1 1 4 0v5ZM-7-4v-5h2.8v5Zm11.2 0v-5H7v5Z',
    lado:'M-6.4-8h1.6v3h-1.6Z',
    vidrio:'M-.9-2.4v-5.2a.9.9 0 1 1 1.8 0v5.2ZM4.7-8h1.6v3H4.7ZM-1-13.5h2v1h-2Z',
  },
  molino: {
    alto:20, frente:17.5, farol:-5.6, corona:[3.5,-4,1.65],
    tintas:['#974332','#ffe1af','#bb3f3d','#ffd373','#69333d'],
    sombra:'M-7 0l2.8-13 4-4L1 0Z',
    luz:'M0-17.5l4 4L7 0H0Z',
    techo:'M-6.1-12.1l4-5.8H2l4.1 5.8ZM-8-7h16L7-5.6H-7Z',
    filo:'M-8-1h16V0H-8ZM0-11l-5-9-2.9 2.2L0-10ZM0-11l9-5.4-2.1-2.5L-1-11ZM0-11l5 9 2.6-2L.4-11ZM0-11l-9 5 2 2.8L1-11Z',
    vigas:'M-6.7-19l7.4 7.5L7-4l-1 1-6.9-7.1-6.8-7.8ZM-8-4.8l14-13 1 .9L-7-3.8ZM-2 0v-4a2 2 0 0 1 4 0v4ZM-1.7-11a1.7 1.7 0 1 1 3.4 0 1.7 1.7 0 1 1-3.4 0',
    lado:'M-4.6-4h1.8v2h-1.8Z',
    vidrio:'M-1.1-1v-3.3a1.1 1.1 0 0 1 2.2 0V-1ZM-1-11a1 1 0 1 1 2 0 1 1 0 1 1-2 0Z',
  },
  reloj: {
    alto:20.8, frente:18.7, farol:-11, corona:[-4,-4,1.4],
    tintas:['#63344e','#e27c56','#34477b','#ffcd72','#2d263f'],
    sombra:'M-6.3 0V-14L0-18.7V0ZM-10 0v-6h5v6Z',
    luz:'M0-18.7l6 4V-6h4v6H0Z',
    techo:'M-7.2-14.7 0-20.8 7-14.7ZM-11-5.7l5-3.5v3.5Zm17 0v-3.5l5 3.5Z',
    filo:'M-7-15.3H7V-14H-7ZM-7-6.9H7v1.3H-7ZM-10-1h20v1H-10ZM-4-10.5a4 4 0 1 1 8 0 4 4 0 1 1-8 0Z',
    vigas:'M-2.6-10.5a2.6 2.6 0 1 1 5.2 0 2.6 2.6 0 1 1-5.2 0ZM-1.9 0v-3.2a1.9 1.9 0 0 1 3.8 0V0Z',
    lado:'M-9-4h1.8v2H-9Z',
    vidrio:'M-.4-12.7h.8v2l1.4 1.2-.6.7-1.6-1.5ZM-1-.8V-4H1v3.2ZM7.1-4H9v2H7.1Z',
  },
  puente: {
    alto:18.8, frente:17, farol:-11, corona:[.2,-8.5,1.6],
    tintas:['#73383b','#df9e56','#9b313c','#ffdd95','#342f4d'],
    sombra:'M-10 0v-17h5V0ZM-7-8H7V0H5A5 5 0 0 0-5 0H-7Z',
    luz:'M5 0v-17h5V0ZM0-8h7v8H5a5 5 0 0 0-5-5Z',
    techo:'M-11-15.9l3.5-2.9 3.6 2.9ZM4-15.9l3.4-2.9 3.6 2.9ZM-11-7.8h22v2.3h-22Z',
    filo:'M-11-16.1h7v1.3h-7ZM4-16.1h7v1.3H4ZM-6-15Q0-7 6-15v1.8Q0-5-6-13ZM-3-12h1v4H-3ZM-.4-11h.8v4H-.4ZM2-12h1v4H2ZM-11-8.7h22v1.4h-22Z',
    vigas:'M-10.7-1h6V0h-6ZM4.5-1h6V0h-6ZM-9-14h3v5h-3ZM6-14h3v5H6Z',
    lado:'M-8.3-13h1.6v3h-1.6ZM-8.5-4h2V-2h-2Z',
    vidrio:'M6.6-13h1.8v3H6.6ZM6.6-4h2V-2h-2Z',
  },
  planetario: {
    alto:19.6, frente:17.2, farol:-4.2, corona:[-5,-3,1.6],
    tintas:['#3e305b','#b39cc6','#375795','#ffe6a0','#1d233f'],
    sombra:'M-9 0v-8h9v8ZM-8.2-8Q-9-17.2 0-17.2V-8Z',
    luz:'M0-17.2Q8-17.2 8.2-8H9V0H0Z',
    techo:'M-8.5-7.6A8.5 9.8 0 0 1 8.5-7.6ZM-10-6.5h20L8-5H-8Z',
    filo:'M-10-8.3h20v1.5h-20ZM-11.8-5Q-16-7 7-18l-1 1.4Q-12-7-10-6q2 1 20-10l2-1Q-4-4-11.8-5ZM7-18a1.6 1.6 0 1 1 3.2 0A1.6 1.6 0 1 1 7-18ZM-10-1.4h20V0h-20ZM-3-15l1 2 2 1-2 1-1 2-1-2-2-1 2-1Z',
    vigas:'M-7-5h14v3.8H-7ZM1-16Q5-13 5-8H4Q4-12 1-16Z',
    lado:'M-6.1-4.6h2.5v2h-2.5ZM-2.8-4.6h1v2h-1Z',
    vidrio:'M-1-4.6h2.5v2H-1ZM2.7-4.6h3v2h-3Z',
  },
  sol: {
    alto:20.5, frente:17.5, farol:-12, corona:[4.4,-4,1.65],
    tintas:['#9b4630','#ffd06a','#b74b2b','#fff0a0','#663239'],
    sombra:'M-9 0v-8L0-17.5V0Z',
    luz:'M0-17.5 9-8V0H0Z',
    techo:'M-11-7l2-3H9l2 3ZM-6-12a6 6 0 1 1 12 0 6 6 0 1 1-12 0Z',
    filo:'M-1-18l1-2.5 1 2.5ZM-6-15l-3-3 4 1ZM6-15l3-3-4 1ZM-7-11l-4-1.6L-7-13ZM7-11l4-1.6-4-.4ZM-4.6-12.3a4.6 4.6 0 1 1 9.2 0 4.6 4.6 0 1 1-9.2 0ZM-11-7H11v1H-11ZM-10-1.4h20V0h-20Z',
    vigas:'M-2.6-12.3a2.6 2.6 0 1 1 5.2 0 2.6 2.6 0 1 1-5.2 0ZM-2 0v-5h4V0ZM-8-6h1.8v4.6H-8ZM6.2-6H8v4.6H6.2Z',
    lado:'M-5.5-5H-3v2h-2.5ZM3-5h2.3v2H3Z',
    vidrio:'M-1.9-12.3a1.9 1.9 0 1 1 3.8 0 1.9 1.9 0 1 1-3.8 0ZM-1-1v-3H1v3Z',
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

// 413 · El mismo refugio que en la ruta, a la luz del amanecer una vez
// alcanzado o bajo las estrellas si la familia aún no ha llegado.
export function vistaDeCumbre(refugio, alcanzado) {
  const k = Math.min(3.6, 54 / perfil(refugio).alto);
  const pinos = [[4,78,1.2],[24,73,.7],[96,78,.55],[120,72,.82],[251,72,.85],[269,74,.56],[378,75,1],[399,83,1.35]];
  const bosque = pinos.map(([x,y,s]) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path fill="#103d49" d="M-1 0v-5h-13l8-13h-5l7-13h-4l8-18 8 18H4l7 13H6l8 13H1v5Z"/>
    <path fill="#428281" d="M0-47v14h-6ZM0-33v12l-8 1ZM0-20v11l-11 2Z"/>
  </g>`).join('');
  return `<svg viewBox="0 0 400 88" class="fi-lago" focusable="false" aria-hidden="true">
    <circle fill="${alcanzado ? '#ffdf94' : '#b9e2ff'}" cx="147" cy="32" r="31" opacity=".2"/>
    <circle fill="${alcanzado ? '#fff3bd' : '#e7f7ff'}" cx="147" cy="32" r="20"/>
    <path fill="#ffefd8" opacity=".67" d="M14 13h46l-15-3h-7l-4-2H23ZM97 32h70l-16-3h-22l-13-4-8 4h-6ZM339 13h62l-8-5h-22l-6-4Z"/>
    <path fill="${alcanzado ? '#b07a74' : '#7678a9'}" d="M0 42 32 17 79 48 112 18 163 57 205 26 218 32 245 7 303 54 360 23 400 46V88H0Z"/>
    <path fill="#466072" d="M0 53 32 17 25 40 65 51 112 18 106 43 158 60 197 37 205 26 224 33 245 7 239 36 277 54 325 61 360 23 357 49 400 46V88H0Z"/>
    <path fill="#fff0d4" d="M16 31 32 17 48 28 32 23 32 28 27 25ZM99 29 112 18 126 29 114 25 111 29 108 26ZM190 43 205 26 216 31 204 30 201 36ZM215 35 245 7 275 31 246 18 238 27 236 20ZM347 37 360 23 378 34 363 30 355 33 357 29Z"/>
    <path fill="#295064" d="M0 54 90 44 162 61 186 51 206 55 231 46 282 40 367 52 400 41V88H0Z"/>
    <path fill="#69a4a0" d="M61 59H275L247 78H103Z"/>
    <path class="fi-reflejo" fill="#ffe4a4" d="M124 60h55l-8 2h-37Zm13 4h24l-6 2h-11Zm34 4h43l-7 1h-41Zm-29 1h17l-6 2h-19Z"/>
    <path fill="#256262" d="M0 46Q63 45 152 78Q232 62 285 59L400 53V88H0Z"/>
    ${bosque}
    <path fill="#154347" d="M0 69Q51 75 107 71L184 86 280 70 400 67V88H0Z"/>
    <path fill="#559072" d="M0 80Q55 67 115 82L192 88H0ZM210 88Q293 60 400 73V88Z"/>
    <path fill="#ffe393" d="M267 88Q332 77 312 70Q348 73 303 88ZM15 77l23-1-8 2ZM87 80l24 1-15 1Z"/>
    <ellipse cx="317" cy="70" rx="42" ry="4" fill="#0b283c" opacity=".68"/>
    <g transform="translate(317 70) scale(${k.toFixed(2)})">${casaEnColor(refugio,alcanzado)}</g>
    <ellipse cx="60" cy="80" rx="35" ry="4" fill="#092636" opacity=".55"/>
    ${alcanzado ? '<path class="fi-aves" stroke="#254358" stroke-width="2" stroke-linecap="round" fill="none" d="M169 14q6 0 9 4 1-5 7-6m4-4q4 0 6 3 1-4 5-5"/>' :
    '<path fill="#fff6bd" d="m90 5 1 5 5 1-5 1-1 5-1-5-5-1 5-1ZM183 18l1 3 3 1-3 1-1 3-1-3-3-1 3-1ZM285 4l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/>'}
  </svg>`;
}

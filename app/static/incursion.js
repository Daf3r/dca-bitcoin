// Una noche de ciencia ficción. La posición de los edificios se calcula con
// el puente y la cumbre de la escena que se acaba de montar, sin otro reloj.
const CLAVE = 'libro.incursion';
const f = n => n.toFixed(1);
function ventanales(x, y, cols, filas, dx=6, dy=10) {
  let luces = '', sombra = '';
  for (let i=0;i<filas;i++) for (let j=0;j<cols;j++) {
    const trazo = `M${x+j*dx} ${y+i*dy}q1.6-4 3.2 0v5H${x+j*dx}Z`;
    if ((i*7+j*3)%5 === 1) sombra += trazo;
    else luces += trazo;
  }
  return `<path fill="#172737" d="${sombra}"/><path d="${luces}"/>`;
}
function aguja(x, y, k, bandera=false) {
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <path fill="#35445a" d="M-11-45H11V0H-11Z"/>
    <path fill="#638075" d="M-11-43H-6V0H-11Z"/>
    <path fill="#16283c" d="M3-41H11V0H3Z"/>
    <path fill="#1c353c" d="M-15-44 0-87 15-44Z"/>
    <path fill="#278074" d="M-15-44 0-87-3-46Z"/>
    <path fill="#7cdb9c" d="M-15-44 0-87-11-47Z"/>
    <path fill="#9d7851" d="M-15-43H15V-40H-15ZM-12-27H12V-25H-12Z"/>
    <path fill="#ffd680" d="M-15-44H9V-43H-15ZM-1-100H1V-81H-1Z"/>
    ${bandera?'<path fill="#52f4a5" d="M0-100q9-3 14 0l12-1-7 4 5 4q-8 2-13 0L0-92Z"/>':''}
    ${ventanales(-8,-36,3,1,6.5)}
    ${ventanales(-6,-21,2,2,8)}
  </g>`;
}
function latveria() {
  return `<g class="in-castillo" fill="#ffd08a">
    <path fill="#1c3c41" d="M-129 48-89 10-67 1-30-33 9-26 28-18 67-1 120 8V84H-83Z"/>
    ${aguja(-40,-4,.74)}
    ${aguja(43,-5,.98,true)}
    <path fill="#2c354e" d="M-39-56H44V0H-39Z"/>
    <path fill="#1a5148" d="M-41-53-28-75H34L46-53Z"/>
    <path fill="#87b099" d="M-41-53-28-75H28L-25-72Z"/>
    <path fill="#858a76" d="M-40-52H46V-49H-40Z"/>
    ${ventanales(-31,-43,10,3,7)}
    ${aguja(11,-32,1.12,true)}
    ${aguja(-13,-19,.96)}
    <path fill="#3e5662" d="M-57 1V-24h6v4h7v-4h6v4h6v-4h6v4h6v-4h6v4h6v-4h6v4h6v-4h6v4h6v-4h6v4h6v-4h6v4h6v-4h6v4h6v-4h6V1Z"/>
    <path fill="#172d40" d="M-57 0v-15H57V0Z"/>
    ${ventanales(-47,-12,12,1,8)}
    ${aguja(-54,3,.51)}
    ${aguja(55,2,.63)}
    <path fill="#667362" d="M-19 2V-26L0-39 19-26V2Z"/>
    <path fill="#122938" d="M-13 2v-24L0-33l13 11V2Z"/>
    <path fill="#5cffbc" d="M-7 1v-17q0-5 7-10 7 5 7 10V1Z"/>
    <path fill="#1b2a35" d="M-4 1v-13q0-4 4-8 4 4 4 8V1Z"/>
    <path fill="#1a2c3b" d="M-143 116-98 43-76 33-66-1H66L87 23 130 31 169 76 265 237 259 580H-176Z"/>
    <path fill="#26374c" d="M-88 49-63 38-60 115-90 138ZM-56 71-30 23-12 50 24 61-22 118 12 183ZM71 43 115 34 148 106 94 109 109 146Z"/>
    <path fill="#41516b" d="M32 41 49 53 20 129 12 73ZM56 54 77 83 79 144 69 151Z"/>
    <path fill="#405164" d="M-123 84-93 41-69 28-66 0-37 0-58 13-62 57-79 45ZM-27 0H3L-13 28-28 52-16 19ZM35 0H64L85 24 73 44 64 12Z"/>
    <path fill="#a2b37e" d="M-66 0H66L50 3-58 4-68 24Z"/>
    <path fill="#0d2432" d="M-69 32-41 5-23 4-48 28-56 70ZM12 5H32L22 76 9 31ZM47 7L61 44 49 73Z"/>
    <path fill="none" stroke="#b79569" stroke-width="3" d="M0 0-14 7 8 13-14 20-6 25-28 35"/>
    <path class="in-ventana efecto-ambiente" fill="#9effbd" d="M-45-29h3v5h-3zm77-12h3v5h-3zm-7-11h3v5h-3zm19 24h3v5h-3ZM-3-4h6v4h-6Z"/>
  </g>`;
}

// Pixi dibuja el tren en un lienzo detrás de este SVG. Un andén abierto
// permite ver pasar sus vagones sin duplicar ni detener la locomotora.
function anden(alto) {
  return `<g class="in-anden">
    <path fill="#0b243a" d="M-82-2H82V4H-82Z"/>
    <path fill="#ade9ef" d="M-85-4H85L82 0H-82Z"/>
    <path fill="#426a7f" d="M-71 2h8v${alto}h-8zm134 0h8v${alto}h-8z"/>
    <path fill="#95c5c7" d="M-71 2h2v${alto}h-2zm134 0h2v${alto}h-2z"/>
    <path fill="#193952" d="M-67 2h18q-15 1-17 16ZM67 2H49q15 1 17 16Z"/>
    <path stroke="#ffe19a" stroke-width="2" d="M-54 4h9m14 0h9m14 0H8m14 0h9m14 0h9"/>
  </g>`;
}

function baxter(alturaAnden) {
  let plantas = '';
  for (let i=0;i<8;i++) {
    const y = -37-i*10;
    plantas += `<path fill="#427899" d="M-19 ${y}h38v8h-38Z"/>
      <path fill="#173959" d="M4 ${y}h15v8H4Z"/>
      <path fill="#b7f8ff" d="M-19 ${y}h38v1h-38Zm3 3h6v3h-6zm10 0h5v3h-5Z"/>`;
  }
  return `<g class="in-torre" fill="#aaf9ff">
    <path fill="#24425f" d="M-77 0v-26h12v-22h7v-12h6v12h7v-5h9v-9h67v8h8v8h9v15h7v-8h10v13h9V0Z"/>
    ${ventanales(-61,-40,4,4,7,9)}
    ${ventanales(31,-35,5,4,7,9)}
    <path fill="#183657" d="M-24-109H24V0H-24Z"/>
    ${plantas}
    <path fill="#a1cde3" d="M-24-113h6v85l-6 10ZM19-110h5v87l-5-7Z"/>
    <path fill="#f4faf4" d="M-24-111h2v79l-2 4ZM0-110h3v79H0Z"/>
    <path fill="#5dbace" d="M-22-109Q-23-132 0-132Q23-132 22-109Z"/>
    <path fill="#b2fbff" d="M-22-109Q-23-132 0-132Q-13-127-12-110Z"/>
    <path fill="#244669" d="M4-132Q20-125 18-110H9Q10-126 4-132Z"/>
    <path stroke="#d4e9fc" stroke-width="2" d="M0-131v-25m16 35v-20m-32 20v-14"/>
    <ellipse cx="0" cy="-110" rx="34" ry="5" fill="#eaf5ff"/>
    <path fill="#083656" d="M-34-110Q0-104 34-110L27-104Q0-98-27-104Z"/>
    <ellipse cx="0" cy="-103" rx="24" ry="2" fill="#ffbb63"/>
    <circle cy="-80" r="16" fill="#133d6d" stroke="#d8ffff" stroke-width="2"/>
    <path fill="none" stroke="#fff9da" stroke-linejoin="round" stroke-width="4" d="M4-69v-21L-9-76H10"/>
    <path fill="#0d4169" d="M-39 0v-28h26v-4h25v4h26V0Z"/>
    <path fill="#8bbbc7" d="M-43-30H43L38-25H-38ZM-45-17H45V-14H-45Z"/>
    <path fill="#eaffff" d="M-42-30H41v2H-42ZM-40-17H40v1H-40Z"/>
    ${ventanales(-33,-22,10,2,7,12)}
    ${alturaAnden ? anden(alturaAnden) : `<path fill="#254352" d="M-132 89-94 7-51-3H43L89 17 120 76 73 121-151 130Z"/>
    <path fill="#1b3448" d="M-100 49-49 24-60 82-39 121H-123ZM-7 3 21 18 7 46-26 114-39 51ZM42 9 96 39 107 76 66 56Z"/>
    <path fill="#3c6674" d="M-99 35-71 0-28-2-62 20-58 37ZM11 0H43L77 13 52 14 37 8Z"/>
    <path fill="#b6edee" d="M-79 2-51-4H40L54 1Z"/>`}
    <g class="in-orbita" transform="translate(0 -151)">
      <ellipse rx="24" ry="6.5" fill="none" stroke="#b7f8ff" stroke-width="1.5" transform="rotate(-16)"/>
      <circle r="5" fill="#fff1aa"/><circle r="12" fill="#51efff" opacity=".2"/>
      <g transform="rotate(-16) scale(1 .27)">
        <g class="in-electron efecto-ambiente"><circle cx="24" r="3.4" fill="#ffe89c" stroke="#fffec6" stroke-width="2" vector-effect="non-scaling-stroke"/></g>
      </g>
    </g>
  </g>`;
}

function cielo(W,H,sy,techo,ancho,via) {
  // El arco cruza el espacio libre entre el texto y la cumbre.
  const r = ancho ? Math.min(W*.11,H*.2) : Math.min(W*.19,H*.126,Math.max(42,(via-techo-25)*.43));
  const x = W*(ancho ? .74:.39);
  const y = ancho ? sy + r*.39 : Math.max(techo + r + 24, sy + r*.27);
  let polvo = '';
  for (let i=0;i<82;i++) {
    const a=(i*137.5)*Math.PI/180, d=r*(1.1+(i%17)*.12);
    const px=x+Math.cos(a)*d, py=y+Math.sin(a)*d*.7;
    if (!ancho && py<techo || ancho && px<W*.43) continue;
    polvo+=`M${f(px)} ${f(py)}l${i%4===0?'1.3 -3 1.3 3 3 1.3-3 1.3-1.3 3-1.3-3-3-1.3Z':'1-1 1 1-1 1Z'}`;
  }
  return `<g class="in-cosmos" aria-hidden="true">
    <defs>
      <radialGradient id="in-halo"><stop stop-color="#79fff2" stop-opacity=".82"/><stop offset=".54" stop-color="#30e5bd" stop-opacity=".42"/><stop offset="1" stop-color="#0ac9de" stop-opacity="0"/></radialGradient>
      <radialGradient id="in-astro" cx=".38" cy=".38" r=".62"><stop stop-color="#070d29"/><stop offset=".7" stop-color="#111a37"/><stop offset=".93" stop-color="#20435c"/><stop offset=".987" stop-color="#33d6b2"/><stop offset="1" stop-color="#fff8bc"/></radialGradient>
      <linearGradient id="in-costura"><stop stop-color="#2c79ec"/><stop offset=".38" stop-color="#68dafa"/><stop offset=".66" stop-color="#fbf8ad"/><stop offset="1" stop-color="#25fba1"/></linearGradient>
    </defs>
    <path d="${polvo}" fill="#d4eafa" opacity=".8"/>
    <g transform="translate(${f(x)} ${f(y)}) scale(${(r/100).toFixed(4)})">
      <circle r="205" fill="url(#in-halo)"/>
      <circle r="102" fill="#8cf6d6"/>
      <circle r="100" fill="url(#in-astro)"/>
      <path fill="#2b4860" opacity=".42" d="M-90-30-60-46-40-42-12-67 16-65 32-48 56-37 27-29-14-44-56-21ZM-2-19 28-26 57-17 76-19 94 3 79 14 41 10 11 31-21 15Z"/>
      <g transform="rotate(-19)" fill="none">
        <path stroke="#66cff7" stroke-width="1.4" opacity=".55" d="M-94-33C-288-24-221 36-7 36S267-21 94-33"/>
        <path stroke="#98f9cf" stroke-width="3" d="M-96-25C-251-16-208 29 0 29S247-18 96-25"/>
        <path stroke="#f8ffce" d="M-97-20C-238-12-171 24-9 24S234-9 97-20"/>
      </g>
      <g fill="none" stroke="url(#in-costura)" stroke-linecap="round" stroke-linejoin="round">
        <path stroke-width="10" opacity=".16" d="M-165 93-112 64-108 53-64 46-71 38-28 20-35 14 26-4 9-10 48-29 50-40 98-51 90-61 132-91 148-86 206-123"/>
        <path stroke-width="2.5" d="M-165 93-112 64-108 53-64 46-71 38-28 20-35 14 26-4 9-10 48-29 50-40 98-51 90-61 132-91 148-86 206-123"/>
        <path stroke-width="1.3" d="M-71 38-72 20-99 8-88 5-113-21M26-4 63 1 72 14 85 11 117 30M98-51 118-56 135-44 144-46 163-30M-35 14-10-17-23-31-8-73"/>
      </g>
      <path fill="#fffecb" d="M25-17 28-6 43-4 28-2 25 12 23-2 9-4 23-6ZM-76 26-73 36-65 38-73 40-76 51-78 40-90 38-78 36Z"/>
    </g>
  </g>`;
}

// La lámina de TV amplía los mismos edificios. Los gradientes de la
// pantalla grande no comparten identificadores con la montaña de fondo.
export function horizonteIncursion() {
  return {
    cielo:cielo(960,540,100,0,true,0).replaceAll('id="in-','id="tv-in-').replaceAll('url(#in-','url(#tv-in-'),
    torre:baxter(),castillo:latveria(),
  };
}

function pintar(host, plano) {
  for (const g of host.querySelectorAll('.in-cosmos,.in-orillas')) g.remove();
  if (!plano || !host.hasAttribute('data-incursion')) return;
  const {W,H,sy,by,via,techo,ladoV,acostado,trenK} = plano;
  const fondo=host.querySelector('.par-cielo'), media=host.querySelector('.par-medio');
  if (!media || !fondo) return;
  fondo.insertAdjacentHTML('beforeend', cielo(W,H,sy,techo,ladoV,via));
  const alto = Math.max(58,Math.min(W*.24,H*.205));
  const torreX = W*(ladoV ? .14:.16);
  const torreY = via - (trenK ? 26*trenK + 4 : 6);
  const escala = Math.max(.22,Math.min(alto/156,(torreY-techo-4)/162));
  const castilloX = W*(acostado ? .924 : ladoV ? .895:.882);
  const castilloY = Math.min(by-26,sy+H*(acostado ? .34 : ladoV ? .46:.207));
  const castilloK = Math.min(W*(ladoV ? .00105:.00129),H*.00142);
  const limites=`<g class="in-orillas" aria-hidden="true">
    <g transform="translate(${f(torreX)} ${f(torreY)}) scale(${escala.toFixed(4)})">${baxter(trenK && f((via-torreY)/escala))}</g>
    <g transform="translate(${f(castilloX)} ${f(castilloY)}) scale(${castilloK.toFixed(4)})">${latveria()}</g>
  </g>`;
  const tren=media.querySelector('.via-ferrea');
  if (tren) tren.insertAdjacentHTML('beforebegin',limites);
  else media.insertAdjacentHTML('beforeend',limites);
}

export function prepararIncursion(host, boton, mostrar) {
  let plano;
  let enCurso=false;
  try { enCurso = localStorage.getItem(CLAVE)==='1'; } catch { /* Esta sesión. */ }
  const aplicar=()=>{
    host.toggleAttribute('data-incursion',enCurso);
    boton.setAttribute('aria-pressed',String(enCurso));
    boton.querySelector('b').textContent=enCurso?'Volver al valle habitual':'Activar Doomsday';
    pintar(host,plano);
  };
  aplicar();
  host.addEventListener('libro:relieve',e=>{
    plano=e.detail;
    if (enCurso) pintar(host,plano);
  });
  boton.addEventListener('click',()=>{
    enCurso=!enCurso;
    try {
      if (enCurso) localStorage.setItem(CLAVE,'1');
      else localStorage.removeItem(CLAVE);
    } catch { /* La preferencia dura esta visita. */ }
    aplicar();
    mostrar();
  });
}

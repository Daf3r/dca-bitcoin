// Una noche de ciencia ficción. La posición de los edificios se calcula con
// el puente y la cumbre de la escena que se acaba de montar, sin otro reloj.
const CLAVE = 'libro.incursion';
const f = n => n.toFixed(1);
// Solo se carga al dibujar Doomsday. La torre y el castillo estáticos se
// reutilizan al girar, reconstruir la montaña o abrir el paseo en la tele.
const revision = new URL(import.meta.url).searchParams.get('v');
export const orillas = '/orillas.svg' + (/^[a-f0-9]{12}$/.test(revision) ? '?v=' + revision : '');

function latveria() {
  return `<g class="in-castillo">
    <use href="${orillas}#latveria"/>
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

function baxter(alturaAnden, escala = 1.47) {
  // El punto lleva un halo de un píxel. Compensar aquí la escala de
  // la torre (1.47 en la tele) y el achatamiento de la pista permite
  // mover una sola elipse rellena sin recalcular un trazo en cada cuadro.
  const halo = 1 / escala;
  return `<g class="in-torre">
    <use href="${orillas}#baxter"/>
    ${alturaAnden ? anden(alturaAnden) : `<path fill="#254352" d="M-132 89-94 7-51-3H43L89 17 120 76 73 121-151 130Z"/>
    <path fill="#1b3448" d="M-100 49-49 24-60 82-39 121H-123ZM-7 3 21 18 7 46-26 114-39 51ZM42 9 96 39 107 76 66 56Z"/>
    <path fill="#3c6674" d="M-99 35-71 0-28-2-62 20-58 37ZM11 0H43L77 13 52 14 37 8Z"/>
    <path fill="#b6edee" d="M-79 2-51-4H40L54 1Z"/>`}
    <g class="in-orbita" transform="translate(0 -151)">
      <ellipse rx="24" ry="6.5" fill="none" stroke="#b7f8ff" stroke-width="1.5" transform="rotate(-16)"/>
      <circle r="5" fill="#fff1aa"/><circle r="12" fill="#51efff" opacity=".2"/>
      <g transform="rotate(-16) scale(1 .27)">
        <g class="in-electron efecto-ambiente" transform="translate(24 0)"><ellipse rx="${f(3.4 + halo)}" ry="${f(3.4 + halo / .27)}" fill="#fffec6"/></g>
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
    <path d="${polvo}" fill="#d4eafa" opacity=".8"/>
    <g transform="translate(${f(x)} ${f(y)}) scale(${(r/100).toFixed(4)})">
      <use href="${orillas}#portal"/>
    </g>
  </g>`;
}

// La lámina de TV y la montaña usan el mismo SVG, incluidos los gradientes.
export function horizonteIncursion() {
  return {
    cielo:cielo(960,540,100,0,true,0),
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
    <g transform="translate(${f(torreX)} ${f(torreY)}) scale(${escala.toFixed(4)})">${baxter(trenK && f((via-torreY)/escala), escala)}</g>
    <g transform="translate(${f(castilloX)} ${f(castilloY)}) scale(${castilloK.toFixed(4)})">${latveria()}</g>
  </g>`;
  const tren=media.querySelector('.via-ferrea');
  if (tren) tren.insertAdjacentHTML('beforebegin',limites);
  else media.insertAdjacentHTML('beforeend',limites);
}

export function prepararIncursion(host, boton, mostrar, plano) {
  let enCurso=false;
  try { enCurso = localStorage.getItem(CLAVE)==='1'; } catch { /* Esta sesión. */ }
  const aplicar=()=>{
    host.toggleAttribute('data-incursion',enCurso);
    host.closest('.escena')?.toggleAttribute('data-cielo-incursion',enCurso);
    boton.setAttribute('aria-pressed',String(enCurso));
    boton.querySelector('b').textContent=enCurso?'Volver al valle habitual':'Activar Doomsday';
    pintar(host,plano);
    window.dispatchEvent(new Event('libro:incursion')); // el valle en 3D la lleva a su manera (paisaje-3d.js)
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

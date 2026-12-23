// La torre de cantos de río (493): una piedra por compra, apilada en la losa de la orilla. Los cantos son ocho piedras del valle en 3D, sueltas en
// una tira (`foto-cantos.webp`), y las mismas ocho con su veta de oro para las compras extra. Galería, taller, portada y tele comparten la posición
// de cada una. Los únicos identificadores en el SVG son locales a la ilustración.
const n = x => +x.toFixed(2);
const luz = (x,y,r) => `M${x} ${y-r}q.5 ${r} ${r} ${r}q-${r} 0-${r} ${r}q0-${r}-${r}-${r}q${r} 0 ${r}-${r}Z`;

// Cada fila se asienta sobre la anterior. En los bordes quedan grupos más
// bajos, con hueco libre para el pescador. Se calcula con el libro entero,
// incluso al ver únicamente el principio en el taller de construcción.
export function colocarCantos(lista) {
  const total=lista.length;
  if (!total) return [];
  const centros=total<8?[130]:total<14?[79,179]:total<32?[54,127,200]:[44,99,154,209];
  const m=centros.length;
  const niveles=m===1?[total]:m===2?[Math.floor(total*.39),0]
    :m===3?[Math.round(total*.31),0,Math.round(total*.24)]
    :[Math.round(total*.215),0,Math.round(total*.26),Math.round(total*.19)];
  if (m>1) niveles[1]=total-niveles.reduce((a,b)=>a+b,0);
  const cima=Math.max(...niveles);
  const ancho=[0,143,96,72,53][m];
  const columna=niveles.map(()=>[]);
  const fila=[];
  for(let nivel=0;nivel<cima;nivel++) {
    niveles.forEach((cuantas,j)=>{
      if (nivel>=cuantas) return;
      const i=fila.length;
      const peso=.65+.34*lista[i].tam+.16*Math.sin(i*4.41)+.065*Math.cos(2.21*i);
      const pieza={i,peso,nivel};
      columna[j].push(pieza);
      fila.push(pieza);
    });
  }
  // La altura sale del espesor real acumulado de cada columna. Hay un
  // pequeño solape en el apoyo para que no se filtre cielo bajo el canto.
  const pesoMax=Math.max(...columna.map(c=>c.reduce((s,p)=>s+p.peso,0)));
  const paso=Math.min(48,181/pesoMax,ancho*.43);
  const sitios=[];
  for (const [j,grupo] of columna.entries()) {
    let base=m===1?225:[224,230,225,229][j];
    for (const {i,nivel,peso} of grupo) {
      const fraccion=nivel/Math.max(3,grupo.length-1);
      const w=ancho*(.52+.47*lista[i].tam)*(1-.18*fraccion);
      const espacio=(ancho-w)/2;
      const x=centros[j]+espacio*(.6*Math.sin(nivel*1.19+j*5)+.31*Math.sin(i*3.7));
      const altura=paso*peso;
      const giro=+(Math.sin(i*4.1+1.56*j)*4.7).toFixed(1);
      sitios.push({i,base:!nivel,x:n(x),y:n(base-altura/2),w:n(w),h:n(altura*1.19),giro,apoyo:nivel+1<grupo.length});
      base-=altura;
    }
  }
  return sitios.sort((a,b)=>a.i-b.i);
}

// Dónde queda cada canto en su celda de 272 × 192 (izquierda, arriba, derecha, abajo): lo escribe `valle3d/fotos.py`.
const CELDA = [272,192];
const CAJAS = [[10,19,262,173],[7,31,257,165],[13,13,257,179],[20,24,254,170],[24,17,246,176],[23,31,243,164],[28,6,249,186],[19,23,253,172]];
// Vecinas nunca iguales, y con los tonos fríos repartidos entre los cálidos.
const ORDEN = [0,3,7,2,1,4,0,5,3,6,7,1,2,5,4,3,0,7,6,1,5,2,4];
const canto = i => ORDEN[i%ORDEN.length];
const tira = () => {
  const url = new URL('./foto-cantos.webp',import.meta.url);
  return url.pathname+new URL(import.meta.url).search;
};
/** Los cantos que hacen falta, cada uno en una caja de 100 × 40. */
function definiciones(lista,id) {
  const usados = new Map();
  lista.forEach((p,i)=>{ usados.set(canto(i)+'',0); if (p.extra) usados.set(canto(i)+'v',1); });
  return '<defs>'+[...usados].map(([k,veta])=>{
    const c=parseInt(k,10), [a,b,x,y]=CAJAS[c];
    return `<symbol id="${id}${k}" viewBox="${a+c*CELDA[0]} ${b+veta*CELDA[1]} ${x-a} ${y-b}" preserveAspectRatio="none"><image href="${tira()}" width="${8*CELDA[0]}" height="${2*CELDA[1]}"/></symbol>`;
  }).join('')+`<radialGradient id="${id}sombra"><stop stop-color="#1d2b33" stop-opacity=".62"/><stop offset=".62" stop-color="#1d2b33" stop-opacity=".3"/><stop offset="1" stop-color="#1d2b33" stop-opacity="0"/></radialGradient></defs>`;
}
const CAJA = 'x="-50" y="-20" width="100" height="40"';
function sitio({x,y,w,h,giro}) {
  return `translate(${x} ${y}) rotate(${giro}) scale(${n(w/100)} ${n(h/40)})`;
}

function piedra(p,lugar,id,sel,taller) {
  const i=p.i, nivel=Math.min(3,1+Math.floor(3*(p.nExtra??1)/p.n));
  const veta=p.extra?` class="hm-veta hm-v${nivel}" opacity="${[0,.6,.8,1][nivel]}"`:'';
  // Debajo va la sombra que deja sobre la de abajo; la veta dorada se enciende más cuantas más compras de esa piedra fueron extra. El toque va en un
  // óvalo del tamaño del canto: el de la imagen sería un rectángulo.
  const cuerpo=`<ellipse class="rio-apoyo" cy="${lugar.base?17:15}" rx="${lugar.base?58:47}" ry="${lugar.base?9:12}" fill="url(#${id}sombra)"/>
    ${p.extra?`<use href="#${id}${canto(i)}" ${CAJA}/>`:''}<use href="#${id}${canto(i)}${p.extra?'v':''}" ${CAJA}${veta}/>`
    +`<ellipse class="${taller?'rio-toque':`pieza h-piedra${p.extra?' hp-extra':''}${i===sel?' sel':''}" data-i="${i}`}" rx="50" ry="20" fill="transparent"/>`;
  return `<g class="rio-canto" transform="${sitio(lugar)}">${taller?`<g>${cuerpo}</g>`:cuerpo}</g>`;
}

// La selección se pinta al final. No intercepta la pulsación de la vecina.
export function marcaPiedra(sitios,sel) {
  const lugar=sitios[sel];
  if (!lugar) return '';
  const {x,y,h}=lugar, aro='M-52-2C-51-15-28-23-2-23S50-16 52-2C53 14 28 23 1 23S-52 15-52-2Z';
  return `<g transform="${sitio(lugar)}">
      <path fill="none" stroke="#5b2a12" stroke-width="5" opacity=".55" vector-effect="non-scaling-stroke" d="${aro}"/>
      <path fill="none" stroke="#ffc55a" stroke-width="2.6" vector-effect="non-scaling-stroke" d="${aro}"/>
    </g>
    <path transform="translate(${x} ${n(y-h*.5-7)})" stroke="#a64229" stroke-width="1" fill="#fff6c4" d="${luz(0,0,7)}"/>`;
}

export function destelloRio(lugar) {
  return lugar?`<path class="dv-brote" fill="#fffad1" stroke="#df7435" stroke-width="1.4" d="${luz(lugar.x,n(lugar.y-lugar.h*.5-9),9)}"/>`:'';
}
// Los reflejos del sol en el agua de la foto, delante de la losa.
const REFLEJOS = 'M34 384h26m-14 7h20M462 424h34m-22 8h18m26-13h22M446 452h40m10 8h26M566 436h30m-44 26h34M22 372h20m4 38h17';
/** Las piedras en las medidas de la lámina (640 × 480), sobre la losa. */
export function remanso(lista,{sel=null,sitios=colocarCantos(lista),tele=false,taller=false}={}) {
  const id=taller?'dv-rio-':tele?'tv-rio-':'h-rio-';
  return definiciones(lista,id)
    +`<path class="rio-boya" pointer-events="none" fill="none" stroke="#fffbe6" stroke-width="2" stroke-linecap="round" d="${REFLEJOS}"/>`
    +`<g class="rio-torre" transform="translate(98 98.5) scale(1.32)">${lista.map((p,i)=>piedra(p,sitios[i],id,sel,taller)).join('')}`
    +`<g pointer-events="none" class="rio-marca">${marcaPiedra(sitios,sel)}</g></g>`;
}

/** La primera y la última piedra reales, para sus dos accesos. */
export function cantoSuelto(p) {
  const c=canto(p.i), [a,b,x,y]=CAJAS[c], v=p.extra?1:0;
  return `<svg class="foto foto-gal-piedras ex-canto" viewBox="0 0 96 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <ellipse cx="48" cy="57" rx="37" ry="6.5" fill="#1d2b33" opacity=".36"/>
    <svg x="14" y="16" width="68" height="42" viewBox="${a+c*CELDA[0]} ${b+v*CELDA[1]} ${x-a} ${y-b}"><image href="${tira()}" width="${8*CELDA[0]}" height="${2*CELDA[1]}"/></svg>
  </svg>`;
}

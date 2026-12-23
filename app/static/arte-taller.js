// Los talleres de la galería (493): las mismas escenas de las láminas, en las medidas de la lámina (640 × 480), con lo que se arma en cada uno
// dibujado encima. La foto la pone la clase del `<svg>` (`galeria-viva.js`); aquí solo van los datos, sin cifras. Los controles describen la
// misma escena en HTML.
import { cabeza, clave, destello, hiloDeSemanas, MES_C, NOTAS, tejido, TELA } from './arte-historia.js';
import { remanso } from './arte-piedras.js';

const serie = (n, f) => Array.from({length:n}, (_, i) => f(i)).join('');
const fija = x => +x.toFixed(2);
/** Una imagen de la app con la versión de este módulo. @param {string} nombre */
export const imagen = nombre => { const u = new URL(`./${nombre}.webp`,import.meta.url); return u.pathname+new URL(import.meta.url).search; };

// ── El árbol de las estaciones ──
// La copa se ramifica con los meses de compra. Cada mes conserva sus propios frutos, aun si hay años sin actividad o cambia la estación.
export const ESTACIONES = ['flor','lluvia','viento','diciembre'];
const RAMAS = [[-58,-88,40],[52,-94,42],[-8,-116,45],[27,-136,38],[-42,-130,36],[2,-160,33],[84,-78,27],[-90,-72,27]];
/** Una celda de `foto-gal-arbol.webp` puesta en su sitio. */
const parte = (x, y, an, al, [cx,cy,ca,cl]) => `<svg x="${fija(x)}" y="${fija(y)}" width="${fija(an)}" height="${fija(al)}" viewBox="${cx} ${cy} ${ca} ${cl}" preserveAspectRatio="none"><image href="${imagen('foto-gal-arbol')}" width="1264" height="736"/></svg>`;
export function arbol(mes, estacion, progreso, actividad) {
  const e = ESTACIONES.indexOf(estacion)*300;
  const copa = RAMAS.slice(0,Math.min(RAMAS.length, 2+Math.ceil(actividad*6)));
  const escala = fija(1.66*(.48+.52*Math.sqrt(progreso))), frutos = Math.min(12,mes.nExtras);
  return `<ellipse cx="206" cy="440" rx="${fija(76*escala)}" ry="${fija(9*escala)}" fill="#0d2430" opacity=".3"/>
    <g transform="translate(206 436) scale(${escala})">
      ${parte(-66.8,-110,124,125,[e,216,300,300])}
      ${copa.slice().sort((a,b)=>a[1]-b[1]).map(([x,y,r])=>parte(x-1.16*r,y-.86*r,2.32*r,1.67*r,[e,0,300,216])).join('')}
      <g class="dv-brote">${serie(frutos,i=>{
        const [x,y,r]=copa[i%copa.length], vuelta=Math.floor(i/copa.length);
        return parte(x-8+(i*13%5-2)*r*.17+vuelta*9,y-4+(i*7%4)*r*.13-vuelta*15,15,17,[1200,0,64,72]);
      })}</g>
    </g>
    <ellipse cx="528" cy="444" rx="50" ry="6.5" fill="#0d2430" opacity=".34"/>
    ${parte(474,288,108,158,[e,516,150,220])}`;
}

// ── Un cielo propio ──
/** Los trazos del cielo, para el SVG y para la foto que se guarda: `d` con su relleno o su línea. */
export function trazosDelCielo(puntos, unidos) {
  // Cuatro tintas agrupan el cielo en cuatro trazos, también con años
  // y años de estrellas. El mapa de toque se mantiene fuera del DOM.
  const fondo = ['','','',''];
  for (const [x,y,m] of puntos) { const g = Math.round(m*3); fondo[g] += destello(x,y,3.4+g*1.7,.7+g*.2); }
  const seleccion = [...new Set(unidos)].map(i=>puntos[i]);
  return {
    linea: unidos.map(i=>puntos[i].slice(0,2).join(',')).join(' '),
    formas: [...fondo.map((d,j)=>({ d, color:'#e8f1ff', luz:.55+j*.15, lejos:true })),
      { d:seleccion.map(([x,y])=>destello(x,y,14,2.4)).join(''), color:'#ffd587', luz:1 },
      { d:seleccion.map(([x,y])=>destello(x,y,7,1.4)).join(''), color:'#ffffff', luz:1 }].filter(t=>t.d),
  };
}
const trazo = formas => formas.map(t=>`<path fill="${t.color}" opacity="${t.luz}" d="${t.d}"/>`).join('');
/** `con`: la foto dentro del dibujo, para la pantalla grande, que acerca un trozo. */
export function cielo(puntos, unidos, cursor, con = false) {
  const { linea, formas } = trazosDelCielo(puntos,unidos), [x,y] = puntos[cursor];
  return `${con?`<image href="${imagen('foto-gal-cielo')}" width="640" height="480"/>`:''}
    <polyline points="${linea}" fill="none" stroke="#c9b4ff" opacity=".34" stroke-linejoin="round" stroke-linecap="round" stroke-width="8"/>
    <polyline class="dv-hebra" points="${linea}" fill="none" stroke="#ffdf90" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.4" pathLength="100"/>
    <g class="dv-estrellas">${trazo(formas.filter(t=>t.lejos))}</g>${trazo(formas.filter(t=>!t.lejos))}
    <g class="dv-brote"><circle cx="${x}" cy="${y}" r="17" stroke="#ffdd89" stroke-width="2.4" fill="none"/><circle cx="${x}" cy="${y}" r="3" fill="white"/></g>`;
}
/** El cielo de quien lo dibujó, como foto: sin fechas ni cifras, solo la escena, sus estrellas y su trazo. */
export async function fotoDelCielo(puntos, unidos) {
  const escena = await createImageBitmap(await (await fetch(imagen('foto-gal-cielo'))).blob());
  const lienzo = document.createElement('canvas'), k = 2.5;
  lienzo.width = 640*k; lienzo.height = 480*k;
  const c = /** @type {CanvasRenderingContext2D} */ (lienzo.getContext('2d',{ alpha:false }));
  c.imageSmoothingQuality = 'high';
  c.drawImage(escena,0,0,lienzo.width,lienzo.height);
  c.scale(k,k);
  const { formas } = trazosDelCielo(puntos,unidos), linea = new Path2D();
  unidos.forEach((i,j)=>linea[j?'lineTo':'moveTo'](puntos[i][0],puntos[i][1]));
  c.lineJoin = c.lineCap = 'round';
  for (const [color,ancho,luz] of /** @type {[string, number, number][]} */ ([['#c9b4ff',8,.34],['#ffdf90',2.4,1]])) {
    c.strokeStyle = color; c.lineWidth = ancho; c.globalAlpha = luz;
    c.stroke(linea);
  }
  for (const t of formas) { c.globalAlpha = t.luz; c.fillStyle = t.color; c.fill(new Path2D(t.d)); }
  return new Promise(listo=>lienzo.toBlob(listo,'image/jpeg',.9));
}

// ── La torre del río ──
export function piedras(lista, sitios) {
  return remanso(lista,{sitios,taller:true});
}

// ── El hilo dorado ──
// La misma tela de la manta, de cerca: cinco hileras de nueve semanas.
const cols = 9, filas = 5, CW = TELA.an/cols, CH = TELA.al/filas;
function origenTelar(total, foco) {
  return Math.max(0,Math.min(Math.floor(foco/cols)-2,Math.ceil(total/cols)-filas))*cols;
}
export function semanaEnTelar(total, foco, {x,y}) {
  const col=Math.floor((x-TELA.x)/CW),fila=Math.floor((y-TELA.y)/CH);
  const indice = origenTelar(total,foco)+fila*cols+col;
  return col>=0 && col<cols && fila>=0 && fila<filas && indice<total ? indice : -1;
}
export function telar(celdas, inicio, fin, foco) {
  const base = origenTelar(celdas.length,foco), vistas = celdas.slice(base,base+cols*filas);
  const tela = vistas.map((w,i)=>({ w, i, x:TELA.x+(i%cols)*CW, y:TELA.y+Math.floor(i/cols)*CH, wc:CW, ch:CH }));
  // La racha elegida, a plena luz y con su hilo; lo demás, en sombra.
  const a = Math.max(0,inicio-base), b = Math.min(vistas.length-1,fin-base), racha = { a, b, tipo:'racha' };
  const tramos = [{ a:0, b:a-1, tipo:'fuera' }, racha, { a:b+1, b:vistas.length-1, tipo:'fuera' }];
  const hilo = inicio>=0 && b>=0 && a<vistas.length ? hiloDeSemanas(tela.map(c=>({ x:c.x, y:c.y, w:c.wc, h:c.ch })),tramos,racha) : '';
  return tejido(tela,foco-base).replace('<g class="ha-telar">',`<g class="dv-hilo">${hilo.replace('hv-trazo','dv-hebra').replace('pathLength="1"','')}</g><g class="ha-telar">`)
    .replaceAll('"h-a-','"dv-a-');
}

// ── Entre dos muelles ──
// Un frasco grande y uno delgado en cada muelle: dónde está cada uno en la foto y qué tan ancho es por dentro.
const FRASCOS = [[92,43],[184,22],[456,43],[548,22]], FONDO = 354, LLENO = 212, OJO = 738;
const TABLAS = [125.5,514.5];
/** El borde del frasco a la altura `y`: por debajo de los ojos se ve hundido; por encima, alzado. */
const borde = (r,y) => fija(r*(y-240)/OJO);
export function corte(a, b, modo) {
  const techo = modo===2 ? Math.max(1,a.saldoFin,b.saldoFin) : Math.max(1,a.comprados,b.comprados,a.vendidos,b.vendidos);
  /** Lo que lleva un frasco entre dos alturas, contadas desde su fondo. */
  const liquido = (r,de,hasta,tinta) => {
    if (hasta-de<=0) return '';
    const y0 = -de, y1 = -hasta, e0 = borde(r,FONDO+y0), e1 = borde(r,FONDO+y1);
    return `<path fill="url(#dv-${tinta})" d="M${-r} ${fija(y0)}A${r} ${Math.abs(e0)} 0 0 ${e0>0?0:1} ${r} ${fija(y0)}V${fija(y1)}A${r} ${Math.abs(e1)} 0 0 ${e1>0?1:0} ${-r} ${fija(y1)}Z"/>`
      +(e1>0?`<ellipse cy="${fija(y1)}" rx="${r}" ry="${e1}" fill="url(#dv-${tinta}-luz)"/>`:'');
  };
  const frasco = ([x,r],partes,apagado) => `<g transform="translate(${x} ${FONDO})">
      <g class="dv-columna"${apagado?' opacity=".42"':''}>${partes.map(([de,hasta,tinta])=>liquido(r,de,hasta,tinta)).join('')}</g>
      <rect x="${-r-3}" y="-236" width="${2*r+6}" height="236" fill="url(#dv-vidrio)"/>
      <path fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" d="M${-r-3}-236V0M${r+3}-236V0"/>
      <path fill="none" stroke="#fff" stroke-opacity=".7" stroke-linecap="round" stroke-width="1.6" d="${serie(4,i=>`M${r-1} ${fija(-LLENO*(i+1)/4)}h${i%2?-9:-6}`)}"/>
    </g>`;
  const muelle = (s,i) => {
    const alto = v=>LLENO*Math.max(0,v)/techo, normal = alto(s.comprados-s.satsExtra), extra = alto(s.satsExtra);
    return frasco(FRASCOS[2*i],modo===2?[[0,alto(s.saldoFin),'agua']]:[[0,normal,'agua'],[normal,normal+extra,'miel']],modo===1)
      +frasco(FRASCOS[2*i+1],modo===2?[]:[[0,alto(s.vendidos),'coral']],false)
      +`<text class="dv-tabla" x="${TABLAS[i]}" y="408.5" text-anchor="middle">${s.mes?`${MES_C[+s.mes.slice(5)-1]} ${s.mes.slice(0,4)}`:'inicio'}</text>`;
  };
  const tinta = (id,...c) => `<linearGradient id="dv-${id}">${c.map((v,i)=>`<stop offset="${[0,.24,.6,1][i]}" stop-color="${v}"/>`).join('')}</linearGradient>`;
  return `<defs>${tinta('agua','#1c7f7c','#5fd6bd','#36ad9f','#14666b')}${tinta('agua-luz','#8df0dc','#bff9ea','#8df0dc','#5fd0c0')}
    ${tinta('miel','#c9781f','#ffd768','#f3ab3a','#b0621a')}${tinta('miel-luz','#ffe39a','#fff3c4','#ffe39a','#f3c05c')}
    ${tinta('coral','#a8443c','#ff9d89','#e06a5c','#8c342f')}${tinta('coral-luz','#ffb7a6','#ffd6ca','#ffb7a6','#ee8f80')}
    <linearGradient id="dv-vidrio">${[[0,.34],[.07,.08],[.15,.42],[.24,.42],[.27,.04],[.8,0],[.93,.22],[1,.05]].map(([o,v])=>`<stop offset="${o}" stop-color="#fff" stop-opacity="${v}"/>`).join('')}</linearGradient></defs>
    ${muelle(a,0)}${muelle(b,1)}`;
}

// ── Eco del valle ──
// Cada columna es una figura de la partitura, no una compra individual.
// Las dos melodías comparten escala musical y conservan unidades distintas: el precio, en la pauta de arriba; los sats, en la de abajo.
const VOCES = { precio:{ yc:128, tinta:'#b45d0b', dice:'Precio de BTC' }, sats:{ yc:310, tinta:'#0f766f', dice:'Sats' } };
export function campanas(fragmento, modo) {
  const n = fragmento.length, x0 = 166, ancho = 238, paso = Math.min(38,ancho/n), x = i => fija(x0+ancho/2+(i-(n-1)/2)*paso);
  const voz = cual => {
    const { yc, tinta, dice } = VOCES[cual], y = p => fija(yc-(p-6)*8), pts = fragmento.map((nota,i)=>[x(i),y(nota[cual]),nota[cual]]);
    return `<g opacity="${modo===cual || modo==='eco'?1:.3}">
      <path class="hp-linea" d="${[2,4,6,8,10].map(p=>`M104 ${y(p)}H412`).join('')}"/><path class="hp-barra" d="M104 ${y(10)}V${y(2)}M412 ${y(10)}V${y(2)}"/>${clave(110,yc,7.4)}
      <text class="dv-voz" x="104" y="${yc-66}" fill="${tinta}">${dice}</text>
      <polyline points="${pts.map(p=>p.slice(0,2).join(',')).join(' ')}" fill="none" stroke="${tinta}" stroke-opacity=".3" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      ${pts.map(([a,b,p],i)=>`<g data-voz="${cual}" data-nota="${i}">
        <circle class="dv-halo" cx="${a}" cy="${b}" r="13" fill="${tinta}"/>
        <path stroke="${tinta}" stroke-width="1.6" d="M${fija(a+(p>=6?-6:6))} ${b}v${p>=6?31:-31}${p<=0||p>=12?`M${a-11} ${b}h22`:''}"/>
        <path fill="${tinta}" d="${cabeza(a,b,7,5)}"/>
      </g>`).join('')}</g>`;
  };
  return `${voz('precio')}${voz('sats')}${NOTAS}`;
}

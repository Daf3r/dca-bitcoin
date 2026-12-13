// Ilustraciones de la galería. Un solo campo de 360 × 224, sin textos
// del libro en el SVG. Los controles describen la misma escena en HTML.
import { osoGaleria } from './arte-historia.js';

const serie = (n, f) => Array.from({length:n}, (_, i) => f(i)).join('');
const fija = x => +x.toFixed(2);
const brillo = (x, y, r) => `M${x} ${y-r}q0 ${r} ${r} ${r}q-${r} 0-${r} ${r}q0-${r}-${r}-${r}q${r} 0 ${r}-${r}Z`;
const oso = (tipo, x, y, w) => osoGaleria(tipo).replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${w*130/164}" `);
const gradiente = (id, a, b) => `<linearGradient id="dv-${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const cielos = [
  ['#437fa4','#f6dba6','#799aa1','#476779','#214258','#dae9d9'],
  ['#3889a1','#ffdf9c','#85ac97','#337571','#184950','#8cb853'],
  ['#338eaf','#ffe5a2','#70a19c','#296768','#123e48','#5f9a55'],
  ['#b96765','#ffce7d','#b47b60','#83574a','#523543','#b56834'],
  ['#111634','#424686','#554d89','#293362','#101e40','#19385b'],
  ['#187989','#ffdb8a','#6da19a','#306968','#12394a','#257a85'],
];
function horizonte(tono, rio = false) {
  const [a,b,c,d,e,f] = cielos[tono], noche = tono === 4;
  const bosque = (y, n, h) => serie(n,i=>{
    const x = Math.floor(360*i/n), t = 4+(i*17 % h), z = Math.round(y+Math.sin(i/5)*4);
    return `M${x} ${z}l5-${t} 5 ${t}Z`;
  });
  return `<defs>${gradiente('cielo',a,b)}${gradiente('agua',f,e)}
    <radialGradient id="dv-aura"><stop stop-color="#fffcd7" stop-opacity=".7"/><stop offset="1" stop-color="#ffda8a" stop-opacity="0"/></radialGradient></defs>
    <path fill="url(#dv-cielo)" d="M0 0H360V184H0Z"/>
    ${noche ? '<path d="M290 14a17 17 0 1 0 18 24q-23 3-18-24" fill="#fff3b0"/>' :
      `<circle cx="286" cy="61" r="80" fill="url(#dv-aura)"/><circle cx="286" cy="61" r="22" fill="#fff5bf"/>
      <path class="dv-nube" fill="#fff7da" opacity=".57" d="M-10 53q24-3 39 0c7-16 24-19 33-7 14-4 15 6 20 6l32 4H-10M238 76q14-4 33-3c9-8 15-10 26-4 5-12 27-14 31 1l42 5Z"/>
      <path fill="none" stroke="${d}" stroke-width="1.6" stroke-linecap="round" d="M88 37q4-2 7 3 2-5 7-5m7-9q3-2 5 2 2-4 5-3M80 28q3-1 4 2 2-4 5-4"/>`}
    <g transform="translate(0 ${noche ? 55 : 0})">
      <path fill="${c}" d="M0 99 26 77 44 82 59 66 97 105 140 80 215 124 263 84 277 92 315 61 360 95V211H0Z"/>
      <path fill="${d}" d="M0 109 42 88 54 95 79 74 119 123 144 113 182 146 246 98 268 114 315 61 292 105 321 93 360 120V203H0Z"/>
      <path fill="#fff4d5" opacity="${noche ? .25 : .83}" d="m59 66-15 16 12-5 4 5 3-6 15 10ZM79 74 66 86l9-4 4 6 3-4 10 6ZM315 61 287 84l17-6 3 4 8-13 18 6Z"/>
      <path fill="${e}" opacity=".5" d="M0 96q65 13 100 31l122 27 68-28q42-10 70-28v98H0Z"/>
      <g fill="${e}"><path d="${bosque(148,56,24)}"/><path d="M0 137q111 16 211 9l149-8v81H0Z"/></g>
      <path fill="url(#dv-agua)" d="M0 147H360V224H0Z"/>
      <path class="dv-ondas" stroke="#ffebb8" opacity=".45" stroke-linecap="round" stroke-width="2" d="M262 149h41m-28 4h36m-48 4h33m9 0h6m-34 5h21m-26 4h11m-20 6h39M44 150h34m-24 6h26m-64 6h17m60 2h11"/>
    </g>
    ${rio ? '' : `<path fill="${f}" d="M0 165q66 13 144 5t216 13v41H0Z"/><path fill="${e}" opacity=".56" d="M0 190q134-23 202 5t158-4v33H0Z"/>`}`;
}

// La copa se ramifica con los meses de compra. Cada mes conserva sus
// propios frutos, aun si hay años sin actividad o cambia la estación.
export function arbol(mes, progreso, actividad) {
  const estacion = Math.floor((+mes.mes.slice(-2)%12)/3);
  const [sombra, luz, hoja] = [
    ['#437879','#83b1a9','#f6f5de'], ['#9a5449','#f18a83','#ffd2a6'],
    ['#226449','#52954a','#bbd359'], ['#9c392b','#e66630','#ffc053'],
  ][estacion];
  const ramas = [[-66,-82,37],[-28,-99,39],[49,-88,47],[18,-126,39],[-37,-124,31],[0,-144,29],[75,-70,24],[-85,-66,24]];
  const copa = ramas.slice(0,Math.min(ramas.length, 2+Math.ceil(actividad*6)));
  const escala = fija(.48 + .52*Math.sqrt(progreso));
  const altura = 176;
  const frutos = Math.min(12,mes.nExtras);
  return horizonte(estacion) + `<ellipse cx="169" cy="182" rx="86" ry="7" fill="#092738" opacity=".25"/>
    <g transform="translate(166 ${altura}) scale(${escala})">
      ${copa.map(([x,y,r])=>`<circle fill="${sombra}" cx="${x}" cy="${y}" r="${r}"/>`).join('')}
      <path fill="#58372e" d="M-37 6Q-2-4-18-48L-68-82-16-59-28-104-6-63 11-138 11-76 65-95 13-54Q2-4 39 6L8 1 1 10-12 1Z"/>
      <path fill="#aa6540" d="M-17 3Q1-12-10-51L-53-77-5-54-7-75 0-59 38-77 6-51Q-4-14 11 0L0-6Z"/>
      <path fill="${luz}" d="${copa.map(([x,y,r])=>`M${x-r} ${y}q0-${r} ${r}-${r}t${r} ${r}q-10 ${r-11}-${r} 8-18 14-${r}-8Z`).join('')}"/>
      <g fill="${hoja}">${copa.map(([x,y,r])=>`<path d="M${x-9} ${y-r+3}q29-12 ${r+9} ${r-3}l-13-7-5 6-9-14-14 2Z"/>`).join('')}
      <path d="${serie(copa.length*6,i=>{
        const [x,y,r]=copa[i%copa.length];
        return `M${x+Math.round(Math.sin(i*8)*r*.69)} ${y-i*17%r+5}q6-6 10-4-3 7-10 4Z`;
      })}"/></g>
      <g class="dv-brote">${serie(frutos,i=>{
        const [x,y]=copa[i%copa.length];
        return `<g transform="translate(${x-8+i*13%28} ${y+6-18*Math.floor(i/copa.length)})"><path stroke="#61362b" stroke-width="2" d="M0 0q1-6 4-8"/><circle cy="3" r="6" stroke="#a05826" stroke-width="1.5" fill="#ffb932"/><circle cx="2" cy="1" r="2" fill="#fff8ae"/></g>`;
      })}</g>
    </g>
    <path fill="${hoja}" d="${serie(19,i=>`M${i*59%354} ${188+(i*43%33)}q5-5 8-1l-5 2Z`)}"/>
    ${oso('tronco',226,139,96)}`;
}

export function cielo(puntos, unidos, cursor, postal = false) {
  const seleccion = new Set(unidos);
  const linea = unidos.map(i=>puntos[i].slice(0,2).join(',')).join(' ');
  // Cuatro tintas agrupan el cielo en cuatro trazos, también con años
  // y años de estrellas. El mapa de toque se mantiene fuera del DOM.
  const fondo = ['','','',''];
  for (const [x,y,m] of puntos) {
    const radio = Math.round(m*3);
    fondo[radio] += brillo(x,y,radio+2);
  }
  const [x,y] = puntos[cursor];
  return horizonte(4,true) + `<path fill="none" stroke="#9ddfec" opacity=".18" stroke-width="18" d="M-20 48Q112 96 176 87T380 26"/>
    <path class="dv-estrellas" fill="#fff" opacity=".45" d="${serie(120,i=>brillo(i*73%360,(i*i*3+i*17)%144,1))}"/>
    <g fill="#e4faff">${fondo.map((d,j)=>d?`<path opacity="${.55+j*.14}" d="${d}"/>`:'').join('')}</g>
    <polyline points="${linea}" fill="none" stroke="#d8b7fe" opacity=".35" stroke-linejoin="round" stroke-width="5"/>
    <polyline class="dv-hebra" points="${linea}" fill="none" stroke="#ffdf90" stroke-linejoin="round" stroke-width="1.7" pathLength="100"/>
    <path fill="#ffd587" d="${[...seleccion].map(i=>brillo(puntos[i][0],puntos[i][1],8)).join('')}"/>
    <path fill="white" d="${[...seleccion].map(i=>brillo(puntos[i][0],puntos[i][1],4)).join('')}"/>
    ${postal?'':`<g class="dv-brote"><circle cx="${x}" cy="${y}" r="10" stroke="#ffdd89" stroke-width="1.7" fill="none"/><circle cx="${x}" cy="${y}" r="2.2" fill="white"/></g>`}
    <path fill="#0a1630" d="M0 201Q106 210 215 199T360 186V224H0Z"/>
    ${oso('constelacion',256,144,92)}`;
}

export function piedras(lista, cantidad, alto) {
  // Más de diez piedras se reparten en mojones sucesivos a lo largo
  // de la orilla. Así las piedras de un libro grande conservan volumen.
  const grupos = Math.ceil(lista.length/10), altoGrupo = Math.ceil(lista.length/grupos);
  const h = Math.min(26,142/altoGrupo);
  const centro = i=>Math.round(153+(Math.floor(i/altoGrupo)-(grupos-1)/2)*Math.min(109,227/grupos));
  const pie = i=>176-6*(Math.floor(i/altoGrupo)%2);
  const punta = cantidad-1;
  return horizonte(5,true) + `<path fill="#fce7b5" opacity=".7" d="M0 186q43-4 107 0l31 2-47 2-33-2ZM224 198q51-7 142-4l-63 4-23-1-24 3Z"/>
    <ellipse cx="149" cy="196" rx="135" ry="8" fill="#123949" opacity=".65"/>
    <path fill="#334b51" d="M9 190 27 177 133 164 222 168 274 176 300 195 98 196Z"/>
    <path fill="#99afa1" d="m27 177 106-13 89 4 52 8-87 6-52-3Z"/>
    <path fill="#294846" d="M240 213q31-45 120-37v48H0v-23l87 11Z"/>
    ${lista.slice(0,cantidad).map((p,i)=>{
      const nivel = i%altoGrupo;
      const ancho = fija(Math.min(78,120/grupos)*(.74+p.tam*.28)*(1-.45*nivel/altoGrupo));
      const color = p.extra ? ['#a94d33','#f38a47','#ffd691'] : [
        ['#335252','#80aaa2','#cee3c9'],['#7d5546','#c99167','#ffdc99'],['#46566e','#829aaa','#d5e1db'],
      ][i%3];
      return `<g transform="translate(${centro(i)+Math.round(Math.sin(i*5)*3)} ${fija(pie(i)-h*nivel)}) scale(${ancho/60} ${h/24})">
        <g${i===cantidad-1?' class="dv-cae"':''}>
          <path fill="${color[0]}" d="M-59-9Q-46-28-8-27T56-16Q72 0 16 1T-59-9"/>
          <path fill="${color[1]}" d="M-59-9Q-46-28-8-27T56-16Q56-5 8-5T-59-9"/>
          <path fill="${color[2]}" d="M-45-20Q-9-33 37-22L19-23-6-19-20-22Z"/>
          <path stroke="${color[0]}" opacity=".6" stroke-linecap="round" stroke-width="2" d="M-34-12h6m2-3h1m45 4h7"/>
        </g></g>`;
    }).join('')}
    ${alto?`<path class="dv-brote" d="${brillo(centro(punta),Math.round(pie(punta)-16-h*(punta%altoGrupo+1)),11)}" fill="#fff6af"/>`:''}
    ${oso('torre',grupos===4?274:256,grupos===4?149:137,grupos===4?79:94)}`;
}

const cols = 9, filas = 5;
function origenTelar(total, foco) {
  return Math.max(0,Math.min(Math.floor(foco/cols)-2,Math.ceil(total/cols)-filas))*cols;
}
export function semanaEnTelar(total, foco, {x,y}) {
  const col=Math.round((x-46)/28),fila=Math.round((y-51)/29);
  const indice = origenTelar(total,foco)+fila*cols+col;
  return col>=0 && col<cols && fila>=0 && fila<filas && indice<total ? indice : -1;
}
export function telar(celdas, inicio, fin, foco) {
  const ancho = cols*filas, base = origenTelar(celdas.length,foco);
  const punto = i=>[46+((i-base)%cols)*28,51+Math.floor((i-base)/cols)*29];
  const hilo = [];
  const tejido = celdas.slice(base,base+ancho).map((s,i)=>{
    const [x,y] = punto(base+i), elegida = base+i>=inicio && base+i<=fin;
    const color = ['#27394e','#6685a3','#597baa','#425293','#2c3675'][s.tono];
    if (elegida) hilo.push([x,y]);
    return `<g transform="translate(${x} ${y})">
      <rect x="-13" y="-13" width="26" height="26" rx="3" fill="${color}"/>
      ${s.n ? `<path fill="${elegida?'#ffc570':'#99c3d1'}" d="M0-11 11 0 0 11-11 0Z"/>
         <path fill="${s.extra?'#c24a3f':color}" d="M0-6 6 0 0 6-6 0Z"/>
         <path fill="none" stroke="#e2e4ca" stroke-width="1.6" d="M-10-5v-5h5M10 5v5H5"/>` :
         '<path stroke="#6b839b" d="M-6 0H6"/>'}
      ${base+i===foco?'<rect x="-13" y="-13" width="26" height="26" rx="4" fill="none" stroke="#fff9d3" stroke-width="2.6"/>':''}
    </g>`;
  }).join('');
  const [x,y] = punto(foco);
  return `<defs>${gradiente('noche','#253b65','#11182d')}</defs>
    <rect width="360" height="224" fill="url(#dv-noche)"/>
    <path fill="#4a6385" opacity=".46" d="M0 140 49 112 120 158 245 123 305 65 360 103V224H0Z"/>
    <g stroke-linecap="round"><path stroke="#c5b9a6" stroke-width="2" d="${serie(49,i=>`M${38+i*5} 18V${208-i%3*3}`)}"/>
    <path stroke="#653832" stroke-width="12" d="M16 22H302M16 193H302"/>
    <path stroke="#c07a50" stroke-width="8" d="M16 19H302M16 190H302"/>
    <path stroke="#ffc16d" stroke-width="2" d="M20 17H295M20 188H295"/></g>
    <path fill="#192343" stroke="#d1a576" stroke-width="2" d="M28 24H288V186H28Z"/>
    <path stroke="#ffc380" fill="none" stroke-width="4" stroke-dasharray="2 4" d="M30 30H286M30 182H286"/>${tejido}
    <path class="dv-hebra" fill="none" stroke="#fff2a1" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 4" d="${hilo.map(([a,b],i)=>`${!i||a===46?'M':'L'}${a} ${b}`).join('')}"/>
    <path stroke="#ffd27c" stroke-width="1.6" fill="none" d="M${x} ${y}q26 38 55 19T306 168"/>
    ${oso('manta',262,127,101)}`;
}

export function corte(a, b, modo) {
  const techo = modo===2 ? Math.max(1,a.saldoFin,b.saldoFin) : Math.max(1,a.comprados,b.comprados,a.vendidos,b.vendidos);
  const muestra = (s,x) => {
    const base = fija(99*(modo===2?Math.max(0,s.saldoFin):s.comprados-s.satsExtra)/techo);
    const extra = modo===2?0:fija(99*s.satsExtra/techo), salida = modo===2?0:fija(99*s.vendidos/techo);
    const w = modo===2?116:73;
    return `<g transform="translate(${x} 204)">
      <rect width="134" height="112" y="-112" rx="9" fill="#0c2231" opacity=".8"/>
      <path d="M10-32H124M10-57H124M10-82H124" stroke="#bbd1c4" stroke-dasharray="2 4" opacity=".32"/>
      <g class="dv-columna"><g opacity="${modo===1?.4:1}">
        <rect x="9" y="${-6-base}" width="${w}" height="${base}" fill="url(#dv-mineral)"/>
        <rect x="9" y="${-6-base-extra}" width="${w}" height="${extra}" fill="url(#dv-cobre)"/>
        </g><rect x="90" y="${-6-salida}" width="35" height="${salida}" fill="url(#dv-arcilla)"/>
        ${(base||extra)?`<rect x="9" width="${w}" y="${-6-base-extra}" height="${base+extra}" fill="url(#dv-vetas)"/>`:''}
      </g>
      <path stroke="#ffedc0" stroke-width="1.5" d="M8-6H126"/>
    </g>`;
  };
  return horizonte(3) + `<defs>
    ${gradiente('mineral','#8cebd0','#278782')}${gradiente('cobre','#ffe286','#e89145')}${gradiente('arcilla','#ffa494','#b34e53')}
    <pattern id="dv-vetas" width="78" height="16" patternUnits="userSpaceOnUse"><path fill="none" stroke="#543246" stroke-opacity=".32" stroke-width="1.6" d="M-3 5Q16 2 36 8T82 3M14 11l7 1m8 1h4m28-9h5"/></pattern></defs>
    <path fill="#5e3334" d="M0 91 55 80 122 88 190 77 269 89 320 78 360 84V224H0Z"/>
    <path fill="#e09156" d="M0 91 55 80 122 88 190 77 269 89 320 78 360 84v7l-42-5-48 12-79-12-72 7-64-6L0 100Z"/>
    <path fill="#364052" d="M0 133Q54 183 189 146T360 154V224H0Z"/>
    <path stroke="#c95f39" fill="none" stroke-width="9" d="M0 105Q26 146 152 122T360 130M0 214Q48 183 165 208T360 191"/>
    <path fill="#fff1b7" d="${serie(32,i=>brillo(i*97%360,110+i*47%111,i%3+1))}"/>
    ${oso('estratos',139,20,81)}${muestra(a,20)}${muestra(b,206)}`;
}

// Cada columna es una figura de la partitura, no una compra individual.
// Las dos melodías comparten escala musical y conservan unidades distintas.
export function campanas(fragmento, modo) {
  const n = fragmento.length, paso = Math.min(40,305/n);
  const puntos = (voz) => fragmento.map((nota,i)=>[fija(180+(i-(n-1)/2)*paso),128-nota[voz]*8]);
  const linea = (voz, color, r) => {
    const pts = puntos(voz);
    return `<g opacity="${modo===voz || modo==='eco'?1:.22}">
      <polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      ${pts.map(([x,y],i)=>`<g data-voz="${voz}" data-nota="${i}">
        <path d="M${x} ${y}V148" stroke="${color}" stroke-opacity=".32"/>
        <circle class="dv-halo" cx="${x}" cy="${y}" r="12" fill="${color}"/>
        <circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="#15233e" stroke-width="1.2"/>
      </g>`).join('')}</g>`;
  };
  return horizonte(4,true) + `<path stroke="#efe7be" stroke-width="1" stroke-opacity=".22" d="${serie(7,i=>`M13 ${32+i*16}H347`)}"/>
    <path fill="#091b38" d="M0 195Q180 176 360 192V224H0Z"/>
    ${linea('precio','#ffcc75',6)}${linea('sats','#7be6de',3.9)}
    ${oso('partitura',137,149,90)}
    <g fill="#ffdc92" class="dv-notas"><path d="M102 166v-16l12-3v14h-2v-10l-8 2v13Zm152 5v-19q12 10 6 13l-4-5v11Z"/>
      <ellipse cx="99" cy="166" rx="5" ry="3.5"/><ellipse cx="109" cy="161" rx="5" ry="3.5"/><ellipse cx="251" cy="171" rx="5" ry="3.5"/></g>`;
}

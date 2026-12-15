// Galería y taller comparten el lecho, las vetas y la posición de cada compra.
// La galería encuadra los 320 centrales. En el taller se ve más río a los lados.
// Los únicos identificadores en el SVG son locales a la ilustración.
const n = x => +x.toFixed(2);
const serie = (k, hacer) => Array.from({length:k}, (_,i) => hacer(i)).join('');
const luz = (x,y,r) => `M${x} ${y-r}q.5 ${r} ${r} ${r}q-${r} 0-${r} ${r}q0-${r}-${r}-${r}q${r} 0 ${r}-${r}Z`;

// Una corriente de luz cálida por la derecha. La cara inferior toma el azul
// del remanso. Los tres últimos tonos son ámbar, cuarzo y la pieza elegida.
const minerales = [
  ['#c6f1cf','#5cbaa7','#287a7c','#1e435c'],
  ['#e8e5fb','#989bc4','#575b8a','#343453'],
  ['#b8e2ea','#5c98af','#31567c','#1e3458'],
  ['#ffd9b8','#e88c70','#ab5553','#633e53'],
  ['#ffefb9','#e4ae6e','#9a6755','#513c4c'],
  ['#fff7cf','#dbd8bf','#91a6ac','#53637a'],
  ['#fffac9','#ffcf57','#ff853c','#ce4621'],
];
const canto = [2,0,4,1,5,0,3,2,5,1,0,4,2,3,0,1,4,5,0];
function colores(id) {
  const tinta = (tipo,lista,dir='x2="0" y2="1"') =>
    `<linearGradient id="${id}${tipo}" ${dir}>${lista.map(([d,c])=>`<stop offset="${d}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  return `<defs>${tinta('cielo',[[0,'#2d426e'],[.38,'#a27798'],[.7,'#fc9d74'],[1,'#ffdf92']])}
    ${tinta('agua',[[0,'#ffd183'],[.16,'#8bc5b3'],[.52,'#318a96'],[1,'#14465e']])}
    <radialGradient id="${id}luz"><stop stop-color="#fffca2"/><stop offset=".46" stop-color="#ffd480" stop-opacity=".53"/><stop offset="1" stop-color="#ff9574" stop-opacity="0"/></radialGradient>
    ${minerales.map(([a,b,c,d],i)=>tinta(i,[[0,a],[.34,b],[.73,c],[1,d]],'x1=".6" y1="0" x2=".42" y2="1"')).join('')}
  </defs>`;
}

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

// Cantos pulidos a mano. Cada silueta incluye su filo húmedo, el reflejo
// del sol y el rebote del agua. Una sola línea de cuarzo sigue la curvatura.
const moldes=[
  ['M-50 2C-49-11-25-20-6-20S43-19 49-4C55 11 32 19 11 20S-54 19-50 2Z',
    'M-49 1C-45 13-13 12 1 12Q39 12 49 0C47 13 30 19 11 20S-52 19-49 1Z',
    'M-31-11Q-9-23 27-14Q45-9 45-3Q32-13 20-12Q-9-18-31-11M36 4q4-2 6-1-4 4-6 1M-34 2h5l-3 2Z',
    'M-33-9C-20-7-18 8-5 13L-12 12C-22 6-19-4-33-9ZM-20-14Q-16-6-10-2Q-18-6-20-14'],
  ['M-49-4Q-45-16-20-18C0-20 13-23 31-15Q56-4 48 9C43 18 29 18 8 20S-33 20-45 13Q-52 6-49-4Z',
    'M-49 2Q-39 12-17 12C6 12 41 12 49 1Q52 18 20 19Q-47 24-49 2Z',
    'M-22-14C2-18 16-23 37-8Q21-15 11-14Q7-11-22-14M37-4q7 0 6 5-2-2-6-5M-28-8h4l-2 2Z',
    'M17-15C19-3 30-2 35 9L29 11C28 1 15-3 17-15M26-11Q30-5 38-2Q27-3 26-11'],
  ['M-50 5C-48-9-34-18-14-20Q3-21 30-14C52-9 57 9 39 15Q20 21-8 20C-21 20-51 19-50 5Z',
    'M-49 4C-44 18 38 17 49 2Q49 16 20 19Q-46 23-49 4Z',
    'M-38-9C-10-28 30-11 38-8Q29-8 9-13Q-16-18-38-9M36-6q6 .5 7 6-6-3-7-6M-30-6h4l-2 2Z',
    'M-3-16Q1-6-14 0Q-28 6-27 12Q-33 10-27 5C-17-6-6-2-3-16ZM-14 3L-20 12Q-19 5-14 3'],
  ['M-50 1C-47-11-38-17-12-19C16-21 38-20 47-8Q57 12 30 17C6 21-30 22-42 14Q-51 10-50 1Z',
    'M-49 2Q-44 12-17 12Q42 13 49-3Q54 17 10 19T-49 2Z',
    'M-28-14C4-21 42-18 45-5Q38-9 35-9Q22-16-28-14M31-6l4 2-6-1ZM39-4q6 .5 4 4Z',
    'M0-13Q0-1 12 2Q21 5 24 10Q19 6 11 6Q-3 3 0-13ZM12-13Q11-6 18-1Q10-3 12-13'],
  ['M-49 6Q-49-4-41-10Q-32-17-4-19C20-22 47-11 49 2Q51 12 30 17Q17 21-16 19Q-48 16-49 6Z',
    'M-49 4Q-36 16-4 12Q37 11 49 0C53 16 8 23-16 19Q-47 17-49 4Z',
    'M-31-12Q-4-24 27-9Q1-15-9-13Q-20-14-31-12M29-10Q40-8 45 1Q35-5 29-10',
    'M22-11C12-8 19 3 3 11Q18 10 18 2Q17-7 22-11ZM31-3Q29 5 21 9Q24 3 31-3'],
  ['M-50 0Q-44-14-27-17C-6-21 24-22 43-11C51-6 52 4 42 11Q32 19-1 20C-39 21-51 9-50 0Z',
    'M-50 0Q-39 16-4 13Q42 11 49-4Q55 19-1 20Q-47 19-50 0Z',
    'M-30-14C-5-18 23-22 41-9Q31-11 19-13Q15-10-3-14ZM40-5q6-1 4 4Z',
    'M-16-12Q-9-14-8-5Q-5 7 8 11Q-9 10-11-2ZM-26-8Q-20-8-18 2Q-25-1-26-8'],
];
function molde(i) {
  return moldes[(i*5+Math.floor(i/6)*3)%moldes.length];
}
function sitio({x,y,w,h,giro}) {
  return `translate(${x} ${y}) rotate(${giro}) scale(${n(w/100)} ${n(h/40)})`;
}

function piedra(p,lugar,id,sel,taller) {
  const i=p.i;
  const color=canto[i%canto.length];
  const [d,sombra,sol,veta]=molde(i);
  const parte=(p.nExtra??1)/p.n;
  const nivel=parte>2/3?3:parte>1/3?2:1;
  const clase=taller?'':` class="pieza h-piedra${p.extra?' hp-extra':''}${i===sel?' sel':''}" data-i="${i}"`;
  const vetaExtra=veta+'M-7 0Q-3 0-2-6Q-2-1 3 0Q-1 0-2 6Q-3 1-7 0';
  const textura=[
    veta,
    'M-32-3C-16-10 4 8 38-4Q11 9-19-1ZM-18 3Q-8 7 13 6Q-7 10-18 3Z',
    'M-24-12Q-23 1-33 7Q-19 2-24-12ZM-8-11Q-7-2-16 5Q-4-1-8-11',
    'M-18 3Q-4 6 19 0Q2 9-18 3M-32 4Q-15 11 3 8Q-9 12-32 4',
    '',
  ][(i*3)%5];
  const capa=p.extra
    ? `<path class="hm-veta hm-v${nivel}" d="${vetaExtra}" fill="#ffe778" opacity="${[0,.6,.8,1][nivel]}"/>`
    : textura ? `<path d="${textura}" fill="#fff6dd" opacity=".36"/>` : '';
  const polvo=serie(8,k=>`M${(i*11+k*k*7)%68-34} ${(i*7+k*19)%15-6}l1-1 2 1-2 1Z`);
  const apoyo=lugar.apoyo?'M-29-14Q-6-18 29-14Q14-9-6-10Q-22-11-29-14Z':'';
  const cuerpo=`<path${clase} d="${d}" fill="url(#${id}${color})" stroke="#192f48" stroke-width=".85"/>
    <path d="${sombra}${apoyo}${polvo}" fill="#151d45" opacity=".38"/>
    ${capa}<path d="${sol}" fill="#fffbe2" opacity="${lugar.apoyo ? .42 : .8}"/>`;
  return `<g class="rio-canto" transform="${sitio(lugar)}">${taller?`<g>${cuerpo}</g>`:cuerpo}</g>`;
}

// En cada plano se dibuja el bosque entero de una pasada.
function bosque(x,y,ancho,cantidad,altura,caida) {
  return serie(cantidad,i=>{
    const t=i/(cantidad-1), cx=Math.round(x+t*ancho),suelo=Math.round(y+t*caida);
    const h=Math.max(8,Math.round(altura*(.68+.21*Math.sin(i*9.71)+.17*Math.cos(i*13.7))));
    const a=Math.max(3,Math.round(h*.23)), b=Math.round(a*.65);
    const ya=suelo-h, yb=Math.round(suelo-h*.56), yc=Math.round(suelo-h*.25);
    return `M${cx} ${ya}Q${cx-1} ${yb-3} ${cx-b} ${yb}l${b-1}-1 ${-b} ${yc-yb}h${b-1}L${cx-a} ${suelo+4}h${2*a}L${cx+2} ${yc-1}l${b-1} 1 ${-b} ${yb-yc}h${b-1}Q${cx+2} ${yb-3} ${cx} ${ya}Z`;
  });
}

function valle(id,galeria) {
  return `<g class="rio-valle${galeria?' dh-horizonte':''}" data-pieza="torre" pointer-events="none">
    <path fill="url(#${id}cielo)" d="M-80 0H400V175H-80Z"/>
    <circle cx="247" cy="67" r="107" fill="url(#${id}luz)"/>
    <path fill="#ffefae" d="${serie(52,i=>luz((i*127+43)%423-48,5+(i*13+i*i)%84,i%12?1:3))}"/>
    <circle fill="#fff8c9" cx="247" cy="67" r="26"/>
    <path class="rio-nubes" fill="#ffe1a9" opacity=".8" d="M-80 58Q-63 53-40 55Q-27 44-11 49Q0 39 17 44Q23 46 26 52L40 53Q49 48 62 55L86 58ZM174 77Q186 73 207 74Q215 69 229 73L239 74Q246 68 260 70Q269 59 283 64L292 68Q314 65 319 75L367 77ZM-40 67Q88 63 117 67ZM272 43Q314 38 355 41L398 44Z"/>
    <path fill="none" stroke-linecap="round" stroke="#4c3e59" stroke-width="1.7" d="M48 42q6-1 8 4 0-5 6-7m9-9q4-1 6 3 0-4 5-5M82 50q4 0 5 3 1-4 5-5"/>
    <path fill="#c47b81" d="M-80 96-21 61 37 99 68 77 78 82 100 66 144 113 166 102 189 111 225 95 246 108 277 85 301 103 373 66 400 91V172H-80Z"/>
    <path fill="#846285" d="M-80 78-28 83-5 69 26 96 57 66 85 99 108 111 134 124 180 108 196 87 210 96 227 104 241 121 302 84 340 109 400 78V170H-80Z"/>
    <path fill="#f8af88" d="M57 66 53 93 64 88 80 119 83 110 113 124 85 99ZM196 87 196 103 209 108 206 102 232 118 227 104 210 96ZM302 84 290 108 326 112Z"/>
    <path fill="#ffe8b8" d="M37 86 57 66 77 90 60 80 58 85 51 78ZM181 107 196 87 210 96 205 96 200 95 200 99 194 95ZM290 92 302 84 309 89 303 89 301 92 298 89Z"/>
    <path fill="#535478" d="M-80 80-27 94 12 98 56 124 89 119Q149 140 211 128L241 116 272 110 285 98 304 106 332 86 367 110 400 93V171H-80Z"/>
    <path fill="#fdc284" opacity=".5" d="M55 136Q170 113 278 124L249 130 172 132 236 134 181 143Z"/>
    <path fill="#3c586f" d="${bosque(-70,124,222,36,31,34)}${bosque(385,111,-205,37,25,47)}M-80 118Q102 141 165 153Q268 128 400 104V171H-80Z"/>
    <path fill="#233f57" d="M-74 134Q4 111 100 155L173 166Q226 148 259 137L307 128L399 121V175H-80Z${bosque(-22,133,114,17,44,30)}${bosque(318,133,-79,14,40,19)}"/>
    <path fill="#142f41" d="M-80 114L-2 132Q31 145 64 174L34 204-80 214ZM241 153L261 141 291 134 297 134 318 120 401 98 401 182 293 184 255 171Z"/>
    <path fill="url(#${id}agua)" d="M-80 166H400V325H-80Z"/>
    <path fill="#1d5b72" opacity=".6" d="M-80 166H86L78 169H57L73 170 44 174 61 177 47 182 38 184 40 197-80 208ZM230 166H400V216L286 199 245 196 281 191 264 183 282 181 244 177 252 175 219 172 257 171Z"/>
    <path fill="#ffc475" opacity=".75" d="M158 166H258L224 171 238 172 197 176 211 178 181 182 212 184 170 188 183 190 149 196 158 203 102 194 130 185 117 183 143 177 130 174 168 171Z"/>
    <path fill="#29485b" d="M238 163L251 148 268 144 285 129 312 124 338 111 400 121V188L314 181 266 178 233 170Z"/>
    <path fill="#7ca6a2" d="M258 154L267 144 286 142 294 143 303 180 252 183Z"/>
    <path fill="#c8ece1" d="M269 145L276 144Q275 161 269 176L274 172Q279 154 278 148L287 142Q289 165 292 177Q277 181 258 178Q266 166 269 145Z"/>
    <path fill="#fffbe6" class="rio-cascada" d="M270 145L276 144 273 150 271 148 267 166ZM279 147L285 142 285 168 282 151 279 162ZM249 180Q252 174 261 175Q262 171 265 172Q271 168 279 175Q282 170 289 175Q300 172 305 180Z"/>
    <path fill="#123540" d="M310 163L331 137 400 134V193L327 187 278 185ZM-80 128L-8 137 25 171 8 177 61 184-80 191Z${bosque(-65,151,73,10,70,12)}${bosque(319,149,79,9,74,-18)}"/>
    <path class="rio-corriente" stroke="#ffebbc" opacity=".75" stroke-linecap="round" d="M87 167h62m9 0h54m-36 3h33m5 4h9m-21 5h8m20 3h58m5 0h13M244 188h16m17 3h29M18 193h52m-13 5h22m-147 5h16m4 0h32m335 0h42m6 0h20M-35 214h29m6 0h17m210-11h25m-22 5h7"/>
  </g>`;
}

function isla() {
  return `<g pointer-events="none">
    <path fill="#103a51" opacity=".6" d="M-23 244Q43 219 191 231L255 237 228 242 239 246 197 252 221 254 168 258 192 261 145 264 156 269 122 269 91 266 83 263 32 262 55 257 15 254 32 250Z"/>
    <path fill="#172b45" d="M-28 232Q-13 220 23 216Q73 210 120 216L181 212Q216 211 233 221L242 234Q238 243 213 244L195 249 163 248 135 252 68 247 15 250-25 241Z"/>
    <path fill="#48617a" d="M-2 228Q4 219 46 220L88 224 80 243 50 238 41 245-11 242ZM102 240L138 230 172 235 175 243 137 249 108 246ZM177 230L225 221 238 232 229 238 210 235 212 239 190 247 180 245Z"/>
    <path fill="#3b6963" d="M-20 230Q-19 217 17 214C60 209 117 217 142 212Q230 204 237 226Q243 231 231 235L214 235Q200 243 183 236Q154 239 150 237L129 242Q98 243 86 238Q65 243 52 237Q-2 241-20 230Z"/>
    <path fill="#91b750" d="M-18 229Q-9 212 28 213L93 217Q116 217 158 210Q223 205 237 226L232 229 224 225 210 230 209 233 179 231 173 235 134 233 123 237 99 234 97 230 70 235 61 231 36 233 30 228 25 232 7 230 0 234Z"/>
    <path fill="#cccf61" d="M-15 226Q7 212 56 218L29 225 15 223 7 228ZM93 221Q131 210 162 211L148 217ZM199 212Q225 212 236 225L226 222 216 225 200 220Z"/>
    <path fill="#2b594e" d="M35 226Q39 218 34 213Q42 215 42 220Q42 214 47 211L45 221Q47 218 51 219L48 226ZM78 239Q77 230 68 228L78 231 81 226 82 232 90 229 85 237ZM198 237Q196 232 189 230Q197 229 200 233L205 227 204 233 212 233 207 238Z"/>
    <path fill="#15324a" opacity=".57" d="${serie(4,i=>`M${12+55*i} 227q29-11 57 0q-22 6-57 0Z`)}"/>
  </g>`;
}

// Un pescador de botas de agua y sombrero de palma. El sedal y la boya
// quedan por debajo de las piedras, fuera de las zonas de selección.
function pescador() {
  return `<g pointer-events="none">
    <path fill="#12374d" d="M248 254Q301 240 405 248V267L285 264 299 260Z"/>
    <path fill="#213950" d="M251 246L258 227 266 224 279 221 293 215 329 215 356 209 402 200 402 257 344 262 307 255 283 257 266 252Z"/>
    <path fill="#547d83" d="M255 241L264 228 278 228 273 247 266 249 266 241ZM280 226L307 213 318 232 308 247 303 237 287 249Z"/>
    <path fill="#71a456" d="M256 233Q261 222 282 220Q297 209 326 211Q344 199 399 193L406 220 359 221 353 231 341 225 328 234 318 228 305 234 282 228Z"/>
    <g transform="translate(277 212)">
      <ellipse fill="#153644" opacity=".6" cx="2" cy="17" rx="21" ry="4"/>
      <path fill="#ca7747" d="M-13 1Q-18 3-16 10L-9 16 10 17Q20 13 11-1Z"/>
      <path fill="#287878" d="M-10 0L9-3Q18 4 12 13L5 16-9 11Z"/>
      <path fill="#ec6044" d="M-13-2Q0 4 11-4L12 2Q5 6-10 3L-15 8-12 2Z"/>
      <path fill="none" stroke="#603937" stroke-width="2.8" stroke-linecap="round" d="M1 12L-24-7Q-31-12-36-10"/>
      <path fill="none" stroke="#ffdc95" stroke-width="1" d="M-10 3L-25-8Q-31-12-36-10L-45 53"/>
      <path fill="#ffe5b9" d="M-12 0C-20-3-22 5-16 7S-7 3-12 0M5 5C-1 0-7 8-3 11S9 11 5 5"/>
      <path fill="#f9af3b" d="M-14 10L-8 15-13 23Q-24 24-19 18L-17 17ZM-4 13L2 17 0 24Q-10 29-10 22L-7 21Z"/>
      <path fill="none" stroke="#592e2b" stroke-width="2" d="M-20 21Q-16 23-12 22M-10 24Q-6 26 0 23"/>
      <g class="rio-oso">
        <path fill="#c87e52" d="M-18-13A6 6 0 1 1-10-20Q2-26 12-19A6 6 0 1 1 18-11Q18 3 0 3T-18-13Z"/>
        <path fill="#ffe0b4" d="M-17-10C-17-29 15-27 15-11C15 5-17 5-17-10Z"/>
        <ellipse fill="#fff4d5" cx="-3" cy="-6" rx="10" ry="6"/>
        <path class="rio-ojos" fill="#392131" d="M-13-10a1.8 2 0 1 0 3.6 0a1.8 2 0 1 0-3.6 0M3-10a1.9 2.1 0 1 0 3.8 0A1.9 2.1 0 1 0 3-10"/>
        <path fill="#3f2330" d="M-7-8Q-4-10-1-8Q-3-3-7-8"/>
        <path fill="none" stroke="#3f2330" stroke-width="1.1" stroke-linecap="round" d="M-4-7V-5Q-6-3-7-5M-4-5Q-2-3-1-5"/>
        <path fill="#fa8962" d="M-16-7q3-2 5 0-3 3-5 0M5-6q3-3 6-1-2 4-6 1"/>
        <path fill="#bf663e" d="M-25-16Q-28-19-12-22Q-8-37 10-27L14-21Q27-15 21-13Q4-20-25-16Z"/>
        <path fill="#ffce67" d="M-26-18Q-26-21-12-24Q-7-36 9-28L14-22Q22-19 23-15Q4-21-26-18Z"/>
        <path fill="#17686e" d="M-12-24Q-1-28 12-24L14-21Q1-24-14-21Z"/>
        <path fill="#fffcbd" d="M-21-20Q-5-25 12-21Q-8-23-21-20M-7-27Q-1-32 6-28Z"/>
        <path fill="#eb5435" d="M11-23Q11-31 16-29Q21-24 11-23"/>
      </g>
    </g>
    <g class="rio-boya">
      <path fill="#ffe9b0" d="M215 267q14-5 32 0-17 5-32 0M232 256l.8 6h-1.6Z"/>
      <circle cx="232" cy="264" r="3.8" fill="#fff3c4"/>
      <path fill="#ec5232" d="M228 264a4 4 0 0 1 8 0Z"/>
    </g>
  </g>`;
}


// El musgo va en los bordes y deja libre toda la cara de cada piedra.
function musgo() {
  const hojas=serie(7,i=>{
    const x=[5,11,19,73,90,192,218][i], y=[224,223,228,232,233,232,231][i];
    return `M${x} ${y}q-5-1-6-7 5 1 6 5-1-5 2-8 2 5 0 8 3-4 7-3-3 5-9 5Z`;
  });
  return `<g pointer-events="none">
    <path fill="#497948" d="M-11 224Q-6 216 2 218Q10 207 20 217Q29 215 30 222L25 229Q25 238 21 236Q19 234 20 228L8 230Q6 241 2 234L-3 226ZM53 232Q61 228 70 231Q75 229 78 229Q93 226 98 234Q93 241 82 237C80 253 74 242 74 236Q68 233 64 239L57 237ZM179 231Q180 226 192 229Q204 223 209 230Q220 227 229 231Q226 237 220 237C216 253 211 240 213 236Q199 239 197 236Q191 241 186 234Z"/>
    <path fill="#c4cf57" d="${hojas}M-6 220Q7 207 18 217Q29 215 30 222Q22 218 18 221Q5 216-6 220M57 232Q72 228 85 229Q84 233 77 232Q69 229 57 232M185 231Q197 223 206 231Q197 228 185 231"/>
    <path fill="#ffe798" d="${serie(14,i=>`M${[11,77,210][i%3]+i-6} ${218+i%3*4+3*Math.round(Math.cos(i))}a1.2 1.2 0 1 0 2 0a1.2 1.2 0 1 0-2 0`)}"/>
  </g>`;
}
function reflejo(lugar,id) {
  const {x,w,i}=lugar;
  return `<path class="rio-espejo" transform="translate(${x} 254) scale(${n(w/100)} 1)" opacity=".43" fill="url(#${id}${canto[i%canto.length]})" d="M-38-1Q-15-4 38-1L26 2 33 3 21 5 27 6-24 6-18 4-47 3-25 1ZM-15 9H30L8 11-20 10ZM-41 13Q-4 12 17 14L-35 16ZM-23 18L29 19 8 21Z"/>`;
}

function orilla() {
  return `<g pointer-events="none">
    <path fill="#0f3e50" d="M-78 197Q-8 204 4 254Q24 253 50 275Q94 277 109 320H-78ZM232 320Q245 288 293 281Q291 261 315 256Q336 218 403 234L403 320Z"/>
    <path fill="#80dad0" opacity=".5" d="M-70 252Q13 248 65 252L38 254ZM48 266Q88 263 139 266L95 268ZM193 278Q227 275 263 278L213 280ZM111 285Q119 282 164 285L146 287ZM248 257Q275 254 286 258Z"/>
    <path class="rio-agua" stroke="#ffe4a0" stroke-linecap="round" stroke-width="1.7" d="M11 249h41m4 0h9m16 3h21m15 2h36m7 0h16m-92 7h17m-35 8h24m-7 6h37m51-5h30m12 0h9m21-17h23m-72-5h34m-94 36h25m16-2h19m60-16h30"/>
    <path fill="#ffb74c" d="M59 289q7-12 18-9l-8 6 6-1q-10 8-16 4M154 265q-9 1-15-6 9-4 15 6M191 302q9-12 17-6-3 7-17 6"/>
    <path fill="#195956" d="M-49 316Q-79 281-60 239Q-33 248-20 271Q-15 251-31 212Q-8 211 3 263Q7 242 19 235Q24 254 10 273Q37 256 51 268L34 279Q64 273 94 314ZM249 310Q250 286 280 283L270 296Q280 275 304 266Q308 251 302 234Q321 238 321 264Q353 216 360 228L349 255Q374 234 388 239L395 320Z"/>
    <path fill="#48a27b" d="M-40 297Q-52 263-32 240Q-29 277-14 282Q-10 267-21 235Q4 243 3 280Q32 245 46 255Q28 275 17 278Q49 277 65 301Q45 290 32 294ZM258 306Q253 288 282 275Q281 287 271 298Q303 274 324 274Q342 239 364 244Q351 263 346 268Q376 259 403 281Z"/>
    <path fill="#0c3544" d="M-83 325V268Q-38 242-4 286Q18 273 39 291Q61 298 92 309Q120 307 133 320ZM219 320Q249 300 268 302Q282 285 299 287L319 262Q325 281 323 285Q362 263 399 291V325Z"/>
    <path fill="#e3553c" d="M27 284Q6 271 20 267Q24 261 30 272Q35 260 40 271Q48 279 27 284ZM51 292Q36 278 54 280Q65 271 67 283Q71 294 51 292ZM288 295Q269 280 283 278Q285 269 291 282Q299 268 302 280Q308 290 288 295Z"/>
    <path fill="#ffd86d" d="M24 278a4 4 0 1 0 8 0a4 4 0 1 0-8 0M52 286a3.6 3.6 0 1 0 7 0a3.6 3.6 0 1 0-7 0M285 285a4 4 0 1 0 8 0a4 4 0 1 0-8 0"/>
    <path class="rio-luces" fill="#fff7a3" d="${[[11,218,3],[39,247,4],[55,274,2],[74,286,3],[172,260,3],[218,272,3],[298,237,3],[315,227,5],[313,86,3],[60,65,3],[265,118,2],[308,163,4]].map(a=>luz(...a)).join('')}"/>
  </g>`;
}

// La selección se pinta al final. No intercepta la pulsación de la vecina.
export function marcaPiedra(sitios,sel,id='h-rio-') {
  const lugar=sitios[sel];
  if (!lugar) return '';
  const [d]=molde(sel);
  const {x,y,h}=lugar;
  return `<g transform="${sitio(lugar)}">
      <path fill="url(#${id}6)" fill-opacity=".88" stroke="#722e25" stroke-width="4" d="${d}"/>
      <path fill="none" stroke="#fff1a8" stroke-width="2.3" d="${d}"/>
    </g>
    <path transform="translate(${x} ${y})" stroke="#a64229" stroke-width="1.4" fill="#fffccd" d="${luz(0,0,Math.min(8,Math.round(h*.41)))}"/>`;
}

export function destelloRio(lugar) {
  return lugar?`<path class="dv-brote" fill="#fffad1" stroke="#df7435" stroke-width="1.4" d="${luz(lugar.x,n(lugar.y-lugar.h*.5-9),9)}"/>`:'';
}
export function remanso(lista,{sel=null,sitios=colocarCantos(lista),galeria=false,tele=false,taller=false}={}) {
  const id=taller?'dv-rio-':tele?'tv-rio-':'h-rio-';
  const piezas=lista.map((p,i)=>piedra(p,sitios[i],id,sel,taller)).join('');
  const espejos=sitios.filter(l=>l.base).map(l=>reflejo(l,id)).join('');
  const dibujo=colores(id)+valle(id,galeria)+isla()+piezas+musgo()+pescador()+espejos+orilla()
    +`<g pointer-events="none" class="rio-marca">${marcaPiedra(sitios,sel,id)}</g>`;
  return taller?`<g transform="translate(52 -16) scale(.8)">${dibujo}</g>`:dibujo;
}

// Los dos accesos muestran la primera y la última piedra reales. Usan los
// colores del lienzo que las acompaña, sin repetir sus definiciones.
export function orillaDe(p,fin) {
  const x=fin?64:166;
  const canto=piedra(p,{x,y:48,w:97,h:35,giro:fin?3:-3},'h-rio-',null,true);
  const a=fin?177:54;
  return `<svg viewBox="0 0 230 82" aria-hidden="true" focusable="false">
    <path fill="${fin?'#3c467d':'#ffbc8b'}" d="M0 0H230V82H0Z"/>
    <circle fill="#fff6c3" cx="${a}" cy="28" r="17"/>
    ${fin?'<circle fill="#3c467d" cx="185" cy="22" r="14"/>':'<path fill="#fff0c9" d="M0 29Q8 22 19 23Q25 15 34 22L43 27Q57 26 60 29Z"/>'}
    <path fill="#fff3b9" d="${luz(116,16,3)+luz(214,11,2)+luz(31,11,3)+luz(77,23,2)}"/>
    <path fill="${fin?'#625881':'#a96973'}" d="M0 26 29 44 61 33 72 41 100 20 117 36 133 29 159 46 175 44 201 25 230 35V61H0Z"/>
    <path fill="#ffe6ab" d="M84 32 100 20 115 34 102 27 99 32 95 27ZM191 32 201 25 213 29 202 29 198 33Z"/>
    <path fill="#274358" d="M0 37Q114 66 230 37V65H0Z${bosque(0,35,50,9,21,14)}${bosque(230,36,-44,8,22,14)}"/>
    <path fill="${fin?'#38788e':'#57aaa5'}" d="M0 51H230V82H0Z"/>
    <path fill="#ffeea6" d="M${a-24} 51h48l-37 4 27 1-36 3 17 1 14 3h-22l4-4-13-1 8-4Z"/>
    <ellipse fill="#15374a" cx="${x}" cy="67" rx="62" ry="7"/>
    ${canto}
    <path stroke="#ffd58d" stroke-linecap="round" stroke-width="2" d="M6 61h18m10 6h19m9 6h31m4-5h5m20 5h14m22-2h37m6-5h12"/>
    <path fill="#123948" d="M0 82V52Q13 58 13 69L27 59 22 72 47 77 51 82ZM182 82Q202 73 210 75L204 62 217 68 230 50V82Z"/>
  </svg>`;
}

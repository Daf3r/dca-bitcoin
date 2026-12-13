// 235 · Las fechas, la hora y las costumbres se deciden en cielo.js.
// Ningún temporizador propio. La clave identifica el cuadro, no cada hora.
const fiestas = {
  'tp-posada':'posada', 'nb-tamales':'tamales', 'nb-cena':'cena',
  'nb-misa':'misa', 'nb-doce':'abrazo', 'n25-estrena':'regalos',
  'n25-recalentado':'cena', 'n25-paseo':'regalos', 'n25-fresca':'regalos',
  'f31-cena':'fiesta', 'f31-espera':'espera', 'f31-doce':'nuevo',
  'e1-visitas':'visitas', 'e1-fresca':'visitas', 'e6-guarda':'reyes',
};
export function escenaNavidena(turno,md,navidad) {
  if (!navidad) return '';
  return fiestas[turno] || (md==='01-06' ? 'reyes' : 'mercado');
}

const relatos = {
  mercado:'El pino preside la plaza.',
  posada:'Los farolitos acompañan la posada.',
  tamales:'Las hojas de los tamales ya están listas.',
  cena:'La mesa de la plaza se llena de tamales.',
  misa:'Los vecinos llevan velas al atrio.',
  abrazo:'Es la hora del abrazo de Navidad.',
  regalos:'Los pequeños estrenan el tren de madera.',
  fiesta:'Todo listo para despedir el año.',
  espera:'El reloj se acerca a la medianoche.',
  nuevo:'La plaza recibe el año nuevo.',
  visitas:'Llegan los primeros saludos del año.',
  reyes:'Tres coronas bajo la luz de la estrella.',
};

export function mesaDePlaza(fase,acto) {
  return Boolean(fase && (!acto || acto==='mercado' || acto==='nuevo'));
}

export function detalleNavideno(fase,calle,acto) {
  if (calle===0 && fase && !mesaDePlaza(fase,acto?.id)) return 'Hoy en la plaza, '+acto.titulo+'.';
  if (!fase) return '';
  return [relatos[fase], 'Hay chocolate caliente junto al café.',
    'Los pequeños decoraron el patio con estrellas de papel.',
    'El tren de madera espera junto a los regalos.'][calle];
}

const repetir = (n,fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
const en = (x,y,k,s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
const estrella = `<path fill="#e4752d" d="M0-12 4-4 12-3 6 3 8 12 0 8-8 12-6 3-12-3-4-4Z"/>
  <path fill="#ffd75c" d="M0-14 4-5 13-4 6 2 8 10 0 6-8 10-6 2-13-4-4-5Z"/>
  <path fill="#fff6bb" d="M0-13V0L-8 10-6 2-13-4 0 0 4-5 13-4 0 0Z"/>`;
const lazo = `<path fill="#9f2433" d="M0-1l-7 15 4-2 1 3 2-11 3 11 1-4 4 1L2-1Z"/>
  <path fill="#e5383e" stroke="#9e2636" stroke-width=".75" d="M-1-2q-10-6-9 2 0 6 9 2l2-.2q11 6 9-4-1-5-9 0Z"/>
  <path fill="#ff8670" d="M-9 0q0-7 8 0-5-2-8 0ZM3-1q5-6 6-1-2-1-6 1Z"/>
  <circle r="2.6" fill="#ffbe51"/>`;

// Una única línea de puntos da luz a toda la guirnalda. El color sigue
// el interruptor de la torre, incluso al encenderla a pleno día.
function luces(d) {
  return `<g fill="none" stroke-linecap="round">
    <path stroke="#d69943" stroke-width="3" d="${d}"/>
    <path class="pu-destello" stroke="#ffae36" stroke-width="10" opacity=".36" d="${d}"/>
    <path class="pu-bombillas" stroke="#fff0b3" stroke-width="2.6" d="${d}"/>
  </g>`;
}
export function guirnalda(x,y,ancho,tramos,curva=5) {
  const paso = ancho/tramos;
  const f = v => Number(v.toFixed(1));
  const d = `M${x} ${y}`+repetir(tramos,()=>`q${f(paso/2)} ${2*curva} ${f(paso)} 0`);
  const focos = repetir(tramos,i=>repetir(5,j=>{
    const t=(j+1)/6;
    return `M${f(x+paso*(i+t))} ${f(y+curva*4*t*(1-t)+1)}h.1`;
  }));
  return `<g class="pu-rama" fill="none">
    <path d="${d}" stroke="#104637" stroke-width="6" stroke-linecap="round"/>
    <path d="${d}" stroke="#248568" stroke-width="7" stroke-dasharray="2 2"/>
    ${luces(focos)}
    <path fill="#e6413f" d="${repetir(tramos+1,j=>`M${f(x+j*paso)} ${y}l-5-2v5l4-2-2 5 3-2 3 2-2-5 4 2v-5Z`)}"/>
  </g>`;
}

export function corona(x,y,k=1) {
  return en(x,y,k,`<circle r="15" fill="none" stroke="#155d48" stroke-width="6"/>
    <circle r="15" fill="none" stroke="#308663" stroke-width="7" stroke-dasharray="2 4"/>
    ${luces(repetir(12,i=>`M${(15*Math.cos(Math.PI*i/6)).toFixed(1)} ${(15*Math.sin(Math.PI*i/6)).toFixed(1)}h.1`))}
    ${en(0,14,.86,lazo)}`);
}

function paquete(x,y,k,color) {
  return en(x,y,k,`<path fill="#813e37" d="M-11 0v-14l18-2 5 3v12L7 1Z"/>
    <path fill="${color}" d="M-10-14H8V0h-18Z"/>
    <path fill="#fff0ae" d="M-11-13H8v2h-19Zm8-2h4V0h-4ZM-2-14q-8-1-4-5l5 3q4-6 6 0l-4 2Z"/>`);
}

export function pinoDePlaza() {
  const ramas = [[-18,39],[-39,31],[-59,24],[-75,17],[-88,11]];
  let bases='', brillos='', bolas='', led='', oro='';
  for(const [i,[y,r]] of ramas.entries()) {
    // El corte de cada piso es irregular para que se lean las puntas.
    const rama = `M0-31Q${r*.31} -11 ${r} 0q-3 4-10 2l3 5Q0 3 0 8Q-5 3 ${7-r} 7l2-5q-6 2-9-2Q${-r*.31} -11 0-31Z`;
    bases+=`<path transform="translate(0 ${y})" fill="${i%2?'#0e624c':'#0b5347'}" stroke="#094b45" d="${rama}"/>`;
    brillos+=`M0 ${y-21}Q${r*.31} ${y-8} ${r-2} ${y-1}l-8-1 2 4Q${r*.2} ${y} 0 ${y+3}l6-7-9 2 9-10-8 2Z`;
    oro+=`M${-r*.78} ${y-4}Q0 ${y+7} ${r*.78} ${y-5}`;
    const n=5-i;
    for(let j=0;j<n;j++) {
      const x=(j-(n-1)/2)*12;
      const cy=y-6.7+(j%2)*2;
      bolas+=`M${x} ${cy}m-3.4 0a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0-6.8 0`;
      led+=`M${x+1.2} ${cy-.9}h.1M${x-4.5} ${cy+5}h.1`;
    }
  }
  return `<g class="pu-pino" transform="translate(253 148) scale(.88)">
    <ellipse fill="#622a21" opacity=".32" cy="1" rx="39" ry="5"/>
    <path fill="#723a23" d="M-6 0v-23H6V0Z"/>${bases}
    <path fill="#23865b" d="${brillos}"/>
    <path fill="none" stroke="#ffd159" stroke-width="1.45" d="${oro}"/>
    <path fill="#f04b3f" stroke="#a43229" stroke-width=".6" d="${bolas}"/>
    ${luces(led)}
    ${en(0,-88,.83,lazo)}
    <g transform="translate(0 -119)"><circle class="pu-destello" r="34" fill="url(#pu-oro)"/>${estrella}</g>
    ${paquete(-17,-1,.99,'#f9a637')}${paquete(3,1,1.25,'#de4138')}${paquete(21,1,.81,'#3593a3')}
  </g>`;
}

const farol = `<path fill="#673633" d="M-7-10l2 19H5l2-19L0-16Z"/>
  <path fill="#ffc662" d="M-5-8 5-8 3 6h-6Z"/>
  <path fill="#e7452d" d="M-9-8 0-15 9-8ZM-7 6H7v4H-7Z"/>
  <path fill="#fff7c8" d="M0-7q6 10 0 11-5-2 0-11Z"/>
  <circle class="pu-destello" r="20" fill="url(#pu-oro)" opacity=".8"/>`;
const vela = `<ellipse class="pu-destello" rx="17" ry="22" cy="-16" fill="url(#pu-oro)"/>
  <path fill="#ffb72a" d="M0-26q9 11 0 14-6-2 0-14Z"/>
  <path fill="#fff4cd" d="M-4 0v-13h8V0ZM0-22q5 9 0 9t0-9Z"/>
  <path fill="#d64039" d="M-4-6l8-4v3l-8 4Zm0 4 8-4v3L0 0Z"/>`;
const taza = `<path stroke="#963d38" fill="none" stroke-width="3" d="M7-12q13-3 4 7H9"/>
  <path fill="#cf3e38" d="M-10-13h20q1 15-10 13-11 1-10-13Z"/>
  <ellipse fill="#6a3421" cy="-13" rx="10" ry="3.4" stroke="#fff1d5" stroke-width="1.8"/>
  <path stroke="#f2ae61" stroke-width="2" d="M2-14l6-9m-3 10 6-9"/>
  <path fill="#ffe8bc" d="M0-6q-7-6-6 0l6 4 6-4q1-5-6 0Z"/>
  <path class="pu-vapor" d="M-3-17q6-4 0-7t0-7" stroke="#fff6db" stroke-linecap="round" stroke-width="2" fill="none"/>`;

const tren = `<path fill="#a13a37" d="M-29-6h21v-12h-21Zm24-15H9v16H-5Z"/>
  <path fill="#298369" d="M8-15H25L30-6H8ZM19-22h6v9h-6Z"/>
  <path fill="#f9ca68" d="M-31-18h25v3h-25Zm24-5h18v4H-7Zm6 6h6v6h-6Zm18-7h10v3H17ZM-30-8h60v3h-60Z"/>
  <path fill="#513039" stroke="#ffe4ac" stroke-width="1.4" d="${[-25,-13,1,13,24].map(x=>`M${x}-4m-4.1 0a4.1 4.1 0 1 0 8.2 0a4.1 4.1 0 1 0-8.2 0Z`).join('')}"/>`;

function mesaNavidena(fase) {
  const tamal = `<path fill="#2a6841" d="M-20-6l5-6 25 1 9-5-3 13-14-2-18 3Z"/>
    <path fill="#7fac4c" d="M-18-8l21-3 10 6-29 1Z"/><path d="M-8-11v7M6-11v6" stroke="#ffe198" stroke-width="2"/>`;
  const mesa = `<path fill="#873e32" d="M-26-19h52V-15H-26ZM-23-16h5V0h-5Zm41 0h5V0h-5Z"/>
    <path fill="#d24038" d="M-28-20H28l2 11q-7-4-14 1t-15 0q-6-5-13 0t-17 0Z"/>
    <path fill="#ffdb91" d="M-27-18h55v3h-55Zm-1 4h56v1h-56Z"/>`;
  if (fase==='cena'||fase==='tamales') return mesa+en(-6,-16,.88,tamal)+en(-7,-22,.84,tamal)+en(15,-20,.81,taza);
  if (fase==='fiesta'||fase==='espera'||fase==='nuevo') return mesa+en(-14,-20,.88,taza)+en(6,-19,1.1,vela)+en(16,-19,.69,vela);
  if (fase==='reyes') return en(0,-33,.74,estrella)+repetir(3,i=>en((i-1)*18,i===1?-8:0,.86,`<path fill="${['#f1aa32','#f8d65f','#e88e2e'][i]}" d="M-9-10l5 3 4-6 4 6 5-3-2 10H-7Z"/><path fill="#da4845" d="M0-8l2 3-2 2-2-2Z"/>`));
  if (fase==='misa'||fase==='posada') return en(0,-10,1.28,farol)+en(-16,2,.78,vela)+en(16,2,.78,vela);
  if (fase==='regalos'||fase==='abrazo') return paquete(-6,-13,1.37,'#d6403a')+en(0,0,.85,tren);
  return mesa+en(-12,-18,.97,taza)+en(10,-18,.74,farol);
}

// El mismo sitio libre que ocupaba la pequeña pieza del almanaque.
// Si hay un cumpleaños o un hito de la red la mesa le cede su lugar.
export function puestoNavideno(fase,entrega) {
  return `<g class="pu-fiesta pu-mesa" transform="translate(${entrega?'106 201':'179 211'}) scale(${entrega ? .78 : .94})">
    <ellipse fill="#46272e" opacity=".26" rx="33" ry="3"/>${mesaNavidena(fase)}
  </g>`;
}

function procesion() {
  // El cordel de farolitos se refleja en el pilón. No tapa el surtidor.
  return `<g class="pu-procesion">
    <path d="M66 179Q106 194 147 179" fill="none" stroke="#37664c" stroke-width="2"/>
    ${repetir(5,j=>en(69+j*19,181+(4-(j-2)**2)*1.58,.59,farol))}
  </g>`;
}

export function lucesDePlaza(fase) {
  const fin = ['nuevo','espera','fiesta'].includes(fase);
  return `<g class="pu-diciembre">
    ${guirnalda(6,97,71,2,4)}
    ${guirnalda(121,52,28,1,2)}
    ${guirnalda(120,81,29,1,2)}
    ${corona(181,89,.69)}
    ${guirnalda(282,103,27,1,3)}${guirnalda(339,103,24,1,3)}
    ${en(324,69,.54,fin?estrella:lazo)}
    ${fase==='posada'?procesion():''}
  </g>`;
}

function feriaCacao() {
  return `<g class="pu-chocolate">
    <path fill="#593533" opacity=".25" d="M227 207q1-8 47-3 6 8-47 3Z"/>
    <path fill="#875039" d="M230 182h38v5h-38Zm4 5h4v18h-4Zm26 0h4v18h-4Z"/>
    <path fill="#21836b" d="M228 180h42l-2 11h-40Z"/>
    <path fill="#ffe3a6" d="M228 184h41v2h-41Z"/>
    ${en(240,180,1,taza)}${en(261,180,.72,vela)}
  </g>`;
}

function navidadEscuela() {
  return `<g class="pu-papel">
    <path d="M14 98q52 19 120 0" stroke="#713c2d" fill="none" stroke-width="1.2"/>
    ${repetir(5,i=>en(22+i*25,107+(4-(i-2)**2)*1.7,.4+.09*(i%2),estrella))}
    ${guirnalda(217,117,50,2,3)}
    ${en(241,91,.69,lazo)}
    ${en(319,144,.73,farol)}
  </g>`;
}

function navidadCasa(fase) {
  return `<g class="pu-juguetes">
    ${guirnalda(88,90,171,3,6)}
    ${corona(177,129,.81)}
    ${en(68,139,.64,lazo)}
    ${paquete(336,185,1.07,'#137357')}${paquete(355,185,.92,'#bd3740')}
    <g transform="translate(328 204) scale(.84)"><g class="pu-madera">${tren}</g></g>
    ${fase==='reyes'?en(127,123,.72,estrella):''}
  </g>`;
}

export function adornosDeCalle(pagina, fase) {
  if (!fase) return '';
  if (pagina===0) return lucesDePlaza(fase);
  return `<g class="pu-diciembre">${pagina===1
    ? [2,136,270].map(x=>guirnalda(x,107,108,3,4)).join('')+feriaCacao()
    : pagina===2?navidadEscuela():navidadCasa(fase)}</g>`;
}

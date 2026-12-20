// Imprenta del valle. Los dibujos no reciben ningún texto del libro. Las tres
// piezas coexisten en la página, cada una con su propia plancha de colores.
const colores = {
  diploma: ['#448d96','#f7dfac','#ffb978','#b05437','#e27b40'],
  diario: ['#306589','#ffcb8a','#fc9168','#176964','#319484'],
  compra: ['#53a6ac','#ffe7ad','#ffb473','#186961','#3b9d89'],
  venta: ['#a16d8e','#ffcd97','#ee9070','#79415e','#ae6580'],
  traslado: ['#465887','#bbcaec','#f3a18f','#255486','#4574aa'],
};

function tintas(id) {
  const [alto,bajo,sol,tejido,luz]=colores[id];
  const degradado=(nombre,a,b)=>`<linearGradient id="${id}-${nombre}" x2="0" y2="1">
    <stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  return `<defs>
    ${degradado('aire',alto,bajo)}${degradado('nube','#fff9d0',sol)}
    ${degradado('lana',luz,tejido)}${degradado('pelo','#fff3d7','#f3b778')}
    ${degradado('roca','#457a88','#194357')}${degradado('rio','#ffe0a4','#55b2ae')}
    <path id="${id}-pino" d="M0 0l-7 17 4-1-8 13 5-2-9 13 6-2-9 14q16 5 36 0L9 38l6 2-9-13 5 2-8-13 4 1Z"/>
    <path id="${id}-chispa" d="M0-7Q.7-.8 5 0 .7.7 0 7-.9.7-5 0-.9-.8 0-7"/>
    <g id="${id}-oreja"><circle r="12.5" fill="#eda76d"/><circle r="10" fill="#ffe1ab"/><circle r="7.2" fill="#a15b47"/><ellipse cy="3" rx="6.7" ry="4.2" fill="#d58869"/></g>
    <g id="${id}-ojo"><ellipse rx="3.7" ry="4.6" fill="#412728"/><circle cx="-1" cy="-1.6" r="1.3" fill="#fffaef"/></g>
  </defs>`;
}

function util(motivo) {
  if (motivo==='diario') return `<g transform="rotate(-6 52 91)">
    <path fill="#914127" d="M18 75Q38 72 51 80Q66 71 83 75v27Q65 98 51 107Q34 99 18 102Z"/>
    <path fill="#fff4ce" d="M20 71Q39 69 51 77Q65 68 81 71v27Q65 95 51 103Q35 95 20 98Z"/>
    <path fill="#ffe3a0" d="M51 77Q65 68 81 71v27Q65 95 51 103Z"/>
    <path stroke="#ad6440" stroke-width="1.6" fill="none" d="M28 78q8-1 15 2m-15 4q8-1 15 2m-15 4q6-1 10 1m13 12V77"/>
    <path fill="#589389" d="m55 93 7-12 5 6 4-5 6 10-10-1Z"/>
    <path fill="#e77841" d="m44 99 3 1v10l-2-3-2 1Z"/>
    <g transform="rotate(27 78 78)"><path d="M76 60h5v25l-2.5 6-2.5-6Z" fill="#ef9138" stroke="#80432e"/><path d="M76 85h5l-2.5 6Z" fill="#402429"/></g></g>`;
  if (motivo==='traslado') return `<g transform="rotate(-8 50 87)"><rect x="21" y="72" width="58" height="33" fill="#d77845" rx="3"/>
    <path d="M22 72h56v29H22Z" fill="#ffdc90"/><path d="m22 73 27 21 29-21M22 101l20-13m36 13L58 88" fill="#fff5cc" stroke="#e29146" stroke-width="2"/>
    <circle cx="50" cy="90" r="6" fill="#c94b37"/><path fill="#ffe29a" d="m50 86 3 4-3 4-3-4Z"/></g>`;
  if (motivo==='venta') return `<g transform="rotate(7 50 85)"><rect x="24" y="69" width="51" height="35" rx="6" fill="#592e25"/>
    <path fill="#fff5cc" d="m30 76 6-14 16 5 14-3 3 14Z"/><rect x="24" y="75" width="51" height="29" rx="5" fill="#c66b36"/>
    <path d="M70 79H29v20h41Z" fill="none" stroke="#ffe79c" stroke-dasharray="3 2"/><rect x="53" y="82" width="24" height="12" rx="5" fill="#863821"/><circle cx="60" cy="88" r="3" fill="#ffd261"/></g>`;
  return `<g transform="translate(50 87) rotate(${motivo==='diploma'?0:10})">
    <circle cy="2" r="21" fill="#964529"/><circle r="21" fill="#ffb935" stroke="#ffef99" stroke-width="2"/>
    <circle r="16.7" fill="#e48922" stroke="#b9681c" stroke-width="1.7"/>
    <path fill="#ffcf52" d="M-17 0A17 17 0 0 1 13-11L-14 10Z"/>
    ${motivo==='diploma'
    ? '<path fill="#fff0a8" d="M0-14l4 8 9 2-6 7 1 9-8-5-8 5 1-9-6-7 9-2Z"/>'
    : '<path fill="#fff3b8" fill-rule="evenodd" d="M-9-10h4v-4h3v4h3v-4h3v4q9 3 4 10 7 7-4 10v4H1v-4h-3v4h-3v-4h-4V7h2V-7h-2ZM-3-7v5h5q5-2.5 0-5ZM-3 1v6h6q6-3 0-6Z"/>'}
  </g>`;
}

// El cronista siempre lleva su bufanda. El objeto y el gorro cambian con su oficio.
function osito(id,x,y,tam) {
  const diploma=id==='diploma', diario=id==='diario';
  return `<g class="ed-oso" transform="translate(${x} ${y}) scale(${tam})">
    <path fill="#743d31" d="M8 108Q9 60 31 58h38q20 3 23 50Z"/>
    <path fill="url(#${id}-lana)" d="M14 108q3-46 21-48h30q16 4 21 48Z"/>
    <path fill="#a34828" d="M33 64Q12 72 3 61L-8 78q22 6 35-5L14 91l12 8 19-29Z"/>
    <path fill="#f58136" d="M36 61Q12 70 3 58L-8 72q16 10 40-1Z"/>
    <path fill="#af452c" d="M21 55q30 14 59-1l-1 12Q49 84 21 65Z"/>
    <path fill="#fa9037" d="M19 54q32 12 62-1l-2 10Q49 77 21 62Z"/>
    <g class="ed-cabeza" transform="rotate(${diario?-6:diploma?4:-3} 50 34)">
      <use href="#${id}-oreja" x="20" y="17"/><use href="#${id}-oreja" x="80" y="17"/>
      <path fill="url(#${id}-pelo)" stroke="#c7794c" stroke-width="1.2" d="M10 40Q11 5 50 4t40 36q2 26-40 26T10 40"/>
      <path fill="#fff1d9" d="M14 41Q17 8 51 9T86 42q-3 20-36 20T14 41"/>
      <g fill="#fa926b"><ellipse cx="24" cy="47" rx="6" ry="3"/><ellipse cx="76" cy="47" rx="6" ry="3"/></g>
      <g class="ed-parpado"><use href="#${id}-ojo" x="32" y="39"/><use href="#${id}-ojo" x="68" y="39"/></g>
      <ellipse cx="50" cy="48" rx="12" ry="9" fill="#ffe1b7"/>
      <path fill="#492925" d="M44 44q0-4 6-4t6 4q-6 9-12 0"/>
      <path fill="none" stroke="#502725" stroke-linecap="round" stroke-width="2" d="M50 47q-2 9-7 4m7-4q2 9 7 4"/>
      <path fill="url(#${id}-lana)" d="M20 18Q22-4 52-6Q78-6 80 18Z"/>
      <path d="M29 12Q31 2 40-1m-1 12 5-12m6 12V-1m11 12-4-12m14 13Q68 4 62-1" fill="none" stroke="#fff5b6" opacity=".32" stroke-width="2.5" stroke-linecap="round"/>
      <path fill="url(#${id}-lana)" stroke="#133b3c" stroke-opacity=".24" d="M18 14Q50 6 82 14q6 3 2 12-36-8-68 0-4-10 2-12Z"/>
      <path fill="none" stroke="#ffde97" stroke-width="2.5" d="M18 20l5-4 5 3 5-4 5 3 5-4 6 3 6-3 5 4 5-3 5 4 5-3 6 4"/>
      <circle cx="54" cy="-7" r="8" fill="#ffe7aa"/><path fill="#ffc56a" d="M46-8q10 8 16-1Q61 1 54 1t-8-9"/>
    </g>
    ${util(id)}
    <g fill="url(#${id}-pelo)" stroke="#c57443" stroke-width="1.4">
      <ellipse cx="23" cy="88" rx="10" ry="11"/><ellipse cx="77" cy="88" rx="10" ry="11"/>
    </g>
    <g fill="#fff2cc"><ellipse cx="21" cy="85" rx="6" ry="5"/><ellipse cx="75" cy="85" rx="6" ry="5"/></g>
  </g>`;
}

function bosque(id,fila,tono) {
  return `<g fill="${tono}">${fila.map(([x,y,s])=>`<use href="#${id}-pino" transform="translate(${x} ${y}) scale(${s})"/>`).join('')}</g>`;
}
function vuelo(id) {
  return `<g class="ed-brisa" fill="url(#${id}-nube)">
    <path d="M-15 42q15-9 31-6 8-17 25-9 11-13 21 1 12-4 17 7l32 6Zm207-8q13-7 34-7 10-12 17-3 14-1 16 6l21 4Z"/>
    <path opacity=".72" d="M-25 47h99l-21 3H-5Zm294 1q22-8 33-7 5-12 19-8 19-23 33 0l24 6v8Z"/>
  </g><path d="M130 19q7-1 11 5 2-7 10-8M113 26q5 0 8 4 1-5 7-6M155 10q4-1 7 3 2-4 6-4" fill="none" stroke="#334953" stroke-linecap="round" stroke-width="1.7"/>`;
}
// Cumbres independientes del texto del documento. La luz llega desde la izquierda.
function cumbre(id) {
  return `<path fill="url(#${id}-roca)" d="M0 96 37 58 54 65 98 10 107 13 116 2 152 53 168 48 215 96Z"/>
   <path fill="#679697" d="M0 96 37 58 54 65 98 10 107 13 116 2 110 31 91 45 98 52 67 82 81 77 61 96Z"/>
   <path fill="#bad0b7" d="m0 96 37-38-5 16 22-9 44-55-10 30-23 18-17 25 9-15-25 12ZM117 27l9 28 12 13-15-9Z"/>
   <path fill="#ffd9a3" d="m54 65 44-55 9 3 9-11-6 29-15-5-5 12-8-1-15 20Z"/>
   <path fill="#fff8e5" d="m76 38 22-28 9 3 9-11 31 44-15-10-2 8-12-16-2 7-8-14-10 12-1-12ZM149 63l19-15 18 18-15-6-4 6-4-7Z"/>
   <path fill="#c2dfdb" d="m116 2 31 44-15-10-2 8-12-16-2 7 1-18-9 4Z"/>
   <path fill="#1b4255" d="m114 40 16 39 11-7 20 16-32-6-23-29Zm22 8 16 5 16-5-15 14 27 28-30-19Z"/>
   <path fill="#e96a36" d="M115 2v-13l17 4-16 5Z"/><path stroke="#523633" stroke-width="1.6" d="M115 2v-14"/>`;
}

function lago(id) {
  return `<path fill="#356a71" d="M0 79q37-24 84-10 84 33 176 2 57-20 100-16v70H0Z"/>
    <path fill="url(#${id}-rio)" d="M12 85q143-3 340 0v35H12Z"/>
    <path fill="none" stroke="#fff1bf" stroke-linecap="round" stroke-width="1.3" d="M70 90h55m9 1h48m58-2h90M52 96h15m17-2h22m127 0h30m-2 5h40M81 101h54"/>
    <path fill="#1a4851" d="M0 64q25 22 99 23L0 95Zm360 3q-49 15-115 19l115 7Z"/>
    ${bosque(id,[[4,23,1.3],[32,48,.8],[50,57,.53],[64,66,.38],[307,47,.7],[329,57,.54],[349,28,1.04]],'#163f4a')}
    <path fill="#102f39" d="M0 83q32-1 55 12 57 9 89 2 27-11 64-3l78 3 74-15v31H0Z"/>
    <path fill="#579077" d="M0 82q21-1 42 6l34 10-36-5-20 1Zm293 16 67-18v10l-28-1-17 7Z"/>
    <path fill="#ee9a43" d="M0 79q20-2 27 15Q14 81 0 87Zm34 14q4-13 16-10l-12 8q11-2 17 6Zm303 0q4-14 12-13l-6 8q12-7 17 2Z"/>
    <g class="ed-luces" fill="#fff1a1"><use href="#${id}-chispa" x="68" y="60"/><use href="#${id}-chispa" x="292" y="46"/><use href="#${id}-chispa" x="318" y="77"/></g>`;
}

export function frisoDiploma() {
  return `${tintas('diploma')}<g transform="translate(12 12) scale(1.267 1)" clip-path="url(#c-cielo)">
    <path fill="url(#diploma-aire)" d="M0 0h360v100H0Z"/>
    <circle fill="#ffd976" opacity=".4" cx="216" cy="49" r="46"/><circle fill="#fff1bc" cx="216" cy="49" r="36"/>
    ${vuelo('diploma')}
    <path fill="#c19378" d="m0 34 42 22 63-12 72 24 56-39 56 26 37-15 34 26v22H0Z"/>
    <g transform="translate(46 21) scale(.88 .78)">${cumbre('diploma')}</g>
    <g transform="translate(188 31) scale(.7 .62)">${cumbre('diploma')}</g>
    ${lago('diploma')}
  </g>
  <g transform="translate(0 5)">${osito('diploma',61,24,.74)}</g>`;
}

export function billete(tipo) {
  const id=tipo==='venta'||tipo==='traslado'?tipo:'compra';
  return `<svg viewBox="0 0 360 104" aria-hidden="true" focusable="false">${tintas(id)}
    <path fill="url(#${id}-aire)" d="M0 0h360v104H0Z"/>
    <circle cx="250" cy="44" r="38" fill="#ffe896" opacity=".36"/>
    <circle cx="250" cy="44" r="27" fill="#fff1c1"/>${vuelo(id)}
    <path fill="#8f9388" d="m0 49 47 6 74-22 78 33 38-24 14 10 67-31 42 27v36H0Z"/>
    <g transform="translate(16 16) scale(.79)">${cumbre(id)}</g>
    <g transform="translate(204 30) scale(.64)">${cumbre(id)}</g>
    ${lago(id)}
    <path d="M44 72q26-14 51-2t62-10m54-10q45 29 80 18" stroke="#fff5c7" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round" fill="none"/>
    <g fill="#fda22c" stroke="#fff4c5" stroke-width="2"><circle cx="44" cy="72" r="5"/><circle cx="291" cy="68" r="5"/></g>
    ${osito(id,141,20,.8)}
    <g class="ed-luces" fill="#ffef86"><use href="#${id}-chispa" x="135" y="58"/><use href="#${id}-chispa" x="224" y="41"/></g>
  </svg>`;
}

const senda = [[202,159],[168,147],[223,126],[180,108],[218,90],[188,72],[213,57],[208,33]];
// La posición del caminante sigue la longitud recorrida del sendero.
function camino(altitud) {
  const longitudes=senda.slice(1).map(([x,y],i)=>Math.hypot(x-senda[i][0],y-senda[i][1]));
  let resto=Math.max(0,Math.min(1,altitud))*longitudes.reduce((a,b)=>a+b,0);
  let d='M'+senda[0];
  for(const [i,len] of longitudes.entries()){
    if(resto<=len || i===longitudes.length-1) {
      const t=resto/len;
      const [x,y]=senda[i].map((v,j)=>v+(senda[i+1][j]-v)*t);
      return `<path d="M${senda.join('L')}" stroke="white" stroke-dasharray="2 6" stroke-width="2.3"/>
        <path d="${d}L${x} ${y}" stroke="#ff943d" stroke-width="4"/>
        <circle class="ed-luces" cx="${x}" cy="${y}" r="13" fill="#ffb735" opacity=".55"/>
        <circle class="dm-yo" cx="${x}" cy="${y}" r="6" fill="#ff7125" stroke="#fff8dd" stroke-width="3"/>`;
    }
    resto-=len;
    d+='L'+senda[i+1];
  }
  return '';
}

export function portada(altitud, completa = true) {
  // La silueta ya muestra el avance y reserva el alto exacto de la ilustración.
  if (!completa) return `<svg viewBox="0 0 320 204" aria-hidden="true" focusable="false">
    <path fill="#eab088" d="M0 0h320v204H0Z"/><circle fill="#fff0a5" cx="80" cy="78" r="38"/>
    <path fill="#537886" d="m0 112 69-39 39 33 100-73 56 61 56-22v132H0Z"/>
    <g stroke-linecap="round" stroke-linejoin="round" fill="none">${camino(altitud)}</g>
  </svg>`;
  return `<svg viewBox="0 0 320 204" aria-hidden="true" focusable="false">${tintas('diario')}
    <path fill="url(#diario-aire)" d="M0 0h320v196H0Z"/>
    <g fill="#ffe78c"><circle cx="80" cy="78" r="68" opacity=".16"/><circle cx="80" cy="78" r="52" opacity=".38"/><circle cx="80" cy="78" r="38" fill="#fff0a5"/></g>
    <g transform="translate(-15 16) scale(1 1.4)">${vuelo('diario')}</g>
    <path fill="#bc8878" d="m0 104 65-39 23 20 43-19 41 17 64-34 47 32 37-26v95H0Z"/>
    <path fill="#ffdac0" d="m35 83 30-18 23 20-26-11-3 6-4-4Z"/>
    <path fill="#537886" d="m0 89 36 16 59-11 72 24 97-13 56-25v80H0Z"/>
    <g transform="translate(36 30) scale(1.48 1.43)">${cumbre('diario')}</g>
    <g transform="translate(-10 67) scale(.97 1.23)">${lago('diario')}</g>
    <g stroke-linecap="round" stroke-linejoin="round" fill="none">${camino(altitud)}</g>
    ${bosque('diario',[[3,45,2.38],[34,93,1.5],[315,85,1.7],[290,115,1.13],[266,136,.73],[251,139,.66]],'#103d45')}
    <path fill="#092e36" d="M0 128q34 29 61 34t81 22l49 10 64-20 65-25v60H0Z"/>
    <path fill="#82634f" d="M0 204v-24l107-9 33 14 17 19Z"/><path fill="#b78a55" d="m0 180 101-14 39 19-59-3-23 8Z"/>
    ${osito('diario',13,72,1.12)}
    <path fill="#286755" d="M0 159q30 8 40 43l68-8 15 10H0ZM320 162q-30 11-44 24l-49 18h93Z"/>
    <path fill="#c37937" d="M0 171q18-5 23 19 3-21 10-22 2 22-6 29 17-10 25-7-10 13-34 16Zm320 0q-17-1-23 18 0-16-9-15 2 13 7 18-14-7-32 4l35 5Z"/>
    <g class="ed-luces" fill="#ffe79c"><use href="#diario-chispa" x="44" y="69"/><use href="#diario-chispa" x="127" y="125"/><use href="#diario-chispa" x="283" y="42"/></g>
  </svg>`;
}

// Viñetas del día en el Diario y de los dos extremos de una obra.
export function vineta(momento) {
  const noche=momento==='noche', lluvia=momento==='lluvia', tarde=momento==='tarde';
  const [cielo,agua,sierra]=noche?['#2a375f','#6985aa','#485582']:lluvia?['#7aa9af','#99d2c4','#548681']
    :tarde?['#f0a371','#efbd82','#966579']:['#87cdc1','#addec6','#609797'];
  return `<svg viewBox="0 0 230 82" aria-hidden="true" focusable="false">
    <path d="M0 0h230v82H0Z" fill="${cielo}"/>
    <circle cx="${tarde?140:83}" cy="31" r="26" opacity=".28" fill="#fff3c3"/>
    <circle cx="${tarde?140:83}" cy="31" r="19" fill="#ffe692"/>
    ${noche?'<path fill="#2a375f" d="M79 7a18 18 0 0 0 24 22V7Z"/><path fill="#ffefc2" d="M31 8l2 6 5 1-5 1-2 6-1-6-6-1 6-1Zm114 9 1 4 5 1-5 1-1 5-1-5-5-1 5-1Z"/>':
    `<path fill="${lluvia?'#dce8dd':'#fff4cf'}" d="M6 29q7-10 18-8 6-11 19-6 9-3 16 6 12-1 17 8Zm148-12q4-6 16-6 10-14 22-5 10-1 19 11Z"/>`}
    <path fill="${sierra}" d="M0 43 28 31 66 43 107 13 131 34 149 23 201 40 230 27v44H0Z"/>
    <path fill="#fff2c7" d="m83 31 24-18 24 21-20-10-4 6-5-7Zm53 0 13-8 14 5-14-1-4 5-3-3Z"/>
    <path fill="#275661" d="M0 40Q44 31 87 50l49-2q70-22 94-9v28H0Z"/>
    <path fill="${agua}" d="M0 51h230v31H0Z"/>
    <path stroke="#fff9cb" stroke-width="1.6" d="M69 55h37m-28 4h12m31 0h37m-24-4h23m-43 10h21M80 68h23"/>
    <path fill="#133e48" d="M0 23 14 49l-6-2 12 13 7-23 8 18-4-2 10 9 31 4-20 3 31 13H0Zm230 1-18 33-8-20-7 21q-12-10-52 9l24 2-46 13h107Z"/>
    <path fill="#c35938" d="M140 67l21-27 21 24-13 5Z"/><path fill="#ffc05b" d="m132 70 17-27h14l-16 27Z"/>
    <path fill="#fff3a8" d="m157 66 7-16 11 15Z"/>
    <path stroke="#e8f0dc" stroke-width="1.4" fill="none" stroke-linecap="round" d="M186 55q7-5 1-9t5-7"/>
    <path fill="#ff994e" d="M181 64q-3-6 4-10l-1 4 5-4q7 11-8 10"/>
    ${lluvia?'<path stroke="#fff9ed" stroke-width="1.4" d="M28 28l-4 7m16-5-5 9m14-8-4 7m136-20-3 6m14-5-4 8m13-9-4 6"/>':''}
  </svg>`;
}

// Grabado del pliego. Está visible incluso con la edición cerrada.
export const cabeceraDiario = `<svg class="dia-sierra" viewBox="0 0 410 62" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="ed-vista" x2="0" y2="1">
      <stop stop-color="#55ada5"/><stop offset="1" stop-color="#10737a"/>
    </linearGradient>
    <linearGradient id="ed-alba" x2="0" y2=".85">
      <stop stop-color="#ffe396"/><stop offset="1" stop-color="#f2793d"/>
    </linearGradient>
    <path id="ed-pino" d="m0 0-5 11 3-1-5 10 4-1-6 9 8-1v4h2v-4l8 1-6-9 4 1-5-10 3 1Z"/>
  </defs>
  <g class="dia-astro">
    <path fill="none" stroke="currentColor" stroke-linecap="round" d="M226 2v8m-12-7 3 9m-13-4 6 8m27-13-2 8m15-3-7 8m17 1-12 6m17 3-14 3m18 6h-17"/>
    <circle cx="226" cy="36" r="22" fill="url(#ed-alba)"/>
    <path fill="#fff2b6" opacity=".65" d="M206 28q13-5 26-1l13 1-21 1zM212 33h33l-20 3z"/>
  </g>
  <path class="dia-luna" fill="#ffe9a7" d="M235 9a19 19 0 1 0 14 30 21 21 0 0 1-14-30Zm19 5 1 5 5 1-5 1-1 5-1-5-5-1 5-1Z"/>
  <path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" d="M12 52h386M40 57h121m82 0h127M87 37h38l7-4h16m130 1h20l6 3h21M137 13q5-1 9 4 4-6 10-6m-30 10q4 0 6 3 3-4 7-4"/>
  <path fill="#697c8a" d="m56 51 46-15 12 6 34-18 15 7 27-24 40 32 24-14 19 9 14-7 56 24Z"/>
  <path fill="url(#ed-vista)" d="m75 51 66-20 12 4 38-30 28 29 14-3 15 11 12-6 37 15Z"/>
  <path fill="#13424e" d="m140 51 33-19 18-27-8 26 10-9 9 20 8-8 18 12 18-4 64 9Zm-52 0 45-12 17 3-14 2-16 7Z"/>
  <path fill="#fff4cf" d="m155 33 36-28 28 29-21-15 6 11-14-16-10 13 3-9-12 11 4-7Zm77 8 22-16 13 8-13-3-7 6 2-4Z"/>
  <path fill="#feac51" d="m191 5 28 29-14-8-8-11ZM93 48l48-17 11 4-13-1Z"/>
  <path fill="#5ac2bc" d="m180 47 50-3-21 4 30 3-36 5 23 3-21 2-21-4 37-6-25-2Z"/>
  <g fill="#133f43" stroke="#7fcabc" stroke-width=".46">
    <use href="#ed-pino" transform="translate(59 24) scale(.9)"/>
    <use href="#ed-pino" transform="translate(73 15) scale(1.19)"/>
    <use href="#ed-pino" transform="translate(85 29) scale(.72)"/>
    <use href="#ed-pino" transform="translate(311 23) scale(.92)"/>
    <use href="#ed-pino" transform="translate(328 12) scale(1.27)"/>
    <use href="#ed-pino" transform="translate(342 26) scale(.82)"/>
  </g>
  <path fill="#ffe2a0" d="M275 50V39l9-11 11 11v11Z"/>
  <path fill="#bb6035" d="M294 39h13v11h-13z"/>
  <path fill="#e98845" d="m272 39 12-13h15l12 14h-18l-9-10-8 10Z"/>
  <path fill="#143a42" d="M282 50v-9h5v9m10-20v-7h4v11"/>
  <path fill="none" stroke="#fff0bc" stroke-width="1.5" d="M298 43h5v3h-5Zm1-23c3-7-12-4-7-12"/>
  <path fill="currentColor" d="m28 35 2 5 5 1-5 2-2 5-2-5-5-2 5-1Zm353-5 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"/>
</svg>`;

// Miniaturas del mapa. Solo reciben tema, diseño del banderín y fase 0–4.
// Nombres, fechas e importes se escriben como texto fuera de la ilustración.


export const BANDERAS = { sol: 'Sol', luna: 'Luna', pino: 'Pino', flor: 'Flor' };
const signos = {
  sol: ['#b7431a', 'M0-9L2-5 7-6 5-2 9 1 5 3 6 7 2 6 0 10-2 6-7 7-6 2-10 0-6-2-7-7-2-5Z'],
  luna: ['#4643a2', 'M6-7A9 9 0 1 0 7 6A8 8 0 0 1 6-7Z'],
  pino: ['#087057', 'M0-10L-7 0H-4L-9 6H-2V10H2V6H9L4 0H7Z'],
  flor: ['#ae2857', 'M0-3C-9-15-13-2-5 0C-17 6-4 12 0 5C7 14 15 3 5 0C15-6 4-13 0-3Z'],
};

export function bandera(id, atributos = '') {
  const [fondo, d] = signos[id] ?? signos.sol;
  return `<svg ${atributos} viewBox="0 0 50 34" aria-hidden="true" focusable="false"><path d="M1 4Q10-1 24 3T49 4L41 17 48 28Q42 32 24 29T1 31Z" fill="${fondo}"/>
    <path d="M32 7L44 6L37 16L43 26Q35 28 29 26Z" fill="#220d31" opacity=".23"/>
    <path fill="#fff5b6" transform="translate(18 16)" d="${d}"/></svg>`;
}

function pinos() {
  let d = '';
  for (let i = 0; i < 37; i++) {
    const h = 13 + Math.round(11 * Math.cos(i * .72) + 6 * Math.sin(i * .35)) + (i < 7 || i > 30 ? 24 : 6);
    d += `M${i * 13} ${133 - h}l7 ${h * .52}h-3l7 ${h * .48}h-21l6 -${h * .48}h-3Z`;
  }
  return d;
}
const bosque = pinos();

function obra(familia, fase) {
  const casa = familia
    ? `<path fill="#8c4430" d="M25 102V71L53 55L83 72V102Z"/>
      <path fill="#ffb75d" d="M27 102V71L52 56L68 70V102Z"/>
      <path fill="#bc433a" d="M16 74L49 48L75 52L94 74H67L50 57L24 77Z"/>
      <path fill="#ffe5a6" d="M17 73L49 48L70 73L67 75L49 55L23 77Z"/>
      <path fill="#673431" d="M44 102V84A6 6 0 0 1 56 84V102ZM32 80H40V92H32ZM59 80H66V92H59Z"/>
      <path fill="#fff4ad" d="M33 81H39V90H33ZM60 81H65V90H60ZM72 80H78V89H72Z"/>`
    : `<path fill="#2d2c54" d="M25 101V70Q51 17 80 69V101Z"/>
      <path fill="#b27390" d="M30 101V75H71V101ZM22 70A30 30 0 0 1 82 70Z"/>
      <path fill="#efac88" d="M27 68Q35 41 53 41Q39 48 40 68Z"/>
      <path fill="#282842" d="M18 69H85V75H18ZM44 101V88A7 7 0 0 1 58 88V101Z"/>
      <path fill="#97b8c7" d="M52 60L80 32L92 50L58 67Z"/>
      <path fill="#ffcc93" d="M73 34L79 29L97 49L90 54ZM34 82H40V93H34ZM62 82H68V93H62Z"/>`;
  return `<g transform="translate(5 39)">
    <path fill="#2b2233" d="M4 99H103V105H4Z"/>
    ${fase < 2 ? `<path fill="#e68547" d="M16 99L41 64L82 72L98 99Z"/><path fill="#ffd26e" d="M16 99L41 64L63 99Z"/><path fill="#45324b" d="M27 99L41 78L55 99Z"/>` : casa}
    ${fase >= 1 ? `<path fill="#603020" d="M2 109V88H7V109ZM21 109V88H26V109ZM80 109V88H85V109ZM98 109V88H103V109Z"/>
       <path fill="#e1a071" d="M0 94V90H30V94ZM77 94V90H105V94Z"/>` : ''}
    ${fase >= 3 ? `<path d="M5 88H-1V75H10V88ZM101 88H95V75H106V88Z" fill="#ffb64d"/>
      <path fill="#fff4ac" d="M1 77H7V85H1ZM97 77H103V85H97Z"/><path class="cm-luz" fill="#fff7a2" opacity=".28" d="M4 99A18 18 0 1 1 4.1 99M101 99A18 18 0 1 1 101.1 99"/>` : ''}
  </g>`;
}

const monolito = `<g class="cm-hito">
  <path fill="#3d3a45" d="M321 148V141H329L337 100H355L364 141H371V148Z"/>
  <path fill="#ffca69" d="M318 143H373V148H318ZM330 139L337 101H346V139Z"/>
  <path fill="#da743a" d="M346 101H355L362 139H346Z"/>
  <path fill="#fff0a4" d="M346 74L352 84L365 87L355 97L358 110L346 103L334 110L336 97L327 87L340 85Z"/>
  <path fill="#e99a32" d="M346 76V93L356 108L354 96L363 88L351 85Z"/>
</g>`;

// Cuatro rincones reconocibles aun en una ficha de 300 px. El mismo
// refugio se construye delante. El ala derecha se reserva al monumento.
export const LUGARES={mirador:'Mirador',lago:'Lago',pinar:'Pinar',estacion:'Estación'};
const pino=(x,y,k,color)=>`<g transform="translate(${x} ${y}) scale(${k})">
  <path fill="#58403e" d="M-2-26h4V1h-4z"/>
  <path fill="${color}" d="M0-65l10 20-4-1 9 18-6-1 12 23Q0-2-21-6l11-23-6 2 10-19-5 1z"/>
  <path fill="#ffe899" opacity=".3" d="M0-65v14l-10 6zm0 21v10l-14 7zm0 16v15l-20 7z"/>
</g>`;
const paisajes={
  mirador:`<path fill="#62434d" d="M133 110h150v8H133zm7 8h7v19h-7zm118 0h6v20h-6z"/>
    <path d="M137 112v-17h138v17m-117-17v17m24-17v17m52-17v17m23-17v17" fill="none" stroke-width="4" stroke="#a4654e"/>
    <path stroke="#ffd797" stroke-width="3" d="M134 93h145m-148 18h154"/>
    <path d="m187 112 19-31 19 31m-19-28v28" stroke="#372d47" stroke-width="5" fill="none"/>
    <g transform="translate(207 79) rotate(-25)">
      <g class="cm-visor">
        <path fill="#25344b" d="M-27-4H4v9h-31z"/>
        <path fill="#eda953" d="M-16-7 30-11v22l-46-4Z"/>
        <path fill="#fff6b7" d="M-16-7 30-11v5L-16-4Z"/>
        <path fill="#164459" d="M26-13h8v26h-8zM-2-8h5v16h-5z"/>
        <path fill="#79d4df" d="M34-10Q46 0 34 10Z"/>
      </g>
    </g>${pino(116,135,.6,'#154c4c')}${pino(299,128,.83,'#1d554e')}`,
  lago:`<path fill="#248593" d="M105 110q65-12 192 1l16 20-42 3-26 6-59-2-43-9-45-4z"/>
    <path fill="#84dbcd" d="M118 109q91-11 179 2zm6 9h56l-39 3zm91 10h69l-14 2h-64zm22-12h62l-14 2z"/>
    <path class="cm-luz" fill="#fff2b8" d="M154 125h89l-39 2h-46Zm-35-10h49l-26 2h-19zm90 20h51l-40 1z"/>
    <g class="cm-bote"><path d="M199 117V65" stroke="#4b3032" stroke-width="3"/>
      <path fill="#fff5d6" d="M195 109h-35l35-37z"/><path fill="#ffac50" d="M202 109V69q30 14 33 40z"/>
      <path fill="#ef694f" d="m202 78 23 13 5 8-28-12zm-3-13V54l24 6z"/>
      <path fill="#77394a" d="M155 112h86l-13 11h-61z"/><path fill="#f8b771" d="M154 112h88l-5 4h-79z"/>
    </g>${pino(115,133,.43,'#166157')}${pino(306,136,.58,'#163849')}`,
  pinar:`${[[117,125,.76],[139,112,.98],[158,123,.76],[180,118,.91],[239,126,.7],[262,112,.8],[284,119,1.15],[303,128,.82]].map(([x,y,k],i)=>pino(x,y,k,i%2?'#165456':'#33766a')).join('')}
    <path fill="#39394d" d="M130 123l40-28h20l8-10h30l18 16 33 24z"/>
    <path fill="#348c93" d="M197 86h31l-8 17 11 19 30 10-67 6-33-6 40-10z"/>
    <path fill="#97e2e4" d="M200 86h18l-3 18 7 20-18 1z"/>
    <path fill="#ffefcb" class="cm-luz" d="M202 86h6l2 29zm9 5 4 17-2-5zm-22 33q7-9 12-2 4-8 14-1 11-4 20 5z"/>
    <path fill="none" stroke="#ffd684" stroke-width="3.5" d="M161 92q45 38 99-1m-95 6v15m87-14v19"/>
    <path fill="none" stroke="#774438" stroke-width="5" d="M154 103q55 30 109-2"/>`,
  estacion:`<path fill="#39374e" d="M106 105h201v10H106zm14 8h10v19h-10zm64 0h10v22h-10zm93 0h10v21h-10z"/>
    <path stroke="#ffca80" stroke-width="3" d="M110 106h198"/>
    <g class="cm-convoy">
      <path fill="#713343" d="M141 73h62v30h-62zm71 12h80v17h-80z"/>
      <path fill="#e66938" d="M143 75h57v21h-57zm70-3h31v25h-31zm31 12h44v13h-44z"/>
      <path fill="#243746" d="M137 76l6-8h54l8 8zm70-3 7-8h30l7 8zm57-5h16l-4 16h-8z"/>
      <path fill="#ffeca8" d="M146 78h13v11h-13zm18 0h13v11h-13zm18 0h14v11h-14zm35-2h21v12h-21zM284 83h6v12h-6z"/>
      <path stroke="#ffbd50" stroke-width="3" d="M141 94h58m45-9h36m-17-16h17"/>
      <path class="cm-vaho" fill="#ffecc6" opacity=".8" d="M272 64q-3-10-20-5-25 1-20-12 5-8 17-3 21-7 23 20z"/>
      ${[151,192,223,243,277].map(x=>`<circle cx="${x}" cy="99" r="6" stroke="#202d40" stroke-width="4" fill="#f9c772"/>`).join('')}
    </g>${pino(116,133,.49,'#214954')}${pino(306,138,.55,'#245660')}`,
};

// Un guía con pañuelo, impermeable y brújula. Ningún detalle de la
// cuenta entra en los dibujos, ni siquiera para las metas compartidas.
function explorador(familia){
  const ropa=familia?'#236583':'#266c67',bufanda=familia?'#ff9440':'#ef6846';
  return `<g class="cm-guia" transform="translate(417 155)">
    <ellipse fill="#12203a" opacity=".45" rx="42" ry="6"/>
    <path fill="#422f40" d="M-27-2q-6-7 6-15h39q15 8 8 15h-21l-4-8-5 8Z"/>
    <path fill="#ab5a3d" d="M-28-4q-3-10 15-13l8 10v3zm57 0q4-10-17-13L6-7v3z"/>
    <path fill="${ropa}" d="M-31-16q0-32 16-38h33q15 9 13 38-31 9-62 0Z"/>
    <path fill="#ffdc87" d="M-28-20q26 7 56 0v4q-28 7-56 0z"/>
    <g class="cm-cabeza">
      <path fill="${bufanda}" d="M-30-54h60v9l-19 6-22-1-13 16-13-5 10-15Z"/>
      ${[-28,28].map(x=>`<circle cx="${x}" cy="-91" r="13" fill="#f8c5a1"/><circle cx="${x}" cy="-91" r="8.5" fill="#b66958"/>`).join('')}
      <path fill="#ecba98" d="M-37-72q1-30 37-30t37 30q5 29-37 29t-37-29Z"/>
      <path fill="#fff1d3" d="M-36-73q1-29 35-29 33 0 36 28 4 26-34 27-40 1-37-26Z"/>
      <path fill="${ropa}" d="M-32-89q6-25 32-25t33 25z"/>
      <path fill="#ebb861" d="M-31-92q33-8 63 0v6h-63z"/>
      <path fill="${ropa}" d="M-41-85q41-16 83 0-31 7-83 0"/>
      <path fill="#ffda6f" d="M-7-101l7-7 7 7-7 7Z"/>
      <ellipse fill="#fffaf1" cy="-61" rx="17" ry="11"/>
      ${[-1,1].map(k=>`<ellipse cx="${k*24}" cy="-60" rx="6" ry="3" fill="#ff927c"/>
      <circle cx="${k*16}" cy="-70" r="5" fill="#342337"/><circle cx="${k*16-1.5}" cy="-71.5" r="1.5" fill="#fff"/>`).join('')}
      <path fill="#382332" d="M-7-65q0-4 7-4t7 4l-7 6Z"/>
      <path stroke="#382332" fill="none" stroke-width="2.5" stroke-linecap="round" d="M0-61q-2 8-8 3m8-3q2 8 8 3"/>
    </g>
    <circle cy="-31" r="14" fill="#f8bc5c" stroke="#9d4939" stroke-width="2"/>
    <circle cy="-31" r="10" fill="#fff1cd"/>
    <path fill="#d45437" d="M-5-26l3-7 8-5-4 9z"/><path fill="#234a54" d="M-5-26l3-7 4 4z"/>
    <path fill="#ffdfbf" d="M-15-38a9 9 0 1 0 .1 0m30 0a9 9 0 1 0 .1 0"/>
  </g>`;
}

export function cumbreIlustrada(tipo, emblema, fase, destino='mirador') {
  const lugar=Object.hasOwn(LUGARES,destino)?destino:'mirador';
  const familia = tipo === 'familia';
  const fondo = familia ? '#679c9c' : '#756788', valle = familia ? '#27635a' : '#353456';
  const pico = familia ? 207 : 248;
  const banderaSvg = bandera(emblema, 'width="48" height="33"');
  return `<svg viewBox="0 0 468 166" class="cm-lamina oso-ilu" aria-hidden="true" focusable="false">
    <circle fill="#fff3a4" cx="${familia ? 336 : 122}" cy="54" r="30"/>
    ${familia ? `<path class="cm-brisa" fill="#fff9dc" d="M-10 48Q24 39 41 42Q65 17 96 42L138 48ZM269 68Q289 50 320 61Q352 54 381 68Z"/>`
      : `<path fill="#fff4ad" class="cm-luz" d="M21 21h4v4h-4ZM183 21h3v3h-3ZM343 56l3-7 3 7 6 2-6 2-3 6-3-6-6-2ZM380 28h4v4h-4ZM75 33h3v3h-3ZM431 51h4v4h-4Z"/>`}
    <path fill="${fondo}" d="M0 120V61L57 86L98 63L130 73L171 48L258 87L322 67L350 76L402 40L468 83V120Z"/>
    <path fill="${valle}" d="M0 120V82L80 96L168 71L248 108L401 55L468 78V120Z"/>
    <path fill="${familia ? '#51b1b4' : '#aa8da4'}" d="M0 111H468V142H0Z"/>
    <path class="cm-luz" fill="#fff6b8" d="M140 116H203L187 118H144ZM267 121H328L300 124H265ZM194 127H250L236 129H189Z"/>
    <g transform="translate(${pico - 220} 0)">
      <path fill="${familia ? '#275670' : '#363454'}" d="M57 110L119 94L157 71L174 72L202 51L220 41L238 52L264 68L295 75L316 95L355 111Z"/>
      <path fill="${familia ? '#71b2ac' : '#c88983'}" d="M57 110L119 94L157 71L174 72L202 51L220 41L204 77L175 83L163 96Z"/>
      <path fill="#fff0ce" d="M166 76L199 51L220 41L245 56L272 71L242 64L249 76L222 60L211 74L202 62Z"/>
      <path fill="#bec8d6" d="M220 41L245 56L272 71L242 64L249 76L222 60L211 74Z"/>
      <path d="M220 42V7" stroke="#4b3443" stroke-width="4"/>
      <g transform="translate(220 5)"><g class="cm-izar">${banderaSvg}</g></g>
    </g>
    <path d="${bosque}" fill="${valle}"/>
    <path fill="${valle}" d="M0 128q150-8 264 0t204-4v16H0Z"/>
    <path fill="${familia ? '#83bd5d' : '#7b7795'}" d="M0 128Q73 112 176 133Q227 143 329 124T468 131V166H0Z"/>
    <path fill="${familia ? '#347352' : '#3f456c'}" d="M0 151Q123 118 214 149Q266 162 363 138T468 146V166H0Z"/>
    <path fill="#f2b675" d="M48 139H61Q73 144 130 149T188 166H138Q137 159 89 154T48 139Z"/>
    <g data-paraje="${lugar}">${paisajes[lugar]}</g>
    ${obra(familia, fase)}
    ${fase === 4 ? monolito : ''}
    ${explorador(familia)}
    <path fill="#ffdd76" d="M253 147l-6-8 8 3 6-5-1 9ZM280 160l-4-7 7 2 4-7 2 9ZM312 145l-4-8 6 3 5-7 2 11Z"/>
    <path class="cm-confeti" fill="#ffdf77" d="M41 43l6-10 5 11 10 3-11 5-4 10-5-10-10-4ZM171 93l5-11 5 10 12 4-12 4-4 10-5-11-11-3ZM309 47l6-13 5 12 12 4-12 5-4 9-6-10-11-4ZM403 37l6-11 6 11 12 3-11 5-7 12-4-11-12-6Z"/>
  </svg>`;
}

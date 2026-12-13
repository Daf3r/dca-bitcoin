// 79 · Cuatro vistas a pie de calle. Los colores de la casa son los
// mismos del primer tejado y fachada del pueblo en la portada.
import { FIGURAS_CIELO } from './arte.js';
import { pose, paseoFamiliar } from './arte-osos-poses.js';
import { adornosDeCalle, mesaDePlaza, pinoDePlaza, puestoNavideno } from './arte-navidad.js';
import { juntoAlBuzon, oficioPlaza, patio, puesto } from './arte-oficios.js';
import { svgVecinos } from './arte-vecinos.js';
import { hitoEnPlaza, motivo } from './arte-almanaque.js';

const repetir = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const oso = (x, y, h, nombre) => `<g transform="translate(${x} ${y})">${pose(nombre, { tam: h, plantar: false })}</g>`;

// La misma figura que sobre la montaña, en el claro entre el volcán y
// la luna. Un solo trazo para todas sus estrellas, sin sortear posiciones.
function figuraDeTemporada() {
  const cielo = window.libroCielo;
  const figura = cielo.figuraDelCielo(cielo.dia());
  const estrellas = FIGURAS_CIELO[figura];
  if (!estrellas) return '';
  const d = estrellas.map(([x,y,r]) => {
    const cx = (236 + x * 26).toFixed(1), cy = (26 + y * 26).toFixed(1);
    return `M${cx} ${cy}m-${r} 0a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 -${r*2} 0`;
  }).join('');
  return `<path data-figura="${figura}" fill="#fff3cb" d="${d}"/>`;
}

function cielo(crece, pagina) {
  // Desde la escuela, dejar libre el círculo que barren las aspas del molino.
  const sol = pagina === 2 ? 'translate(370 30) scale(.82)' : 'translate(314 48)';
  const luna = pagina === 2 ? 'translate(370 30) scale(.82)' : 'translate(314 34)';
  const estela = `<path fill="url(#pu-estela)" d="M-42 0 -1-1.1V1.1Z"/>
    <path fill="#fff3cf" d="m0-3 1 2 3 1-3 1-1 2-1-2-3-1 3-1Z"/>`;
  return `<defs>
    <linearGradient id="pu-estela"><stop stop-color="#98f6ff" stop-opacity="0"/><stop offset="1" stop-color="#fff2bd"/></linearGradient>
    <radialGradient id="pu-nacar"><stop stop-color="#edeeff" stop-opacity=".6"/><stop offset="1" stop-color="#83c4ff" stop-opacity="0"/></radialGradient>
    <linearGradient id="pu-luz" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="var(--pu-cielo)"/><stop offset=".62" stop-color="var(--pu-fondo)"/>
    </linearGradient>
    <radialGradient id="pu-oro"><stop stop-color="#fff9a4"/><stop offset="1" stop-color="#ffb666" stop-opacity="0"/></radialGradient>
    </defs>
    <path fill="url(#pu-luz)" d="M0 0H400V230H0Z"/>
    <g class="pu-sol" transform="${sol}">
      <circle fill="url(#pu-oro)" r="66"/>
      <circle fill="#fff5b7" r="22"/>
    </g>
    <g class="pu-estrella">
      <path fill="#d7f4ff" opacity=".72" d="${repetir(40,i => {
        const x = (i*93)%402, y = 6+(i*i*53)%55;
        if (x > 221 && x < (pagina === 2 ? 400 : 341)) return '';
        return `M${x} ${y}l1-1.7 1 1.7-1 1.7Z`;
      })}"/>
      ${figuraDeTemporada()}
      <path fill="#ffe5a5" d="M112 11l1 4 4 1-4 1-1 4-1-4-4-1 4-1ZM${pagina === 2 ? 312 : 364} 20l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>
      <g transform="${luna}">
        <circle class="pu-aureola" r="61" fill="url(#pu-nacar)"/>
        <circle class="pu-cerco" r="30" fill="none" stroke="#bdeaff" opacity=".48"/>
        <g id="pu-fase" transform="scale(1.12)"></g>
      </g>
      <g transform="translate(259 6) rotate(155)"><g class="pu-fugaz">${estela}</g></g>
      <g transform="translate(134 5) rotate(20)"><g class="pu-fugaz pu-tardia">${estela}</g></g>
    </g>
    <path class="pu-nubes" fill="#fffae4" d="M-22 41q10-14 25-9q16-24 36-9q15-2 21 9q22-1 30 9ZM228 56q7-9 20-10q14-22 38-4q14-4 18 7q16-2 22 7Z"/>
    <path fill="var(--pu-lejos)" d="M-10 95L39 52L53 61L94 48L102 53L130 41L166 58L185 52L221 73L261 64L301 86L364 49L410 82V133H-10Z"/>
    <path fill="var(--pu-monte)" d="M-10 107L65 75L116 86L148 68L183 30L191 28L196 20L240 66L268 75L298 97L380 64L420 103V152H-10Z"/>
    <path fill="var(--pu-roca)" d="M196 20L187 62L198 50L180 88L219 67L215 55L240 66ZM65 75L44 98L105 83Z"/>
    <path fill="#ffeecf" d="M159 56L183 30L191 28L196 20L230 56L207 41L199 50L195 36L177 51L181 40Z"/>
    <path fill="#173c45" d="${repetir(42,i=>`M${i*10} ${88 - Math.round(10*Math.sin(i*.6))}l6 16h-3l7 17h-20l7-17h-3Z`)}"/>
    <path fill="var(--pu-verde)" d="M0 93Q53 82 125 105T250 100T400 84V230H0Z"/>
    <g class="pu-lomas">${repetir(crece, i=>`<g transform="translate(${108+i*34} ${117-i%3*7}) scale(.37)">${casa(i%2?'#f1bf6d':'#f1dfbf', '#c35640')}</g>`)}</g>
    <path fill="var(--pu-plaza)" d="M0 156Q84 109 229 127Q306 126 400 158V230H0Z"/>
    <path fill="var(--pu-tierra)" d="M0 188Q55 169 147 176T344 174L400 168V230H0Z"/>
    <path fill="#714338" opacity=".29" d="${repetir(24,i=>`M${(i*83)%390} ${180+(i*i*17)%50}l8-1 7 2-13 2Z`)}"/>`;
}

function casa(pared, teja, clase = '') {
  // Base de 106 unidades, a la altura de la acera.
  return `<path fill="#473942" d="M-4-62L78-78L103-65V-4L82 0H0Z"/>
    <path class="${clase}" fill="${pared}" d="M0 0V-61H83V0Z"/>
    <path fill="#44273d" opacity=".24" d="M0-59H83V-37L60-48H0ZM0-7H83V0H0Z"/>
    <path fill="#292b36" d="M33 0V-27A10 10 0 0 1 53-27V0Z"/>
    <path fill="#86503c" d="M36-2V-27A7 7 0 0 1 50-27V-2Z"/>
    <path fill="#edbe72" d="M38-21V-23H48V-21ZM38-17H41V-14H38Z"/>
    <path fill="var(--pu-ventana)" stroke="#653d36" stroke-width="3" d="M9-35H25V-15H9ZM61-35H77V-15H61Z"/>
    <path fill="#2a253b" opacity=".37" d="M9-35h16v4H12v16H9ZM61-35h16v4H64v16h-3Z"/>
    <path fill="#ffedbc" opacity=".65" d="M13-31h5l-4 7h-3ZM65-31h5l-4 7h-3Z"/>
    <path fill="#824535" d="M16-34h2v19h-2ZM9-27h16v1H9ZM68-34h2v19h-2ZM61-27h16v1H61Z"/>
    <path fill="#f3d5b5" d="${[9,61].map(x=>`M${x}-35h6l-4 12 3 8h-5Zm16 0h-6l4 12-3 8h5Z`).join('')}"/>
    <path fill="#6e3833" d="M-5-50V-57H86L108-69L105-61L86-49ZM8-14H26V-11H8ZM60-14H78V-11H60Z"/>
    <path fill="${teja}" d="M-7-54L13-80H108L86-54Z"/>
    <path class="pu-rocio" fill="#ffefc5" d="M-5-55L-2-59H36L27-56ZM31-56L52-60H75L63-57ZM81-55L90-59L87-55Z"/>
    <path class="pu-rocio" fill="#b8edef" d="M10-53q-3 5 0 5t0-5ZM22-50q-2 4 0 4t0-4ZM60-53q-2 5 0 5t0-5Z"/>
    <path fill="none" stroke="#512f3c" stroke-width="1.8" opacity=".42" d="${repetir(10, i=>`M${i*9.3-2}-54l20-26`)}"/>
    <path fill="#fff1ba" opacity=".5" d="M12-82H109L106-78H10Z"/>
    <path fill="#693c33" d="M75-72V-93H84V-72ZM72-91V-96H87V-91Z"/>`;
}

function arbol(x, y, k, flor = false) {
  const rosa = flor && document.documentElement.dataset.flor === 'maquilishuat';
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <path fill="#623f31" d="M-16 1L-6-5L-4-41L-24-66L0-50L18-76L7-42L4-8L18 0Z"/>
    <path fill="#af6943" d="M-3 0L0-45L18-65L4-43L2-9Z"/>
    <g class="pu-copa">
      <path fill="${rosa?'#ad494e':'#165144'}" d="M-46-61Q-66-87-35-94Q-29-122-8-112Q14-135 33-103Q57-104 51-81Q67-52 33-53Q20-39 5-57Q-8-46-21-57Q-38-48-46-61Z"/>
      <path fill="${rosa?'#ff9085':'#3e8a50'}" d="M-51-76Q-57-90-35-94Q-29-122-8-112Q14-135 33-103Q57-104 51-81Q42-72 26-78Q9-60-9-74Q-24-65-36-79Z"/>
      <path fill="${rosa?'#ffd599':'#afd55b'}" d="${repetir(19,i=>`M${-37+(i*23)%75} ${-105+i*i*7%37}l4-5 2 5-3 3Z`)}"/>
    </g></g>`;
}

// El lunes el panadero descansa, igual que en la calle de la portada.
export function repartoDelDia(dia,hora,lluvia) {
  if (lluvia || hora<4.5 || hora>=11 || new Date(dia+'T12:00:00Z').getUTCDay()===1) return '';
  return hora<6 ? 'horno' : hora<7.5 ? 'reparto' : 'entrega';
}

function panadero(cargando) {
  const silueta = svgVecinos([{t:'panadero',r:1,k:5,x:0,y:0}]);
  const radios = [-10.7,11.9].map(cx=>`M${cx}-10v9m-4.5-4.5h9m-7.5-3 6 6m0-6-6 6`).join('');
  return `<path fill="none" stroke="#e9ce91" stroke-width=".7" d="${radios}"/>
    ${silueta}
    <path fill="#fff7e9" stroke="#a3634d" stroke-width=".8" d="M-4-38q-4-4-1-6 2-2 4-1 3-6 7-2 6-1 6 4l-3 4v2Z"/>
    <path fill="#ce4339" d="M-5-38L9-39v3H-5Z"/>
    <path fill="#fff0cc" d="M-4-16h-16l2 4H-9Z"/>
    <path fill="#a85b33" stroke="#7f442f" stroke-width=".5" d="M-19-18H-7l-1 6H-18Z"/>
    <path fill="#ffc766" d="M-19-18H-7v1H-19Zm2 2H-9v1H-17Z"/>
    <path stroke="#b36a37" stroke-width="1" fill="#ffd288" d="M-19-18q1-9 7-1 3-5 5 1Z"/>
    <path fill="#fff7de" d="M-17-21l3 2-1-2Zm6 0 2 2-1-2Z"/>
    ${cargando?'':'<path fill="#ffd370" d="M10-21h5v3h-5Z"/>'}`;
}

function panaderia(turno) {
  if (!turno) return '';

  return `<g class="pu-pan" data-reparto="${turno}">
    <path fill="#b0563e" d="M98 177V151a22 22 0 0 1 44 0v26Z"/>
    <path fill="#733c35" d="M96 177h48v5H96ZM103 167v-10a17 17 0 0 1 34 0v10Z"/>
    <path fill="#392333" d="M107 164v-8a13 13 0 0 1 26 0v8Z"/>
    <path fill="#ff9539" class="pu-llama" d="M108 163q3-12 6-9l2 4 5-13q7 5 5 13l4-5 2 10Z"/>
    <path fill="#ffd687" d="M98 164h45v4H98Zm9-4q6-9 13 0zm14 0q6-9 12 0Z"/>
    ${turno!=='entrega' ? `<g transform="translate(110 212)"><g class="pu-bici">${panadero(true)}</g></g>` : ''}
  </g>`;
}

// 209 · Los cordeles cuelgan de la torre y del alero de la plaza.
// En la lluvia se refugian las aves. Las luces quedan bajo los tejados.
function ambientePlaza(lluvia) {
  const noche = document.documentElement.dataset.cielo === 'noche';
  const faroles = repetir(8,i=>{
    const x=9+i*13,y=61+Math.round(9*Math.sin(i*.42));
    return `<path transform="translate(${x} ${y})" d="M-3 0h6l1 5-4 3-4-3Z" fill="${['#ff754f','#ffd356','#42af99'][i%3]}"/>`;
  });
  return `<g class="pu-tendido">
    <path fill="none" stroke="#674143" stroke-width="1.6" d="M-6 57Q57 82 124 57M278 101Q340 127 404 101"/>
    <g class="pu-banderines">${faroles}</g>
    <path stroke="#ffe09c" stroke-linecap="round" stroke-width="3.5" d="${repetir(9,i=>`M${289+i*13} ${107+Math.round(8*Math.sin(i*Math.PI/8))}v1`)}"/>
    <g class="pu-guirnalda">
      <path stroke="#ffad39" stroke-linecap="round" stroke-width="12" opacity=".38" d="${repetir(8,i=>`M${9+i*13} ${65+Math.round(9*Math.sin(i*.42))}v1`)}"/>
      <path stroke="#fffbb6" stroke-linecap="round" stroke-width="4" d="${repetir(8,i=>`M${9+i*13} ${64+Math.round(9*Math.sin(i*.42))}v1`)}"/>
      <path fill="#ffc044" opacity=".18" d="M289 106l-29 72q74 11 145-3l-22-70Z"/>
      <path fill="#ffb844" d="M169 141v-19a13 13 0 0 1 26 0v19Z"/>
      <path fill="#fff9ab" d="M175 141v-18a7 7 0 1 1 14 0v18Z"/>
      <path fill="none" stroke="#ffbd54" stroke-width="2.5" opacity=".68" d="M118 50h32M117 79h34M148 81h7q0-5 8-8t10-11q8-9 16 0 2 9 11 11t10 8h6"/>
    </g>
    <g transform="translate(134 67)">
      <circle r="14" fill="#fbbc43" opacity=".27"/>
      <circle r="14" fill="none" stroke="#fff8d5" stroke-width="1.35" stroke-dasharray="2 3"/>
      <path fill="#fff3b3" d="M11-16l1.5 4 4 1.5-4 1.5L11-5 9-9l-4-1.5 4-1.5Z"/>
    </g>
    ${lluvia ? '' : noche ? `<path class="pu-chispas" fill="#ffe99c" d="${repetir(13,i=>`M${210+(i*71)%161} ${92+(i*17)%74}l1-2 1 2-1 2Z`)}"/>` : `<g class="pu-golondrinas" fill="#17414e"><path d="M14 21q5-2 9 2 3-6 10-6-7 4-9 10-4-5-10-6ZM37 30q4-1 7 2 3-5 8-4-5 2-7 7-3-4-8-5ZM53 13q5-1 7 2 4-5 9-4-6 2-8 8-3-4-8-6Z"/></g>`}
  </g>`;
}

function aguaPlaza() {
  return `<g>
    <path fill="#814f3b" d="M34 161q11 15 74 16 60 0 71-16v7q-4 17-70 19-68 1-75-18Z"/>
    <path fill="#cb8551" d="M34 162q12 14 74 15 49 0 70-13v5q-12 12-71 13-56 0-73-14Z"/>
    <path fill="#ffdf9b" d="${repetir(14,i=>`M${41+10*i} ${172+Math.round(9*Math.sin(i*Math.PI/13))}l1.6-2 2 2-2 2Z`)}"/>
    <ellipse cx="107" cy="162" rx="74" ry="16" fill="#ffe1a0"/>
    <ellipse cx="107" cy="162" rx="66" ry="12" fill="#227584"/>
    <ellipse cx="107" cy="164" rx="64" ry="10" fill="#36b4b2"/>
    <path class="pu-ondas" fill="none" stroke="#a9f8e2" stroke-linecap="round" stroke-width="1.5"
      d="M47 164q12-4 30-1m-19 3q11 2 21 0m40-9q19-2 34 2m-13 4q13 2 25-1m-74 8q13 2 24 0"/>
    <g transform="translate(137 165)"><g class="pu-barquito">
      <ellipse cx="0" cy="1" rx="11" ry="1.5" fill="#166976"/>
      <path d="M-11-4h22l-6 5H-6Z" fill="#ff663e"/>
      <path d="M-11-4H1L-5 0Z" fill="#ffbb60"/>
      <path d="M-1-5v-14L-9-5Z" fill="#fff5ce"/>
      <path d="M1-5v-11l7 11Z" fill="#ffcc58"/>
      <path fill="#f44b42" d="M0-19l7 1-7 3Z"/>
    </g></g>
  </g>`;
}

// 211 · El tren local se detiene detrás de la fuente. La carga usa
// el calendario del valle y se dibuja solo en esta parada del paseo.
function trenDePlaza(carga) {
  if (!carga) return '';
  const mercancia = {
    flor: '<path fill="#39775b" d="M4 17Q0 6 13 4L30 15Z"/><path fill="#f58fa0" d="M6 14Q0 7 9 6 8 1 15 3 21-1 24 6 32 7 27 14Z"/><path fill="#fff0bc" d="m8 8 3-2 2 4-4 1Zm12 1 2-3 3 2-1 3Z"/>',
    cafe: '<path fill="#e6be79" d="M5 17Q0 10 10 6L8 2H16L14 6Q21 7 20 17ZM17 16Q14 10 21 8L20 4H27L26 9Q33 12 29 16Z"/><path fill="#653b32" d="M8 13q0-4 6-4 1 6-6 4m13 0q1-4 5-1-3 5-5 1"/>',
    milpa: '<path fill="#207453" d="M4 16 1 4l9 5 5-9 6 9 10-4-3 13Z"/><path fill="#ffd15e" d="M9 15Q3-1 9 5L13 15ZM19 15Q22-1 26 4L23 15Z"/>',
    regalos:'<path fill="#1b6852" d="M1 16 8 7H5L12-2 18 7H15L22 16Z"/><path fill="#f36c44" d="M17 5h12v13H17Z"/><path fill="#ffe68c" d="M22 5h2v13h-2ZM17 9h12v2H17ZM10 1l2-4 2 4Z"/>'
  };
  const pasajero = (x, pelo, papel) => `<g transform="translate(${x} 18)">
    <g class="pu-viajero pu-${papel}">
      <path fill="${pelo}" d="M-4 5q-3-2-1-6-3-5 2-4Q0-6 2-5q5-1 3 4 2 4-1 6Z"/>
      <path fill="#ffdfb2" d="M-3.6 4a3.6 3.6 0 0 1 7.2 0Z"/>
      <path fill="#432928" d="M-3-1h1.5V1H-3Zm4.5 0H3V1H1.5ZM-1.3 2h2.6L0 4Z"/>
      ${papel==='maquinista' ? '<path fill="#23618a" d="M-5-3Q-6-8 0-8T5-3Z"/><path fill="#ffd671" d="M-5-4H6V-3H-5Z"/>' : ''}
    </g>
    ${papel==='ventana' ? `<g class="pu-manita"><path fill="${pelo}" stroke="#844029" stroke-width=".6" d="M3 5Q2-2 6-1T6 5Z"/><circle fill="#f29c80" cx="5.6" cy="1.8" r="1.1"/></g>` : ''}
  </g>`;
  return `<g class="pu-linea" data-carga="${carga}">
    <path stroke="#72533b" stroke-width="1.6" d="M0 159H400"/>
    <path stroke="#ffdc94" stroke-width="1.2" d="M0 160H400"/>
    <g class="pu-vagon"><g transform="translate(161 122)">
      <path fill="#fef2c9" opacity=".74" d="M110 5Q99-2 91 0 84-6 76-4 83-16 93-7 106-8 110 5Z"/>
      <path class="pu-soplo efecto-ambiente" fill="#fff5d8" d="M108 4Q96-3 91 0C79 4 76-3 72-3 58 0 55-12 63-15Q68-25 79-17T91-12Q105-14 108 4Z"/>
      <path fill="#1c333b" d="M1 28H113V32H1Z"/>
      ${mercancia[carga]}
      <path fill="#9d452e" d="M1 15H32V29H1Z"/>
      <path fill="#bd6137" d="M2 17H30V25H2Z"/>
      <path fill="#ffd880" d="M0 14H33V17H0ZM0 25H33V27H0ZM4 17h2v8H4Zm22 0h2v8h-2Z"/>
      <path fill="#ae3925" d="M37 9H80V29H37ZM83 8H101V29H83Z"/>
      <path fill="#de5430" d="M84 9H99V26H84Z"/>
      <path fill="#0c7773" d="M37 9H80V26H37ZM100 16H113V29H100Z"/>
      <path fill="#ffd584" d="M36 9H81V11H36ZM36 23H81V25H36ZM83 23H114V25H83ZM103 16h2v7h-2Z"/>
      <path fill="#203848" d="M35 9V6Q58 2 82 6V9ZM81 8V4H103V8ZM104 16V9H102V6H112V9H110V16ZM100 28H114L118 33H100ZM40 12H52V23H40ZM54 12H66V23H54ZM68 12H78V23H68ZM85 11H98V23H85Z"/>
      <path fill="#379794" d="M36 6Q59 2 81 6V7H36Z"/>
      <path fill="#ffcc6c" d="M82 4H102V5.5H82ZM102 6H112V8H102ZM105 10H110V11H105Z"/>
      <path fill="#ffd586" d="M70 14H76V21H70Z" opacity=".82"/>
      <path fill="#fce18c" d="M72 14h1v7h-1Z"/>
      ${pasajero(46,'#fff1d8','ventana')}${pasajero(60,'#db8a5d','vecino')}${pasajero(92,'#fff0cd','maquinista')}
      <circle cx="114" cy="19" r="3.2" fill="#ffcd67"/><circle cx="114" cy="19" r="2.1" fill="#fff7bf"/>
      <path class="pu-faro efecto-ambiente" fill="#ffe489" d="m115 19 21-6v12Z"/>
      ${[8,25,43,74,89,106].map(x=>`<circle fill="#1b3240" stroke="#fed384" stroke-width="1.5" cx="${x}" cy="32" r="4"/>`).join('')}
      <path fill="#ffaf53" d="${[8,25,43,74,89,106].map(x=>`M${x-1.2} 32a1.2 1.2 0 1 0 2.4 0 1.2 1.2 0 1 0-2.4 0`).join('')}"/>
      <path class="pu-biela" stroke="#fff1bb" stroke-width="1.3" stroke-linecap="round" d="M89 32h17"/>
    </g></g>
  </g>`;
}

// 222 · El alero, con el reloj de la plaza. Los soportes dejan libre
// el refugio de la familia y la boca de la locomotora a la izquierda.
function estacion(lluvia, servicio) {
  return `<g class="pu-anden${lluvia?' pu-estacion':''}">
    <path fill="#543b33" d="M278 155h89l9 8h-99Z"/>
    <path fill="#eeaa5a" d="M278 155h89l2 2h-92Zm9 6h82v2h-82Z"/>
    <path fill="#6c402d" d="M288 102h5v54h-5Zm67 0h5v54h-5Z"/>
    <path fill="#f5b55f" d="M289 105h1v48h-1Zm67 0h1v48h-1Z"/>
    <path stroke="#713c2d" stroke-width="2.5" fill="none" d="m290 118 13-13m54 13-13-13"/>
    <path fill="#683b30" d="M274 102h102l-9 7h-84Z"/>
    <path fill="#a43c2e" d="M274 101 293 80H357L377 101Z"/>
    <path fill="#d95732" d="M281 99 295 82H355L371 99Z"/>
    <path stroke="#f4814a" stroke-width="2.4" d="M297 82l-11 17m18-17-8 17m14-17-5 17m10-17-3 17m39-17 12 17m-20-17 8 17m-14-17 5 17"/>
    <path fill="#ffbc61" d="M273 100h104v4H273Zm18-21h68v4h-68Z"/>
    <path fill="#195353" d="m300 98 24-26 25 26Z"/>
    <path fill="none" stroke="#ffcf77" stroke-width="3" stroke-linejoin="round" d="m299 96 25-25 25 25"/>
    <g transform="translate(324 95)">
      <circle r="12" fill="#173745" stroke="#fbaf4c" stroke-width="2"/>
      <circle r="9.5" fill="#ffeecc"/>
      <path stroke="#986343" stroke-width="1.5" d="M0-9v2M0 9V7M-9 0h2M9 0H7"/>
      <path class="pu-horaria" stroke="#143445" stroke-width="2" stroke-linecap="round" d="M0 0V-4.7"/>
      <path class="pu-minutero" stroke="#143445" stroke-width="1.4" stroke-linecap="round" d="M0 0V-7"/>
      <circle r="1.6" fill="#b8452b"/>
    </g>
    <path fill="#214240" d="M302 107h8v4l-1 6h-6l-1-6Zm36 0h8v4l-1 6h-6l-1-6Z"/>
    <path class="pu-lampara" fill="var(--pu-ventana)" d="M304 110h4v5h-4Zm36 0h4v5h-4Z"/>
    ${servicio?`<g transform="translate(290 117)">
      <g class="pu-senal">
        <path fill="#912e2d" stroke="#653329" d="M2-2h-15l-4 2 4 2H2Z"/>
        <path fill="#ffe4a0" d="M-12-2h3v4h-3Z"/>
      </g>
      <circle r="2.8" fill="#1a4548" stroke="#ffcc71" stroke-width="1.5"/>
    </g>`:''}
  </g>`;
}

// 235 · En el paseo se acerca la misma iglesia de la ladera. El eje de
// la campana sigue en (134,67), justo debajo del botón de las luces.
function iglesiaDePlaza() {
  return `<g class="pu-iglesia">
    <path fill="#a97652" d="M151 84l32-30 52 21v57l-20 12h-67Z"/>
    <path fill="#b44931" stroke="#743531" stroke-width="1.6" d="M180 58l28-6 30 23-21 9Z"/>
    <path stroke="#df7640" fill="none" stroke-width="2.4" d="M187 58l31 24m-24-26 30 23m-22-24 29 22"/>
    <path fill="#fff0cb" d="M147 144V81h6q0-6 9-8t11-11q8-9 16 0 2 9 11 11t10 8h6v63Z"/>
    <path fill="none" stroke="#bb8961" stroke-width="3" d="M149 85h8q0-6 8-8 9-2 11-12 5-6 10 0 2 10 11 12t9 8h9"/>
    <path fill="#dfb579" d="M146 143V86h5v50h59V86h4v58h-68ZM162 144v-22a20 20 0 0 1 40 0v22Z"/>
    <path fill="#754439" d="M166 144v-22a16 16 0 0 1 32 0v22Z"/>
    <path fill="#482e36" d="M170 144v-21a12 12 0 0 1 24 0v21Z"/>
    <path fill="none" stroke="#9e6946" stroke-width="2" d="M182 111v32m-12-20h24m-24 14h24"/>
    <path fill="var(--pu-ventana)" stroke="#a67758" stroke-width="1.5" d="M154 113v-10a3 3 0 0 1 6 0v10Zm50 0v-10a3 3 0 0 1 6 0v10Zm16-3V96q3-8 6-3v14Z"/>
    <circle class="pu-roseton" fill="var(--pu-ventana)" cx="181" cy="89" r="8.5" stroke="#9a614b" stroke-width="2"/>
    <path d="M181 84v.3m0 9v.3m-5-4.6h.2m9 0h.2" stroke="#ce8640" stroke-width="2.9" stroke-linecap="round"/>
    <circle fill="#efbd56" cx="181" cy="89" r="2.2"/>
    <path fill="#a17957" d="M146 47l12 6v23l-12 8Z"/>
    <path fill="#ffe8bc" d="M120 142V50h28v92Z"/>
    <path fill="#dab47b" d="M120 52h5v88h-5Zm23 0h5v88h-5Zm-25-6h32v6h-32Zm-1 31h34v6h-34Zm0 34h34v4h-34Z"/>
    <path fill="#442f35" d="M125 76V66a9 9 0 0 1 18 0v10Z"/>
    <path fill="var(--pu-ventana)" d="M130 104V93a4 4 0 0 1 8 0v11Z"/>
    <path fill="#ba5135" stroke="#854131" stroke-width="1.4" d="M120 48q1-15 14-15t14 15Z"/>
    <path stroke="#ffbe70" stroke-width="2" fill="none" d="M125 48q1-12 9-15 9 5 9 15M134 33v15"/>
    <path fill="#a85639" d="M131 34v-6h6v6Z"/>
    <path fill="#f7d68e" d="M118 47h32v3h-32Zm-1 30h34v2h-34Zm1 34h32v2h-32Z"/>
    <path fill="#ffc34d" class="pu-campana" d="M126 73Q129 70 129 66a5 5 0 1 1 10 0q0 5 3 7h-6q-2 6-4 0Z"/>
    <path fill="none" stroke="#492e32" stroke-width="2.2" stroke-linecap="round" d="M134 29V17m-5 5h10m42 36V44m-5 5h10"/>
    <path fill="#925844" d="M115 139h43v5h-43Zm39 4h62v4h-62Zm5 4h48v4h-48Z"/>
    <path fill="#f3d9a2" d="M116 139h42v2h-42Zm38 4h62v2h-62Zm5 4h48v2h-48Z"/>
  </g>`;
}

// Un cambio de vecino no debe reiniciar las estelas, el tren ni la fuente.
export function vecinoDeCalle(i,oficio,fase) {
  return [oficioPlaza,puesto,patio,juntoAlBuzon][i](oficio,fase);
}
function elenco(i,oficio,fase) {
  return `<g class="pu-relevo">${vecinoDeCalle(i,oficio,fase)}</g>`;
}

function plaza(vista) {
  const {turno,carga,oficio,fase} = vista;
  const lluvia = document.documentElement.matches('[data-lluvia][data-tarde]');
  return `<g class="pu-edificios">
    <g transform="translate(-13 150) scale(.96)">${casa('#ffcc80','#cf5835')}</g>
    <g transform="translate(299 154) scale(.85)">${casa('#74bcac','#e77c48')}</g>
    ${iglesiaDePlaza()}
    ${fase?pinoDePlaza():`${arbol(263,149,.85,true)}
    <path fill="#4b302a" d="M219 153H310V157H219ZM220 135H308V147H220ZM226 143H231V166H226ZM295 144H301V166H295Z"/>
    <path fill="#d19555" d="M216 151H309L312 154H218ZM219 134H309V138H219Z"/>`}
    ${estacion(lluvia, Boolean(carga))}
    </g>
    ${ambientePlaza(lluvia)}
    ${adornosDeCalle(0,fase)}
    ${trenDePlaza(carga)}
    ${aguaPlaza()}
    <path fill="#98583c" d="M89 163L101 146V127L83 119H130L112 128V147L124 163Z"/>
    <path fill="#f6c176" d="M96 159L103 146V128H110V146L116 159ZM80 117H132V122H80Z"/>
    <g class="pu-fuente" fill="none" stroke="#bcfffa" stroke-width="3" stroke-linecap="round">
      <path d="M106 116C82 84 65 107 67 151M106 116C129 86 144 105 145 153M106 115V96"/>
      <path class="pu-chorro" d="M50 159l-3-4m14 4l2-5m81 7l-3-7m12 4l4-6"/>
    </g>
    ${elenco(0,oficio,fase)}
    ${puestoDeFiesta(vista)}
    ${turno==='entrega' ? `<g transform="translate(185 198)"><g class="pu-entrega">${panadero(false)}</g>
      <g class="pu-canasta"><ellipse fill="#592f31" opacity=".3" cx="26" rx="12" ry="2"/>
        <path fill="#8d4528" d="M17-11h17l-3 11H20Z"/><path fill="#e49845" d="M17-9h17v2H17Zm2 4h13v2H19Z"/>
        <path fill="#ffdb8e" stroke="#bf6c36" stroke-width=".8" d="M18-11q3-11 7 0l4-9q6-1 3 9Z"/>
        <path fill="#fff3cc" d="M20-15l2 3 1-2Zm10-3 3 2h-3Zm-2 3 3 2h-4Z"/></g></g>` : ''}
    ${lluvia ? '<g transform="translate(325 157) scale(1.65)"><g class="pu-alero">' : '<g transform="translate(290 207) scale(2.7)"><g>'}${paseoFamiliar()}</g></g>`;
}

// Cada fruta tiene panza, hoja y brillo. Se agrupan por pigmento para que
// el número de trazos se mantenga al llenar el puesto.
function frutero() {
  return `<ellipse fill="#5d3232" opacity=".28" cx="316" cy="183" rx="72" ry="4"/>
    <path fill="#63362b" d="M252 150h130v31H252Z"/>
    ${['#e95144','#fcad2c','#87bb54'].map((color, fila)=>{
      const capa = (d) => repetir(5,i=>`M${i<3?i*12:6+12*(i-3)} ${i<3?0:-9}${d}`);
      return `<g transform="translate(${264+42*fila} 149)">
        <path fill="${color}" stroke="#905133" stroke-width=".6" d="${capa('m0-5c10-3 7 12-2 11-6-1-7-12 2-11Z')}"/>
        <path fill="#237058" d="${capa('m0-4q1-6 6-5-2 5-6 5Z')}"/>
        <path fill="#fff5b8" opacity=".8" d="${capa('m-4 0q0-4 3-3l-2 3Z')}"/>
      </g>`;
    }).join('')}
    <path fill="#db8850" d="M249 150h136v8H249Zm4 11h128v7H253Zm0 10h128v8H253Z"/>
    <path fill="#ffce83" d="M249 150h136v2H249Zm5 8h5v25h-5Zm40 0h5v25h-5Zm42 0h5v25h-5Zm41 0h5v25h-5Z"/>
    <path stroke="#6e3d2e" stroke-linecap="round" stroke-width="2.2" d="M256 162v.1m40 0v.1m42 0v.1m41 0v.1"/>`;
}

function mercado({turno,oficio,fase}) {
  return `<g class="pu-edificios">
    ${['#ef9461','#6bc2ab','#ffcf7d'].map((c,i)=>`<g transform="translate(${i*134-3} 159) scale(1.32 1.15)">${casa(c,'#ae4933')}</g>`).join('')}
    ${[0,134,268].map((x,i)=>`<g transform="translate(${x} 85)">
      <path fill="#513834" d="M7 0V-23H105V0Z"/>
      <text text-anchor="middle" fill="#ffe8aa" font-size="13" font-weight="700" x="56" y="-7">${['PUPUSAS','CAFÉ','TIENDA'][i]}</text>
      <path fill="${['#df503e','#157473','#da8035'][i]}" d="M2 0H111L119 20H-5Z"/>
      <path fill="#ffedba" d="${repetir(5,j=>`M${5+j*22} 0h11l${j*3-5} 20h-12Z`)}"/>
      <path fill="#482943" opacity=".18" d="M-5 20h124v4q-6 7-12 0${repetir(9,()=>'t-12 0')}Z"/>
      <path fill="${['#c03931','#166059','#bf612a'][i]}" d="${repetir(5,j=>`M${7+j*25} 20h12q-5 9-12 0Z`)}"/>
      <path fill="#ffe4a0" d="${repetir(5,j=>`M${-5+j*25} 20h12q-5 9-12 0Z`)}"/>
    </g>`).join('')}</g>
    ${adornosDeCalle(1,fase)}
    ${elenco(1,oficio,fase)}
    <g transform="translate(22 132)">
      <ellipse cx="37" cy="50" rx="43" ry="3.7" fill="#5d3433" opacity=".24"/>
      <path fill="#954d34" d="M0 14H74V50H0Z"/>
      <path fill="#4b2d32" d="M17 48V34a20 12 0 0 1 40 0V48Z"/>
      <path fill="#ea7539" d="M23 46q0-8 5-10l4 3 6-11q4 1 6 11l5-5 4 12Z"/>
      <path fill="#ffcf69" d="M29 46q1-4 6-5l3-5 3 6 5 4Z"/>
      <path fill="#d98d55" d="M2 22H15V28H2Zm2 9h8v6H4ZM2 40h12v6H2Zm57-18h13v6H59Zm3 9h8v6h-8Zm-2 9h12v6H60Z"/>
      <path fill="#322a31" d="M-6 8H80V16Q76 19 72 19H2Q-6 19-6 13Z"/><path fill="#835951" d="M-5 10H79v2H-5Z"/>
      ${repetir(3,i=>oficio==='comal' && i===1?'':`<ellipse fill="#ffd798" cx="${i*23+14}" cy="7" rx="10" ry="4"/><path fill="#b16532" d="M${i*23+7} 6l4-1 2 2-3 1Zm9 1h3l-1 2h-3Z"/>`)}
      <path class="pu-vapor" fill="none" stroke="#ffffdb" stroke-width="3" stroke-linecap="round" d="M16 0q8-7 0-12t2-10M60-4q8-5 0-11"/>
    </g>
    ${panaderia(turno)}
    ${turno && turno!=='entrega' ? oso(159,103,74,'mochila') : oso(148,111,90,'mochila')}
    ${frutero()}
    ${turno?'':`<path fill="#863c27" d="M86 170H146V176H86ZM94 175H99V190H94ZM135 175H140V190H135Z"/>
    <g transform="translate(103 154) scale(.78)">
      <path fill="#f6deb7" d="M0 0H28V9Q28 22 14 22T0 11ZM26 0Q44 8 26 15V11Q36 8 26 4Z"/>
      <ellipse cx="14" rx="14" ry="4" fill="#57291f" stroke="#ffe0ad" stroke-width="2"/>
      <path class="pu-vapor" d="M14-5Q25-12 14-19T16-35" stroke="#fff7e5" stroke-width="3" fill="none"/>
    </g>`}`;
}

function escuela({oficio,fase}) {
  return `<g class="pu-edificios">
    <g transform="translate(5 155) scale(1.6 1.32)">${casa('#ffe59d','#ba4636')}</g>
    <path fill="#f7d8a8" d="M79 47L104 33L126 47V73H79Z"/>
    <path fill="#8d322b" d="M71 49L104 27L136 49L129 52L104 36L76 52Z"/>
    <path fill="#23535a" d="M91 72V58A12 12 0 0 1 115 58V72ZM14 74H129V94H14Z"/>
    <text x="71" y="88" fill="#fff2c8" text-anchor="middle" font-size="14" font-weight="700">ESCUELA</text>
    <g transform="translate(9 141)">    <path fill="#5f382e" d="M9 0H23V10H9ZM64 0H78V10H64Z"/>
    <path fill="#459567" d="M13 3Q1-11 13-4l5-7 2 8q8-6 3 5Zm53 0Q52-4 65-3q0-14 6-1 11-9 4 4Z"/>
    <path fill="#efac48" d="M9 2H24L22 11H11ZM63 1H79L77 11H65Z"/>
    <path fill="#fff3b0" d="M10 4H23V6H10ZM64 3H78V5H64Z"/>
</g>
    <path class="pu-campana" fill="#ffb74d" d="M93 68L96 59Q102 49 110 59L113 68Z"/>
    <path fill="#f1d6ab" d="M273 144L288 65H331L346 144Z"/>
    <path fill="#9c5133" d="M309 36L278 72H340ZM300 144V125A9 9 0 0 1 318 125V144Z"/>
    <g transform="translate(309 83)"><g class="pu-aspas">
      ${repetir(4,i=>`<g transform="rotate(${i*90})">
        <path fill="#ffedbe" stroke="#a96143" stroke-width="1.5" d="M1-18L15-22V-58H1Z"/>
        <path fill="none" stroke="#723f2f" stroke-width="3" d="M0 0V-61M1-32H14M1-46H14"/>
      </g>`)}
      <circle fill="#e79846" stroke="#673931" stroke-width="3" r="7"/></g></g>
    ${arbol(184,166,.96)}
    <path fill="#653629" d="M218 113H267V182H218Z"/>
    <path fill="#aa6b3e" d="M211 116L242 91L274 116ZM219 144H267V148H219ZM225 166H230V189H225ZM255 166H260V189H255Z"/>
    ${repetir(2,j=>repetir(7,i=>`<path fill="${['#ffd071','#71cdbb','#f39984','#d0dec2'][(i+j)%4]}" d="M${223+i*5.7} ${142+j*24}v-${14+(i*i+j)%6}h4v${14+(i*i+j)%6}Z"/>`))}
    </g>
    <path opacity=".77" stroke="#fff9e6" stroke-linejoin="round" stroke-width="1.45" fill="none" d="M289 222l24-56h14l-9 56ZM295 208h-19l9-14h16m20 0h15l-1 14h-16m-19-14h22m-17-12h19m-29 26h24"/>
    <path fill="#ec8863" d="M292 219l4-9h21l-1 9Z"/><path fill="#69afb4" d="M289 196h9l-4 10h-12Zm18-13h15l-1 9h-18Z"/>
    <path d="M313 163q10-16 15-8 5 3 0 8Z" fill="#ffcf64"/>
    ${adornosDeCalle(2,fase)}
    ${elenco(2,oficio,fase)}${oso(125,124,84,'lee')}`;
}

function mascota(cual) {
  const gato = cual === 'gato', color = gato ? '#faab5a' : '#bf6c38';
  return `<g transform="translate(222 184)">
    <ellipse fill="#3c2639" opacity=".32" rx="24" ry="4"/>
    <path class="pu-cola" stroke="${color}" stroke-width="7" stroke-linecap="round" fill="none" d="M7-4Q29-5 24-22"/>
    <path fill="${color}" d="M-14 0Q-7-5-9-24L6-26Q24 3 8 0Z"/>
    <path fill="#ffe2b2" d="M-9-17Q-1-24 2-8L1 0h-7ZM-15 0q0-5 5-4l5 4ZM0 0q0-4 5-4t5 4Z"/>
    <path fill="${color}" stroke="#a35436" stroke-width=".9" d="${gato?'M-19-28Q-23-34-20-44l11 7q5-1 9 0L12-44Q15-35 12-28':'M-20-28Q-17-41-5-40q14-1 17 12'}Q12-16-4-16Q-20-16-19-28Z"/>
    ${gato?`<path fill="#d6694c" d="M-18-40l6 5-6 3ZM9-40l-5 5 6 3ZM-12-36l3 5 1-6Zm6-1 2 7 2-7Zm6 1 1 5 3-5Z"/>
      <path fill="none" stroke="#784032" stroke-width="1" d="M-24-26l10 2m-9 4 8-2m21-2 11-2M6-22l10 2"/>`:
      `<path fill="#7e4030" d="M-14-37Q-31-36-25-17Q-16-13-14-37ZM2-37Q17-44 17-21Q8-15 2-37Z"/>
      <path fill="#ef8070" d="M-8-23h7q-1 12-7 0Z"/>`}
    <path fill="#fff0cc" d="M-12-23q0-5 7-5t8 5q-3 4-8 2-6 2-7-2Z"/>
    <path fill="#361f2b" d="M-8-25h6l-3 3Z"/>
    <path stroke="#743b35" fill="none" stroke-width="1" d="M-5-23q-1 3-4 1m4-1q1 3 4 1"/>
    <path stroke="#322838" stroke-linecap="round" stroke-width="4.5" d="M-12-29v1M2-29v1"/>
    <path stroke="#fff" stroke-linecap="round" stroke-width="1.5" d="M-13-29.5v.1M1-29.5v.1"/>
    <path stroke="#138785" stroke-width="4" d="M-11-16L7-17"/>
    <circle cx="-4" cy="-12" r="3" fill="#ffe073" stroke="#b97335" stroke-width=".8"/>
  </g>`;
}

function hogar({o,crece,familia,oficio,fase}) {
  return `<g class="pu-edificios">
    ${arbol(28,135,1)}${arbol(352,162,1.11,true)}
    <g transform="translate(86 161) scale(2.12 1.4)">${casa('var(--pu-pared)','var(--pu-teja)')}</g>
    <path fill="#c8ab80" d="M156 157H198L248 230H120Z"/>
    <path fill="none" stroke="#f5e2bd" stroke-width="6" d="M149 177H207M160 193H196M144 213H214"/>
    <path fill="#654335" d="M67 138H74V184H67Z"/>
    <path fill="#a8392b" d="M50 147V134Q50 124 57 124H82Q90 124 90 134V147Z"/>
    <path fill="#ff7451" d="M50 147V134Q59 115 68 134V147Z"/>
    <path stroke="#582934" stroke-width="3" d="M54 135H65"/>
    <path fill="#ffdd75" d="M75 138V114H88V121H78V138Z"/>
    ${o.jardin === 'huerto' ? '<path fill="#784b30" d="M-10 212L5 173H110L146 212Z"/>' : ''}
    ${repetir(5+crece,i=>`<g transform="translate(${i*16+6} ${186+13*(i%2)})">
      <path fill="#347151" d="M0 6Q-14-4-14-17Q-4-16 0-3Q0-12 10-17Q13-5 0 6Z"/>
      <path fill="${o.jardin === 'huerto' ? '#fc5e3c' : i%2?'#ffc850':'#ff89a1'}" d="${o.jardin === 'huerto'?'M-7-9a7 7 0 1 0 14 0a7 7 0 1 0-14 0':'M-6-19L-2-18L0-24L3-19H8Q3-6-6-19Z'}"/>
    </g>`)}
    ${familia?'<path fill="#8d302d" d="M162 137Q149 129 162 125Q174 128 162 137Z"/><path fill="#ffcb4e" d="M197 137Q182 129 197 125Q211 128 197 137Z"/>':''}
    </g>
    ${adornosDeCalle(3,fase)}
    ${elenco(3,oficio,fase)}${mascota(o.amigo)}${oso(259,119,87,'sobre')}`;
}

// En el turno de entrega, la canasta y el panadero ocupan el centro.
// Llevar el motivo al otro lado de la fuente deja también libre la llegada.
function puestoDeFiesta({acto,turno,oficio,fase}) {
  if (mesaDePlaza(fase,acto)) return puestoNavideno(fase,turno==='entrega');
  if (!acto) return '';
  const posicion = turno !== 'entrega' ? 'translate(178 188) scale(.62)'
    : oficio ? 'translate(111 181) scale(.54)' : 'translate(33 182) scale(.54)';
  const base = acto === 'millon' || acto === 'halving' ? `
    <ellipse cy="53" rx="47" ry="6" fill="#4a242c" opacity=".28"/>
    <path fill="#813a2a" d="M-32 44h64l9 10h-82Z"/>
    <path fill="#efaa55" d="M-34 39h68v8h-68Z"/>
    <path fill="#fff1aa" d="M-34 39h68v3h-68Z"/>` : '';
  return `<g class="pu-fiesta" transform="${posicion}">${base}${motivo(acto)}</g>`;
}

export function calle(pagina, vista) {
  const {crece,hito,fase} = vista;
  const escena = [plaza,mercado,escuela,hogar][pagina];
  return `<svg viewBox="0 0 400 230" aria-hidden="true" focusable="false"${fase?` data-fiesta="${fase}"`:''}>
    ${cielo(crece, pagina)}
    ${escena(vista)}
    ${pagina===0 ? hitoEnPlaza(hito) : ''}
    ${document.documentElement.dataset.suelo==='saltos' ? `<g class="pu-chubasco">
      <path fill="#22395d" opacity=".24" d="M0 0H400V230H0Z"/>
      <path stroke="#daf6ff" stroke-linecap="round" stroke-width="1.5" opacity=".76" d="${repetir(66,i=>`M${(13+i*103)%400} ${(i*i*3+i*43)%222}l-3 7`)}"/>
      <path fill="#fce1bd" opacity=".7" d="M39 210q29-6 65 0-37 4-65 0ZM266 205q41-5 66 0-36 4-66 0ZM135 193q13-4 31 0-15 5-31 0Z"/>
    </g>`:''}
    <path class="pu-sombra" fill="#202348" opacity=".26" d="M0 0H400V230H0Z"/>
    <g transform="translate(372 190)">
      <path fill="#183538" d="M-2 0V-80H2V0ZM-6 0L-4-13H4L6 0ZM-8-81V-102H8V-81ZM-13-102L0-116L13-102Z"/>
      <path class="pu-lampara" fill="var(--pu-ventana)" d="M-6-84V-99H6V-84Z"/>
      <circle class="pu-farol" cy="-91" r="35" fill="url(#pu-oro)"/>
    </g>
    <path fill="#15453e" d="M0 230V201L20 218L15 200L33 221L51 219L84 230ZM297 230L337 222L350 210L349 219L364 211L382 215L394 193L393 210L400 202V230Z"/>
    <path fill="#fa9e4e" d="M39 219l-4-7 5 2 3-4 2 5ZM362 219l-4-7 5 2 3-4 2 5ZM381 221l-4-7 5 2 3-4 2 5Z"/>
  </svg>`;
}

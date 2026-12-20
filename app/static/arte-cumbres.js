import { pose } from './arte-osos-poses.js';

// Miniaturas del mapa. Una fase nula indica la portada sin meta.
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

// 419 · La misma construcción se ve de cerca antes de crear una meta
// y a escala junto al paraje cuando la obra llega a su segunda fase.
const cabana = `<g class="cm-cabana">
  <path fill="#883b36" d="M71 60V33H82V62Z"/><path fill="#462e41" d="M68 37V31H85V37Z"/>
  <g class="cm-humo" fill="#fff9d0" opacity=".77">
    <path d="M76 27C78 19 67 19 61 16Q52 15 53 9Q54 4 62 7Q73 4 78 12Q90 21 76 27Z"/>
    <ellipse cx="48" cy="4" rx="5" ry="3"/>
  </g>
  <path fill="#783b34" d="M16 101V68L43 47L93 69V101Z"/>
  <path fill="#f3a450" d="M19 97V68L43 45L67 68V97Z"/>
  <path fill="#c4653b" d="M67 69H91V97H67Z"/>
  <path stroke="#914836" stroke-width="1.6" d="M18 76H92M18 84H92M18 92H92"/>
  <path fill="#8c3431" d="M8 69L40 39H76L101 70V75H65L42 51L12 78Z"/>
  <path fill="#e74e34" d="M44 41H76L100 69H70Z"/>
  <path stroke="#ff9860" stroke-width="1.8" d="M53 43L75 67M62 43L83 67M71 43L92 67"/>
  <path fill="#fff0c1" d="M6 69L42 35L76 38L79 42H46L73 68L68 73L42 47L11 74Z"/>
  <path fill="#5b3331" d="M36 98V80a7 7 0 0 1 14 0V98ZM23 76H33V91H23ZM54 76H64V91H54ZM72 77H86V92H72Z"/>
  <circle cx="43" cy="62" r="6" fill="#fff498" stroke="#93432f" stroke-width="2"/>
  <path fill="#ffef90" d="M25 78H31V88H25ZM56 78H62V88H56ZM74 79H84V89H74Z"/>
  <path stroke="#97512d" stroke-width="1.5" d="M79 79V89M74 84H84M39 62H47M43 58V66"/>
  <path fill="#482b3a" d="M12 98H96V102H12ZM16 69H20V99H16ZM65 69H69V99H65Z"/>
  <path fill="#fff1bf" d="M34 96H51V99H34ZM31 99H54V102H31Z"/>
  <circle fill="#ffcb61" cx="46" cy="87" r="1.9"/>
  <path stroke="#386746" stroke-width="3" d="M11 95H30M55 95H75M81 95H99"/>
  <path stroke="#ff7761" stroke-width="3" stroke-dasharray="4 3" d="M12 93H30M55 93H74M82 93H100"/>
</g>`;

const cupula = `<g class="cm-observatorio">
  <path fill="#513857" d="M14 102V74H90V102Z"/>
  <path fill="#d27b69" d="M18 100V72H64V100Z"/>
  <path fill="#985269" d="M64 100V72H86V100Z"/>
  <path fill="#e69155" d="M16 68A36 36 0 0 1 88 68Z"/>
  <path fill="#ffd389" d="M17 68Q21 36 50 32Q31 45 34 68Z"/>
  <path fill="#9f5460" d="M56 32Q83 37 87 68H77Q76 43 56 32Z"/>
  <path fill="none" stroke="#a95546" stroke-width="2" d="M50 32Q30 41 30 68M60 34Q73 48 71 67"/>
  <path fill="#183754" d="M45 32Q55 29 61 34Q48 48 50 68H35Q34 44 45 32Z"/>
  <g transform="translate(45 57) rotate(-42)">
    <path fill="#132d46" d="M-4-5H13V6H-4Z"/>
    <path fill="#74bebc" d="M8-7L47-12V11L8 7Z"/>
    <path fill="#d7f5d5" d="M9-6L48-12V-7L9-2Z"/>
    <path fill="#244761" d="M6-8H11V8H6ZM33-12H37V11H33ZM45-14H52V13H45Z"/>
    <ellipse cx="52" rx="4" ry="11" fill="#96fff4"/>
  </g>
  <path fill="#203348" d="M10 66H94V74H10ZM39 101V89A12 12 0 0 1 63 89V101ZM16 98H89V102H16Z"/>
  <path fill="#ffd99b" d="M10 66H94V69H10ZM22 80H32V93H22ZM69 80H79V93H69ZM44 93V87Q51 77 58 87V93Z"/>
  <path stroke="#763f55" stroke-width="2" d="M27 79V94M74 79V94M51 83V94"/>
  <path fill="none" stroke="#ffd998" stroke-width="2" d="M14 64H90M18 65V58M86 65V58M34 65V58M70 65V58"/>
  <path fill="#cca9b2" d="M37 98H65V101H37ZM34 101H68V104H34Z"/>
</g>`;

function obra(familia, fase) {
  const casa = familia ? cabana : cupula;
  return `<g transform="translate(12 39)">
    <path fill="#2b2233" d="M4 99H103V105H4Z"/>
    ${fase < 2 ? `<g class="cm-tienda">
      <path fill="#bf4730" d="M10 99L40 58L81 66L99 99Z"/>
      <path fill="#ef8a3e" d="M45 62L80 67L97 96H67Z"/>
      <path fill="#ffdb74" d="M11 99L40 58L68 99Z"/>
      <path fill="#553147" d="M26 99L40 75L53 99Z"/>
      <path stroke="#ffefa3" stroke-width="2" d="M1 100L40 58L76 100M40 58L86 99M74 66L105 100"/>
      <path fill="#fff4ae" d="M71 81L83 82L88 91H76Z"/>
      <path d="M10 98H100" stroke="#873b28" stroke-width="3"/></g>` : casa}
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
    <path d="M141 91q13 8 31 2m66 0q20 6 35-2" fill="none" stroke="#814642" stroke-width="2"/>
    <path fill="#ea6040" d="M142 93l5 11 5-8zm114 3 7 9 3-12z"/>
    <path fill="#ffcf63" d="M153 96l5 11 6-11zm91-1 5 11 6-10z"/>
    <path fill="#392e49" d="M195 112V92h7V77h12v15h7v20Z"/>
    <path fill="#db8152" d="M201 108V97h13v11zm4-16V80h5v12z"/>
    <g transform="translate(208 79)">
      <g class="cm-visor">
        <path fill="#25344b" d="M-28 2Q-35 2-35-19H35Q35 2 28 2Z"/>
        <path fill="#ffc362" d="M-33-22Q-33-32-18-32Q-8-32 0-28Q8-32 18-32Q33-32 33-22V-10H-33Z"/>
        <path fill="#da7342" d="M-29-16H29V-4H-29Z"/>
        ${[-16,16].map(x=>`<g transform="translate(${x} -12)">
          <circle fill="#173a50" r="15"/>
          <circle fill="#71c2cd" r="10"/>
          <path fill="#2a7291" d="M-7 7L7-7A10 10 0 0 1-7 7Z"/>
          <circle fill="#fffdd7" cx="-3" cy="-4" r="3"/>
        </g>`).join('')}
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

// Al editar en el móvil, el paisaje grande puede quedar fuera de la vista.
// La opción muestra un recorte del mismo escenario que se está eligiendo.
export function postalLugar(lugar) {
  const paraje = Object.hasOwn(paisajes,lugar) ? paisajes[lugar] : paisajes.mirador;
  return `<svg viewBox="98 35 220 115" aria-hidden="true" focusable="false">
    <path fill="#ffdda1" d="M98 35H318V150H98Z"/>
    <circle cx="137" cy="62" r="21" fill="#fff8d3"/>
    <path fill="#b57862" d="M98 98L187 39L225 67L247 55L318 96V148H98Z"/>
    <path fill="#fff9db" d="M161 56L187 39L211 57L188 50L183 56L177 51Z"/>
    <path fill="#31637a" d="M98 69Q192 126 318 78V150H98Z"/>
    <path fill="#689358" d="M98 118Q160 97 235 116T318 111V150H98Z"/>
    ${paraje}
  </svg>`;
}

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

// La portada invita a crear la meta. Una vez elegida, el refugio vuelve
// a la escala del mapa y solo enseña las fases realmente alcanzadas.
function portadaCumbre(familia) {
  const arboles=[[0,141,1.67],[22,135,1.23],[47,134,.92],[63,143,.65],[247,135,1.1],[274,146,.69],[456,141,1.2]];
  return `<g class="cm-portada">
    ${arboles.map(([x,y,k],i)=>pino(x,y,k,i%2?'#195452':'#122f45')).join('')}
    <path fill="#ffd999" d="M134 127H158Q150 145 206 148T252 166H186Q186 161 145 155Q107 151 134 127Z"/>
    <g transform="translate(55 -54) scale(1.35)">${obra(familia,3)}</g>
    <g transform="translate(${familia?286:321} 48)">${pose(familia?'saludan':'lee',{tam:116,plantar:false})}</g>
    <path d="M9 163l-6-14 14 7 8-11-1 13 15-2-10 10H9ZM436 166l-7-9 11 2 5-11 4 11 11-5 7-9v21Z" fill="#1b5554"/>
    <path fill="#ffd15d" d="M53 149l1-5 6 5 6-5-1 5-5 4zm195 10v-6l6 4 6-5-2 6-4 3z"/>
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
    ${fase == null ? portadaCumbre(familia) : `
      <path fill="#f2b675" d="M48 139H61Q73 144 130 149T188 166H138Q137 159 89 154T48 139Z"/>
      <g data-paraje="${lugar}">${paisajes[lugar]}</g>
      ${obra(familia, fase)}
      ${fase === 4 ? monolito : ''}
      ${explorador(familia)}`}
    <path fill="#ffdd76" d="M253 147l-6-8 8 3 6-5-1 9ZM280 160l-4-7 7 2 4-7 2 9ZM312 145l-4-8 6 3 5-7 2 11Z"/>
    <path class="cm-confeti" fill="#ffdf77" d="M41 43l6-10 5 11 10 3-11 5-4 10-5-10-10-4ZM171 93l5-11 5 10 12 4-12 4-4 10-5-11-11-3ZM309 47l6-13 5 12 12 4-12 5-4 9-6-10-11-4ZM403 37l6-11 6 11 12 3-11 5-7 12-4-11-12-6Z"/>
  </svg>`;
}

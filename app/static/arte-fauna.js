// 80 · La fauna de la orilla. La tarjeta y la visita en miniatura
// comparten una silueta de 80 × 64 y la hora local del valle.
export const especies = {
  venado: ['Venado cola blanca', 'En el claro antes del alba', 'Levanta las orejas para escuchar lo que pasa entre los pinos.'],
  buho: ['Tecolote', 'De noche, en una rama baja', 'Gira la cabeza hacia el sonido de las hojas.'],
  gallina: ['Gallina', 'Al amanecer en la granja', 'Busca semillas en el suelo antes de volver a la plaza.'],
  colibri: ['Colibrí', 'Por la mañana, entre flores', 'Puede quedarse suspendido mientras alcanza el néctar.'],
  ardilla: ['Ardilla', 'Al salir el sol, junto al tronco', 'Se apoya en la cola para guardar el equilibrio entre las ramas.'],
  torogoz: ['Torogoz', 'A media mañana en la arboleda', 'Dos plumas largas terminan en una raqueta azul. Es el ave nacional de El Salvador.'],
  abeja: ['Abeja', 'Por la mañana en el jardín', 'El polen viaja entre las flores en sus patas.'],
  mariposa: ['Mariposa', 'Con sol en el prado', 'Busca una piedra caliente para desplegar las alas.'],
  perro: ['Perro', 'A media mañana junto al camino', 'Sigue el olor a tortilla recién hecha hasta la plaza.'],
  gato: ['Gato', 'Al mediodía en el patio', 'Se estira antes de encontrar otra sombra para la siesta.'],
  bandada: ['Pericos', 'Al comenzar la tarde', 'Su sombra separa a los peces. Vuelven a reunirse al pasar la bandada.'],
  conejo: ['Conejo', 'Al final de la tarde en el pasto', 'Al primer ruido se queda inmóvil entre las hierbas.'],
  rana: ['Rana', 'Al caer la tarde, cerca del agua', 'Con la lluvia canta desde los juncos junto al lago.'],
  luciernagas: ['Luciérnagas', 'Al anochecer a la orilla del río', 'Se llaman unas a otras con pequeños destellos.'],
  cusuco: ['Cusuco', 'De madrugada en el sotobosque', 'Escarba con sus garras y deja una huella diminuta en el barro.'],
};
const horas = [
  'buho', 'cusuco', 'cusuco', 'venado', 'venado', 'gallina',
  'colibri', 'ardilla', 'torogoz', 'abeja', 'mariposa', 'perro',
  'gato', 'bandada', 'colibri', 'mariposa', 'conejo', 'conejo',
  'rana', 'luciernagas', 'luciernagas', 'buho', 'buho', 'buho',
];

// En la época verde cambia el turno de las flores y la rana se adelanta
// al crepúsculo. Las quince visitas siguen teniendo lugar cada día sin lluvia.
const horasVerdes = { 2:'venado', 6:'ardilla', 7:'colibri', 9:'mariposa', 10:'abeja', 15:'colibri', 17:'rana', 18:'luciernagas', 20:'buho' };
export function faunaAhora(h, lluvia, turno, epoca) {
  if (['ss-silencio', 'd-velitas', 'nb-doce', 'f31-doce'].includes(turno)) return null;
  if (lluvia && h >= 14 && h < 18) return 'rana';
  const hora = Math.floor(h);
  return (epoca === 'lluviosa' ? horasVerdes[hora] : null) ?? horas[hora] ?? null;
}

const miel = '#feb748', cola = '#743d34', azul = '#153448', leche = '#fff0c7';
const p = (c, d) => `<path fill="${c}" d="${d}"/>`;
const oval = (c, x, y, a, b = a) => `<ellipse fill="${c}" cx="${x}" cy="${y}" rx="${a}" ry="${b}"/>`;
const ojos = (x, y, s, r = 2.3) => [x - s, x + s].map((a) => oval(azul, a, y, r, r + .5) + oval('white', a + .55, y - .9, r * .39)).join('');
const mueve = (tipo, d) => `<g class="fa-${tipo}">${d}</g>`;

function visitante(cual) {
  const ciervo = cual === 'venado', ardilla = cual === 'ardilla', conejo = cual === 'conejo', gato = cual === 'gato', perro = cual === 'perro';
  const piel = ciervo ? '#b85e35' : ardilla ? '#dc5d2c' : conejo ? '#f4ddba' : gato ? '#e78c45' : '#b97440';
  const orejas = ciervo ? 'M27 26Q7 24 10 13Q21 11 27 26M42 24Q47 12 58 13Q59 24 42 26'
    : conejo ? 'M26 26Q7-3 24 1Q33 5 32 26ZM36 28Q30-2 44 0Q51 5 42 26Z'
    : perro ? 'M22 25Q12 22 10 37Q16 47 24 27M41 21Q58 16 52 38Q45 44 41 21'
    : 'M17 30L19 11L32 23ZM34 23L48 12L51 33Z';
  const colaLarga = ardilla ? p(piel, 'M49 51Q70 46 58 34C37 9 69 5 69 18Q66 14 63 22Q91 46 55 55Z') + p(miel, 'M54 48Q72 46 62 32Q58 26 62 24Q88 45 54 51Z')
    : conejo ? oval('#fffcf1', 60, 43, 8) : ciervo ? p(leche, 'M53 42L67 31L62 47Z')
    : `<path fill="none" stroke="${piel}" stroke-width="6" stroke-linecap="round" d="M52 50Q72 45 66 27"/>`;
  const cornamenta = ciervo ? '<path fill="none" stroke="#fbd897" stroke-width="3" stroke-linecap="round" d="M30 23L24 10L27 4M24 10L17 7M38 21L44 9V4M44 9L51 5"/>' : '';
  return `${mueve('cola',colaLarga)}${p(cola,'M32 45H38V58H32ZM50 46H55V59H50Z')}
    ${oval(piel,44,43,17,10)}${p(piel,'M28 43H34V58H26ZM54 43H59L61 58H55Z')}
    ${ciervo ? p(leche,'M42 41h3v3h-3Zm7-2h3v3h-3Zm4 4h3v2h-3Z') : ''}
    ${mueve('oreja', cornamenta + p(perro ? cola : piel, orejas))}
    ${oval(piel,33,31,15,13)}${oval(leche,32,37,9,7)}${ojos(32,30,7)}
    ${p(azul,'M28 35Q32 32 36 35Q32 42 28 35')}
    ${perro ? p('#f37474','M29 39H35Q34 49 29 43Z') : ''}
    ${gato ? '<path stroke="#5f352d" d="M25 35L12 33M25 37L11 38M39 35L52 33M39 37L52 39"/>' : ''}`;
}

function ave(cual) {
  if (cual === 'buho') return `${oval('#80543c',39,39,18,19)}${oval('#ddb587',39,41,12,16)}
    ${mueve('oreja', p(cola,'M19 31L18 9L32 18Q38 15 46 18L60 9L58 31Q52 48 39 43Q20 44 19 31Z')+
      oval('#ffdf92',30,30,10)+oval('#ffdf92',48,30,10)+ojos(39,30,9,6)+p(miel,'M35 36H43L39 42Z'))}
    ${p(miel,'M29 54h6v5h-6ZM43 54h6v5h-6Z')}`;
  if (cual === 'gallina') return `${p('#027665','M52 45Q67 45 70 20Q65 11 49 34Q53 18 46 16L41 42Z')}
    ${oval(leche,39,40,21,14)}${p('#e84638','M19 24Q10 5 22 12Q30 0 31 14Q43 12 30 26Z')}
    ${mueve('oreja',oval(leche,25,27,11,13)+oval(azul,21,24,2)+p(miel,'M16 24L6 29L16 31Z'))}
    ${p('#d68748','M31 35Q48 34 54 43Q29 53 31 35ZM30 51H34V59H27ZM43 51H47V59H40Z')}`;
  if (cual === 'bandada') return [[7,8,1],[40,2,.72],[36,28,.8]].map(([x,y,k])=>
    `<g transform="translate(${x} ${y}) scale(${k})">${p('#146552','M5 17L0 27L19 22Q37 18 31 12L21 9Z')}${mueve('ala',p('#8db836','M6 19L9 1L26 12L18 19Z'))}${oval('#b7da43',30,12,6)}${oval(azul,32,11,1.5)}${p(miel,'M35 10L40 14L35 15Z')}</g>`).join('');
  const chico = cual === 'colibri';
  return `${p(azul, chico?'M40 33L13 54L27 36L13 42L25 29Z':'M48 33L16 56L34 32Z')}
    ${chico?'':oval('#009ad1',15,55,8,3)+p('#065572','M10 45L33 33L10 48Z')+oval('#00adde',11,46,7,3)}
    ${oval('#06ac8d',42,31,15,10)}${p(chico?'#f03855':miel,'M39 37L56 24Q61 45 39 37Z')}
    ${mueve('ala',p('#0988aa',chico?'M42 34Q12 33 13 4Q31 6 42 34Z':'M48 32L18 42Q22 20 48 32Z'))}
    ${oval('#078b65',54,22,10)}${p(azul,'M44 21L62 18L62 24L48 25Z')+oval(leche,55,21,2.3)+oval(azul,56,21,1.2)}
    ${p(azul,chico?'M62 21L79 32L61 24Z':'M62 20L71 23L62 25Z')}`;
}

function pequeno(cual) {
  if (cual === 'cusuco') return `${p('#9e6547','M50 48Q74 47 75 57Q63 51 48 53M17 38L8 26L26 32L40 51L6 53Q4 45 17 38Z')}
    ${oval(azul,17,45,2)+oval(azul,7,51,3)}${p(cola,'M24 48h8v10h-8ZM46 48h7v10h-7Z')}
    ${p('#b49683','M19 44C21 14 62 12 65 49L28 52Z')}<path fill="none" stroke="#6f4943" stroke-width="4" d="M35 24Q28 34 32 51M43 22Q38 30 42 51M51 23Q47 35 53 50"/>`;
  if (cual === 'rana') return `${oval('#287952',40,54,33,6)}${oval('#5abb40',40,44,21,14)}
    ${mueve('oreja',oval('#9bcc39',40,36,23,12)+[27,53].map(x=>oval('#7fad28',x,27,10)+oval('#ffd04b',x,27,7)).join('')+ojos(40,27,13,4)+p('#31432a','M26 38Q40 45 54 38Q44 49 26 38Z'))}
    ${p(miel,'M25 54l-8 2 2-6h8ZM56 54l8 2-2-6h-8Z')}`;
  if (cual === 'luciernagas') return mueve('luz', [[24,20],[49,14],[39,44],[61,34],[12,39]].map(([x,y])=>
    oval('#f4f15150',x,y,10)+oval('#d4ff25aa',x,y,6)+oval('#fffbd8',x,y,3)).join(''));
  const abeja = cual === 'abeja';
  if (abeja) return `${mueve('ala',oval('#bde6fd',30,20,9,13)+oval('#e3faff',43,22,10,14))}
    ${oval('#efb832',38,35,20,13)}${p(azul,'M27 24L32 23V47L27 46ZM39 22H44V47L39 48ZM13 36L21 31V41Z')}
    ${oval(azul,52,33,10)+oval(leche,57,33,2)}`;
  return `${mueve('ala',p('#432b5d','M39 34Q4-8 10 22Q11 36 24 37C3 51 36 62 39 39Q49 66 59 48Q65 37 54 37Q76 28 69 11Q54 5 39 34Z')+
    p('#ff8840','M37 35L15 16Q12 33 37 35ZM43 34L64 14Q72 26 43 34ZM36 38Q15 48 27 50ZM45 38Q54 55 56 44Z'))}
    ${oval(azul,40,33,3,12)}`;
}

export function figuraFauna(id) {
  if (!Object.hasOwn(especies, id)) return '';
  const tipo = ['buho','gallina','torogoz','colibri','bandada'].includes(id) ? ave(id) :
    ['venado','ardilla','conejo','gato','perro'].includes(id) ? visitante(id) : pequeno(id);
  return `<svg viewBox="0 0 80 64" focusable="false" aria-hidden="true">${tipo}</svg>`;
}

function rastro(id) {
  if (id === 'bandada') return `<g class="fa-estanque">
    <path fill="#237483" d="M5 65Q34 54 95 66Q90 81 42 78Q15 77 5 65"/>
    <path stroke="#75d7d0" fill="none" d="M14 65h18m4-3h26m13 6h14M30 75h33"/>
    <path class="fa-pez-a" fill="#ffc15b" d="M44 67q-6-6-14 0 8 6 14 0l5 3v-6Z"/>
    <path class="fa-pez-b" fill="#ff965d" d="M56 71q7-6 15 0-8 6-15 0l-5 3v-6Z"/>
    <path class="fa-paso" fill="#0d3c48" opacity=".6" d="M29 64q10-5 19 2 8-7 21-4l-21 10Z"/></g>`;
  if (['abeja','colibri','mariposa'].includes(id)) return `<g class="fa-polen" fill="#ffe29c">
    <circle cx="19" cy="47" r="1.7"/><circle cx="24" cy="50" r="1.4"/><circle cx="29" cy="45" r="1.6"/></g>`;
  return '';
}
function flora(epoca) {
  // Cortés en flor o dos hojas de bijao con gotas. Un único grupo sin reloj.
  if (epoca === 'lluviosa') return `<g class="fa-gotas">
    <path fill="#258462" d="M78 71Q63 54 72 42Q88 48 78 71M80 68Q75 37 98 33Q96 56 80 68"/>
    <path fill="none" stroke="#79d799" stroke-width="2" d="M76 68L73 49M79 72Q84 52 93 40"/>
    <path fill="#bdf8ff" d="M93 53q-6 8 0 8t0-8M67 58q-4 6 0 6t0-6"/>
    <path fill="#ffd98e" d="M8 69l-4-5 6 2 4-6 1 6 7-1-6 5z"/>
  </g>`;
  if (epoca !== 'seca') return '';
  return `<g class="fa-cortez">
    <path stroke="#825037" stroke-width="2" fill="none" d="M76 71l9-20 9-7M82 58l-8-10M83 56l11 3"/>
    <path fill="#ffd151" d="M87 49q-11-3-5-9-1-10 6-6 8-6 8 3 9 2 1 8 1 8-10 4M72 53q-8-3-3-8-1-7 6-3 7-4 6 4 5 7-9 7M89 62q-4-9 3-6 5-6 6 2t-9 4"/>
    <path fill="#db7728" d="M85 41l6-3 2 5-5 2zM72 45l5 1-1 4-4-1zM91 59l3-2 2 3-4 1z"/>
    <path fill="#ffd151" d="M7 67q4-2 8 1l-2 3-7-2M19 72l6-3 4 3-8 2M69 73l6-4 4 2-7 4"/>
  </g>`;
}

export function paraje(id, detalle=false, epoca) {
  const aleteo = ['colibri','mariposa','abeja','bandada','luciernagas'].includes(id);
  const agua = ['rana','luciernagas'].includes(id);
  const rama = id === 'buho' || id === 'torogoz';
  return `<svg viewBox="0 0 100 80" aria-hidden="true" focusable="false">
    ${oval(agua?'#256c7d':'#163e3dbd',50,69,44,8)}
    ${p('#305f3f','M2 68L0 55L7 61L12 50L13 65L24 58L20 72ZM76 72L78 60L84 67L88 46L91 57L100 51L97 70Z')}
    ${flora(epoca)}
    ${rama?p('#784932','M8 71L24 64L25 48L30 62L89 58L72 65L29 69Z'):''}
    ${aleteo ? p('#e86d63','M13 61L4 46L16 50L22 37L24 50L32 45L29 58Z')+oval(miel,20,52,5):''}
    ${detalle?rastro(id):''}
    <g transform="translate(${aleteo?18:10} ${aleteo?0:rama?4:9})" class="${aleteo?'fa-vuela':'fa-pie'}">${figuraFauna(id).replace('<svg ', '<svg width="80" height="64" ')}</g>
  </svg>`;
}

// Separar las dos zonas de toque incluso en un teléfono acostado. Si queda
// espacio entre la plaza y la laguna, el animal se mueve a esa orilla.
export function sitioFauna(W, H, lago, fin) {
  const lado = Math.min(86, Math.max(56, W * .055));
  const alto = Math.max(48, lado * .8);
  const alLado = lago.cx - lago.rx - fin >= lado + 2;
  const x = alLado ? Math.max(fin + 1, lago.cx - lago.rx - lado * 1.5)
    : Math.min(W - lado - 6, Math.max(fin + 2, lago.cx - 11 - lado / 2));
  const y = alLado ? H - alto - 8 : Math.min(H - alto - 3, Math.max(lago.cy + 25, H - alto - 14));
  return { lado, alto, x: Math.round(x), y: Math.round(y), alLado };
}

export function visitaFauna(host, { lado, alto, x, y }) {
  const b = host.parentElement?.querySelector('#m-fauna');
  if (!b) return;
  Object.assign(b.style, { width: `${lado}px`, height: `${alto}px`, left: `${x}px`, top: `${y}px` });
  actualizarVisita(b);
  if (b.dataset.instalado) return;
  b.dataset.instalado = '1';
  // El anfitrión es persistente. No se crea otro observador al redibujar.
  new MutationObserver(() => actualizarVisita(b)).observe(document.documentElement, {
    attributeFilter: ['data-cielo','data-hora-valle','data-epoca','data-lluvia','data-turno','data-mueve','data-ambiente'],
  });
}

function actualizarVisita(b) {
  const d = document.documentElement.dataset;
  const id = d.mueve === 'fiesta-hito' ? null : faunaAhora(Number(d.horaValle), d.lluvia != null, d.turno, d.epoca);
  const libres = 3 - (d.ambiente?.split(' ').length ?? 0);
  b.toggleAttribute('data-anima', libres > 0);
  // Reutilizar los dos movimientos de la laguna. Una fiesta, una
  // tormenta o la noche tienen prioridad sobre el vuelo de mediodía.
  b.parentElement?.querySelector('#m-laguna')?.toggleAttribute('data-bandada',
    id==='bandada' && d.lluvia==null && libres>0);
  b.hidden = !id;
  const noche = d.cielo === 'noche';
  if ((b.dataset.visita ?? '') === (id ?? '') && b.hasAttribute('data-noche') === noche && b.dataset.epoca === d.epoca) return;
  b.dataset.epoca = d.epoca ?? '';
  b.toggleAttribute('data-noche',noche);
  b.dataset.visita = id ?? '';
  b.innerHTML = id ? paraje(id,false,d.epoca) : '';
  if (id && b.tagName === 'BUTTON') {
    b.setAttribute('aria-label', `${especies[id][0]}. Abrir el cuaderno de campo${noche ? ' y el paseo nocturno' : ''}`);
    b.title = especies[id][0];
  }
  b.dispatchEvent(new Event('visita'));
}

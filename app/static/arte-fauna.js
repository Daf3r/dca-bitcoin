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
export function faunaAhora(h, lluvia, turno, epoca, mapa = '') {
  if (['ss-silencio', 'd-velitas', 'nb-doce', 'f31-doce'].includes(turno)) return null;
  const hora = Math.floor(h), suple = mapa === 'tortuga' ? SUPLEN : {};
  if (lluvia && h >= 14 && h < 18) return suple.rana ?? 'rana';
  // (851) En la montaña tortuga, a las cuatro y media sube una tortuga a anidar donde pasta la venada: a esa hora está el tecolote, en lo alto.
  if (mapa === 'tortuga' && hora === 4) return 'buho';
  const id = (epoca === 'lluviosa' ? horasVerdes[hora] : null) ?? horas[hora] ?? null;
  return suple[id] ?? id;
}

/** (853) A qué horas anda ese animal en la época y el mapa de hoy, dicho como se habla: «De 12 del mediodía a 1 de la tarde».
 * @param {string} id @param {string} [epoca] @param {string} [mapa] */
export function horarioFauna(id, epoca, mapa = '') {
  const anda = (h) => faunaAhora((h + 24) % 24, false, '', epoca, mapa) === id, l = [], n = (h) => h % 12 || 12;
  const parte = (h) => (h % 24 < 5 ? 'de la madrugada' : h < 12 ? 'de la mañana' : h === 12 ? 'del mediodía' : h < 19 ? 'de la tarde' : 'de la noche');
  // El día se cuenta desde las cinco: así la noche sale de una pieza. Termina dentro de la misma parte del día: «de 6 a 7 de la tarde».
  for (let h = 5; h < 29; h++) {
    if (!anda(h) || anda(h - 1)) continue;
    let a = h + 1;
    while (anda(a)) a++;
    const de = parte(h), hasta = parte(a - 0.01);
    l.push(`de ${n(h)}${de === hasta ? '' : ` ${de}`} a ${n(a)} ${hasta}`);
  }
  const t = l.join(' y ');
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** (851) En la montaña tortuga el claro es arena: el turno de la ardilla, el conejo y la rana lo toman tres animales de la costa. */
const SUPLEN = { ardilla: 'garza', conejo: 'pelicano', rana: 'punche' };
const deCosta = {
  garza: ['Garza blanca', 'Con el sol bajo, en la arena', 'Camina despacio, se queda quieta y pesca de un solo picotazo. Descansa sobre una pata.'],
  pelicano: ['Pelícano', 'Al final de la tarde, junto al agua', 'La bolsa del pico le sirve de red. Después de pescar abre las alas para secarlas.'],
  punche: ['Punche', 'Al anochecer y cuando llueve', 'Vive en el manglar, en un hoyo que él mismo cava. Anda de lado y saluda con la pinza grande.'],
};
/** Todas las que hay, de cualquier mapa, y las quince de uno. */
export const todas = { ...especies, ...deCosta };
export const delMapa = (mapa = globalThis.document?.documentElement.dataset.mundo) => (mapa === 'tortuga' ? Object.fromEntries(Object.keys(especies).map((id) => [SUPLEN[id] ?? id, todas[SUPLEN[id] ?? id]])) : especies);

const miel = '#feb748', cola = '#743d34', azul = '#153448', leche = '#fff0c7';
const p = (c, d) => `<path fill="${c}" d="${d}"/>`;
const oval = (c, x, y, a, b = a) => `<ellipse fill="${c}" cx="${x}" cy="${y}" rx="${a}" ry="${b}"/>`;
const ojos = (x, y, s, r = 2.3) => [x - s, x + s].map((a) => oval(azul, a, y, r, r + .5) + oval('white', a + .55, y - .9, r * .39)).join('');
const mueve = (tipo, d) => `<g class="fa-${tipo}">${d}</g>`;

// Formas completas a 56 px y trazos de plumaje y pelaje para la ficha.
// Se mueve una pieza articulada de cada vez, sin desplazar el claro.
const trazo=(c,w,d)=>`<path fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
const ojo=(x,y,s=2.6)=>oval('#402733',x,y,s,s*1.23)+oval('#fffbed',x-.25*s,y-.42*s,.39*s);
const bigotes=d=>trazo('#8d4b38',.91,d);
const hocico=(x,y)=>oval('#fff5d9',x,y,7.4,4.7)+
  `<g transform="translate(${x} ${y})">${p(azul,'M-3-2Q0-3 3-2Q2 1 0 1Q-2 1-3-2Z')}${trazo(cola,1.1,'M0 0v1.5q-2 2-3 0m3 0q2 2 3 0')}</g>`;

// Cola blanca, pecho de invierno y hojarasca en la línea de las patas.
function venado(){
  const pardo='#bb6031',canela='#e99854',madera='#633f38',marfil='#ffecbb';
  const patas=p(madera,'M36 41l4 16-2 3H33l1-4-4-15ZM56 41l6 9 1 7-2 3h-4l1-8-8-7Z')+
    p(pardo,'M28 39l4 2-3 16-5 1ZM50 37h9l-6 12-3 8-4 1 1-11Z')+
    p(azul,'M24 56h5l-1 4h-7ZM46 56h5l-1 4h-7Z');
  const cuerpo=p(pardo,'M21 29q4-6 11-5c5 9 28-6 33 9q2 10-8 12Q39 48 31 46q-10-1-10-17Z')+
    p(canela,'M27 23q6 6 19 4 17-5 18 8l-6-3q-9 11-28 7Z')+
    p(marfil,'M20 24q5 2 11 3-2 10 6 17l-6 3q-10-2-11-23M62 31q2-9 12-9-1 10-10 14Z')+
    [41,49,57].map((x,i)=>oval(marfil,x,31.6-i*.46,2,1.32)+oval(marfil,x-2,35.5-i*.81,1.42,1.21)).join('');
  const cara=trazo(madera,3,'M22 17L19 10l1-5M19 10l-6-3M30 17l5-9V4M35 8l6-4')+
    mueve('oreja',p(pardo,'M18 22Q5 21 4 11Q14 11 18 18M34 19Q40 8 50 12Q47 22 34 23Z')+
      p('#ffb88d','M15 19Q9 19 7 14L15 17M37 20Q42 14 46 14Q43 20 37 20Z'))+
    p(canela,'M12 24Q13 12 25 12Q38 13 38 23L35 30Q30 36 20 34Q12 33 12 24Z')+
    p(marfil,'M14 23Q18 14 24 19Q30 14 35 22L28 25 24 23 20 26Z')+
    ojo(18,23,2.1)+ojo(30,22.7,2.3)+oval('#ef864e',14,27,2.4,1.31)+oval('#ef864e',34,27,2.5,1.38)+hocico(23,29.5);
  return patas+cuerpo+mueve('otea',cara);
}

function ardilla(){
  const rojo='#be482b',piel='#f68637',luz='#ffd38a';
  const colaGrande=mueve('cola-bosque',p(rojo,'M41 48Q51 43 46 32C36 12 54 2 68 7Q79 10 76 23C69 15 60 24 69 36Q79 55 49 56Z')+
    p(piel,'M45 48C62 36 32 25 52 11Q68 3 74 18Q58 11 59 26C59 39 77 40 63 48Z')+
    p(luz,'M49 42Q54 38 53 31C40 9 69 6 69 14Q48 12 58 31Q62 42 49 45Z'));
  const cuerpo=p(rojo,'M18 54L22 39Q14 20 32 22Q45 19 51 39Q65 46 53 57Q37 62 18 54Z')+
    p(piel,'M17 40Q17 27 33 25Q42 25 49 42Q61 38 56 51Q52 60 31 56Q18 54 17 40Z')+
    oval('#ffe7ae',31,43,13,13)+oval(cola,27,57,9,3.6)+oval(cola,46,57,9,3.6)+
    oval(piel,43,56,7,3.2)+oval(piel,26,56,7,3.2);
  const cara=p(rojo,'M14 26L15 7L26 16ZM32 17L43 6L44 31Z')+
    p(luz,'M17 21L18 12L23 18M34 19L41 12L41 22Z')+
    p(piel,'M13 29Q9 18 26 15L24 10L32 14Q44 14 47 29L50 32Q49 40 30 40Q8 40 10 30Z')+
    p(luz,'M11 27Q20 30 26 25L33 27L46 25Q48 39 30 40Q13 39 11 27Z')+
    ojo(20,25.4)+ojo(34.2,25)+oval('#ff9667',16,30,3.5,2)+oval('#ff9667',39,30,3.9,2)+hocico(27,30)+
    p('#ffffef','M25 32h4v4h-4Z');
  const nuez=trazo(cola,2,'M30 39Q29 35 33 34')+
    p('#955632','M21 41Q31 37 38 41Q39 48 30 52Q21 49 21 41Z')+
    p('#f8b74e','M23 41L35 41Q36 48 30 50Q23 48 23 41Z')+
    p('#6f402a','M19 42Q20 36 29 37Q39 35 40 42Z')+oval('#ffe486',26,45,1.1,1.6)+
    oval(piel,19,44,5.2,4)+oval('#fff0c7',21,44,4.3,3.4)+oval(piel,40,44,5.5,4)+oval('#fff0c7',38,44,4.2,3.3);
  return colaGrande+cuerpo+cara+mueve('bellota',nuez);
}

function conejo(){
  const manto='#edcca9',crema='#fff1cf';
  const orejas=mueve('oreja',p(manto,'M24 29C15 25 10 3 17 3Q26 2 30 24L32 23Q36-1 47 3Q52 14 38 29Z')+
    p('#f69c94','M24 24Q13 6 19 6Q24 10 27 24M34 24Q41 1 45 8Q46 14 37 25Z'));
  const cuerpo=oval('#ffffff',66,40,8)+oval('#cc9d82',47,44,19,13)+
    p(manto,'M27 52Q24 36 47 31Q62 30 65 43Q68 55 52 56Z')+
    oval(crema,34,48,14,9)+oval('#f9ddb7',32,57,8,3.4)+oval('#ffefd7',50,57,11,3.5)+
    p(crema,'M45 54Q40 40 53 40Q63 41 58 51Q56 55 45 54Z');
  const cabeza=oval(manto,30,35,18,14)+oval(crema,28,34,16,13)+
    ojo(18.4,34)+ojo(33,34)+oval('#ffac85',17,39,4,2.1)+oval('#ffac85',38,39,4,2.1)+
    oval('#fffefa',25,39,7,4.5)+bigotes('M16 39l-9-2m10 4-10 2M38 39l10-3m-9 5 9 2M25 38v2l-3 1m3-1 3 1')+
    p('#e36e72','M22 37Q25 35 28 37L25 40Z');
  return mueve('brinco',cuerpo+orejas+cabeza);
}

function torogoz(){
  const turquesa='#12ded5',esmeralda='#0c977f',ala='#07618c',cobre='#ed8838';
  // Las dos raquetas cuelgan de un tramo negro y barren el aire en
  // direcciones opuestas al cuerpo. La pata mantiene contacto con la rama.
  const colaDos=mueve('pendulo',trazo(azul,1.68,'M36 35L8 49M38 37L16 56')+
    p(ala,'M1 53Q0 46 11 44L14 48Q6 56 1 53M8 61Q7 54 18 51L21 55Q15 63 8 61')+
    p(turquesa,'M4 50Q7 46 11 46L12 48M11 58Q15 53 18 53L19 55')+
    p(azul,'M34 28L15 42L20 44L17 49L43 36Z'));
  const cuerpo=p(esmeralda,'M20 42Q31 29 39 19Q64 10 64 34Q58 52 38 45L27 50Z')+
    p(cobre,'M34 41Q45 43 49 26L58 29L63 27Q66 40 54 45Q42 48 34 41Z')+
    p('#ffbe59','M55 30Q60 30 62 33Q62 39 54 42L56 39Q61 34 55 30Z')+
    p(azul,'M45 30l5 1-3 5-3-4Z')+
    mueve('pluma',p(ala,'M19 44Q25 31 39 27L49 28Q49 41 31 43L22 48Z')+
      p('#12a5cf','M21 43L37 34Q38 41 23 46Z')+p('#43cfab','M25 39Q34 26 47 29L44 32Q38 30 25 39'));
  const cabeza=oval(esmeralda,54,19,14,12)+
    p(azul,'M40 17Q48 14 55 15L69 17L64 24L45 25L40 29L42 22Z')+
    p(turquesa,'M37 20Q40 4 58 6Q68 7 69 15Q54 9 45 15Z')+
    p('#d7fff1','M46 13Q54 6 64 11Q53 9 46 13M51 25Q57 25 61 23Q59 27 51 25Z')+
    oval('#ef8b48',59,19,3.6)+oval(azul,59,19,2.4)+oval('#ffffff',60,18,.97)+
    p(azul,'M65 16Q76 18 79 23Q75 21 66 23Z')+trazo('#608895',.86,'M67 19L76 21');
  return trazo(cola,2.2,'M42 42L43 53L39 56M51 43L52 53L57 55')+
    colaDos+cuerpo+mueve('oreja',cabeza);
}

function visitante(cual) {
  if(cual==='venado')return venado();
  if(cual==='ardilla')return ardilla();
  if(cual==='conejo')return conejo();
  const gato=cual==='gato',piel=gato?'#e78c45':'#bd6935';
  const colaLarga=trazo(piel,6,'M52 50Q71 45 68 23')+trazo(leche,6,'M68 23Q67 17 63 16');
  const orejas=gato?p(piel,'M15 29L16 10L31 21ZM34 21L50 11L50 32Z')+p('#f6967f','M18 23L19 15L27 22M41 21l6-5-1 9Z'):
    p(cola,'M22 20Q10 20 9 36Q14 44 24 27M41 20Q59 16 54 38Q45 44 41 21');
  return mueve('cola',colaLarga)+p(cola,'M32 43H38L36 58H30ZM46 44H51L54 58H48Z')+
    oval(piel,44,43,18,10)+p(piel,'M27 40H34V57H25ZM54 43H59L61 57H55Z')+
    p(leche,'M24 57Q27 54 34 56V60H23ZM53 58L55 56H61V60H52Z')+
    (gato?p('#b35b3e','M45 33l6 1-4 9ZM53 35l5 2-4 6Z'):'')+
    trazo(gato?'#278c8c':'#dd4946',3.7,'M23 42Q39 51 44 39')+oval(miel,33,47,2.5)+
    mueve('oreja',orejas)+oval(piel,33,30,17,14)+
    (gato?p('#a75139','M26 17l5 7 1-8M35 17l2 7 3-7Z'):p(leche,'M20 18Q33 21 32 34L42 39Q27 45 20 37Z'))+
    ojo(24,29)+ojo(39,29)+oval('#ffab78',20,34,3,1.7)+oval('#ffab78',43,34,3,1.7)+hocico(31,37)+
    (gato?bigotes('M22 34L10 32M23 37L11 38M40 35L52 32M40 37L51 40'):p('#f47474','M28 39H34Q34 48 28 43Z'));
}

function tecolote(){
  const pecho=oval(cola,40,42,19,17)+oval('#ce8458',40,43,15,16)+
    oval('#ffdda8',40,46,11,11)+p('#b6674b','M32 45l4 2 3-1-3 4M41 46l4 1 3-2-3 5M36 51l4 1 4-1-4 4')+
    p('#67333b','M26 34Q14 39 20 55Q32 52 31 37M54 34Q65 40 60 55Q49 52 49 37')+
    trazo(miel,2.5,'M31 56v3m3-3v3m3-3v2m6-2v2m3-2v3m3-3v3');
  const cara=p('#67333b','M19 25L17 7L31 15Q40 12 49 15L63 7L61 25Q65 44 40 44Q15 44 19 25Z')+
    p('#d27850','M21 13L35 21H45L59 13L57 24H23Z')+
    oval('#ffe7b7',30,30,11,12)+oval('#ffe7b7',50,30,11,12)+
    oval(miel,31,30,9)+oval(miel,49,30,9)+ojos(40,30,9,6.6)+
    p('#ff933e','M36 36L40 34L44 36L40 42Z')+
    trazo('#fff8dd',1.15,'M22 19L33 22M58 19L47 22');
  return pecho+mueve('escucha',cara);
}

function gallina(){
  const colaVerde=p('#115257','M51 47Q75 32 72 15Q63 13 53 30Q56 13 47 10L42 40Z')+
    p('#0ba396','M49 44Q59 20 75 26Q72 44 49 44M49 31Q53 13 39 17L42 26Z');
  const cuerpo=trazo('#d6793a',2.7,'M32 50V59H27M44 51V59H39')+
    oval('#edb46e',38,40,22,14)+oval('#ffecc6',37,38,21,13)+
    p('#d6773d','M29 41Q38 27 59 39Q57 43 52 42Q50 47 45 46Q38 52 29 41Z')+
    p('#ffb944','M35 39Q44 33 54 38L45 39L49 41L39 43Z');
  const cabeza=p('#db3745','M15 24Q7 12 17 13Q19 4 24 11Q34 4 31 16Q41 13 31 25M16 29Q8 42 21 38L23 30Z')+
    p('#fff9e5','M12 27Q14 12 29 17Q35 19 35 29L39 36L31 35L29 41L24 37L20 42L17 35Z')+
    p('#faa326','M15 26L5 30L16 32Z')+ojo(22,25,2.5)+oval('#ffa86e',25,30,3,1.6);
  return colaVerde+cuerpo+mueve('pica',cabeza)+p(miel,'M4 58l3-2 2 3ZM14 55l3 1 1 2h-3Z');
}

function ave(cual) {
  if(cual==='buho')return tecolote();
  if(cual==='gallina')return gallina();
  if(cual==='bandada')return [[6,11,1],[40,4,.78],[37,30,.8]].map(([x,y,k])=>
    `<g transform="translate(${x} ${y}) scale(${k})">${p('#155a62','M5 17L0 27L20 21Q37 18 31 12L21 9Z')}${oval('#77aa2e',22,15,11,6)}
      ${mueve('ala',p('#0a9282','M6 19L2 2L25 12L18 19Z')+p('#b7da43','M6 7L25 12L20 18L11 16Z'))}
      ${oval('#b7da43',30,12,6.7)+p('#f17835','M28 6Q34 5 36 10H30Z')+ojo(32,11,1.6)+p(miel,'M35 10Q41 11 38 17L34 14Z')}</g>`).join('');
  if(cual==='torogoz')return torogoz();
  return p(azul,'M40 33L13 54L27 36L13 42L25 29Z')+
    oval('#06ac8d',42,31,15,10)+p('#f03855','M39 37L56 24Q61 45 39 37Z')+
    mueve('ala',p('#0988aa','M42 34Q12 33 13 4Q31 6 42 34Z')+p('#56dcc5','M30 29Q17 18 15 7L23 17Q26 20 30 29Z'))+
    oval('#078b65',54,22,10)+p(azul,'M44 21L62 18L62 24L48 25Z')+oval(leche,55,21,2.3)+oval(azul,56,21,1.2)+
    p(azul,'M62 21L79 32L61 24Z');
}

function cusuco(){
  const caparazon=p('#925f54','M18 45C22 12 61 10 65 47L42 53L23 50Z')+
    p('#d19d76','M21 42C29 12 56 16 62 42L28 48Z')+
    trazo('#6f4943',2.8,'M35 21Q26 34 31 51M44 20Q37 30 41 51M52 23Q47 35 53 49')+
    trazo('#ffcd8f',1.65,'M37 23Q31 32 33 39M46 23Q42 27 43 34M54 26Q51 29 53 36');
  const cabeza=p('#d58564','M17 38Q5 22 12 22Q18 23 21 32Q21 21 27 21L26 35Q33 43 27 48L6 55Q3 47 17 38Z')+
    p('#ffdbb6','M9 49L22 45Q24 53 8 54ZM13 27L17 30L19 36Z')+ojo(17,43,2.3)+oval(azul,7,51,3.2,2.6);
  return p('#9e6547','M55 41Q67 49 75 55Q61 54 57 50M24 43h10l-3 15H21ZM46 43h8l1 15H44Z')+
    caparazon+mueve('escarba',cabeza)+trazo(leche,1.7,'M22 56l-2 2m5-2-2 2m22-2-2 2m5-2-2 2');
}

function cantaRana(){
  return p('#187963','M7 55Q8 42 40 46Q71 43 73 52L56 54L72 58Q31 67 7 55Z')+
    p('#56ae4f','M21 52Q2 28 31 39H49Q78 28 59 52Z')+
    oval('#6db443',40,42,19,14)+mueve('canta',oval('#fff2b6',40,44,14,10))+
    oval('#9bda40',40,34,23,11)+[27,53].map(x=>oval('#8dcc35',x,25,11)+oval('#ffd967',x,25,8)).join('')+
    ojos(40,25,13,5.5)+trazo('#164f39',1.7,'M29 36Q40 42 51 36')+
    oval('#f6a256',24,36,4,1.6)+oval('#f6a256',56,36,4,1.6)+
    p('#94d344','M25 39L32 44L29 53H23ZM55 39L48 44L51 53H57Z')+
    trazo(miel,2.3,'M26 51l-6 3m6-3-1 5m1-5 4 3m24-3 6 3m-6-3 1 5m-1-5-4 3');
}

function pequeno(cual) {
  if(cual==='cusuco')return cusuco();
  if(cual==='rana')return cantaRana();
  if(cual==='luciernagas')return [[24,20],[49,14],[39,44],[61,34],[12,39]].map(([x,y])=>
    mueve('luz',oval('#f4f15150',x,y,10)+oval('#d4ff25aa',x,y,6)+oval('#fffbd8',x,y,3.5))+
    p('#ffffd6',`M${x} ${y-3}q-9-10-9-3l7 5m3-2q9-10 8-3l-7 5`)).join('');
  if(cual==='abeja')return mueve('ala',oval('#bde6fd',30,20,9,13)+oval('#e3faff',43,22,10,14))+
    trazo(azul,1.9,'M31 41L27 53M41 41L39 53M52 28L60 16M47 28L49 15')+
    oval('#ffc83b',38,35,20,13.5)+p(azul,'M27 24L32 23Q28 33 32 48L27 46Q24 36 27 24ZM39 22H44Q41 34 44 47L39 48Q36 38 39 22ZM13 36L21 31V41Z')+
    oval(azul,53,33,11)+oval(leche,58,32,2.4)+oval('#ff8c67',54,37,3,1.5)+
    oval('#f0813f',29,48,4.8)+oval('#fba939',40,49,4)+oval(azul,60,16,2.4)+oval(azul,49,15,2.4);
  const marcas=[17,63].map(x=>oval(leche,x,21,2.3)+oval(leche,x,27,1.3)+oval('#ffda68',x<40?24:56,45,3)).join('');
  return mueve('ala',p('#432b5d','M39 34Q4-8 10 22Q11 36 24 37C3 51 36 62 39 39Q49 66 59 48Q65 37 54 37Q76 28 69 11Q54 5 39 34Z')+
    p('#ff8840','M37 35L18 16Q24 30 37 35ZM34 35L19 28L25 35ZM43 34L62 14Q62 26 43 34ZM46 35L60 28L54 35ZM36 38Q15 40 30 51ZM45 38Q55 56 57 41Z')+marcas)+
    oval(azul,40,33,3,12)+trazo(azul,1.4,'M39 23l-6-8M41 23l6-8');
}

export function figuraFauna(id) {
  if (!Object.hasOwn(especies, id)) return '';
  const tipo = ['buho','gallina','torogoz','colibri','bandada'].includes(id) ? ave(id) :
    ['venado','ardilla','conejo','gato','perro'].includes(id) ? visitante(id) : pequeno(id);
  return `<svg viewBox="0 0 80 64" focusable="false" aria-hidden="true">${tipo}</svg>`;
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

export function paraje(id, epoca) {
  if (!Object.hasOwn(especies, id)) return ''; // (851) las de la costa solo se ven en 3D
  const aleteo = ['colibri','mariposa','abeja','bandada','luciernagas'].includes(id);
  const agua = ['rana','luciernagas'].includes(id);
  const rama = id === 'buho' || id === 'torogoz';
  return `<svg viewBox="0 0 100 80" aria-hidden="true" focusable="false">
    ${oval(agua?'#256c7d':'#163e3dbd',50,69,44,8)}
    ${p('#305f3f','M2 68L0 55L7 61L12 50L13 65L24 58L20 72ZM76 72L78 60L84 67L88 46L91 57L100 51L97 70Z')}
    ${flora(epoca)}
    ${rama?p('#784932','M8 71L24 64L25 48L30 62L89 58L72 65L29 69Z'):''}
    ${aleteo ? p('#e86d63','M13 61L4 46L16 50L22 37L24 50L32 45L29 58Z')+oval(miel,20,52,5):''}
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
    : Math.min(W - lado - 6, Math.max(fin + 2, lago.cx - (W < 480 ? 0 : 11) - lado / 2));
  const y = alLado ? H - alto - 8 : Math.min(H - alto - 3, Math.max(lago.cy + 25, H - alto - 14));
  return { lado, alto, x: Math.round(x), y: Math.round(y), alLado };
}

export function visitaFauna(host, { lado, alto, x, y }) {
  const b = host.parentElement?.querySelector('#m-fauna');
  if (!b) return;
  Object.assign(b.style, { width: `${lado}px`, height: `${alto}px`, left: `${x}px`, top: `${y}px`, transform: '' });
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
  const id = d.mueve === 'fiesta-hito' ? null : faunaAhora(Number(d.horaValle), d.lluvia != null, d.turno, d.epoca, d.mundo);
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
  b.innerHTML = id ? paraje(id,d.epoca) : '';
  if (id && b.tagName === 'BUTTON') {
    b.setAttribute('aria-label', `${todas[id][0]}. Abrir el cuaderno de campo${noche ? ' y el paseo nocturno' : ''}`);
    b.title = todas[id][0];
  }
  b.dispatchEvent(new Event('visita'));
}

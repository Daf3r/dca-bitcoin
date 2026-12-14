// La misma semana para quien abre el libro y para quien recibe una visita.
// El día llega del reloj del valle. Los capítulos se pueden recorrer sin
// registro de lecturas, puntos, rachas ni esperas.
export const familia=[
  {id:'guia',nombre:'Guía',oficio:'Aventurero',objeto:'brújula',voz:'El guía marca el rumbo. Al ver levantar una pata, contesta desde el sendero.'},
  {id:'chico',nombre:'Pequeño',oficio:'Dormilón',objeto:'almohada',voz:'El pequeño abre un ojo, bosteza y le hace sitio a su hermano en el cojín.'},
  {id:'mameluco',nombre:'Overol',oficio:'Inventor',objeto:'molinillo',voz:'El inventor sopla las aspas. El pequeño intenta imitarlo y acaba estornudando.'},
  {id:'grande',nombre:'Mayor',oficio:'Fotógrafo',objeto:'cámara',voz:'El mayor enfoca la cámara. A la de tres, todos miran al objetivo.'},
];
export const vestuario=[
  {id:'auto',nombre:'Automático',color:'#fff3cd'},
  {id:'verano',nombre:'Pañuelo de sol',color:'#ff942c'},
  {id:'lluvia',nombre:'Capa de lluvia',color:'#0aa6aa'},
  {id:'flores',nombre:'Chal de flores',color:'#e16292'},
  {id:'nieve',nombre:'Cuello de lana',color:'#4e87e3'},
  {id:'pascua',nombre:'Bufanda de fiesta',color:'#e13b45'},
];
export function elegirCapa(s,preferencia='auto') {
  if(preferencia!=='auto'&&vestuario.some(c=>c.id===preferencia))return preferencia;
  if(s.navidad)return 'pascua';
  if(s.lluvia)return 'lluvia';
  if(s.noche||s.mes===1||s.mes===11)return 'nieve';
  return s.mes<=4?'flores':'verano';
}
export const actividades=[
  {id:'mapa',nombre:'El mapa',lugar:'Cima',texto:'Una pata en el mapa, otra en la brújula. El guía encuentra el atajo a la cumbre.'},
  {id:'pesca',nombre:'Pesca',lugar:'Río',texto:'La boya se hunde. El guía deja que el pez vuelva al río.'},
  {id:'siesta',nombre:'Siesta',lugar:'Refugio',texto:'El pequeño deja caer la cabeza. Por fin se le pega el sueño al guía.'},
  {id:'chocolate',nombre:'Chocolate',lugar:'Refugio',texto:'El guía sopla su chocolate. El mayor intenta fotografiar las formas del vapor.'},
  {id:'futbol',nombre:'Fútbol',lugar:'Cancha',texto:'El balón va de pata en pata. Hoy al pequeño le toca cuidar la portería.'},
  {id:'nieve',nombre:'Muñeco',lugar:'Cima',texto:'Solo falta la nariz. El guía trae una zanahoria en la mochila.'},
  {id:'comal',nombre:'Pupusas',lugar:'Plaza',texto:'El guía amasa y el pequeño se despierta justo a tiempo para la primera pupusa.'},
  {id:'paseo',nombre:'Excursión',lugar:'Bosque',texto:'Es fin de semana. Salen los cuatro con una sola mochila y un montón de planes.'},
];
const diaUTC=dia=>Date.parse(dia+'T12:00:00Z');
const numero=dia=>Math.floor(diaUTC(dia)/86400000);
const semana=dia=>(numero(dia)+3)%7;
export function agendaOsa(s) {
  const h=s.hora;
  const id=h<5.5||h>=21?'siesta':
    h>=19.25||h<6.75?'chocolate':h>=17?'comal':
    s.tormenta?'mapa':semana(s.dia)>=5?'paseo':
    h<9?'pesca':h<11.5?'mapa':h<12.75?'comal':h<14?'siesta':
    s.navidad||s.mes===1?'nieve':s.lluvia?'chocolate':'futbol';
  return actividades.find(a=>a.id===id);
}
const historias=[
  ['El molino viajero','molino',[
    'El lunes, Overol descubre una rueda que el río dejó en la orilla.',
    'En la foto del mayor se ven cuatro agujeritos. Faltan las aspas.',
    'El guía recoge hojas del cafetal para que sirvan de velas.',
    'El pequeño presta un lápiz. Encaja justo en el centro.',
    'Una ráfaga mueve la primera hoja. Las otras tres se doblan.',
    'Los cuatro suben a probar las velas de tela en el paso de los vientos.',
    '¡La primera vuelta entera! Mañana lo llevarán a la escuela para el recreo.',
  ]],
  ['La luz del puente','farol',[
    'A la vuelta del café, el puente se pierde entre la niebla.',
    'El guía marca la entrada en su mapa. Solo falta una luz.',
    'Overol arma una cajita con las tablas de una vieja carreta.',
    'El pequeño encuentra cuatro cristales de colores en el desván.',
    'El mayor prueba dónde colocar la lámpara sin deslumbrar.',
    'Salen en fila al anochecer. Cada uno lleva un vidrio bien envuelto.',
    'La nueva luz se duplica en el río. Desde el pueblo se ven dos faroles.',
  ]],
  ['El quinto retrato','retrato',[
    'El mayor revela cuatro retratos. En todos asoma la misma pluma azul.',
    'El pequeño la reconoce. Una mañana lo despertó un torogoz.',
    'El guía señala en el mapa la rama donde suele descansar.',
    'Overol prepara un trípode con tres varas de bambú.',
    'La cámara ya está lista. La rama sigue vacía.',
    'La familia espera en silencio en la ribera. Al fin oyen dos notas.',
    'Al revelar la foto aparecen cuatro osos y un torogoz sobre la cámara.',
  ]],
  ['El barco de papel','barco',[
    'En el bolsillo del guía hay una hoja de un mapa antiguo.',
    'El pequeño la dobla en dos. Las montañas quedan frente a frente.',
    'Overol levanta las puntas. Una de las cimas ya parece la proa.',
    'El mayor dibuja dos ojos de buey para mirar las nubes.',
    'Con un retazo del pañuelo hacen una vela naranja.',
    'Los cuatro llevan el barco a un remanso, lejos de la corriente.',
    'Una vuelta entera a la poza. El pequeño lo rescata y lo guarda en su caja.',
  ]],
];
export function capitulo(dia,indice=semana(dia)) {
  const lunes=numero(dia)-semana(dia);
  const [titulo,pieza,sem]=historias[Math.floor((lunes+3)/7)%historias.length];
  const i=Math.max(0,Math.min(6,Math.trunc(indice)));
  const fecha=new Date((lunes+i)*86400000).toISOString().slice(0,10);
  return {titulo,pieza,i,fecha,texto:sem[i],fin:i===6};
}

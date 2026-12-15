// La Navidad se abre el 1 de diciembre y termina con Reyes. Los números
// de día son civiles, en El Salvador. Los botones del álbum nunca cambian
// la fecha del libro ni el reloj de otra pantalla.
export const inicioDelInvierno=dia=>Number(dia.slice(0,4))-(dia.slice(5)<='01-06'?1:0);
export function calendarioDeLuces(ano) {
  const inicio=Date.UTC(ano,11,1,12);
  return Array.from({length:37},(_,i)=>new Date(inicio+i*86400000).toISOString().slice(0,10));
}
const puertas=[
  ['El encendido','El primer farol se enciende en el kiosco. Uno por uno, los vecinos iluminan las ramas del pino.','farol'],
  ['La primera moña','El pequeño trepa a una silla para colgar una moña de tela carmesí.','moña'],
  ['Café de altura','Tueste de diciembre. El inventor reserva un puñado de granos para los viajeros de la estación.','cafe'],
  ['Papel de colores','Con dos dobleces y cuatro cortes, el guía llena la calle de estrellas de papel.','papel'],
  ['El primer silbido','El tren saluda desde el viaducto. En la escuela ya están recortando ruedas de madera.','tren'],
  ['Botas al sol','Cuatro pares de botas junto a la ventana. En la más pequeña hay un bastón de caramelo.','bota'],
  ['Noche de velitas','En cada ventana arde una vela pequeña. El último en encender la suya es el sacristán.','vela'],
  ['La corona','Con las ramitas de pino que sobraron, la florista trenza una corona para la capilla.','corona'],
  ['Son de campanas','El mayor enseña a los chicos a reconocer el sonido de cada campana.','campana'],
  ['La galleta fugada','Una galleta desapareció de la bandeja. Las migas llegan hasta un gorro morado.','galleta'],
  ['Una carta arriba','El cartero sube hasta el mirador con un sobre que huele a canela.','carta'],
  ['La flor de pascua','Aparecen hojas rojas entre las macetas de los corredores. La más grande va al kiosco.','flor'],
  ['Ensayo en la plaza','El inventor afina la guitarra. Los más pequeños llevan el ritmo con cucharas.','guitarra'],
  ['Lluvia de luz','El mayor lleva su cámara al cerro. Las Gemínidas atraviesan el cielo del valle.','estrella'],
  ['El último lazo','Cierran los canastos y guardan los faroles. Mañana empieza el recorrido de las posadas.','cesta'],
];
export const serieDeCasas=[
  {anfitrion:'Alba, la panadera',casa:'El horno',local:'horno',detalle:'el suelo de paja',color:'#dc8558'},
  {anfitrion:'Lino, el cartero',casa:'El corredor azul',detalle:'el portal de madera',color:'#4b84b1'},
  {anfitrion:'Celia, la maestra',casa:'La casa de las letras',local:'aula',detalle:'la cuna',color:'#3f9d86'},
  {anfitrion:'Noé, el alfarero',casa:'El patio de barro',detalle:'el buey de arcilla',color:'#bf5639'},
  {anfitrion:'Sol, la florista',casa:'El jardín',detalle:'la mula',color:'#bd6283'},
  {anfitrion:'Nico, el maquinista',casa:'La casa de la vía',detalle:'dos pastores',color:'#577c99'},
  {anfitrion:'Rosa, la costurera',casa:'El taller de retazos',detalle:'las figuras de María y José',color:'#9368a7'},
  {anfitrion:'Tomás, el campanero',casa:'El atrio',detalle:'la estrella del portal',color:'#d29838'},
];
export const etapasDelTren=[
  {indice:0,titulo:'El primer eje',texto:'Overol alisa una varilla. Rodará entre dos ruedas de cedro.'},
  {indice:4,titulo:'Cuatro ruedas',texto:'Una gota de cera y las ruedas giran al primer empujón.'},
  {indice:8,titulo:'La plataforma',texto:'El guía encaja los dos ejes bajo una tabla pulida.'},
  {indice:12,titulo:'La locomotora',texto:'Un carrete de madera se convierte en caldera.'},
  {indice:15,titulo:'La chimenea',texto:'El pequeño elige el color de la chimenea. Rojo, como las pascuas.'},
  {indice:19,titulo:'Un vagón más',texto:'El mayor prepara un gancho para que el vagón también pueda girar.'},
  {indice:23,titulo:'La última pincelada',texto:'A tiempo para Nochebuena. El taller deja secar la pintura bajo la luz del pino.'},
  {indice:24,titulo:'El viaje de prueba',texto:'El pequeño tira del cordel y el tren da la primera vuelta por la sala.'},
  {indice:28,titulo:'Cuatro pasajeros',texto:'El inventor añade un vagón. Por fin caben los cuatro.'},
  {indice:34,titulo:'Rumbo a la escuela',texto:'Con un lazo verde, el tren queda listo para el viaje de Reyes.'},
  {indice:36,titulo:'En manos de la clase',texto:'Las puertas del aula se abren. Desde hoy el tren pertenece a todos los niños del valle.'},
];
const indice=md=>md.startsWith('01')?30+Number(md.slice(3)):Number(md.slice(3))-1;
export function piezasDelTren(dia) {
  const md=dia.slice(5);
  if(md<'12-01'&&md>'01-06')return 0;
  return etapasDelTren.filter(e=>e.indice<=indice(md)).length;
}
export const horasDeFiesta=[
  [23,12,'Tamales'],[23,19,'Cena'],[23,21.5,'Misa'],[23,23.95,'Abrazo'],
  [24,10,'Regalos'],[24,14.5,'Juegos'],[24,17,'Paseo'],
  [30,23.98334,'Cuenta atrás'],[31,0,'Medianoche'],[31,6,'Amanecer'],[36,12,'Reyes'],
];
const relatos={
  tamales:['Hojas de huerta','Alba limpia las hojas de plátano. La familia envuelve los tamales y los acomoda en la olla.'],
  cena:['La mesa más larga','Sacan las mesas al empedrado. La primera ronda de tamales es para quienes andan repartiendo.'],
  misa:['Velas en el atrio','Las campanas llaman a misa. Las familias llegan a la puerta de la iglesia con sus velas.'],
  abrazo:['El abrazo de Navidad','Las campanas del valle suenan a medianoche. El pequeño se queda dormido entre los brazos del guía.'],
  regalos:['El primer regalo','Un tren de madera aparece bajo el árbol. Desde la sala se oye su primera vuelta.'],
  juegos:['Navidad en el patio','Un vagón lleno de regalos y una pista de hojas. Los cuatro osos se turnan para llevarlo.'],
  paseo:['Toda la familia','Los vecinos bajan a la plaza. El fotógrafo busca sitio para el retrato familiar.'],
  cuenta:['Última noche','El reloj de El Salvador marca lo que falta para el abrazo de Año Nuevo.'],
  nuevo:['¡Feliz año nuevo!','La primera campanada del año enciende las flores de luz sobre el campanario.'],
  alba:['El primer amanecer','Se apagan las últimas luces. El primer café del año se sirve mirando la cordillera.'],
  reyes:['La visita de Reyes','El tren llega a la escuela. Al despedirse, los vecinos guardan los adornos hasta diciembre.'],
};
export function relojDeFiesta(dia,h,segundo) {
  if(dia.slice(5)!=='12-31')return '';
  const falta=Math.max(0,86400-Math.floor(h*60+1e-6)*60-Math.floor(segundo));
  return [Math.floor(falta/3600),Math.floor(falta/60)%60,falta%60].map(n=>String(n).padStart(2,'0')).join(':');
}
export function escenaDiciembre(dia,h) {
  const md=dia.slice(5);
  if(md<'12-01'&&md>'01-06')return null;
  const i=indice(md),temporada=inicioDelInvierno(dia),base={i,dia,temporada,piezas:piezasDelTren(dia)};
  if(i<15) {
    const [titulo,texto,pieza]=puertas[i];
    return {...base,id:'adviento',titulo,texto,pieza};
  }
  const casa=i-15;
  const aportes=serieDeCasas.slice(0,casa+1).map(c=>c.detalle);
  if(i<=22){
    const c=serieDeCasas[casa];
    return {...base,id:'posada',titulo:c.casa,casa,aportes,texto:`${c.anfitrion}, abre la puerta y añade ${c.detalle} al nacimiento.`};
  }
  const id=i===23?(h<17.75?'tamales':h<21?'cena':h<23+40/60?'misa':'abrazo'):
    i===24?(h<1?'abrazo':h<14?'regalos':h<16.5?'juegos':'paseo'):
    i===30?'cuenta':i===31?(h<1?'nuevo':'alba'):i===36?'reyes':'taller';
  const {titulo,texto}=etapasDelTren[base.piezas-1];
  const relato=relatos[id]??[titulo,texto];
  return {...base,id,titulo:relato[0],texto:relato[1],aportes};
}

// La fecha es la del valle, incluida la primera hora del 25, cuando
// aún dura el abrazo. No se consulta el reloj en cada fotograma.
export function barcaDeDiciembre(escena){
  if(!escena)return null;
  const {id,i,casa}=escena;
  if(id==='adviento')return {figura:'vela',luces:1+Math.floor(i/2),color:'#168972'};
  if(id==='posada')return {figura:'farol',luces:casa+1,color:serieDeCasas[casa].color};
  const figura=i===23||id==='abrazo'?'candela':i===24?'paquete':
    id==='reyes'?'corona':i===30||i===31?'lucero':'tren';
  const color=figura==='tren'?'#299f96':figura==='lucero'?'#53becb':'#d82f45';
  return {figura,luces:8,color};
}

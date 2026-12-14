// El mapa mide 2620 × 460. Coordenadas del propio paisaje, también para el
// paneo de sonido. Lo comparten las visitas, la sala y el libro. No hay
// ni persistencia ni lecturas de cuenta, tampoco para fechar un recuerdo.
import { lluviaEstrellas } from './lib.js';

export const lugaresLente = [
  {id:'monte',titulo:'La sierra',x:438,y:216,planes:['familia','cuento','armario','observatorio']},
  {id:'rio',titulo:'El río',x:963,y:302,planes:['fauna']},
  {id:'plaza',titulo:'La plaza',x:1540,y:288,planes:['iglesia','cafe','escuela','canasta']},
  {id:'estacion',titulo:'La estación',x:2182,y:295,planes:['estacion']},
];
export const reparto = [
  {x:1492,y:331,carga:'horno',titulo:'El primer pan',texto:'Sale la primera hornada. Alba forra una canasta con un mantel a cuadros.'},
  {x:1556,y:352,carga:'canasta',titulo:'De puerta en puerta',texto:'Lino la recoge en el café. Hoy le toca llevar el desayuno.'},
  {x:1635,y:357,carga:'plaza',titulo:'Por la fuente',texto:'En la plaza, un gorrión le pide una miga. La campana anuncia el recreo.'},
  {x:1711,y:340,carga:'entregada',titulo:'La mesa larga',texto:'La maestra recibe la canasta. En la escuela ya huele a pan de yema.'},
];
export const cartasDelCielo=[
  {id:'orion',titulo:'Orión',texto:'Busca las tres luces del cinturón. En el valle dibujan al cazador de noviembre a marzo.'},
  {id:'alacran',titulo:'Escorpio',texto:'Sigue la curva de la cola hasta el aguijón. Antares es el corazón rojizo.'},
  {id:'eclipse',titulo:'Eclipse',texto:'La sombra de la Tierra vuelve cobriza la Luna.'},
  {id:'cometa',titulo:'Cometa',texto:'Así se separan la cola azul de gas y el abanico de polvo. Es una recreación.'},
  {id:'lluvia',titulo:'Meteoros',texto:'Los trazos parecen salir de un mismo punto. Las fechas del máximo son aproximadas.'},
];
export const estacionesDelCielo = [
  ['Perseidas','08-12'], ['Leónidas','11-17'], ['Gemínidas','12-14'],
];
export const limitar=(n,a,b)=>Math.min(b,Math.max(a,n));
export function encuadre(x,y,ancho,aumento) {
  const k=limitar(aumento,1,2.6),w=limitar(ancho,320,1090)/k,h=460/k;
  return {x:limitar(x-w/2,0,2620-w),y:limitar(y-h/2,0,460-h),w,h,k};
}
export function poblado(ano) {
  if(ano<2001)return {id:1976,nombre:'Calle de tierra',texto:'El tren todavía no llega. Hay una capilla, pequeños cafetales y un paso de tablas sobre el río.'};
  if(ano<2026)return {id:2001,nombre:'Llega el ferrocarril',texto:'El pueblo inaugura la estación. La escuela estrena aulas y el puente tiene arcos de piedra.'};
  return {id:2026,nombre:'El mirador',texto:'Un sendero de faroles conduce al observatorio. Hay una fuente en la plaza y paneles solares en la estación.'};
}

export function paraje({dia,hora,ano,tiempo={},figura,eclipse=false}) {
  const mes=Number(dia.slice(5,7));
  const noche=hora<5.4 || hora>=18.7;
  const luz=noche?'noche':hora<7?'alba':hora>16.65?'ocaso':'dia';
  const lluvia=['llovizna','lluvia','aguacero'].includes(tiempo.estado);
  const navidad=dia.slice(5)>='12-01'||dia.slice(5)<='01-06';
  const cielo=figura??(mes>=11||mes<=3?'orion':mes>=5&&mes<=8?'alacran':'');
  return {dia,hora,luz,noche,navidad,mes,figura:cielo,eclipse,
    meteoros:noche?lluviaEstrellas(dia)?.nombre:null,
    lluvia,tormenta:tiempo.estado==='aguacero',arcos:tiempo.arcos||0,
    charcos:lluvia||tiempo.arcos>0||tiempo.suelo==='charcos',
    niebla:tiempo.estado==='niebla'||tiempo.estado==='frente'||(hora<7.25 && hora>=5),
    epoca:poblado(ano??Number(dia.slice(0,4))).id};
}

export function calleSonora(x,sonido) {
  const emisor={campana:1350,comal:1490,tren:2190,lluvia:x,rio:960};
  const d=(emisor[sonido]??x)-x;
  return {lado:limitar(d/380,-.85,.85),volumen:1/(1+(d/305)**2)};
}

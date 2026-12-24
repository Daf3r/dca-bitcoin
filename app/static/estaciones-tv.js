// Un paisaje para cada día del año. El programa solo guarda fechas, nunca una película en memoria ni el historial del libro.
// (498) Cada escena es una foto del valle en 3D con los osos en lo que toca (`valle3d/fechas.json`): se pide solo cuando se mira.
import {calendarioDeLuces,escenaDiciembre,horasDeFiesta,inicioDelInvierno} from './diciembre.js';

const meses=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const ruta=[
  {nombre:'Un mapa para la cumbre',hora:6.2,foto:'fecha-mapa'},
  {nombre:'Lluvia de maquilishuat',hora:9.5,foto:'fiesta-flor'},
  {nombre:'La boya del río',hora:17.48,foto:'fecha-boya'},
  {nombre:'Después del aguacero',hora:15.3,foto:'fecha-charcos'},
  {nombre:'Chocolate en el corredor',hora:17.95,foto:'fecha-chocolate'},
  {nombre:'Silbido en el andén',hora:6.42,foto:'fecha-silbido'},
  {nombre:'Una pelota prestada',hora:15.17,foto:'fecha-pelota'},
  {nombre:'Noche de Perseidas',hora:21.5,foto:'fecha-perseidas',dia:12},
  {nombre:'Banderas en la escuela',hora:10,foto:'fiesta-patria',dia:15},
  {nombre:'Pupusas al atardecer',hora:17.65,foto:'fecha-pupusas'},
  {nombre:'Viento de piscuchas',hora:16.9,foto:'estacion-viento'},
  {nombre:'Nochebuena',hora:19,foto:'fecha-cena',dia:24},
];
const estaciones=[
  ['El frío de enero',1,6.12,'fecha-niebla'],
  ['El río en abril',4,11,'fecha-rio'],
  ['Agua de agosto',8,17.46,'fecha-aguacero'],
  ['La última estación',11,20.8,'fecha-anden'],
];
// De la Navidad a Reyes: las quince puertas de diciembre, las ocho posadas y las fiestas. El tren de juguete llega el 25 y crece el 29.
const puertas=['encendido','mono','cafe','papel','silbo','botas','velitas','corona','campanas','galleta','carta','pascua','musicos','geminidas','lazo'];
const fiestas={tamales:'fecha-tamales',cena:'fecha-cena',misa:'fecha-misa',abrazo:'fecha-abrazo',regalos:'fecha-regalo',juegos:'fecha-juegos',
  paseo:'fecha-paseo',cuenta:'fecha-uvas',nuevo:'fiesta-nuevo',alba:'fecha-alba',reyes:'fecha-reyes'};
const paradas={
  '01-02':['La estación del reloj','fecha-reloj'],'01-03':['El correo de la sierra','fecha-correo'],
  '01-04':['Los faroles del andén','fecha-faroles'],'01-05':['La víspera de Reyes','fecha-vispera'],
};
/** El título y la foto de un momento de diciembre. */
function fiestaDe(f){
  if(f.id==='adviento')return [f.titulo,'fecha-'+puertas[f.i]];
  if(f.id==='posada')return [f.titulo,'fecha-posada-'+f.casa];
  if(f.id==='taller')return paradas[f.dia.slice(5)]??[f.titulo,f.i<28?'fecha-viaje':'fecha-pasajeros'];
  return [f.titulo,fiestas[f.id]];
}

export function fechaDePostal(dia){
  if(typeof dia!=='string'||dia.length!==10||!/^[1-9]\d{3}-\d\d-\d\d$/.test(dia))return false;
  const d=new Date(dia+'T12:00:00Z');
  return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===dia;
}
const fecha=(ano,m,d)=>[ano,String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-');
const mes=dia=>Number(dia.slice(5,7))-1;
const nombreDia=d=>Number(d.slice(-2))+' de '+meses[mes(d)].toLowerCase();
/** Dónde está la foto, con la versión de este módulo. */
const sitio=cual=>{const u=new URL('./foto-'+cual+'.webp',import.meta.url);u.search=new URL(import.meta.url).search;return u.pathname+u.search;};

function escena(dia,w,r,op={}) {
  const fiesta=escenaDiciembre(dia,op.hora??r.hora);
  const [titulo,foto]=fiesta?fiestaDe(fiesta):[r.nombre,r.foto];
  const cuando=op.mes?meses[mes(dia)]:nombreDia(dia);
  return {dia,titulo:op.lento?titulo:cuando+' · '+titulo,foto,postal:true,
    svg:`<svg viewBox="0 0 ${w} 460" aria-hidden="true" focusable="false"><image href="${sitio(foto)}" width="${w}" height="460" preserveAspectRatio="xMidYMid slice"/></svg>`};
}

export function postalDelDia(dia,w=816) {
  if(!fechaDePostal(dia))return null;
  const r=ruta[mes(dia)],d=Number(dia.slice(-2)),md=dia.slice(5);
  const hora=md==='01-01'?6.2:md==='01-06'?12:md==='12-25'?10:md==='12-31'?23.98:
    md>='12-01'||md<='01-06'?[19.1,17.5,10,19.6][d%4]:r.hora+(d%5-2)*.08;
  return escena(dia,w,r,{hora});
}

export function programasDelValle(dia){
  const ano=Number(dia.slice(0,4));
  const luces=calendarioDeLuces(inicioDelInvierno(dia));
  const anio=ruta.map((r,m)=>w=>escena(fecha(ano,m+1,r.dia??14),w,r,{mes:true}));
  const navidad=luces.flatMap((d,i)=>{
    const horas=horasDeFiesta.filter(([indice])=>indice===i).map(([,h])=>h);
    return (horas.length?horas:[i<23?19.35:[16,17.7,19.1,6.3][i%4]])
      .map(hora=>({dia:d,vista:w=>escena(d,w,ruta[mes(d)],{hora})}));
  });
  const reposo=estaciones.map(([nombre,m,hora,foto])=>
    w=>escena(fecha(ano,m,12),w,{nombre,hora,foto},{lento:true}));
  return [
    {id:'anio',nombre:'Un año en 1 min',demora:5000,vistas:anio},
    {id:'navidad',nombre:'Navidad',demora:12000,vistas:navidad.map(e=>e.vista),inicio:Math.max(0,navidad.findIndex(e=>e.dia===dia))},
    {id:'reposo',nombre:'Sin prisa',demora:45000,vistas:reposo},
  ];
}

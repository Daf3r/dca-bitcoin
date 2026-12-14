// Una escena se fabrica al entrar en ella. El programa solo guarda fechas,
// nunca una película en memoria ni el historial del libro.
import {paraje,reparto} from './ruta-lente.js';
import {calendarioDeLuces,escenaDiciembre,horasDeFiesta,inicioDelInvierno} from './diciembre.js';
import {estrella,en,punto,base,trazo,mancha,repetir,azar,tono} from './piezas-lente.js';
import {encuentro} from './arte-familia.js';
import {panorama} from './arte-lente.js';
import {paradaDelTren,veladaDeFiesta} from './arte-diciembre.js';

const meses=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const ruta=[
  {nombre:'Un mapa para la cumbre',hora:6.2,actividad:'mapa',foco:'guia'},
  {nombre:'Lluvia de maquilishuat',hora:9.5,centro:1550,flores:true},
  {nombre:'La boya del río',hora:17.48,actividad:'pesca',foco:'mameluco'},
  {nombre:'Después del aguacero',hora:15.3,centro:893,arcos:2},
  {nombre:'Chocolate en el corredor',hora:17.95,actividad:'chocolate',estado:'lluvizna',foco:'guia'},
  {nombre:'Silbido en el andén',hora:6.42,centro:2182},
  {nombre:'Una pelota prestada',hora:15.17,actividad:'futbol',foco:'chico'},
  {nombre:'Noche de Perseidas',hora:21.5,centro:421,dia:12},
  {nombre:'Banderas en la escuela',hora:10,centro:1700,canasta:true,dia:15},
  {nombre:'Pupusas al atardecer',hora:17.65,actividad:'comal',foco:'guia'},
  {nombre:'Viento de piscuchas',hora:16.9,actividad:'paseo',cometa:true,foco:'grande'},
  {nombre:'Nochebuena',hora:19,dia:24},
];
const estaciones=[
  ['El frío de enero',1,6.12,500,'niebla'],
  ['El río en abril',4,11,916,'despejado'],
  ['Agua de agosto',8,17.46,1528,'llovizna'],
  ['La última estación',11,20.8,2115,'despejado'],
];

export function fechaDePostal(dia){
  if(typeof dia!=='string'||dia.length!==10||!/^[1-9]\d{3}-\d\d-\d\d$/.test(dia))return false;
  const d=new Date(dia+'T12:00:00Z');
  return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===dia;
}
const fecha=(ano,m,d)=>[ano,String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-');
const mes=dia=>Number(dia.slice(5,7))-1;
const nombreDia=d=>Number(d.slice(-2))+' de '+meses[mes(d)].toLowerCase();
const grupo=(tipo,g)=>`<g class="lv-${tipo}">${g}</g>`;

function floracion(w,dia) {
  const a=azar(8343+dia);
  const rama=trazo('M-11-7Q-3 83 58 83L120 50M52 8Q41 107 103 116','#643e40',9)
    +repetir(69,i=>{
      const x=i%3?a(120):a(52), y=42+a(i%3?52:76);
      return en(x,y,.7+a(80)/100,
        base(0,0,9,7,i%3?'#f998ab':'#b84970')+punto(3,-4,6,i%4?'#ffc3c2':'#ffe2c6')
        +punto(2,-2,2,'#ffefad'));
    });
  return en(0,-20,1,rama)+en(w,0,.83,'<g transform="scale(-1 1)">'+rama+'</g>')
    +grupo('petalos',repetir(26,i=>en(a(w),a(500)-30,1,
      mancha('M-5-2Q-2-10 4-4T0 4Z',i%2?'#ffb2b0':'#ffc9d1'))));
}

function piscuchas(w) {
  const pieza=(x,y,k,tono)=>en(x,y,k,grupo('piscucha',
    trazo('M0 10Q-11 61 33 75T68 123','#e3a45a',2)
      +repetir(4,i=>en([0,13,53,66][i],[39,65,85,111][i],1,
        mancha('M-9-6L8 7V-5L-9 6Z',i%2?tono:'#ffc559')))
      +'<g transform="rotate(-21)">'+mancha('M0-45L-40-4 0 44 40-4Z','#ffefaa')
      +mancha('M0-45L-40-4H40L0 44Z',tono)
      +trazo('M0-45v89M-40-4h80','#c85a38',1.6)+estrella(0,-3,1.4)+'</g>'));
  return pieza(w*.23,67,.84,'#f3513c')+pieza(w*.81,57,.64,'#29a896');
}
function adorno(s,w,r,d) {
  if(r.flores)return floracion(w,d);
  if(r.cometa)return piscuchas(w);
  if(r.actividad&&s.lluvia){
    const a=azar(301+d);
    return grupo('lluvia',trazo(repetir(78,()=>`M${a(w+30)} ${a(550)-68}l-4 12`),'#c9eeff',1.4,'opacity=".43"'));
  }
  if(r.centro&&!s.noche)return '';
  const a=azar(287+d);
  return grupo('destellos',repetir(14,i=>en(a(w),a(94),.4+a(4)/10,
    punto(0,0,13,tono('oro'))+estrella(0,0,i%2?.8:.5))));
}

function escena(dia,w,r,op={}) {
  const d=Number(dia.slice(-2)),m=mes(dia);
  const hora=op.hora??r.hora, fiesta=escenaDiciembre(dia,hora);
  // La ficción usa el poblado de hoy, incluso cuando se elige una fecha
  // antigua. La postal no representa el clima ni el precio históricos.
  const s=paraje({dia,hora,ano:2026,tiempo:{estado:r.estado,arcos:r.arcos}});
  let dibujo,titulo=r.nombre;
  if(fiesta){
    titulo=paradaDelTren(fiesta)?.nombre??fiesta.titulo;
    dibujo=veladaDeFiesta(s,w,{...fiesta,anual:op.mes});
  }else {
    if(r.centro){
      const origen=Math.max(0,Math.min(2620-w,r.centro-w/2));
      dibujo=panorama(s,{ancho:w,origen,lento:op.lento,paso:r.canasta?reparto[d%4]:undefined});
    }else dibujo=encuentro(s,w,{actividad:r.actividad,protagonista:r.foco});
    dibujo+=adorno(s,w,r,d);
  }
  // El mismo dibujo puede estar abierto en el mirador. Los identificadores
  // locales evitan que una postal tome los degradados de otro SVG.
  const arte=dibujo.replaceAll('id="lv-','id="tvp-').replaceAll('#lv-','#tvp-');
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 460">${arte}</svg>`;
  const cuando=op.mes?meses[m]:nombreDia(dia);
  return {dia,titulo:op.lento?titulo:cuando+' · '+titulo,svg,postal:true};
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
  const reposo=estaciones.map(([nombre,m,hora,centro,estado])=>
    w=>escena(fecha(ano,m,12),w,{nombre,hora,centro,estado},{lento:true}));
  return [
    {id:'anio',nombre:'Un año en 1 min',demora:5000,vistas:anio},
    {id:'navidad',nombre:'Navidad',demora:12000,vistas:navidad.map(e=>e.vista),inicio:Math.max(0,navidad.findIndex(e=>e.dia===dia))},
    {id:'reposo',nombre:'Sin prisa',demora:45000,vistas:reposo},
  ];
}

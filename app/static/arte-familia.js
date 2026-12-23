// 275–281 · Cuatro osos articulados. La planta de los pies es el origen
// de cada pose. La ropa cambia en una capa independiente del equipo.
import {base,caja,en,estrella,mancha,punto,repetir,tono,trazo,usar,azar,definiciones,pigmentos,degradado} from './piezas-lente.js';
import {familia,agendaOsa,elegirCapa} from './familia-lente.js';

const tinta='#402833',marfil='#ffefd0',oro='#ffb441';
const pelaje={
  guia:['#fffcf4','#efe6df','#bfb0b6','#ee6d29','#a43b2e'],
  grande:['#fffcf4','#ece4e0','#b8acb6','#286378','#163853'],
  chico:['#fffdf7','#f1e8e1','#c3b4b8','#8b6ab6','#58417b'],
  mameluco:['#fffdf7','#efe7e2','#bdb0b8','#31a4a0','#225271'],
};
const telas={
  verano:['#fd882a','#b13a21','#ffda73'],lluvia:['#16afb0','#146478','#8be0cd'],
  flores:['#e7588b','#9c3158','#fff3c1'],pascua:['#de3940','#8f1a34','#fff2be'],
  nieve:['#5088d3','#2e4885','#cee5fb'],
};
const juntar=(...formas)=>formas.join('');
const par=fn=>fn(-1)+fn(1);
const animar=(clase,contenido)=>`<g class="lv-${clase}">${contenido}</g>`;

function sombrero(id,montura) {
  if(id==='mameluco')return trazo('M-61-14Q-9-56 57-24','#3b485a',12)
    +par(i=>en(i*21,-41+i*2,.87,punto(0,0,23,'#8e4532')+punto(0,-2,22,tono('laton'))
      +punto(0,-2,17,'#24414c')+punto(0,-2,14,'#46adba')+mancha('M-11-1q2-16 20-10L-6 8Z','#c3f7ef')));
  if(id==='chico')return mancha('M-51-20Q-53-72-59-80-8-93 27-62 48-52 50-27Q-20-51-51-20Z','#785397')
    +mancha('M-58-77Q-31-85 16-63L-19-65-40-53Z','#a886cc')
    +estrella(-20,-61,.78)+estrella(4,-51,.42)
    +trazo('M-51-19q34-34 101-7','#ffcf95',14)
    +punto(-60,-77,12,marfil)+punto(-64,-81,5,'#fffce1');
  if(id==='grande')return mancha('M-54-25Q-34-68 17-62 52-64 61-37L53-23Q1-49-54-25Z','#194961')
    +mancha('M-37-46q38-25 70-12l-24 7-4 8Z','#408698')
    +trazo('M-52-25q35-22 103-2','#142d44',9)+punto(13,-50,6,oro);
  if(montura==='tren'||montura==='nido')return mancha('M-50-28q42-47 105-12l-4 12-42-2Z','#1b516a')
    +trazo('M-47-28q45-19 95-3','#33688d',10)+trazo('M-34-33q20 9 71 5',tinta,6)+punto(4,-42,6,oro);
  const lana=montura==='cabina';
  return lana?mancha('M-54-24Q-45-74 1-73 46-68 52-28Z','#be4034')+punto(1,-72,12,'#fff')+
    trazo('M-51-23Q0-41 51-23','#fff4ce',14):
    mancha('M-49-30l10-27Q-32-66-5-61L22-66Q39-65 45-31L4-26Z',montura==='faro'?'#e79930':'#c27b42')
    +mancha('M-36-56L-4-56 25-62 33-51-12-45Z','#f1c773')
    +mancha('M-45-42Q0-37 43-46L46-33Q0-23-48-33Z','#753f33')
    +base(-1,-31,69,9,'#a8532f')+base(-1,-34,69,7,'#ffd685')
    +en(24,-46,.8,punto(0,0,11,'#277475')+trazo('M-6 3l5-8 7 8','#fff6c6',2.7));
}

function cabeza(id,{cierra,feliz,montura,mirada}) {
  const [luz,medio,sombra]=pelaje[id];
  const oreja=i=>base(i*51,-32,20,21,medio)+punto(i*51,-33,17,luz)+punto(i*52,-34,12,sombra)+punto(i*51,-32,10,'#f59978');
  const ojos=par(i=>en(i*26+mirada,5,1,cierra
    ?trazo('M-8 0q8 9 16 0',tinta,3.4)
    :feliz?trazo('M-7 1q6-10 14 0',tinta,3.6)
    :juntar(base(0,0,6,7.1,tinta),punto(-1,-2,2.25,'#fffbe9'),punto(2,2,.95,'#ffb773'))));
  const boca=feliz?mancha('M-9 22Q0 39 9 22Z',tinta)+base(0,27,5,2.2,'#ff9381'):
    cierra?base(0,25,3.3,4.1,tinta):trazo('M-11 23Q-6 30 0 21Q5 30 11 23',tinta,2.9);
  return en(0,-123,1,animar('cara',
    par(oreja)+base(0,0,65,55,sombra)+base(0,-2,64.4,54,medio)
    +mancha('M-60 5Q-62-49-3-53 45-54 57-19 75 20 31 37 7 49-26 39-57 30-60 5Z',luz)
    +base(-1,0,62,52,tono('mejilla'))
    +trazo('M-58-7q-4 19 9 31','#fffce3',2.4,'opacity=".75"')
    +par(i=>base(i*37,16,9.2,4.3,'#f78d6a')+punto(i*37-4,15,1.4,'#ffdbb3'))
    +par(i=>punto(i*37+2,16,1.2,'#ffcead'))
    +par(i=>trazo(`M${i*26-5}-9l10 ${i*1.6}`,medio,2.6))
    +en(0,4,1,animar('ojos',ojos))
    +en(mirada*.65,0,1,base(0,21,21,16,'#fff7de')+boca+
      trazo('M0 17v4',tinta,2.8)+mancha('M-8 15Q-10 10 1 10 11 10 8 15 6 20 0 20-6 19-8 15Z',tinta)+base(-2,13,3.7,1.2,'#94615a'))
    +sombrero(id,montura)));
}
function faja(id,tonoCapa) {
  const [tela,pliegue,hilo]=telas[tonoCapa];
  const bufanda=tonoCapa==='nieve'||tonoCapa==='pascua';
  let signos='';
  if(tonoCapa==='flores')signos=repetir(3,i=>en(20-19*i,-67,.8,par(j=>punto(4*j,0,3.7,hilo)+punto(0,4*j,3.7,hilo))+punto(0,0,3.7,oro)));
  else if(bufanda)signos=trazo('M-42-68l-6 9m17-7-6 10m15-10-6 12M-8-65l-6 11m18-12-5 10m19-11-6 11m20-14-5 11m19-12-5 11',hilo,3);
  else signos=trazo('M-29-65q28 9 54 0',hilo,3,'stroke-dasharray="4 6"');
  return id==='guia'?`<g data-prenda="${tonoCapa}">
    ${tonoCapa==='lluvia'?mancha('M-43-76Q0-56 42-73L53-27Q0-8-49-28Z',tela)+trazo('M1-58v39',pliegue,3):''}
    ${bufanda?trazo('M-41-65Q-14-55-30-24',pliegue,16)+trazo('M-39-65Q-12-55-27-26',tela,13)+trazo('M-27-33l-6 10m12-8-5 10',hilo,3):
      mancha('M-29-62L8-38 32-65Z',pliegue)+mancha('M-29-65L8-44 32-67Z',tela)}
    ${trazo('M-45-70Q0-53 46-69',pliegue,17)+trazo('M-45-73Q0-56 46-72',tela,16)+signos}
  </g>`:'';
}

function molinillo(cuantas=4) {
  return animar('aspas',repetir(cuantas,i=>
    `<g transform="rotate(${i*90})">${mancha('M0 0L-28-28H0Q13-12 0 0Z',['#ef4f55','#eda933','#068d85','#6479be'][i])+mancha('M0 0Q-9-21-28-28H-7Z',marfil,'opacity=".62"')}</g>`)
    +punto(0,0,6.2,'#883e2a')+punto(-1,-1,4.2,'#ffe478'));
}
const lente=(x,y,r)=>en(x,y,r/16,punto(0,0,19,'#c89053')+punto(0,0,16,'#ffcf82')+punto(0,0,13,'#193555')
  +punto(1,-1,10,'#156579')+punto(2,2,7,'#21314c')+punto(-4,-4,4,'#9ceffa')+punto(-3,-5,1.6,'#fff'));
function camara() {
  return caja(-28,-23,12,8,'#c88b46',3)+caja(-10,-26,25,12,tinta,3)
    +caja(-35,-18,70,41,tinta,8)+caja(-33,-18,66,37,'#193f57',7)
    +caja(-35,-18,69,11,'#e9ad63',4)+caja(-26,-15,12,5,'#ffe78d',1)+punto(26,-12,2.7,'#f64233')
    +lente(2,2,16);
}
const taza=()=>trazo('M18-10q29-6 1 16','#a14234',8)+trazo('M18-12q31 0 1 15','#fc8e56',5)
  +caja(-22,-15,46,37,'#bb372d',12)+caja(-22,-16,42,33,'#eb6946',12)
  +base(1,-13,23,7,marfil)+base(1,-12,19,5,'#67302b')+base(0,-14,6,2,'#fff4ed')
  +estrella(-2,5,.78)+animar('vapor',trazo('M-5-22q-6-7 1-12t-1-12m12 18q4-5 1-11','#fffade',3));
function objeto(cual) {
  switch(cual) {
    case 'grande':return camara();
    case 'guia':return punto(0,0,22,tinta)+punto(0,-1,21,tono('laton'))+punto(0,-1,16,'#1f6166')
      +estrella(0,0,1.2)+mancha('M-9 9L-3-4 10-10 3 3Z','#f14d35')+mancha('M-9 9L-3-4 3 3Z',marfil)+punto(0,0,2.9,oro);
    case 'mameluco':return trazo('M-12 17L51-45','#8a4c37',6)+trazo('M-12 17L51-45',oro,3)
      +en(49,-43,.84,molinillo());
    case 'chico':return mancha('M-34-25Q-17-20-4-22T31-25Q28-8 32 0T35 24Q11 20 2 22T-34 24Q-30 14-33 0T-34-25Z','#6478b3')
      +base(0,-1,32,21,'#a187c7')+mancha('M-5-14Q-10 8 14 5A14 14 0 1 1-5-14Z','#ffdf92')+estrella(7,-9,.52);
    case 'chocolate':return taza();
    case 'mapa':return mancha('M-41-21L-14-26 11-18 41-26 39 18 10 25-13 18-41 26Z','#ba7345')
      +mancha('M-39-19L-14-24 11-16 39-24 37 16 10 23-13 16-39 24Z','#ffe6a3')
      +mancha('M-14-24L11-16 10 23-13 16Z','#efc27e')+mancha('M-36 0l11-13 11 15Z','#257668')
      +trazo('M-30 10q9-9 17-1C0 18 0-1 8 1S24 8 23-6','#9f4d31',2.5,'stroke-dasharray="3 5"')
      +trazo('M18-13l10 10m-10 0 10-10','#d73d29',3);
    case 'pesca':return trazo('M8 12Q121-82 175-30','#613b30',5)
      +trazo('M10 9Q121-84 175-30','#ffa44a',2)+trazo('M175-30Q176 11 180 59','#fff8d6',1.4)
      +base(181,62,8,12,'#cc4535')+base(181,59,9,5,marfil)+punto(14,5,9,'#34545a')+punto(14,5,5,'#56b7c7');
    case 'comal':return base(-1,9,43,9,'#993f2a')+base(-1,7,43,8,marfil)
      +repetir(3,i=>base(0,-i*6,33,6,'#c17036')+base(1,-i*6-3,32,5,'#ffe999'))
      +trazo('M-22-15h6m11-1h4m6 2h6m9-2h3','#d77637',2.7);
    case 'nieve':return mancha('M-27 7Q-37-4-23-9L35-13Z','#f77920')+trazo('M-26-3l-8-11m8 12-13-3m11 8-12 7','#30824a',4);
    default:return '';
  }
}

// El codo y la palma se mueven juntos. En la caminata alternan según
// la pierna que carga el peso. La cabeza gira por debajo del gorro.
export function osoCerca(id,{actividad='mapa',elegido=false,mirada=0,abrigo='verano',montura='',saludo=false,mini=false,cuento=false}={}) {
  const [luz,medio,sombra,ropa,oscuro]=pelaje[id];
  const sueno=actividad==='siesta';
  const anda=actividad==='paseo'&&!cuento;
  const cual=id==='guia'?sueno?'chico':['pesca','nieve','comal','mapa','chocolate'].includes(actividad)?actividad:'guia':id;
  const cierra=sueno||(id==='chico'&&!elegido&&!anda);
  const feliz=(elegido||saludo)&&!cierra;
  const dorsal=id==='guia'?caja(-59,-86,96,69,'#943c28',16)+caja(-64,-80,27,55,'#e7612c',10)
    +trazo('M-61-62h13m-8-4v8','#fee8aa',3):'';
  const piernas=par(i=>en(i*28,-18,1,animar(i===-1?'izda':'dcha',
    base(0,0,24,21,sombra)+base(-1,-3,23,20,luz)
    +(anda?caja(-23,-6,46,26,oscuro,11)+trazo('M-16 3h29',oro,4):
      base(0,1,13,10,medio)+repetir(3,j=>punto((j-1)*9,-10-(j%2)*3,3.1,medio))))));
  const pecho=base(0,-48,47,49,medio)+base(0,-50,43,46,luz)
    +mancha('M-42-77Q-46-57-43-35-31-19 0-18T44-37L41-81Z',oscuro)
    +mancha('M-42-79Q-43-52-39-38-23-24 4-23 38-22 43-41L39-84Z',ropa)
    +trazo('M-35-73L-17-31M35-73L17-31',oscuro,7)
    +par(i=>punto(i*23,-48,4,oro));
  const lleva=mini||cual==='nieve'&&elegido?'':objeto(cual);
  const levantar=cual==='chocolate'||cual==='grande'&&elegido;
  const brazos=frente=>par(i=>{
    const alza=feliz&&!levantar&&i===(mirada<0?-1:1)&&!['pesca','nieve'].includes(cual);
    const x=alza?69:cual==='guia'?17:cual==='mameluco'?23:cual==='mapa'?37:31,y=alza?-82:-39;
    return en(0,0,1,animar(alza?'saludo':i<0?'codo-i':'codo-d',frente?
      base(x*i,y,12,13,medio)+base(x*i-1,y-2,11,11,luz)+(alza?punto(x*i,y,6,'#f39c83'):''):
      trazo(`M${i*39}-62Q${i*56} ${alza?-46:-45} ${i*x} ${y}`,oscuro,27)
        +trazo(`M${i*39}-64Q${i*57} ${alza?-48:-47} ${i*x} ${y-4}`,ropa,22)));
  });
  const grupo=cual==='chocolate'?'beber':cual==='grande'?'retrato':'objeto';
  const accesorio=en(cual==='mameluco'?20:0,-40,1,lleva);
  return `<g data-oso="${id}" class="lv-oso${elegido?' lv-prota':''}${anda?' lv-camina':''}${sueno?' lv-dormido':''}">
    ${base(0,0,64,10,'#173147','opacity=".22"')+dorsal+pecho+piernas+brazos(false)+faja(id,abrigo)}
    ${cabeza(id,{cierra,feliz,montura,mirada})}
    ${levantar?animar(grupo,accesorio+brazos(true)):accesorio+brazos(true)}
    ${sueno&&!mini?animar('vapor',trazo('M64-158h12l-12 11h14m2-33h16l-16 15h17',marfil,3.7)):''}
  </g>`;
}

function pisadas(x,y,k,tono,n) {
  const rastro=repetir(n,i=>en(x+22*i*k,y+Math.cos(i*.7)*11*k+(i%2)*10*k-5*i*k,k,
    `<g transform="rotate(67)"><g class="lv-huellas lv-rastro-${i%4}">${base(0,1,4,3,tono)+repetir(3,j=>punto((j-1)*3.6,-3-(j%2),1.45,tono))}</g></g>`));
  return `<g opacity=".47">${rastro}</g>`;
}

// Cuando se pasea sin entrar en su ficha los cuatro siguen en el
// camino. Las figuras lejanas solo usan su silueta y su vestuario.
export function viajeros(s) {
  const abrigo=elegirCapa(s);
  const actividad=agendaOsa(s).id;
  return `<g id="lv-excursion">
    ${pisadas(288,386,.31,'#633c2b',10)}
    ${familia.map(({id},i)=>en(365+i*27,[378,384,380,378][i],i===0?.213:i===1?.13:.166,
      osoCerca(id,{abrigo,actividad:actividad==='siesta'?actividad:'paseo',mini:true,mirada:2}))).join('')}
  </g>`;
}

function parajeFamiliar(s,p,w,accion) {
  const m=w/2,a=azar(2097);
  const nevado=accion==='nieve'||accion==='mapa';
  const lago=accion==='pesca';
  const cielo=caja(-m-1,-1,w+2,463,tono('cielo'))+punto(133,70,139,tono('sol'))+punto(133,70,31,p.astro)
    +animar('celaje',repetir(6,i=>en(-475+i*180,35+a(72),.55+a(62)/100,mancha('M-57 3Q-42-14-26-8Q-21-31-3-21Q11-33 29-14Q42-16 52-5Q70-11 76 4Z',p.nube,'opacity=".52"'))))
    +(s.noche?repetir(47,()=>estrella(a(w)-m,a(125),.08+a(44)*.01)):'');
  const montes=mancha('M-540 118L-404 20-299 119-247 87-209 119-134 63-94 76-35 29 59 124 126 89 146 104 218 64 370 154 540 89V370H-540Z',p.montes)
    +mancha('M-248 99L-134 63-94 76-35 29-99 187-223 210ZM59 124L126 89 148 135 102 174Z',p.sierra)
    +mancha('M-196 108L-134 63-94 76-35 29 42 108-26 63-32 81-41 67-99 114-78 92-115 98-134 76Z M156 101L218 64 265 92 225 80 202 93 208 82Z',p.nieve)
    +mancha('M-540 120Q-222 80-36 182 126 106 540 136V340H-540Z',p.ladera)
    +repetir(23,i=>usar('pino',-506+i*45,228+a(20),.35+a(79)/100))
    +mancha('M-540 193Q-143 204 13 240 119 199 540 177V440H-540Z',p.monte);
  const piso=lago?caja(-m,212,w,260,tono('agua'))+animar('agua',trazo(repetir(47,()=>`M${a(w)-m-20} ${a(230)+228}h${a(40)+10}`),p.nieve,2,'opacity=".65"'))
    +mancha('M-540 237 Q-100 206 391 235L301 308 163 349 17 359 78 391Q-103 367-106 413H-540Z',tono('pasto')):
    mancha('M-540 217Q-127 288 15 228 351 173 540 222V467H-540Z',tono(nevado?'nieve':'pasto'))
    +mancha('M-540 357Q-46 300 33 320 449 380 540 255V460H-540Z',nevado?p.nieve:p.prado,'opacity=".46"')
    +trazo(repetir(118,()=>`M${a(960)-500} ${292+a(165)}l9-3`),nevado?p.pinos:p.nube,2,'opacity=".22"');
  const interior=['chocolate','siesta'].includes(accion);
  const portico=interior||accion==='comal'?
    par(i=>en(i*258,0,1,caja(-18,-1,36,347,'#68393a')+caja(-17,0,14,390,'#a85638')
      +trazo('M-9 0v380m12-105V199M10 44v80','#d57841',2)))
    +repetir(9,i=>caja(-530,257+i*24,1060,26,'#613032')+caja(-530,257+i*24,1060,23,tono('tarima'))
      +trazo(`M${a(907)-440} ${265+i*24}q55-6 118 0`,'#784435',2,'opacity=".55"'))
    +caja(-540,-4,1080,24,'#783f31')
    +trazo('M-321 10Q0 120 323 10','#623642',4)
    +repetir(19,i=>en(-279+i*31,65-((i-9)**2)*.51,1,caja(-3,-3,6,10,tinta)
      +punto(0,12,18,tono('oro'))+punto(0,10,6.4,i%2?'#f97c54':'#ffe889')))
    +(interior?base(-17,353,280,83,'#5a3d3b')+base(-17,349,279,81,'#b43d32')+base(-17,348,252,67,'#e99b51')+base(-17,348,236,57,'#844242'):''):'';
  const bosque=par(i=>usar('pino',i*338,331,2)+usar('pino',i*401,370,1.6)+usar('pino',i*460,346,2.5)+usar('farol',i*315,297,1.22));
  return cielo+montes+piso+bosque+portico+pisadas(-230,423,.94,interior?'#713242':p.sombra,8)+(lago?'':pisadas(136,415,.65,p.sombra,6));
}

function edicion(cap) {
  const i=cap.i,completa=i>=5;
  let pieza;
  if(cap.pieza==='molino')pieza=base(0,-36,45,45,'#814936')+base(0,-38,42,42,'#fbb458')+base(0,-38,35,35,'#804639')
    +repetir(i===0?0:4,n=>punto(n%2?-18:18,-38+(n<2?-18:18),5,oro))
    +(i>=2?en(0,-39,1.13,molinillo(Math.min(4,i-1))):'');
  if(cap.pieza==='farol')pieza=caja(-45,-11,90,12,'#603026',4)+caja(-36,-81,72,72,'#6a403b',7)
    +repetir(Math.min(4,i),n=>caja(-30+(n%2)*31,-75+Math.floor(n/2)*30,28,28,['#59a2d7','#e94d3f','#479869','#fdac52'][n],2))
    +(i>=2?mancha('M-50-79L0-109 50-79Z','#b45229'):'')+(completa?punto(0,-40,95,tono('oro'))+estrella(0,-40,1.65):'');
  if(cap.pieza==='retrato')pieza=caja(-61,-79,122,78,'#fbf2ce',4)+caja(-55,-73,110,56,'#87c4c5')
    +repetir(Math.min(4,i+1),n=>en(-36+n*24,-35,.25,punto(0,0,44,marfil)+punto(31,-33,14,marfil)+punto(-31,-33,14,marfil)+punto(-15,0,5,tinta)+punto(15,0,5,tinta)+punto(0,8,6,tinta)))
    +(i>=3?en(7,-65,.85,base(0,0,22,12,'#268d9f')+punto(13,-8,11,'#244963')+punto(15,-9,3,'#fff')+mancha('M23-12l16 5-17 2Z',oro)+trazo('M-19 0l-30 15','#226198',5)):'');
  if(cap.pieza==='barco')pieza=i<2?en(0,-33,1.5,objeto('mapa')):mancha('M-72-46L-34-3H38L73-48 10-32Z',marfil)
    +mancha('M-72-46L-14-24 38-3H-34Z','#e99147')
    +repetir(i>=3?2:0,n=>punto(n?19:-21,-18,5,'#226591'))
    +(i>=4?trazo('M4-27L2-102',tinta,3)+mancha('M0-103L-42-46H0Z','#e84b28')+mancha('M5-89L39-46H5Z',oro):'');
  return en(12,416,.93,base(0,0,85,13,'#203348','opacity=".21"')+pieza+
    (cap.fin?estrella(76,-63,1)+estrella(-63,-81,.56)+estrella(-83,-67,1.2):''));
}

function utileria(actividad,protagonista) {
  if(actividad==='nieve')return en(-10,423,.8,base(0,2,68,9,'#6c8bae','opacity=".48"')
    +trazo('M-82-88L0-33 80-105M-67-77l-2-23m133 10l24-1','#6a3626',5)
    +punto(0,-34,49,'#80bdda')+punto(-3,-39,48,'#fff8e5')
    +punto(0,-111,37,'#d7eaff')+punto(-3,-116,36,'#fff6e0')
    +trazo('M-31-86q31 17 63-1m-16 11 11 27','#ce2e39',13)
    +(protagonista==='guia'?mancha('M-7-109L-36-101-3-96Z','#f27924'):'')
    +par(i=>punto(i*15,-116,5,tinta))+punto(0,-35,5,tinta)+punto(0,-53,5,tinta)
    +base(0,-147,43,6,tinta)+caja(-26,-179,49,34,tinta,12)+caja(-26,-157,49,8,oro));
  if(actividad==='futbol')return en(-92,381,.95,animar('pelota',
    punto(0,0,31,marfil)+mancha('M-14-6L0-15 14-6 9 10-9 10Z',tinta)
    +repetir(5,i=>`<g transform="rotate(${i*72})">${mancha('M-13-28Q0-34 13-28L8-22H-8Z',tinta)+trazo('M0-29v18',tinta,1.6)}</g>`)));
  if(actividad==='pesca')return en(119,395,1,animar('pez',base(1,0,30,14,'#f87939')+punto(18,-3,3,tinta)
    +mancha('M-19 0L-43-19-38 2-48 13Z','#e95530')+trazo('M2-10L-5 9',marfil,7)));
  if(actividad==='comal')return en(-8,395,1,caja(-91,-27,182,48,'#813c3e',10)
    +repetir(4,i=>en(i*20-34,-10,.82,animar('fuego',mancha('M-14 11Q-20-3 4-22-1-11 11-1L9 10Z','#ffba32'))))
    +base(0,-25,106,22,tinta)+base(0,-30,106,22,'#565867')
    +repetir(3,i=>en(-60+i*60,-28-(i%2)*5,.68,objeto('comal'))));
  return '';
}
export function encuentro(s,w,{actividad=agendaOsa(s).id,protagonista='',abrigo='auto',montura='',cap=null}={}) {
  const p=pigmentos(s),prenda=elegirCapa(s,abrigo);
  const posiciones={guia:[-79,336,1.09],grande:[198,327,.94],mameluco:[62,280,.79],chico:[-210,332,.73]};
  if(actividad==='pesca')Object.assign(posiciones,{guia:[-69,344,.92],mameluco:[45,220,.64],grande:[186,298,.84]});
  if(actividad==='nieve'||actividad==='comal'||cap)Object.assign(posiciones,{guia:[-85,316,1],mameluco:[51,272,.78],grande:[203,326,.87],chico:[-217,333,.69]});
  if(actividad==='armario')Object.assign(posiciones,{guia:[-6,371,1.46],mameluco:[198,325,.77],grande:[-191,292,.88],chico:[-142,392,.66]});
  const osos=[...familia].sort((a,b)=>posiciones[a.id][1]-posiciones[b.id][1]).map(({id})=>{
    const [x,y,k]=posiciones[id];
    const elegido=protagonista===id;
    const saluda=protagonista && id===({guia:'grande',grande:'guia',chico:'mameluco',mameluco:'chico'})[protagonista];
    const mira=(posiciones[protagonista]?.[0]??0)-x;
    const actor=osoCerca(id,{actividad,abrigo:prenda,montura,elegido,saludo:saluda,mirada:Math.sign(mira)*3,cuento:!!cap});
    return en(x,y,k,(elegido?punto(0,-133,135,tono('oro'))+estrella(-64,-182,1.3)+estrella(55,-188,.75):'')+actor);
  }).join('');
  return definiciones(s,p)+`<defs>${degradado('tarima',['#e28e51','#9d5536'])}</defs>`
    +en(w/2,0,1,parajeFamiliar(s,p,w,actividad)+osos+(cap?edicion(cap):utileria(actividad,protagonista)))
    +(s.noche?caja(0,0,w,460,'#3024781c'):'');
}

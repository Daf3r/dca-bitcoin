// El álbum es una maqueta independiente del libro. El centro ocupa los
// mismos 552 puntos en apaisado y en vertical para no cortar las figuras.
import {azar,base,caja,definiciones,degradado,en,estrella,guirnalda,mancha,pigmentos,punto,repetir,tono,trazo,usar} from './piezas-lente.js';
import {osoCerca} from './arte-familia.js';
import {pinoFiesta} from './arte-calle.js';
import {serieDeCasas} from './diciembre.js';

const crema='#fff2bc',oro='#ffb740',rojo='#e64337',pino='#13796a',vino='#8e2c39',cafe='#683c39',luz='#fffbd6';
const girar=(a,g)=>`<g transform="rotate(${a})">${g}</g>`;
const mover=(tipo,g)=>`<g class="lv-dic-${tipo}">${g}</g>`;
const par=fn=>fn(-1)+fn(1);
const doble=(d,c,w,t=crema)=>trazo(d,c,w)+trazo(d,t,w*.37);
const flor=(color,claro)=>repetir(8,i=>girar(45*i,
  mancha('M0 0Q-19-13 0-37Q14-23 0 0',i%2?claro:color)+trazo('M0 0l-2-23',color,2)))
  +punto(0,0,8,oro)+punto(-2,-2,4,crema);
const lazo=(c=rojo)=>mancha('M-2 5l-26 36 12-4 5 8 15-35 9 30 6-7 10 4L6 3Z',c)
  +mancha('M0 2Q-39-31-37-3T0 5Q39 30 37-3T0 2',c)
  +trazo('M-30-10q3-8 24 11m12 0q18-18 24-12','#ff9973',4)
  +trazo('M-22 8l19-3M22 8L5 5',vino,4)+caja(-8,-5,16,17,oro,5);
const campana=()=>punto(0,-34,10,tono('laton'))+punto(0,27,11,'#9b4330')
  +mancha('M-36 25C-19 14-34-32 0-32S20 14 36 25Z',tono('laton'))
  +trazo('M-36 25H36M-12-19q-7 6-7 25',crema,5)+trazo('M-22 13h44','#da682e',5);
function cafeCaliente(){
  return doble('M24-12c36-12 38 27 5 27',vino,10)
    +mancha('M-38-20H36Q36 35 12 35H-12Q-38 35-38-20',rojo)
    +base(0,-20,37,10,crema)+base(0,-17,30,6,'#643431')
    +estrella(-2,12,1.3)+trazo('M-27 0l3 12',crema,4)
    +mover('vapor',trazo('M-13-31q12-12 1-20t1-17M4-28q14-6 5-24',luz,5));
}
function vela() {
  return caja(-16,-6,32,48,rojo,4)+trazo('M-8 0v28','#ff8464',6)
    +base(0,-6,16,5,crema)+trazo('M0-6v-7',cafe,4)+base(0,42,30,6,tono('laton'))
    +mover('ascua',punto(0,-29,50,tono('oro'))+mancha('M-3-11Q-22-19 4-55Q0-44 11-31T-3-11',oro)+base(0,-23,6,12,luz));
}
function rueda(x,y,r){
  return en(x,y,r/20,punto(0,0,21,cafe)+punto(0,-2,18,tono('laton'))+punto(0,-2,13,vino)
    +mover('rueda',trazo('M-12-2h24M0-14v24M-9-11l18 18m0-18-18 18','#f2854d',3))
    +punto(0,-2,5,crema));
}
function locomotora(n) {
  if(n===1)return base(0,29,68,9,tono('suelo'))+girar(-9,
    caja(-58,-8,116,17,tono('cedro'),7)+doble('M-48-4h97','#ed9849',6)
    +par(j=>en(j*51,0,1,caja(-4,-10,8,22,oro,2))));
  const capa=n>=7;
  return (n>3?caja(-46,-44,48,54,capa?rojo:'#d57d41',4)+caja(-52,-52,60,11,capa?pino:cafe,5)
    +caja(-36,-32,27,25,'#15394c',4)+trazo('M-32-24q4-5 14-4',crema,2)
    +caja(2,-23,43,33,capa?'#299b91':'#e9984a',7)+caja(40,-20,8,29,oro,4)
    +trazo('M14-20v20M32-20v20',crema,4):'')
    +(n>4?caja(17,-37,15,15,rojo,2)+caja(12,-41,25,6,vino,3):'')
    +(n>2?caja(-51,5,103,12,cafe,4)+caja(-52,4,105,6,tono('laton'),2):'')
    +(n>1?rueda(-30,22,19)+rueda(28,22,17):'')
    +doble('M-30 21h58','#be663d',7);
}
function adorno(nombre) {
  switch(nombre){
    case 'farol':return trazo('M-11-37q11-27 22 0','#ffca64',6)
      +caja(-32,-24,64,65,'#14545e',4)+caja(-26,-20,52,55,'#ffc347',4)
      +en(0,6,.62,vela())+mancha('M-40-23l26-19h28l26 19Z',rojo)
      +trazo('M-38-23h76M-33 42h66',tono('laton'),7);
    case 'moña':return en(0,-10,1.31,lazo());
    case 'cafe':return en(0,8,1,cafeCaliente());
    case 'papel':return repetir(8,i=>girar(45*i,mancha('M0 0L-13-22 0-53 13-22Z',i%2?'#63d4c5':crema)
      +mancha('M0 0V-53L13-22Z',i%2?pino:oro)))+punto(0,0,6,rojo);
    case 'tren':return locomotora(7);
    case 'bota':return girar(15,mancha('M-23-36H21V2Q53-4 50 23C48 49-24 50-24 25Z',rojo)
      +mancha('M40 5Q63 24 30 40L24 14ZM-22 13Q4 12-3 42Q-25 38-22 13Z',crema)
      +caja(-31,-45,60,21,luz,7)+estrella(-2,-4,1.2));
    case 'vela':return vela();
    case 'corona':return repetir(16,i=>girar(i*22.5,en(0,-35,1,
      base(0,0,18,12,i%2?pino:'#269a66')+punto(-4,-3,4,i%2?oro:rojo))))+en(0,-33,.57,lazo());
    case 'campana':return mover('toque',campana()+en(0,-35,.53,lazo()));
    case 'galleta':return punto(0,-28,20,'#c87239')+trazo('M-30-6Q0 0 30-6M0-7v21m-19 22L0 12 19 36','#c87239',25)
      +par(i=>punto(i*7,-31,3,cafe)+punto(i*26,-5,4,crema)+punto(i*13,29,4,crema))
      +trazo('M-6-23q6 6 12 0',luz,2)+punto(0,-6,4,rojo)+punto(0,7,4,pino);
    case 'carta':return girar(-12,caja(-45,-28,90,63,oro,5)+mancha('M-45-28H45L0 8Z',crema)
      +trazo('M-39 29l29-28m20 0 29 28',crema,3)+punto(0,6,11,rojo)+estrella(0,6,.66));
    case 'flor':return en(0,0,1.4,flor('#c72538','#ff5940'));
    case 'guitarra':return girar(42,caja(-7,-55,14,58,cafe,3)+caja(-11,-66,22,23,oro,6)
      +base(0,0,22,21,'#d35f32')+punto(0,27,30,oro)+punto(0,10,12,cafe)
      +trazo('M-3-48v79M3-48v79',crema,2)+trazo('M-10 30h20',cafe,5));
    case 'estrella':return mover('toque',en(-23,17,1,mancha('M-7-12Q22-62 78-58Q34-44 13 1',oro)
      +trazo('M3-12Q29-52 70-54',luz,4)+estrella(0,0,3.5)+estrella(45,-6,1.1)+estrella(-17,-43,1.35)));
    default:return trazo('M-35 0Q0-78 35 0',oro,6)+mancha('M-43-3H43L32 36H-32Z','#d27638')
      +trazo('M-44-3h88M-38 13h76M-35 25h70',oro,6)+en(2,-5,.7,lazo());
  }
}

function encendido(s,p,w) {
  const a=azar(1821),n=w/2;
  const color=s.noche?'#152960':p.montes;
  return caja(-n,0,w,460,tono('cielo'))
    +punto(145,99,125,tono('sol'))+punto(145,99,30,p.astro)
    +(s.noche?repetir(54,i=>i%7?punto(a(w)-n,a(164),.75+a(8)/10,crema):estrella(a(w)-n,a(153),.45+a(10)/20)):'')
    +mancha('M-470 260V140L-342 193-237 114-195 162-150 140-75 202-18 179 78 207 195 150 250 173 335 101 469 182V244Z',p.sierra)
    +mancha('M-289 152l52-38 34 39-27-17-7 6-6-10ZM280 148l55-47 46 28-33-10-14 13-5-12Z',p.nieve)
    +mancha('M-470 188Q-248 137-60 224T261 187Q390 142 470 187V288H-470Z',color)
    +repetir(18,i=>usar('pino',i*w/17-n,270,(70+a(58))/100))
    +caja(-n,260,w,200,tono('anden'))
    +repetir(6,i=>trazo(`M${-n} ${283+i*34}h${w}`,p.sombra,1,'opacity=".2"'))
    +repetir(7,i=>trazo(`M${(i-3)*85} 261l${(i-3)*65} 199`,p.sombra,1,'opacity=".16"'))
    +base(0,384,355,136,tono('oro'))
    +par(i=>en(i*(n-10),313,1,usar('pino',i*21,0,2.6)+usar('farol',-i*29,0,1.45)))
    +par(i=>guirnalda(i<0?-n:0,0,n,13,41))
    +mover('brillo',repetir(14,i=>{
      const t=(i%7+.5)/7,x=n*((i<7?-1:0)+t),y=4*t*(1-t)*41;
      return punto(x,y+6,21,tono('oro'))+punto(x,y+6,4,i%2?crema:'#ff9975');
    }));
}
const invitado=(id,x,y,k,op={})=>en(x,y,k,osoCerca(id,{actividad:'paseo',abrigo:'pascua',mirada:x>0?-3:3,cuento:true,...op}));
function esfera(nombre){
  return en(0,210,1,base(0,154,122,23,tono('suelo'))+punto(0,0,174,tono('oro'))
    +punto(0,0,117,tono('laton'))+punto(0,0,114,tono('cristal'))
    +punto(0,0,90,tono('tul'))
    +mancha('M-92 63Q-62 46-19 59T94 62Q53 125 0 116T-92 63',tono('nieve'))
    +repetir(4,i=>usar('pino',[-84,-63,71,82][i],[57,63,69,61][i],[.48,.78,.62,.44][i]))
    +par(i=>estrella(i*65,-41,.81)+estrella(i*35,-76,.45))
    +trazo('M-96-34q17-46 65-64M86 37q17-35 4-66',luz,6,'opacity=".76"')
    +punto(-39,-82,6,luz)+punto(-52,-73,3,crema)+trazo('M1-105v42',oro,2)
    +en(0,-2,1.06,adorno(nombre))
    +mover('polvo',repetir(21,i=>{
      const f=i*2.4,t=62+i%6*6;
      return punto(Math.sin(f)*t,Math.cos(f)*t,i%3?1.8:3.5,luz);
    }))
    +mancha('M-82 91H82L105 139H-105Z',tono('cedro'))
    +caja(-86,86,172,12,tono('laton'),6)+caja(-108,132,216,16,tono('laton'),7)
    +repetir(7,i=>estrella((i-3)*23,115,i===3?1.34:.64))
    +en(0,-111,.92,lazo()));
}
const figura=(x,color,alto)=>en(x,0,alto,
  mancha('M-10 0Q-8-40 0-40T10 0Z',color)+punto(0,-31,8,'#cd7a42')
  +base(0,-41,12,4,crema)+trazo('M-5-32l4 2',cafe,2));
const animal=(x,c,i)=>en(x,-2,.69,base(0,-14,22,13,c)+punto(i*16,-29,13,c)
  +trazo(`M${i*8}-35v-11m16 14v-14`,c,6)+punto(i*20,-31,2,cafe)+base(i*21,-23,9,6,'#fedda0'));
function nacimiento(aportes) {
  const piezas=[
    base(0,-1,81,13,'#ce742d')+repetir(15,i=>trazo(`M${-69+9*i} 3l8-6`,crema,2.5)),
    trazo('M-74 0v-50L0-88 74-50V0','#80432c',10)+doble('M-85-49L0-92 85-49',cafe,14),
    trazo('M-12 0l21-15m-18 0 21 15',cafe,4)+caja(-13,-23,26,12,oro,3),
    animal(-55,'#bf6d36',1),animal(55,'#9d96ad',-1),
    figura(-88,'#bd4b27',1)+figura(87,pino,.9),
    figura(-24,'#416ba9',1.14)+figura(25,'#864623',1.26),
    mover('ascua',punto(0,-90,53,tono('oro'))+estrella(0,-91,2.45)),
  ];
  return en(0,364,1.16,base(0,7,115,18,tono('suelo'))+caja(-107,0,214,11,tono('cedro'),4)
    +repetir(aportes.length,i=>`<g data-aporte="${i}">${piezas[i]}</g>`));
}
function portal(fiesta) {
  const i=fiesta.casa,c=serieDeCasas[i].color;
  return en(0,0,1,
    caja(-187,96,374,206,c)+caja(-188,274,376,36,tono('muro'))
    +caja(-205,305,410,14,'#703e3d',5)+caja(-210,319,420,12,'#9b5d47',4)
    +caja(-194,81,388,31,cafe,4)
    +repetir(18,j=>en(-187+j*22,76,1,
      mancha('M-5-15H6L11 26Q0 37-11 26Z',j%2?'#c95a3a':'#ae4236')
      +trazo('M-3-12l-4 37','#ec8d54',5)))
    +par(j=>en(j*131,139,1,caja(-27,0,54,74,crema,6)
      +caja(-22,5,44,63,'#243d52',3)+trazo('M0 7v57M-20 34H20',c,4)
      +caja(-33,65,66,10,cafe,3)+en(0,65,.52,flor(rojo,'#fd9564'))))
    +mancha('M-80 303V198A80 77 0 0 1 80 198V303Z',crema)
    +mancha('M-69 302V197A69 65 0 0 1 69 197V302Z',tono('hogar'))
    +punto(0,237,114,tono('oro'))
    +guirnalda(-179,111,358,19,10)
    +invitado(['guia','grande','mameluco','chico'][i%4],0,265,.72,{saludo:true})
    +par(j=>en(j*78,215,.56,adorno('farol')))
    +invitado('chico',-159,374,.77,{elegido:true})
    +invitado('mameluco',170,368,.94)
    +par(j=>en(j*128,317,.58,vela()))
    +nacimiento(fiesta.aportes));
}

function floresDeLuz(x,y,k,tinta,otra=false){
  return en(x,y,k,mover(otra?'fiesta':'destellos',
    punto(0,0,87,tono('oro'))+repetir(12,i=>girar(i*30,
      trazo('M0-14Q-3-30 0-52',i%2?tinta:crema,4)
      +punto(0,-61,2.7,luz)+(i%3?'':estrella(13,-53,.9))))));
}

function cajaDeRegalo(x,y,k,c){
  return en(x,y,k,caja(-27,-42,54,42,c,4)+caja(-32,-47,64,12,c,3)
    +trazo('M-29-34h58',vino,2,'opacity=".45"')+caja(-5,-47,10,47,oro)
    +en(0,-44,.66,lazo(oro)));
}

function trenDeMadera(n,viaja) {
  const remolque=n>=6;
  const velocidad=viaja||n>=8;
  const vagon=(x,i)=>en(x,0,1,
    trazo('M37 6h32',cafe,6)
    +(n>=9?par(j=>invitado(i===1?j===-1?'grande':'chico':j===1?'guia':'mameluco',j*19,-1,.27,{mini:true,saludo:true}))
      :velocidad?cajaDeRegalo(-14,-7,.67,pino)+cajaDeRegalo(14,-9,.58,rojo):'')
    +caja(-39,-17,78,30,i===1?'#318a9a':rojo,4)+caja(-43,-20,86,7,oro,3)
    +trazo('M-31-7h62',luz,2)+par(j=>rueda(j*22,25,15))+(n>=10?en(0,-11,.54,lazo(pino)):''));
  const juguete=locomotora(n)
    +(n>4&&!viaja?mover('vapor',punto(22,-49,4,crema)+punto(14,-60,6,luz)+punto(7,-68,7,crema)):'')
    +(remolque?vagon(-98,1):'')+(n>=9?vagon(-190,2):'')
    +(n>=11?en(39,-26,.54,flor(rojo,'#ffab54')):'');
  return `<g data-tren="${n}">`
    +en(n>=9?95:remolque?48:0,0,n>=9?1.26:remolque?1.45:1.6,
      velocidad?mover('viaje',juguete):juguete)+'</g>';
}

function mesa(verde=false){
  return par(j=>caja(j*156-9,326,18,91,cafe,6))
    +caja(-195,305,390,37,tono('cedro'),9)+caja(-204,295,408,23,'#ec9953',8)
    +caja(-207,298,414,62,verde?pino:rojo,6)
    +trazo('M-205 304h410M-205 349h410',oro,4)+trazo('M-205 355h410',crema,2)
    +repetir(19,i=>en(22*(i-9),327,.76,i%2?estrella(0,0,.81):mancha('M-9 0L0-15 9 0 0 15Z',crema)));
}
// El tren ya tiene dos vagones en enero. Las cuatro maquetas se montan
// con las mismas piezas que recibe la escuela en Reyes.
const paradas={
  '01-02':{nombre:'La estación del reloj',muro:'#c44835',techo:'#20576a',motivo:'reloj',equipaje:'campana'},
  '01-03':{nombre:'El correo de la sierra',muro:'#22697a',techo:'#ab3239',motivo:'carta',equipaje:'carta'},
  '01-04':{nombre:'Los faroles del andén',muro:'#177e69',techo:'#804157',motivo:'farol',equipaje:'farol'},
  '01-05':{nombre:'La víspera de Reyes',muro:'#53569a',techo:'#215563',motivo:'estrella',equipaje:'moña'},
};
export const paradaDelTren=fiesta=>fiesta.id==='taller'?paradas[fiesta.dia.slice(5)]:undefined;

function maqueta(n,{muro,techo,motivo,equipaje}) {
  const reloj=punto(0,0,39,oro)+punto(0,0,33,crema)
    +repetir(12,i=>girar(i*30,trazo('M0-25v-4',vino,3)))
    +trazo('M-11-9L0 0V-21',techo,5)+punto(0,0,4,rojo);
  const puerta=mancha('M-31 0V-55A31 31 0 0 1 31-55V0Z',cafe)
    +mancha('M-24-3V-55A24 24 0 0 1 24-55V-3Z',tono('hogar'))
    +trazo('M-21-56H21M0-77v72',cafe,4);
  const kiosco=caja(-147,158,294,132,muro,4)
    +caja(-137,167,274,120,crema)
    +par(j=>en(97*j,228,1,caja(-26,-30,52,60,techo,9)+caja(-19,-24,38,47,oro,6)
      +trazo('M0-24v47M-19-2h38',techo,5)))
    +mancha('M-171 163L-125 106H126L171 163Z',techo)
    +repetir(15,i=>trazo(`M${(i-7)*17} 111L${(i-7)*22} 160`,crema,4,'opacity=".21"'))
    +trazo('M-172 165h344',oro,9)+trazo('M-168 173h336',cafe,5)
    +mancha('M-55 286V124L0 76 55 124V286Z',muro)
    +trazo('M-65 129L0 75 65 129',cafe,16)+trazo('M-65 125L0 71 65 125',oro,7)
    +en(0,147,.88,motivo==='reloj'?reloj:adorno(motivo))
    +en(0,287,1,puerta)+caja(-173,282,346,16,cafe,5)+caja(-179,278,358,8,oro,3);
  return kiosco+par(j=>en(j*216,229,.84,
    trazo('M0-56v126M-21 71h42',cafe,10)+punto(0,-61,10,oro)
    +en(0,-23,1.02,adorno(equipaje))))
    +invitado(motivo==='reloj'||motivo==='farol'?'guia':'grande',-108,309,.79,{mini:true,saludo:true})
    +invitado(motivo==='carta'||motivo==='farol'?'chico':'mameluco',109,302,.8,{mini:true,saludo:true})
    +repetir(17,i=>caja((i-8)*32-8,424,16,24,tono('cedro'),3))
    +doble('M-326 436H326',cafe,9,oro)+en(0,383,1,trenDeMadera(n,false));
}

function taller(n) {
  return pinoFiesta(0,284,1.54)
    +invitado('guia',-125,293,.98,{mini:true})+invitado('mameluco',133,296,1.06,{saludo:true,mini:true})
    +mesa(true)+en(0,282,1,caja(-74,-30,148,42,crema,4)+trazo('M-47 0l35-18 39 6m8-11 19 18',pino,3))
    +en(-143,283,.85,girar(26,doble('M0 18v-55',cafe,15)+caja(-32,-42,64,23,'#40586c',5)))
    +en(145,292,.8,caja(-21,-42,42,42,rojo,5)+base(0,-41,22,6,crema)+trazo('M-9-33l-5-45M8-32l12-51',oro,7))
    +trazo('M-340 440H340','#713d39',7)+trazo('M-340 435H340',oro,4)
    +en(0,n<6?369:n<9?375:381,1,trenDeMadera(n,false));
}

function banquete(hojas,anual) {
  const tamal=(x,y,k=1)=>en(x,y,k,
    mancha('M-40-17L-33-11Q-7-22 34-13L39-17V15L34 12Q3 19-32 11L-40 14Z','#225f42')
    +mancha('M-34-9Q-4-18 34-11L30 6-32 7Z','#65ad47')
    +trazo('M-22-13v26M19-15v27M-32-2h60',crema,2.5));
  // En la portada de diciembre dos campanas dan entrada a la cena.
  const portada=anual?par(j=>en(223*j,0,1,
    trazo('M0 0v73',oro,3)+en(0,95,1.03,adorno('campana')))):'';
  return portada+pinoFiesta(0,265,1.38)
    +invitado('guia',-99,300,1.01,{actividad:'chocolate'})
    +invitado('mameluco',85,291,.92,{mini:true})
    +mesa()
    +par(j=>en(162*j,267,.76,hojas?adorno('cafe'):vela()))
    +base(0,295,111,20,tono('laton'))+base(0,290,109,16,crema)
    +tamal(-38,277,.92)+tamal(36,280,.95)+tamal(0,255,.89)
    +mover('vapor',trazo('M-12 236q-12-8 1-22t-3-13M0 234q12-12 4-20',luz,4))
    +invitado('chico',-203,407,.72,{saludo:true})+invitado('grande',202,412,.74,{mini:true})
    +en(201,384,.38,cafeCaliente());
}

function atrio() {
  return caja(-96,119,192,173,tono('muro'),6)
    +par(j=>en(j*109,281,1,caja(-34,-169,68,173,tono('muro'),4)
      +mancha('M-22-108v-27a22 22 0 1 1 44 0v27Z','#43405b')
      +caja(-38,-102,76,9,oro,4)+en(0,-131,.51,mover('toque',campana()))
      +mancha('M-35-170Q-33-208 0-214Q33-208 35-170Z',rojo)
      +trazo('M-35-167h70',crema,6)+trazo('M0-211v-21m-7 9H7',oro,4)))
    +mancha('M-81 154Q-38 145-31 119Q0 66 31 119Q38 145 81 154V278H-81Z','#fff0ba')
    +trazo('M-81 154Q-38 145-31 119Q0 66 31 119Q38 145 81 154','#de8448',5)
    +trazo('M0 100V73m-10 9h20',crema,5)
    +punto(0,144,26,tono('laton'))+punto(0,144,19,pino)+en(0,144,.56,flor(rojo,crema))
    +mancha('M-47 289V235A47 50 0 0 1 47 235V289',tono('hogar'))+punto(0,249,94,tono('oro'))
    +par(j=>en(j*152,308,1.67,vela()))
    +repetir(4,i=>{
      const x=[-183,-52,63,179][i];
      return invitado(['chico','guia','mameluco','grande'][i],x,i===0||i===3?410:333,i===0||i===3?.75:.64,{mini:true})
        +en(x,i===0||i===3?381:306,.44,vela());
    });
}

function campanadas(id) {
  const nuevo=id==='nuevo';
  return (nuevo?floresDeLuz(-126,134,1.24,'#fa7955')+floresDeLuz(112,143,1,'#52ddd8',true)
    :en(0,169,1,punto(0,0,151,tono('oro'))+punto(0,0,114,tono('cedro'))
      +punto(0,0,107,tono('laton'))+punto(0,0,99,'#14384c')
      +repetir(12,i=>girar(i*30,i%3===0?estrella(0,-83,1):punto(0,-83,4,oro)))
      +girar(-.5,trazo('M0 0V-50',crema,11))+girar(-6,trazo('M0 0V-75',oro,5))
      +mover('reloj',trazo('M0 11V-71',rojo,3))+punto(0,0,9,oro)+en(0,-107,.82,lazo())))
    +invitado('guia',-171,399,1.12,{saludo:true})
    +invitado('grande',171,399,1.05,{saludo:true})
    +invitado('mameluco',-48,427,.74,{saludo:true})
    +invitado('chico',58,417,.65,{elegido:true})
    +(nuevo?en(0,170,1.12,mover('toque',adorno('campana'))):'');
}

function reunion(id,n){
  const cerca=id==='abrazo',cafeNuevo=id==='alba',reyes=id==='reyes';
  const juguetes=['regalos','reyes'].includes(id),patio=id==='juegos';
  const b=cerca?78:158, y=cerca?363:juguetes?260:patio?286:360;
  return (cafeNuevo?'':pinoFiesta(0,cerca?244:268,cerca?1.24:1.52))
    +(reyes?par(j=>estrella(j*100,88,1.65))+estrella(0,44,2.21):'')
    +(patio?par(j=>en(j*180,318,1,
      trazo('M0 0v69M-22 69h44',cafe,7)+mancha('M0 0L40 11 0 22Z',j<0?pino:rojo))):'')
    +invitado('guia',-b,y,1.14,{actividad:cafeNuevo?'chocolate':'paseo',mini:!cafeNuevo,saludo:!cerca})
    +invitado('grande',b,y,1.05,{saludo:!cerca,mini:cerca||cafeNuevo})
    +(cafeNuevo?en(b,318,.54,cafeCaliente()):'')
    +invitado('mameluco',cerca?-205:-48,juguetes?291:patio?328:397,.76,{mini:true,saludo:!cerca})
    +invitado('chico',cerca?0:59,juguetes?291:patio?324:408,.74,{actividad:cerca?'siesta':'paseo',elegido:!cerca})
    +(cerca?en(0,371,1,
      mancha('M-36-14Q-24-40 0-14Q27-39 38-15Q41 0 0 30Q-44 0-36-14Z',rojo)+estrella(2,2,1))
      +en(198,335,1.17,adorno('farol')):'')
    +(patio?en(-99,395,1,'<g class="lv-pelota">'+punto(0,0,31,crema)
      +repetir(6,i=>girar(i*60,mancha('M0 0Q-11-20 0-31Q13-16 0 0',i%2?pino:rojo)))
      +punto(0,0,6,oro)+'</g>'):'')
    +(juguetes?trazo('M-324 438H324',cafe,6)+en(0,n<9?377:383,1,trenDeMadera(n,true))
      +cajaDeRegalo(-219,357,.92,rojo)+cajaDeRegalo(211,355,1.16,pino):'');
}

function acto(fiesta,tren) {
  const {id,pieza,piezas:n}=fiesta;
  if(tren)return taller(n);
  const parada=paradaDelTren(fiesta);
  if(parada)return maqueta(n,parada);
  if(id==='taller')return taller(n);
  if(id==='adviento')return esfera(pieza)
    +invitado('guia',-174,402,1.04,{saludo:true})
    +invitado('chico',175,405,.91,{elegido:true})
    +par(i=>en(i*85,411,.84,flor(rojo,'#ff9775')));
  if(id==='posada')return portal(fiesta);
  if(id==='tamales'||id==='cena')return banquete(id==='tamales',fiesta.anual);
  if(id==='misa')return atrio();
  if(id==='cuenta'||id==='nuevo')return campanadas(id);
  return reunion(id,n);
}

export function veladaDeFiesta(s,w,fiesta,tren=false){
  const p=pigmentos(s);
  return definiciones(s,p)+'<defs>'
    +degradado('anden',s.noche?['#3d4e6d','#684959','#272b51']:['#ffdea1','#dfa670','#914936'])
    +degradado('cristal',['#16476b','#458ba4','#efbb83'])
    +degradado('cedro',['#ad5833','#793733','#552c38'])
    +degradado('hogar',['#8b3635','#ff954c','#ffdda1'])+'</defs>'
    +en(w/2,0,1,encendido(s,p,w)+acto(fiesta,tren));
}

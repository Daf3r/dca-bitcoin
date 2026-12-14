import {base,caja,en,punto,repetir,tono,trazo,mancha,azar,estrella,usar,definiciones,pigmentos,guirnalda,degradado} from './piezas-lente.js';
import {constelacion,estelas} from './arte-lente.js';
import {faunaLente} from './habitantes-lente.js';
import {cartasDelCielo} from './ruta-lente.js';

export const planesLente={
  familia:{nombre:'Los cuatro osos',titulo:'En familia'},
  cuento:{nombre:'Cuento semanal',titulo:'El cuento'},
  armario:{nombre:'Guardarropa',titulo:'Guardarropa'},
  iglesia:{nombre:'Iglesia',titulo:'El campanario',accion:['Tirar de la cuerda','Dejarla descansar'],texto:['El bronce guarda el silencio de la torre.','La campana repica y los pájaros salen del alero.']},
  cafe:{nombre:'Café',titulo:'Junto al comal',accion:['Dar la vuelta','Servir la mesa','Otra tanda'],texto:['La masa de maíz ya se infló.','La segunda cara se dora al calor de la leña.','Dos pupusas, curtido y una taza de café de altura.']},
  escuela:{nombre:'Escuela',titulo:'El aula del molino',accion:['Unir las estrellas','Pintar la sierra','Borrar la pizarra'],texto:['La clase de hoy empieza con siete puntos de tiza.','El cucharón de la Osa Mayor aparece sobre el pizarrón.','Una noche de estrellas en la montaña, firmada por toda la clase.']},
  estacion:{nombre:'Entrar a la estación',titulo:'El puesto de señales',accion:['Dar salida','Esperar al siguiente tren'],texto:['El tren espera la señal en el andén.','El semáforo cambia a verde. El tren parte hacia la sierra.']},
  observatorio:{nombre:'Observatorio',titulo:'Al telescopio'},
  fauna:{nombre:'Seguir las huellas',titulo:'Huellas de la ribera'},
  canasta:{nombre:'Seguir la canasta',titulo:'El pan de la mañana'},
};

export const faunaDeCerca=[
  {id:'venado',nombre:'Venado',x:476,y:307,nota:'Entre pinos, el venado levanta el hocico y escucha.'},
  {id:'conejo',nombre:'Conejo',x:817,y:383,nota:'El conejo se asoma junto a las flores y cruza a saltitos.'},
  {id:'ardilla',nombre:'Ardilla',x:1120,y:358,nota:'Una semilla entre las patas. La cola le ayuda a mantener el equilibrio.'},
  {id:'ave',nombre:'Torogoz',x:957,y:184,nota:'Un destello turquesa sobre el puente. Al anochecer regresa a su rama.'},
];

const maderas=['#452535','#633141','#9a4733','#b86136','#ffd37f'];
const veta=(x,y,w,h,n=0)=>en(x,y,1,caja(0,0,w,h,maderas[n+1],2)
  +caja(0,1,w,3,maderas[n+2],1)+trazo(`M3 ${h*.6}q${w*.2}-3 ${w*.3} 0t${w*.4} 0`,maderas[n],2,'opacity=".55"'));
const fondoMesa=(_p,w)=>caja(-w/2,315,w,150,'#754138')
  +repetir(6,i=>veta(-w/2,316+i*26,w,25,i%2?1:2))
  +base(0,331,309,82,tono('suelo'))+base(0,393,357,99,tono('oro'),'opacity=".53"');
function vitral(p,x,y,k) {
  const a=azar(37);
  return en(x,y,k,
    mancha('M-80 0v-191Q-80-256 0-298Q80-253 80-191V0Z',tono('cielo'),'stroke="#73383c" stroke-width="16"')
    +mancha('M-80 0v-60l61-57L8-75l43-90 29 52V0Z',p.ladera)
    +punto(0,-196,48,'#ffae4d')
    +repetir(10,i=>`<g transform="translate(0 -196) rotate(${i*36})">${mancha('M0-68L24-29 0-19-24-29Z',i%2?'#418e95':'#e4794a','stroke="#533b46" stroke-width="3"')}</g>`)
    +punto(0,-196,28,'#ffe092','stroke="#74444a" stroke-width="5"')
    +trazo('M0-290V0M-80-194H80M-80-117H80M-80-60H80M-42-117V0M42-117V0','#57394a',6)
    +trazo(repetir(12,()=>`M${a(142)-70} ${-a(139)}l3 6`),'#ffdb75',4)+veta(-96,-4,192,16,2));
}
function campanario(p,w,hecho) {
  return vitral(p,-207,347,.85)+vitral(p,207,347,.85)
    +mancha('M-275 108l-73 175 410 183H282ZM221 90l61 207L34 460H-212Z','#fff0a6','opacity=".21"')
    +trazo('M-130 0V404M130 0V404','#592831',23)
    +trazo('M-135 0V395M125 0V395','#ab6040',5)
    +veta(-w/2,31,w,36,1)+veta(-w/2,392,w,71,0)
    +en(1,67,1,`<g class="lv-balanceo">
      ${trazo('M-21 36V0M21 36V0','#452c36',14)}
      ${veta(-79,13,158,30,1)}
      ${trazo('M65 27C130 24 102 193 135 248','#ffde94',6)}
      ${mancha('M131 242h8l11 33q-15 7-30 0Z','#be4d36')}
      ${mancha('M-102 201Q-68 172-68 114Q-69 53-28 49L-22 34H22L28 49Q69 53 68 114Q68 172 102 201Z',tono('laton'))}
      ${base(0,201,104,19,'#995332')+base(0,205,94,14,'#572632')}
      ${trazo('M-91 184Q-20 161 91 184M-67 97Q0 73 67 97M-62 83Q0 60 62 83','#a55532',6)}
      ${estrella(-29,127,2.2)+punto(3,126,15,'none','stroke="#cd7943" stroke-width="4"')}
      ${en(0,206,1,`<g class="lv-badajo">${trazo('M0-6V26','#59303c',13)+punto(0,30,19,tono('laton'))}</g>`)}
    </g>`)
    +(hecho?trazo('M-105 186q-24 29-19 50m-4-66q-36 28-33 76M119 173q29 33 29 64m-4-83q39 28 42 89','#ffe8a1',6)
      +en(-218,166,1.1,faunaLente.ave())+en(207,120,.83,faunaLente.ave()):'');
}
function taza(x,y,k) {
  return en(x,y,k,base(0,0,54,12,'#ece1b6')+trazo('M31-41q38-6 19 23l-23 8','#fff0c9',11)
    +mancha('M-38-47h76q0 50-38 47t-38-47','#ffefc2')+base(0,-47,38,9,'#ddab79')
    +base(0,-46,33,6,'#743636')+mancha('M-38-36q42 15 74 0l-3 13q-35 11-68 0','#1a736f')
    +trazo('M-16-56q14-12 4-24t1-25M5-53q20-16 7-35','#fffbe6',6,'class="lv-humo" opacity=".75"'));
}
function pupusa(x,y,k,hecha) {
  const a=azar(211+x);
  return en(x,y,k,base(0,4,71,41,'#bb6035')+base(0,0,72,41,hecha?'#ffb548':'#ffe5a4')
    +base(-4,-3,66,37,hecha?'#ffdc7e':'#fff2be')
    +repetir(hecha?30:9,()=>base(a(98)-49,a(41)-23,a(8)+1,a(3)+1,hecha?'#ba6338':'#e8b96e'))
    +trazo('M-63-5q4-22 40-27','#fff2c1',5));
}
function comal(p,w,n) {
  const lista=n===2;
  return vitral(p,189,256,.76)+veta(-w/2,35,w,23,1)
    +repetir(5,i=>en(i*62-248,58,1,trazo('M0-5v40','#dca555',2)+base(0,62-i%2*12,25,31,i%2?'#bc5434':'#3f6971')+base(-3,62-i%2*12,19,26,'#563643')))
    +fondoMesa(p,w)+taza(190,327,1.24)
    +(lista?base(-47,331,195,77,'#457777')+base(-47,319,193,78,'#fff4d2')+base(-47,317,167,58,'#e28e52')
      +base(140,374,68,28,'#fff1bd')+repetir(17,i=>trazo(`M${83+i*6} 371l12-11 3 13`,i%3?'#99b84d':'#ff944d',4)):
      caja(-205,278,306,108,'#5f2f31',31)+base(-55,345,99,47,tono('oro'))
      +trazo('M-133 373l168-29m-160 0 132 34','#9b5135',19)
      +repetir(8,i=>en(i*18-120,358,.75+i%2*.25,mancha('M-12 1q-8-11 10-42-1 14 10 20T11 1Z','#ffc347','class="lv-fuego"')))
      +base(-53,284,188,69,'#152d38')+base(-54,271,188,70,'#35414c'))
    +pupusa(-125,lista?300:262,1.12,n>0)+pupusa(14,lista?333:278,1,n>0)
    +(lista?trazo('M-136 434h119','#ffd790',4):en(-126,234,.98,trazo('M0 0q-9-22 1-35T7-73m31 64q14-11 6-42','#fff5d0',7,'class="lv-humo" opacity=".52"')));
}
function aula(_p,w,n) {
  const pts=[[-155,93],[-100,101],[-64,131],[-31,138],[66,126],[58,188],[-7,190]];
  return veta(-w/2,39,w,312,1)+caja(-226,53,452,290,'#203f43',9)+caja(-218,61,436,274,'#235653',6)
    +veta(-240,336,480,16,2)+caja(84,325,48,11,'#fff7da',4)
    +(n===2?trazo('M-174 278l40-38 21 19 50-50 26 27 24-14 50 47 79-75 54 63m-90-19 35-22 18 13-16-33M-181 289q89-5 128 6t135 0h98','#96e5e8',4)+estrella(147,131,2):'')
    +(n?trazo('M'+[...pts,pts[3]].map(t=>t.join(' ')).join(' '),'#fff6bf',3):'')
    +pts.map(([x,y])=>punto(x,y,5.5,'#fff9d6')+estrella(x,y,.87)).join('')
    +veta(-w/2,392,w,69,1)
    +repetir(3,i=>en(-180+i*179,446-i%2*14,1,caja(-62,-45,124,58,'#854331',18)+caja(-55,-39,110,38,'#ca7d44',14)
      +trazo('M-36-22h57','#f6b554',3)))+guirnalda(-w/2,0,w,22,39);
}
function cabina(p,w,hecho) {
  return caja(-w/2,0,w,271,tono('cielo'))+punto(135,101,43,p.astro)
    +mancha('M-600 200L-165 88-12 187 85 114 163 174 413 102 610 188V260H-600Z',p.ladera)
    +repetir(15,i=>usar('pino',i*80-565,252,1.02+i%4*.11))
    +trazo('M-550 256H550',p.sombra,9)
    +en(-79,247,1,`<g class="lv-expreso">
      ${caja(-367,-73,428,64,'#b94b3b',7)+caja(-372,-80,443,12,'#153443',3)}
      ${repetir(15,i=>caja(-361+i*28,-63,21,32,'#ffdf87',4))}
      ${repetir(5,i=>punto(-345+89*i,-6,11,p.sombra))}
    </g>`)
    +veta(-w/2,1,w,39,1)+repetir(2,i=>veta(i?214:-243,28,30,264,0))
    +veta(-w/2,258,w,28,2)+fondoMesa(p,w)
    +caja(-199,297,125,92,'#2d3948',15)+punto(-137,344,38,tono('laton'))+punto(-137,344,32,'#ffefd3')
    +trazo('M-157 354q-10-32 20-33 24 2 23 31','#a1543e',4)
    +trazo(hecho?'M-137 345l14-11':'M-137 345l-16-7',p.sombra,4)
    +trazo('M146 279V87',p.sombra,12)+caja(110,59,72,142,p.sombra,25)
    +repetir(2,i=>punto(146,98+i*62,24,(i===1)===Boolean(hecho)?(i?'#71f9b3':'#ff6954'):'#455066'))
    +punto(146,hecho?160:98,78,tono('sol'))
    +base(88,381,85,22,p.sombra)+en(88,379,1,`<g transform="rotate(${hecho?30:-27})">
      ${trazo('M0 0v-95','#e2bc83',14)+punto(0,-107,25,'#b83e3a')+punto(-7,-118,7,'#ffae7a')}
    </g>`);
}
function cieloCercano(w,_s,elegida) {
  const a=azar(891);
  const carta=cartasDelCielo.find(c=>c.id===elegida)??cartasDelCielo[0];
  let centro='';
  switch(carta.id) {
    case 'eclipse':
      centro=`<g class="lv-eclipse">${punto(0,210,208,tono('oro'))+punto(0,210,107,tono('cobre'))}
        ${en(-36,193,2.4,mancha('M-23 7l10-19 10 2 7-11 18-5 13 9 6 11-13 5-7 8-13-9-3 9-11 4-10 9Z','#7b313c','opacity=".42"'))}
        ${repetir(18,()=>punto(a(127)-62,145+a(128),a(11)+1,'#70353d','opacity=".34"'))}</g>`;
      break;
    case 'cometa':
      centro=`<g class="lv-cometa">
        ${mancha('M-140 288Q0 118 508 41 100 142-140 288','#95fcfe','opacity=".68"')}
        ${mancha('M-140 288Q62 246 447 58Q201 193-140 288','#93dcff','opacity=".47"')}
        ${mancha('M-140 288Q41 65 289 64 73 82-140 288','#ffe7a2','opacity=".71"')}
        ${punto(-129,280,63,tono('sol'))+punto(-137,287,12,'#fffce6')}
      </g>`;
      break;
    case 'lluvia':
      centro=en(-w/2,100,1,estelas(w))
        +trazo(repetir(15,()=>`M${a(380)-190} ${75+a(200)}l87-52`),'#d3fffd',2,'opacity=".62"');
      break;
    default: centro=constelacion(carta.id,carta.id==='orion'?-126:-39,carta.id==='orion'?141:204,carta.id==='orion'?177:192,true);
  }
  return `<defs>${degradado('cobre',['#ffdf90','#e87744','#6f263e','#381e3f'],.86,.5)}</defs>
    ${caja(-w/2,0,w,460,'#091331')}
    ${base(0,203,420,370,tono('tul'),'opacity=".31"')}
    ${trazo(repetir(184,()=>`M${a(w)-w/2} ${a(412)}h.1`),'#d6e4ff',2.5,'opacity=".7"')}
    ${punto(0,218,199,'none','stroke="#75c3d7" stroke-width="2" opacity=".59"')}
    ${repetir(48,i=>`<g transform="translate(0 218) rotate(${7.5*i})">${trazo(`M0-200v${i%6===0?18:8}`,'#ffdd94',i%6===0?3:1.35)}</g>`)}
    ${centro}${mancha('M-550 433l199-62 38 16 116-29 52 24 50-24 94 54 87-23 103 11 80-45 17 27 283-51v155H-550Z','#173c52')}
    ${mancha('M-550 438l111-18 136 29 74-25 196 8 138-4 94-34 201 27 147-63v122H-550Z','#0d2638')}`;
}

export function interiorLente(s,w,plan,accion) {
  const p=pigmentos(s);
  const escena={iglesia:campanario,escuela:aula,estacion:cabina,cafe:comal,observatorio:cieloCercano}[plan];
  const contenido=plan==='observatorio'?escena(w,s,accion):escena(p,w,accion);
  return definiciones(s,p)+en(w/2,0,1,
    caja(-w/2,0,w,460,'#754238')+caja(-w/2,11,w,378,tono('muro'))
    +repetir(7,i=>trazo(`M${-w/2} ${31+i*52}h${w}`,'#a6644d',1.8,'opacity=".29"'))
    +contenido);
}

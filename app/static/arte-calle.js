// Fachadas, tejados y vehículos de la cámara. El sol cae desde la
// izquierda. Cada inmueble se apoya en la coordenada de su puerta.
import {azar,base,caja,en,estrella,farol,guirnalda,mancha,punto,repetir,tono,trazo,usar} from './piezas-lente.js';

const sombra=(ancho)=>base(4,2,ancho,12,tono('suelo'));
function tejado(p,x,y,w,h,caida=18) {
  const d=`M${x} ${y}l${caida} -${h}h${w-caida*2}l${caida+5} ${h}Z`;
  return mancha(d,tono('tejas'))+mancha(d,tono('teja'))
    +trazo(`M${x} ${y}l${caida} -${h}h${w-caida*2}`,p.tejaLuz,3)
    +caja(x,y,w+5,6,'#633745',2)+caja(x,y,w+5,2,p.tejaLuz,1)
    +trazo(repetir(Math.floor(w/7),i=>`M${x+i*7+3} ${y+3}h2`),'#d16f4b',3);
}

function escalinata(w) {
  return caja(-w/2,-5,w,5,'#714e4c',1)+caja(-w/2-4,-2,w+8,4,'#ad8162',1)+caja(-w/2-4,-2,w+8,1.8,'#f8c785');
}

function puerta(p,alto,arco=false) {
  const d=arco?`M-15-4V-${alto-15}a15 15 0 0 1 30 0V-4Z`:`M-15-4V-${alto}H15V-4Z`;
  return mancha(d,'#532e35',`stroke="${p.muroSombra}" stroke-width="6"`)+mancha(d,'#794239')
    +caja(-12,-alto+17,24,alto-22,'#59303a',2)+repetir(6,i=>caja(-11+i*3.8,-alto+18,3,alto-23,'#8d503d'))
    +trazo(`M0 -${alto-18}V-4M-11-12H11M-11-${alto-23}H11`,'#432937',1.7)
    +punto(-3,-22,1.8,'#ffd283')+punto(3,-22,1.8,'#ffd283')
    +(arco?mancha(`M-11 -${alto-15}a11 11 0 0 1 22 0Z`,p.ventana)+trazo(`M0 -${alto-15}l-6-7m6 7 6-7`,'#733b34',2):caja(-11,-alto+4,22,10,p.ventana,1))
    +escalinata(35);
}
function iglesia(p,antigua,navidad) {
  const arco=mancha('M-9 0v-17a9 9 0 0 1 18 0V0Z',p.sombra);
  const cruz=trazo('M0-8V11M-6-2H6','#7d4c35',4)+trazo('M-1-9V10M-7-3H5','#ffe4a0',1.8);
  const campanar=`<g transform="translate(-55 0)">
    ${caja(-20,-116,42,116,p.muro)}
    ${mancha('M14 0v-115l14-7V0',p.muroSombra)}
    ${caja(-23,-122,42,8,p.muroSol,1)}
    ${mancha('M-19-122Q-21-141-2-153Q16-142 15-122Z',tono('tejas'))}
    ${trazo('M-19-122Q-20-139-2-153M-6-123Q-6-144-2-152',p.tejaLuz,2)}
    ${en(-2,-160,.86,cruz)}
    ${en(-2,-84,1,arco)}
    <g id="lv-bronce"><path fill="url(#lv-laton)" d="M-10-87q3-1 3-8a5 5 0 0 1 10 0q0 6 3 8Z"/>${punto(-2,-85,1.8,'#ffe590')}</g>
    ${caja(-23,-83,42,4,p.muroSombra,1)}
    ${en(-2,-40,.66,arco)}${caja(-20,-11,44,11,p.muroSombra)}
  </g>`;
  return `<g id="lv-iglesia">${sombra(113)}
    ${mancha('M-35 0v-70l88-11 27 13V0Z',p.muroSombra)}
    ${tejado(p,-48,-77,131,33,34)}
    ${mancha('M-44-76q14-2 22-20 3-9 14-9h16q11 0 14 9 8 18 22 20V0h-88Z',p.muro)}
    ${trazo('M-47-76q17-2 25-20 3-9 14-9h16q11 0 14 9 8 18 25 20',p.muroSombra,6)}
    ${trazo('M-47-79q17-2 25-20 3-9 14-9h16q11 0 14 9 8 18 25 20',p.muroSol,4)}
    ${en(0,-118,1,cruz)}
    ${punto(0,-78,13,p.muroSombra)}${punto(0,-78,10,p.ventana)}
    ${trazo('M0-88v20m-10-10h20m-17-7 14 14m0-14-14 14',p.muroSol,1.6)}
    ${punto(0,-78,4,p.muroSol)}
    ${caja(-44,-13,89,13,p.muroSombra)}
    ${repetir(2,i=>en(i?31:-31,0,1,en(0,-31,.6,arco)+caja(-9,-32,18,3,p.muroSol,1)+caja(-3,-68,6,9,p.muroSombra)))}
    ${puerta(p,54,true)}
    ${antigua?'':campanar}
    ${navidad?guirnalda(-40,-70,80,12,10)+punto(0,-59,8,'none','stroke="#216d4c" stroke-width="4"')+mancha('M0-66l-7-3v6l7-2 7 2v-6Z','#e64036'):''}
    ${usar('hierba',-38,3,.71)}${usar('hierba',53,3,.79)}
  </g>`;
}
function tienda(p,s) {
  const franja=repetir(11,i=>en(i*11-60,-48,1,
    mancha('M0 0l4-21h10L11 0q-4 10-11 0Z',i%2?'#f3d498':'#c54a38')
    +mancha('M0 0l4-21h10L11 0Z',i%2?'#fff1c1':'#e96243')));
  return `<g id="lv-cafe">
    ${sombra(93)}
    ${caja(-57,-93,120,94,s.noche?'#975862':'#e4a251')}
    ${mancha('M58-91l15-12V-3L58 1Z',p.muroSombra)}
    ${caja(-55,-18,117,18,'#96493c')}
    ${caja(29,-132,17,32,'#8d4842')+caja(26,-134,23,6,p.tejaLuz,2)}
    <g transform="translate(38 -136)"><g class="lv-humo" fill="#ffeac5" opacity=".6"><ellipse rx="5" ry="6"/><circle cx="2" cy="-8" r="8"/><circle cx="-4" cy="-16" r="9"/></g></g>
    ${tejado(p,-65,-95,137,26,22)}
    ${caja(-34,-89,68,23,'#27414b',5)+caja(-32,-87,64,19,'#9d4733',4)}
    <path fill="#fff3bf" d="M-12-83h21q0 12-10 12t-11-12"/>
    ${trazo('M8-81q9-1 6 4-2 4-8 4m-19 3h23','#fff4c4',2)}
    ${caja(-50,-48,53,32,p.sombra,3)}
    ${caja(-48,-46,49,28,p.ventana,2)}
    ${en(28,-1,.95,puerta(p,52))}
    ${franja}
    ${caja(-53,-22,57,7,'#974a32',2)}${caja(-53,-22,57,2,'#e4984a')}
    ${repetir(5,i=>en(i*10-45,-23,1,base(0,0,6,4,'#ee9540')+trazo('M-3-3l2 2m1-3 2 2','#ffdfa2',1.4)))}
    ${s.navidad?guirnalda(-57,-47,114,11,7):''}
    ${usar('hierba',-53,5,.86)}
  </g>`;
}
function escuela(p,s) {
  const ala=ancho=>caja(-ancho,-67,ancho*2,67,'#efc278')+caja(-ancho,-17,ancho*2,17,'#397b76')
    +tejado(p,-ancho-6,-71,ancho*2+8,27,23);
  return `<g id="lv-escuela">
    ${sombra(108)}${ala(85)}
    ${[-65,-37,37,65].map(x=>usar('ventana',x,-20,.88)+usar('balcon',x,-14,.8)).join('')}
    ${mancha('M-27 0v-69l27-30 27 30V0',p.muro)}
    ${trazo('M-32-65l32-36 32 36',p.teja,9)}
    ${trazo('M-32-69l32-36 32 36',p.tejaLuz,4)}
    ${trazo('M0-105v-38',p.sombra,2)}
    <g transform="translate(1 -142)">
      <g class="lv-bandera">
        ${mancha('M0 0c11-7 18 4 32-1v20c-14 4-20-6-32 0Z','#3585be')}
        ${mancha('M0 6c11-6 18 4 32-1v7c-14 4-20-6-32 0Z','#fcf7df')}${punto(15,8,1.9,'#e1a335')}
      </g>
    </g>
    ${caja(-15,-83,30,18,'#1d6a6d',3)}
    ${mancha('M0-78l-10-2v9l10 3 10-3v-9Z','#fff1be')}
    ${trazo('M0-78v9','#e69f59',1.5)}
    ${puerta(p,54)}${s.navidad?guirnalda(-80,-63,160,19,9):''}
    ${usar('hierba',72,6,.89)}
  </g>`;
}
function fuente(p) {
  return `<g id="lv-fuente">${sombra(65)}
    ${base(0,-5,55,13,p.sombra)}${caja(-55,-17,110,13,p.montes)}
    ${base(0,-16,55,13,p.montes)}${base(0,-19,56,13,p.muroSol)}${base(0,-18,48,9,p.agua)}
    ${base(0,-21,14,6,p.sombra)}${caja(-6,-58,12,38,p.muroSombra,3)}
    ${mancha('M-25-55q25 24 50 0Z',p.ladera)}
    ${base(0,-55,26,5,p.muroSol)}${base(0,-56,21,3,p.rio)}
    ${punto(0,-64,7,tono('laton'))}
    <g class="lv-chorro">
      ${trazo('M1-70q7-21 17 10M0-70q-7-25-16 9M-22-54q-8 4-8 31m9-31q5 8 7 21m38-21q10 5 9 33m-15-31 4 25',p.rio,2.8)}
      ${trazo('M-7-77q-5-1-9 8M20-42l2 11M-29-35l-1 8M30-49l2 6M-28-20h9m36-1h11',p.nieve,1.7)}
    </g>
  </g>`;
}
function estacion(p,s) {
  const rail=s.epoca!==1976;
  if(!rail)return en(0,0,1,usar('ceiba',-100,2,1.6)+usar('ceiba',10,-5,1)+usar('ceiba',115,8,.85)+usar('hierba',50,9));
  return `<g id="lv-estacion">
    ${sombra(195)}
    ${caja(-152,-104,304,105,p.muro)}
    ${caja(-152,-22,304,22,'#27605d')}
    ${tejado(p,-169,-106,330,32,43)}
    ${s.epoca===2026?repetir(5,i=>en(52+16*i,-130,1,mancha('M1 0h14l6 20H7Z','#284863')+trazo('M2 1l6 18h12M4 9h14','#74becf',1))):''}
    ${[-122,-84,-46,46,84,122].map(x=>usar('ventana',x,-18,1.16)).join('')}
    ${en(0,-2,1.25,puerta(p,52,true))}
    ${caja(-165,-75,330,9,'#23434c',2)}
    ${[-155,-67,66,155].map(x=>en(x,0,1,trazo('M0 0v-68l16 0L0-50l-16-18','#22525a',6)+caja(-6,-13,12,14,p.muroSombra))).join('')}
    ${mancha('M-31-76v-48l31-32 31 32v48','#27706e')}
    ${trazo('M-39-120l39-39 39 39',p.tejaLuz,7)}
    ${punto(0,-109,23,tono('laton'))}${punto(0,-109,20,'#ffefc2')}
    ${trazo('M0-126v3M0-95v3M-17-109h3M14-109h3',p.sombra,2)}
    ${en(0,-109,1,`<g transform="rotate(${Math.round(s.hora*30)})">${trazo('M0 0v-9','#392f38',3)}</g><g transform="rotate(${Math.round(s.hora*360)})">${trazo('M0 1v-15','#742e36',2)}</g>`)}
    ${s.navidad?guirnalda(-158,-66,316,28,10):''}
    ${caja(-180,0,360,12,p.montes,1)}${caja(-180,-4,360,7,'#ffb74e',1)}
  </g>`;
}
function locomotora(p,s) {
  const puente=trazo('M1780 393H2620M1790 411H2620','#845040',8)+trazo('M1780 391H2620M1790 409H2620','#dbaf7d',2);
  const rueda=(x,k=1)=>en(x,-2,k,punto(0,0,11,p.sombra)+punto(0,0,8,'#bb5140')+punto(0,0,4,'#482e3a')+punto(0,0,1.8,'#ffd57a'));
  return `<g id="lv-tren"><defs><clipPath id="lv-anden"><rect x="1800" y="145" width="820" height="286"/></clipPath></defs>
    ${caja(1730,385,890,34,tono('calle'))}
    ${trazo(repetir(39,i=>`M${1740+i*23} 390l-5 23`),p.sombra,9)}${puente}
    <g clip-path="url(#lv-anden)"><g transform="translate(2250 394)">
      <g class="lv-tren">
        ${base(-82,9,181,8,tono('suelo'))}
        ${caja(-105,-61,54,53,'#972f38',5)}
        ${caja(-111,-66,64,8,p.sombra,3)}
        ${caja(-96,-55,35,23,'#ffcd77',4)}
        ${caja(-81,-57,4,28,'#562d36')}
        ${caja(-57,-45,105,37,'#276a71',13)}
        ${caja(-45,-50,21,10,tono('laton'),3)}
        ${mancha('M17-44v-16l-6-8h28l-6 8v16Z',p.sombra)}
        ${caja(10,-70,30,6,tono('laton'),2)}
        ${caja(32,-43,16,32,p.sombra,8)}
        ${caja(-110,-19,160,9,'#da5937',2)}
        ${trazo('M-100-22H32M-14-44v21m38-21v21','#ffc061',3)}
        ${punto(48,-30,8,tono('laton'))}${punto(50,-30,4,'#fff8c1')}
        ${punto(55,-29,40,tono('oro'))}
        ${mancha('M49-17l16 18H40Z','#cb5136')}
        ${rueda(-86,1.25)+rueda(-50,1.25)+rueda(-13,1.25)+rueda(24,.79)}
        ${trazo('M-85-5h70','#f9d784',4)}
        <g transform="translate(27 -81)">
          <g class="lv-vapor" fill="#fff2d2" opacity=".75">
            <circle r="8"/><circle cx="-7" cy="-10" r="12"/><circle cx="-19" cy="-23" r="16"/><circle cx="-36" cy="-24" r="9"/>
          </g>
        </g>
        ${repetir(2,i=>en(-231-i*128,0,1,
          caja(0,-55,112,46,i?'#984034':'#157773',6)+caja(-5,-59,122,7,p.sombra,3)
          +repetir(5,j=>caja(8+j*20,-48,15,19,'#f8ca74',3))
          +caja(0,-24,112,5,'#e59e4d')+caja(-4,-12,136,5,p.sombra,1)
          +rueda(19,.86)+rueda(93,.86)+(s.navidad?guirnalda(0,-52,111,11,13):'')))}
      </g>
    </g></g>
    ${usar('cipres',1826,409,.72)}${usar('ceiba',2511,419,1.19)}
  </g>`;
}

export function plaza(p,s) {
  const antiguo=s.epoca===1976, a=azar(299);
  const aldeas=repetir(18,i=>{
    const x=1150+i*85+a(32),y=254+a(15);
    return en(x,y,.6,caja(0,-42,73,42,i%2?p.muro:p.muroSol)
      +tejado(p,-7,-45,83,27)+usar('ventana',19,0,.7)+usar('ventana',51,0,.7)+usar('ceiba',-9,2,.64));
  });
  const senda='M1120 435Q1350 296 1520 294L2200 290 2530 360 2600 425Q1990 302 1800 364L1900 462H1250L1450 358Q1310 367 1240 460Z';
  const noria=`<g transform="translate(1230 301)">
    ${base(0,53,55,9,p.agua)+caja(-10,-12,20,66,'#773e35')+caja(-56,-6,113,10,'#a46539')}
    ${trazo('M-19 53l19-55 21 55','#713a35',9)}<g class="lv-aspas">
    ${repetir(8,i=>`<g transform="rotate(${i*45})">${trazo('M0 0v48','#8e513b',6)+caja(-10,42,20,10,'#bd7747',2)}</g>`)}
    ${punto(0,0,43,'none','stroke="#734034" stroke-width="8"')+punto(0,0,8,tono('laton'))}
  </g></g>`;
  return `<g id="lv-villa">
    ${aldeas}
    ${mancha(senda,tono('calle'))}${antiguo?'':mancha(senda,tono('guijarros'),'opacity=".55"')}
    ${usar('cipres',1250,290,1.14)+usar('cipres',1279,296,.87)+usar('ceiba',1451,288,1.24)+usar('cipres',1920,346,1.5)+usar('ceiba',2333,316,1.34)}
    ${usar('cipres',1897,336,1.15)+usar('cipres',2002,308,.82)+usar('cipres',1828,308,1.34)}
    ${trazo('M1731 339Q1811 336 1998 352M1731 347Q1811 344 1998 360','#f5cb91',5)}
    ${trazo(repetir(16,j=>`M${1741+j*16} ${332+Math.round(j*j/18)}v23`),p.muroSombra,6)}
    ${en(1357,314,1,iglesia(p,antiguo,s.navidad))}
    ${en(1502,313,.96,tienda(p,s))}
    ${en(1615,320,1,usar('ceiba',0,0,1.45)+usar('hierba',4,0,1.1))}
    ${antiguo?usar('ceiba',1724,327,1.1):en(1736,320,.94,escuela(p,s))}
    ${en(2182,309,1,estacion(p,s))}
    ${noria}
    ${trazo('M1198 351h23m13 2h31',p.nieve,2)}
    ${s.epoca===2026?en(1455,399,1,fuente(p)):usar('hierba',1455,399,1.5)}
    ${farol(1427,322,.87)}${farol(1661,335,.82)}${farol(1292,389,1.18)}${farol(1730,408,1.28)}
    ${guirnalda(1387,216,216,18,32)}${guirnalda(1603,216,148,12,24)}
    ${s.epoca>=2001?locomotora(p,s):''}
    ${usar('hierba',1270,403,1.39)+usar('hierba',1311,410,1.04)+usar('hierba',1786,456,2.21)}
  </g>`;
}

export function pinoFiesta(x,y,k) {
  const a=azar(173);
  return en(x,y,k,sombra(42)+caja(-7,-26,14,26,'#875136')
    +repetir(4,i=>en(0,-119+i*29,1+i*.25,
      mancha('M0-25q-10 24-32 38Q0 23 32 13Q10 0 0-25Z','#0d5149')
      +mancha('M0-25q-10 24-32 38l17-4 4 4 8-2 2 4 17-4 10 1Q7-6 0-25','#217454')
      +mancha('M-9-10l-6 11-11 5 11-2 2 2 3-7 8-14Z','#3b9b66')
      +guirnalda(-22,4,44,7,6)
      +repetir(4,j=>punto(-14+10*j,a(14)-7,2.95,['#fb5c49','#ffca53','#b8ebea'][(j+i)%3]))))
    +punto(0,-141,35,tono('oro'))+estrella(0,-141,1.4)
    +repetir(5,i=>en(-41+i*17,0,1,caja(0,-13,16,13,i%2?'#eb5444':'#299f87',2)+caja(6,-13,4,13,'#ffce64'))));
}

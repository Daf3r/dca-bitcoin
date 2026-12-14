// La montaña del paseo no tiene cotas ni marcas del libro. El río baja
// del collado, bordea el bosque y pasa por debajo del puente.
import {azar,base,caja,en,farol,mancha,repetir,tono,trazo,usar} from './piezas-lente.js';

export function horizonte(p) {
  const a=azar(791);
  const serranias=[p.sierra,p.montes,p.ladera,p.pinos].map((c,j)=>{
    const altura=x=>Math.round(153+j*39-27*Math.cos(.006*x+j*8)-24*Math.sin(x*.014-j*2)-a(14));
    const perfil=Array.from({length:56},(_,i)=>[i*52-60,altura(i*52)]);
    const perfilD=perfil.map(([x,y])=>`${x} ${y}`).join(' ');
    const picos=perfil.slice(1,-1).map(([x,y],i)=>{
      if(y>perfil[i][1]||y>perfil[i+2][1])return '';
      return `M${x} ${y}L${perfil[i].join(' ')}l-61 68 79-51-8 16Z`;
    }).join('');
    return mancha(`M${perfilD}V415H-60Z`,c)
      +mancha(picos,p.nube,`opacity="${.2-j*.04}"`);
  }).join('');
  let coniferas='';
  for (let i=0;i<202;i++){
    const x=i*13+a(9),h=13+a(24);
    coniferas+=`M${x} ${Math.round(257+Math.cos(x/105)*11)}l-11 -${h} -10 ${h}Z`;
  }
  return serranias+mancha(coniferas,p.pinos)
    +trazo(repetir(96,()=>`M${a(2620)} ${140+a(112)}q-14 3 ${-18-a(24)} 1`),p.nube,1.25,'opacity=".26"')
    +mancha('M-20 274q270-86 600-36Q901 258 1034 233Q1196 195 1472 250T1922 211Q2180 148 2670 224V460H-20Z',p.bosque)
    +mancha('M-10 301Q172 248 350 273L700 237Q808 229 927 259Q1090 201 1347 249Q1596 277 1853 252T2654 243V475H-10Z',tono('pasto'));
}
function observatorio(p) {
  const arco=mancha('M-39-26a39 39 0 0 1 78 0Z',p.muro)+mancha('M-1-65q40 0 40 39H11Q16-55-1-65Z',p.montes);
  return `<g id="lv-observatorio">
    ${base(0,-1,65,10,tono('suelo'))}
    ${caja(-41,-28,82,28,p.muroSombra,3)}${caja(-41,-30,58,30,p.muro,2)}${arco}
    ${trazo('M-29-27q1-36 28-38m-7 38q1-31 8-38',p.muroSombra,2.4)}
    ${trazo('M-43-28H43',p.sombra,6)}
    ${repetir(4,i=>usar('ventana',i*18-28,-7,.43))}
    ${en(3,-51,1,`<g transform="rotate(-39)">${caja(-9,-6,51,12,'#213a53',4)+caja(18,-5,23,10,tono('laton'))+caja(38,-9,10,18,p.sombra,2)+caja(46,-7,3,14,'#b2ebec',1)}</g>`)}
    ${farol(-54,7,.49)}
  </g>`;
}
export function sierra(p,s) {
  const d='M-14 352L126 212 160 204 205 154 237 144 254 151 309 100 338 110 370 67 420 18 461 91 487 109 513 160 538 152 582 206 620 196 706 253 782 342Z';
  let riscos='';
  const a=azar(188);
  for(let i=0;i<54;i++) {
    const x=241+a(301),y=Math.round(172+Math.abs(418-x)*.56)+a(37),h=10+a(43),w=8+a(19);
    riscos+=`M${x} ${y}l-${w} ${h} ${w+8} -${h+5}Z`;
  }
  const vertientes=trazo('M346 161l-22 28-24 48m88-84-23 39 26-21-18 34m35-34-10 38 27-31-6 30m50-67 14 43 24 11 11 18-7 13M207 191l-29 20-15 20m103-50-35 44m-32-4-6 12',p.montes,4,'opacity=".76"')
    +trazo('M337 110l-29 37m74-61-27 32m-31 66-18 37m-36-33-18 30m155-59 18-10-12 15 23-19m18-13 17 40m27 9 3 25m-144-6-12 11m-2 7-4 10',p.cielo,1.55,'opacity=".55"');
  const camino='M109 407Q216 372 353 380C505 386 541 343 474 326S253 333 270 286Q278 263 326 261';
  return `<g id="lv-pico">
    ${mancha(d,tono('roca'))}
    ${mancha('M-14 352L126 212 160 204 205 154 237 144 254 151 309 100 338 110 370 67 420 18 373 130 344 148 288 241 226 249 182 290Z',p.montes)}
    ${mancha('M420 18L462 92 483 106 515 179 486 151 516 218 551 194 603 272 481 252 443 164 405 211 429 110Z',p.pinos)}
    ${mancha('M403 82L342 194 329 209 361 203 452 133 414 158 453 103 430 110Z',p.ladera)}
    ${mancha('M280 128l29-28 29 10 32-43 50-49 41 73 26 18 26 51-47-45 4 19-33-28-3-24-8 42-34 22 15-38-29 19-1-15-30 23 8-15-30 22-14-20Z',tono('nieve'))}
    ${mancha('M420 18l41 73 26 18 26 51-48-46 5 20-33-28-4-24-8 42-33 22 25-57-10-4 11-20-11 10Z',s.noche?'#6591c8':'#89b2d4')}
    ${mancha('M338 110l32-43 50-49-38 66 5-15-23 29 2-10ZM252 208l47-60-23 43 19-17-14 34Zm-93-4 46-50 32-10-31 24-6 15Z',p.nieve,'opacity=".65"')}
    ${vertientes}
    ${mancha(riscos,p.cielo,'opacity=".25"')}
    ${mancha('M-6 326L95 233 186 242 342 346 234 363 20 344ZM387 322L533 223 647 228 805 310 682 355Z',p.bosque)}
    ${repetir(24,i=>usar('pino',550+8*i,259+Math.floor(i*1.9),(.36+a(29)*.01).toFixed(2)))}
    ${mancha('M-10 292Q107 225 288 258L534 304Q671 263 805 337L775 464H0Z',tono('pasto'))}
    ${trazo(repetir(105,()=>`M${a(480)+160} ${a(75)+302}l3 -3`),p.nube,1.85,'opacity=".4"')}
    ${trazo(camino,p.bosque,16)}${trazo(camino,p.camino,13)}${trazo(camino,'#ffdf87',3,'stroke-dasharray="7 16"')}
    ${s.epoca===2026?en(321,264,.85,observatorio(p))+farol(428,310,.75)+farol(480,368,.74):usar('pino',352,257,1.24)}
    ${repetir(15,i=>usar('pino',18+i*15,305+a(85),(.64+a(89)/100).toFixed(2)))}
    ${repetir(11,i=>usar('pino',562+i*14,362+a(29),(1.15+a(96)/100).toFixed(2)))}
    ${usar('hierba',369,283,.84)+usar('hierba',406,299,.95)+usar('hierba',213,384,1.62)}
  </g>`;
}

export function rio(p,s) {
  const agua='M942 246Q870 250 890 263C900 273 1095 260 1062 278S840 291 824 339Q806 375 894 401L807 467H1280Q1116 394 973 372C868 350 1028 319 1089 298Q1171 266 991 259L950 246Z';
  const remansos='M908 264l54 3-28 2m161 8-27 8h-39m-15 10-34 2-54 9m-71 27 12-2m64 18h-52m97 21-49-4m-21 26 28 3m108 7h39m-145 7 81-5-34 8m41 6 71 3-111 11m-62-2 34 4m79 7 67-6 32 6';
  const a=azar(614);
  let lineas='';
  for (let i=0;i<51;i++)lineas+=`M${880+a(230)} ${309+a(148)}h${7+a(35)}`;
  const paso=s.epoca!==1976;
  return `<g id="lv-cauce">
    ${repetir(13,i=>usar('ceiba',625+i*25,250+a(31),(.31+a(22)/100).toFixed(2)))}
    ${repetir(8,i=>usar('ceiba',1070+i*22,246+a(16),(.24+a(34)/100).toFixed(2)))}
    ${mancha('M700 333Q813 266 899 292L1109 364Q1241 309 1402 330L1193 425 743 447Z',p.pasto)}
    ${trazo(agua,p.bosque,7)}
    ${mancha(agua,tono('agua'))}
    <clipPath id="lv-ribera">${mancha(agua,'#fff')}</clipPath>
    <g clip-path="url(#lv-ribera)">
      ${mancha('M892 259l163 6-111 9 52 3-79 33 36 4 19 100-64-46 33 71-79-73 24 133-90-54L756 250Z',p.fondo,'opacity=".49"')}
      ${mancha('M972 323l59 74-34-19 140 74-62-129Z',p.rio,'opacity=".3"')}
      <g class="lv-agua">
        ${trazo(lineas,p.rio,1.75,'opacity=".57"')}
        ${trazo(remansos,p.astro,2,'opacity=".83"')}
      </g>
      ${base(1025,430,118,38,tono('tul'))}
    </g>
    ${trazo('M721 341L786 315M1140 311l142 22',p.camino,14)}
    ${mancha('M756 333L855 302l-8 28-35 24-44 1ZM1157 312l-78-12-13 38 89 16Z',p.monte)}
    ${paso?mancha('M774 313Q948 277 1141 307l-5 43-65-6Q1060 308 1014 341l1 10-26 1C989 286 876 291 893 356l-59 2 3-14q-17-22-49 5Z',p.pinos)
    +trazo('M882 354C872 286 998 281 999 352',p.montes,12)
    +trazo('M882 354C872 286 998 281 999 352',p.ladera,11,'stroke-dasharray="14 2"'):trazo('M835 306v54m204-63v56m44-51v36','#75442d',9)}
    ${trazo('M782 315Q955 275 1142 307',p.sombra,12)}
    ${trazo('M780 312Q957 272 1142 304',p.muroSol,6)}
    ${trazo('M779 295Q957 255 1143 287','#763d33',4)}
    ${trazo(repetir(17,i=>`M${790+i*21} ${Math.round(295-86*i/17+72*(i/17)**2)}v14`),'#995139',5)}
    ${paso?base(913,358,68,9,tono('suelo'))+usar('piedra',878,356,.61)+usar('piedra',997,352,.67)+usar('hierba',1028,353,.68)+trazo('M876 359h38m71-3h24',p.rio,1.55):''}
    ${paso?farol(818,306,.72)+farol(1076,297,.72):''}
    ${usar('ceiba',1172,335,1.21)+usar('cipres',775,327,1.14)+usar('ceiba',718,350,1.15)}
    ${usar('piedra',846,366,1)+usar('piedra',869,377,.58)+usar('piedra',1083,390,1.01)+usar('piedra',1129,410,1.62)}
    ${usar('hierba',812,372,1.2)+usar('hierba',1157,420,1.54)}
  </g>`;
}

export function orilla(p) {
  const a=azar(253);
  return `<g id="lv-borde">
    ${mancha('M0 382Q167 329 306 420T617 394Q765 431 879 446L924 462H0ZM1102 470Q1230 382 1464 435L1505 467ZM1688 465Q1863 383 2029 441T2386 418Q2558 361 2629 404V470Z',p.bosque)}
    ${repetir(46,i=>{
      const x=(i*173+15)%2620;
      if(x>869&&x<1140)return '';
      return usar('hierba',x,438+a(54),(1+a(17)/10).toFixed(1));
    })}
    ${[22,103,613,695,1203,1824,2534,2606].map((x,i)=>usar(i===5?'cipres':'pino',x,475,(1.33+i%3*.28).toFixed(2))).join('')}
  </g>`;
}

// Grabados comunes al negativo del valle y las postales. Las tintas de
// las figuras están en el SVG para poder llevárselas sin hojas externas.
export const repetir=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
export const en=(x,y,k,d)=>`<g transform="translate(${x} ${y}) scale(${k})">${d}</g>`;
export const usar=(pieza,x,y,k=1)=>`<use href="#lv-${pieza}" transform="translate(${x} ${y}) scale(${k})"/>`;
export const trazo=(d,c,w=1,extra='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
export const mancha=(d,c,extra='')=>`<path d="${d}" fill="${c}" ${extra}/>`;
export const punto=(x,y,r,c,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${extra}/>`;
export const base=(x,y,rx,ry,c,extra='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${extra}/>`;
export const caja=(x,y,w,h,c,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${rx}"/>`;
export const tono=id=>`url(#lv-${id})`;
export const estrella=(x,y,k)=>en(x,y,k,'<path fill="#ffefa0" d="M0-11Q.6-1 9 0Q.8 1 0 11Q-.6 1-9 0Q-.5-1 0-11"/>');
export function azar(semilla) {
  let n=semilla;
  return max=>{n=(n*48271)%2147483647;return Math.floor(max*n/2147483647);};
}
export const degradado=(id,colores,x=0,y=1)=>`<linearGradient id="lv-${id}" x1="0" y1="0" x2="${x}" y2="${y}">${colores.map((c,i)=>`<stop offset="${i/(colores.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
export const halo=(id,c,alfa)=>`<radialGradient id="lv-${id}"><stop stop-color="${c}" stop-opacity="${alfa}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
export const farol=(x,y,k=1)=>usar('farol',x,y,k);

const tintas={
  dia:['#4bb3c7','#a2e3df','#ffefb9','#77babb','#5199a1','#367e85','#245c67','#22615c','#90ba59','#52945a','#2e796e','#98dcd4','#319da1','#34677e','#fffcda'],
  alba:['#605c9e','#f19395','#ffe1a1','#b284a3','#8a7f98','#5c7592','#37577a','#285762','#c4ac5a','#7a8754','#36645f','#ffdc8b','#b97e83','#315578','#fff1c7'],
  ocaso:['#3b5995','#cd7797','#ffbd71','#bb6a79','#955b75','#615572','#453e67','#32365b','#d09152','#876b4b','#345962','#ffd07b','#c9656b','#384d77','#ffea99'],
  noche:['#101a42','#2c4581','#8c92bd','#57639b','#414a7c','#253e67','#152b54','#0e2943','#416779','#2c5265','#183957','#70aac3','#376691','#17375c','#fff9d9'],
  agua:['#264568','#607c99','#a7bfbe','#819eaa','#5a8595','#446c83','#345469','#20485a','#799167','#547763','#2b6361','#a6c6ce','#597e8a','#2c546b','#e0ede2'],
};
export function pigmentos(s) {
  const [cenit,cielo,nube,sierra,montes,ladera,pinos,bosque,prado,pasto,monte,rio,agua,fondo,astro]=tintas[s.lluvia&&!s.noche?'agua':s.luz];
  return {cenit,cielo,nube,sierra,montes,ladera,pinos,bosque,prado,pasto,monte,rio,agua,fondo,astro,
    sombra:s.noche?'#091831':'#1f3f49',luz:s.noche||s.luz==='ocaso'?'#ffcf73':'#fff0af',
    ventana:s.noche||s.luz==='ocaso'?'#ffca65':'#254357',
    teja:s.noche?'#69526b':'#b35136',tejaLuz:s.noche?'#aa6d67':'#ec864c',
    muro:s.noche?'#c6b7b2':'#fff1c9',muroSol:s.noche?'#f1d092':'#ffda96',
    muroSombra:s.noche?'#706880':'#cd9274',camino:s.noche?'#796c79':'#d6a267',
    claro:s.noche?'#243e61':'#367373',nieve:s.noche?'#a7c6e6':'#fffce8'};
}
function pino(p) {
  return `<g id="lv-pino">
    <path fill="${p.sombra}" d="M-2 0l1-65 2 8 2 57"/>
    <path fill="${p.bosque}" d="M0-96L-12-66l6-1-12 21 7-1-15 24 9-2-13 14Q0-6 29-12L16-25l9 1-15-24 6 2L6-66l5 2Z"/>
    <path fill="${p.monte}" d="M0-96l1 16-6 11 5-2-7 17 8-5-10 17 5-1-7 16 6-2-9 15-16 3 13-14-9 2 15-24-7 1 12-21-6 1Z"/>
    <path d="M-10-68L-1-91M-16-48l9-13M-23-25l14-19m-17 31 9-8" stroke="${p.prado}" stroke-width="1.6" fill="none" opacity=".6"/>
  </g>`;
}
function cipres(p) {
  return `<g id="lv-cipres">
    ${base(0,-3,19,5,tono('suelo'))+trazo('M0 0v-102','#774639',6)}
    ${mancha('M0-126Q42-11-1-11Q-37-13 0-126Z',p.bosque)}
    ${mancha('M0-126Q20-35-9-18Q-28-45 0-126Z',p.monte)}
    ${trazo('M-3-105l-5 26m2 8 3-10m-8 22 1-12M-13-46v-5M-8-50l2-12M-7-36v5',p.prado,3,'opacity=".7"')}
  </g>`;
}
function copa(p) {
  const a=azar(439),motas=[p.prado,p.pasto,p.monte,p.bosque];
  let cuerpo='';
  for(const [j,c] of motas.entries()) {
    let d='';
    for(let i=0;i<23;i++){
      const x=a(71)-38+j*2,y=a(36)-119+j*9+Math.floor(x*x/66),z=6+a(13);
      d+=`M${x-z} ${y}a${z} ${z} 0 1 1 ${2*z} 0a${z} ${z} 0 1 1 ${-2*z} 0`;
    }
    cuerpo=mancha(d,c)+cuerpo;
  }
  return `<g id="lv-ceiba">
    ${base(0,-80,52,35,p.bosque)}
    ${mancha('M-28 1Q-6-3-8-24L-11-50-36-76-29-73-6-56-6-89 1-75 2-50 34-78 19-56 5-38 11-12 23-1 5-4 4 2Z','#764841')}
    ${mancha('M-7-47l-1 28-7 15 9-5 5-29 4 16-2-22 11-10-14 7-3-27-3 19-18-12Z','#a76443')}
    ${mancha('M-34-76l23 17 5 9-5-3Zm27 44-3 22 5-9Z','#e7a15f')}
    ${cuerpo}
    ${trazo(repetir(35,()=>`M${a(60)-39} ${a(26)-113}l${1+a(5)} -2`),'#fff3ae',2.7,'opacity=".46"')}
  </g>`;
}
export function definiciones(s,p) {
  const a=azar(47);
  const madera=s.noche?'#633e48':'#95553a';
  return `<defs>
    ${degradado('cielo',[p.cenit,p.cielo,p.nube])}
    <radialGradient id="lv-mejilla" cx=".39" cy=".25" r=".76">
      <stop stop-color="#fffce4" stop-opacity=".65"/>
      <stop offset=".65" stop-color="#fff4c3" stop-opacity="0"/>
      <stop offset="1" stop-color="#e79472" stop-opacity=".33"/>
    </radialGradient>
    ${degradado('pasto',[p.prado,p.pasto,p.monte])}
    ${degradado('agua',[p.rio,p.agua,p.fondo])}
    ${degradado('roca',[p.ladera,p.pinos,p.bosque])}
    ${degradado('nieve',[p.nieve,s.noche?'#688acb':'#b1d4e9'])}
    ${degradado('tejas',[p.tejaLuz,p.teja,'#75384a'],.15,1)}
    ${degradado('muro',[p.muro,p.muroSol,p.muroSombra],.25,1)}
    ${degradado('calle',[p.camino,s.noche?'#404c65':'#e9c27f'])}
    ${degradado('laton',['#995233','#ffca66','#ffed9c','#ba7141'],1,.25)}
    ${halo('oro','#ffac47',.82)}${halo('sol',p.astro,.7)}
    ${halo('suelo',p.sombra,.72)}${halo('tul','#fff3cd',.42)}
    ${pino(p)}${cipres(p)}${copa(p)}
    <g id="lv-farol">
      ${base(0,-1,15,4,tono('suelo'))}
      ${mancha('M-6 0l1-7 3-2v-48h4v48l3 2 1 7Z',p.sombra)}
      ${mancha('M-8-70H8L5-54H-5Z',p.sombra)}
      ${mancha('M-9-69l7-6 2-6 2 6 7 6Z',madera)}
      ${trazo('M-10-69H9M-4-50H4M-4-9H4','#ffbd64',1.6)}
      ${mancha('M-6-67H6L4-57H-4Z',p.luz)}
      ${s.luz==='dia'?'':punto(0,-62,36,tono('oro'))+punto(0,-62,3,'#fff6c1')}
    </g>
    <g id="lv-hierba">
      ${mancha('M-26 0l-7-8 14 5-5-14 10 13-2-7 9 7 6-17 3 13 10-9-5 12 12-7-5 9 12-3-5 6Z',p.monte)}
      ${trazo('M-6-2l-2-6M4-4l3-5m7 6 5-4',p.prado,2.4)}
      ${repetir(8,i=>punto(a(42)-23,-4-a(16),1+a(2),['#ffc05a','#f08362','#fff1bb'][i%3]))}
    </g>
    <g id="lv-piedra">
      ${mancha('M-25-3l8-14 13-7 18 4 10 11-4 8-26 3Z',p.pinos)}
      ${mancha('M-25-3l8-14 13-7 18 4-5 5-17 4-5 6Z',p.montes)}
      ${mancha('M-17-17l13-7 18 4-20 1-5 3Z',p.nube)}
    </g>
    <g id="lv-ventana">
      ${caja(-12,-36,24,36,p.muroSombra,3)}${caja(-10,-34,20,32,p.sombra,2)}
      ${caja(-8,-32,16,28,p.ventana,2)}${trazo('M-8-20H8M0-32V-4',p.sombra,2)}
      ${caja(-14,-3,28,4,madera,1)}${s.noche?punto(0,-17,28,tono('oro')):''}
    </g>
    <g id="lv-balcon">
      ${caja(-19,-6,38,6,madera,1)}
      ${trazo('M-17-4l-2-11 7 4 2-8 6 10 5-8 4 8 10-7-2 11',p.monte,4)}
      ${repetir(7,i=>punto(-15+i*5,-8-a(8),2.7,['#fff7bc','#fb7861','#ffb523'][i%3]))}
    </g>
    <pattern id="lv-teja" patternUnits="userSpaceOnUse" width="10" height="6" patternTransform="skewX(-16)">
      ${trazo('M0 5Q2 7 5 4T10 5M1 0L0 5','#622d38',1.4,'opacity=".48"')}
      ${trazo('M3 1L2 4','#ffb773',1.8,'opacity=".5"')}
    </pattern>
    <pattern id="lv-guijarros" width="83" height="29" patternUnits="userSpaceOnUse">
      ${trazo('M1 7h13m6-1h24m15 1h18M12 18h19m8-2h7m7 2h28',p.sombra,4,'opacity=".26"')}
      ${trazo('M1 9h11m11-1h19m12 12h8M18 20h13m9-2h4',p.nube,2,'opacity=".54"')}
    </pattern>
  </defs>`;
}

export function guirnalda(x,y,ancho,n=9,caida=16) {
  return en(x,y,1,trazo(`M0 0q${ancho/2} ${caida*2} ${ancho} 0`,'#564441',1.8)
    + repetir(n,i=>{
      const t=(i+.5)/n,h=caida*4*t*(1-t)+3;
      return punto(Math.round(ancho*t),Math.round(h),2.3,['#ffe485','#ef805d','#a1f2c8'][i%3]);
    }));
}

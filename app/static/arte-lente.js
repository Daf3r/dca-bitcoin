import {FIGURAS_CIELO} from './arte.js';
import {azar,base,caja,en,estrella,mancha,punto,repetir,tono,trazo,definiciones,pigmentos} from './piezas-lente.js';
import {horizonte,sierra,rio,orilla} from './arte-monte.js';
import {plaza,pinoFiesta} from './arte-calle.js';
import {viajeros as excursion} from './arte-familia.js';
import {mostrarFauna,vecinos} from './habitantes-lente.js';

// Cada plano se puede reencuadrar de forma independiente sin recrear los
// dibujos. El cielo y los fenómenos siguen al espectador en su recorrido.
export function constelacion(id,x,y,escala,unir=false) {
  const pts=FIGURAS_CIELO[id];
  if(!pts)return '';
  const estrellas=(unir&&id==='orion'?pts.slice(0,10):pts).map(([a,b,k])=>[Math.round(x+a*escala),Math.round(y+b*escala),k]);
  const unirPuntos=curso=>'M'+curso.map(i=>estrellas[i].slice(0,2).join(' ')).join(' ');
  const trazos=id==='orion'?[[0,2,1,5,4,3,0],[3,8],[5,9],[4,6,7]]:[[3,0,1,2,4,5,6,7,8,9,10,11,12,13,14,15]];
  return `<g class="lv-astro">
    ${unir?trazo(trazos.map(unirPuntos).join(''),'#86e2f7',1.55,'opacity=".65" stroke-dasharray="5 4"'):''}
    ${estrellas.map(([a,b,k],i)=>punto(a,b,k*(unir?12:6),tono('sol'))+punto(a,b,k*(unir?2.8:1.62),i===5&&id==='alacran'?'#ff9871':'#fff6c8')).join('')}
  </g>`;
}
function cielo(s,p,w) {
  const a=azar(587), x=w*.76,y=s.luz==='ocaso'?136:79;
  const estrellas=repetir(75,()=>`M${a(1090)} ${a(190)}h.1`);
  const difusa=`<g class="lv-celaje">
    ${repetir(6,i=>en(-30+191*i,78+a(80),.64+a(90)/100,mancha('M-70 0q15-15 31-11 2-25 32-22 17-20 45-5 12 6 12 17 16-3 23 7Q106-16 127 0Z',p.nube,`opacity="${s.noche?.09:.44}"`)))}
  </g>`;
  const luminaria=s.noche?
    en(x,y,1,punto(0,0,25,s.eclipse?'#d46f55':p.astro)
      +mancha('M-15-17q0 15 10 17 0 14 17 9l-5 10-14-2-9-9L-21 0Z',s.eclipse?'#9b414d':'#c2cce6','opacity=".62"')
      +punto(9,-8,5,'#a2a3cd','opacity=".35"')+punto(13,2,3,'#a2a3cd','opacity=".35"'))
    :punto(x,y,35,p.astro);
  return caja(-4,-5,1110,298,tono('cielo'))+(s.noche?
    trazo(estrellas,'#ffefcc',2.1,'opacity=".8"')
      +constelacion(s.figura,w*.39,75,81)
      +(s.meteoros?estelas(w):''):'')
    +(s.tormenta?'':punto(x,y,138,tono('sol'))+luminaria)
    +difusa+(s.arcos?arcoiris(w,s.arcos):'');
}

export function estelas(w) {
  return repetir(4,i=>en(w*(.18+.23*i),20+(i*31)%70,.89,
    `<g class="lv-fugaz lv-fugaz-${i}">${mancha('M0 0l60-34-59 37Z','#ffefc9')+estrella(0,1,.54)}</g>`));
}
function arcoiris(w,veces) {
  const r=w*.44;
  return `<g class="lv-arco">${repetir(veces,j=>en(w/2,292,1,
    repetir(7,i=>{
      const rx=r-i*6+j*63, ry=226-i*6+j*54;
      return trazo(`M-${rx} 0a${rx} ${ry} 0 0 1 ${rx*2} 0`,['#f67a78','#ffb757','#fff896','#7adba1','#58ddeb','#838bdb','#b074df'][i],6.3,`opacity="${j?.23:.64}"`);
    })))}</g>`;
}
function tiempo(s,p) {
  const a=azar(91);
  let cielo='';
  if(s.lluvia||s.niebla) {
    cielo=`<g class="lv-bruma">${repetir(4,i=>base(i*318,200+a(80),368,58,tono('tul')))}</g>`;
  }
  if(s.lluvia) {
    const rayas=repetir(s.tormenta?262:130,()=>`M${a(1240)-65} ${a(600)-112}l-5 14`);
    cielo+=`<g class="lv-lluvia">${trazo(rayas,p.nieve,1.45,'opacity=".45"')}</g>`;
  }
  return cielo;
}
function reflejos(p) {
  return [344,802,1176,1466,1635,2167].map((x,i)=>en(x,389+i%3*15,.96,base(0,0,61,6,p.agua,'opacity=".62"')+trazo('M-24-4h27m5 2h10m-19 4h29',p.astro,1.7,'class="lv-agua"'))).join('');
}

export function panorama(s,{ancho=800,paso,taller='',viajeros=excursion(s),fiesta='',origen=0,lento=false}={}) {
  const p=pigmentos(s);
  // El mismo prefijo se usa una sola vez en el documento. Las postales
  // se serializan directamente y no se insertan bajo el SVG del libro.
  return `${definiciones(s,p)}
    ${caja(-1,-1,1092,462,p.bosque)}
    <g id="lv-firmamento">${cielo(s,p,ancho)}</g>
    <g id="lv-planos"${origen?` transform="translate(${-origen} 0)"`:''}>
      ${lento?'<g class="lv-panoramica">':''}
      ${horizonte(p)}
      ${sierra(p,s)}${rio(p,s)}${plaza(p,s)}
      ${s.charcos?reflejos(p):''}
      ${mostrarFauna(s)}
      ${s.navidad?pinoFiesta(1631,332,.88):''}
      <g id="lv-de-calle">${vecinos(s,paso)}</g>
      ${taller}${viajeros}${fiesta}
      ${orilla(p)}
      ${lento?'</g>':''}
    </g>
    ${tiempo(s,p)}`;
}

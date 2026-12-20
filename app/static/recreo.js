// El paseo y el valle consultan el mismo calendario. Los cuatro actos
// comparten un reloj pausado al salir de la pantalla. La escena al abrir
// cambia con el minuto local para que también la vea quien entra de paso.
import {partitura} from './taller-calle.js';
import {agendaOsa,capitulo,elegirCapa} from './familia-lente.js';

const limitar=(x,a,b)=>Math.max(a,Math.min(b,x));
const dentro=t=>limitar(t,0,1);
const suave=t=>{const p=dentro(t);return p*p*(3-2*p);};
const tramo=(t,a,b)=>suave((t-a)/(b-a));

export function temporada(p,prenda,eclipse=false){
  const {fecha:dia,hora,navidad,noche,mojado:lluvia,tormenta}=p;
  const s={dia,hora,navidad,noche,lluvia,tormenta,mes:Number(dia.slice(5,7))};
  const actividad=agendaOsa(s).id;
  const episodio=capitulo(dia);
  const silencio=hora<5.5||hora>=21;
  const fiesta=['posada','tamales','iglesia','doce','regalos','patrias'].includes(p.motivo);
  // No perder la cuenta de medianoche ni cortar el cortejo de una casa.
  const continuo=p.motivo==='posada'||p.motivo==='doce'&&(hora<1||hora>=23+40/60);
  const taller=partitura(p,eclipse);
  const relevo=Math.floor(hora*60+.00001)%5;
  // La mesa, los encargos y las posadas siempre llegan a su destino.
  // Un minuto especial abre con la familia o con el capítulo de hoy.
  const desde=fiesta?0:relevo===2&&taller?(silencio?86:102):relevo===3?64:relevo===4&&!silencio?84:3.55;
  return {actividad,episodio,taller,continuo,capa:elegirCapa(s,prenda),silencio,desde,
    velocidad:p.motivo==='ronda'?.57:lluvia?1.22:1};
}
export function recreo(plan,tiempo){
  if(plan.continuo)return {escena:'calle',t:(tiempo*plan.velocidad+plan.desde)%62,luz:1};
  const inicio=plan.silencio?82:98;
  const duracion=plan.taller?inicio+18:inicio;
  const t=(tiempo*plan.velocidad+plan.desde)%duracion;
  if(t>=inicio)return {escena:'taller',t:t-inicio,luz:suave(t-inicio)*suave(duracion-t)};
  if(t<62)return {escena:'calle',t,luz:1};
  if(t<82)return {escena:'familia',t:t-62,luz:suave(t-62)*suave(82-t)};
  return {escena:'cuento',t:t-82,luz:suave(t-82)*suave(98-t)};
}

// El agua limita el patio por la izquierda. El sendero limita el paso
// por la derecha. Se busca un claro entre las caras del coro y la mesa.
export function patio({calle,fijos}){
  const {centro:c,W,H,yg:y,u,fuente,limites}=calle;
  const iz=(fuente?fuente[0]+10.2*fuente[2]:Math.max(0,limites[0]))+3.9*u;
  const der=Math.min(W,limites[1])-4.2*u;
  const k=Math.min(u*1.11,(der-iz)/25);
  const suelo=Math.min(y+8.45*u,H-1.53*u);
  const a=iz+10.9*k,b=der-10.9*k;
  let peso=Infinity,x=limitar(c+4*u,a,b);
  for(let px=a;px<=b;px+=.51*u){
    const carga=Math.abs(px-c-3*u)/u*.29+fijos.reduce((s,v)=>{
      const dist=Math.min(Math.abs(v.x-(px-5.9*k)),Math.abs(v.x-(px+5.9*k)))/u;
      return s+Math.max(0,6-dist)*Math.max(.15,1-(suelo-v.y)/u*.092);
    },0);
    if(carga<peso){x=px;peso=carga;}
  }
  return {x,iz,der,y:suelo,k,u,fuente,H,lago:calle.lago,borde:y+(calle.fondo??15.6*u)};
}

// En el recreo la familia camina por la fila de adoquines más cercana.
// El último escalón se queda libre. Cuando hay menos fondo (p. ej. en
// tableta), el tamaño de la gorra lo limita la puerta de la escuela.
export function primerPlano(base){
  const {H,u,borde}=base;
  // La mesa del cuento y los saltos de las ráfagas usan la misma fila.
  // Dejamos hueco a las gorras y a la sombra del banco de trabajo.
  if(Number.isFinite(borde)&&borde-base.y>9*u){
    return {...base,y:borde-2.17*u,k:Math.min(base.k,1.04*u)};
  }
  const y=Math.min(base.y+5.5*u,H-2.6*u);
  const k=Math.min(base.k,Math.max(.78*u,(y-base.y+8.45*u)/11.9));
  return {...base,y,k};
}

// Delantal, mochila y cámara tienen su propio sitio, con los pies
// en el adoquín. Cada gesto recibe una respuesta algo más tarde.
export function elenco(id,base,t){
  const {x,y,k,u,iz,der}=base;
  const tipo=id==='futbol'||id==='siesta'||id==='comal'||id==='nieve'?'chico':id==='chocolate'?'grande':'mameluco';
  function oso(tipo,rol,dx,dy,lado,anda,gesto='',luz=1){
    const escala=[1.09,.85,.945,.995][rol];
    return {tipo,rol,k:k/u*escala,lado,gesto,marcha:!!anda,
      fase:2*Math.PI*(t*(anda?1.47:.64)+rol*.235),
      luz,x:limitar(x+dx*k,iz,der),y:y+dy*k};
  }
  if(id==='paseo'){
    const ancho=Math.min(8.64,(der-iz)/k/3.2);
    const d=(der-iz)/k-ancho*3;
    const q=tramo(t,0,7)+tramo(t,12,19);
    const paso=(iz-x)/k+q*d*.5;
    return ['guia','grande','mameluco','chico'].map((nombre,i)=>{
      const guia=i===0,rol=guia?0:4-i;
      const saluda=t>7.2+.4*i&&t<10.14+.44*i;
      return oso(nombre,rol,paso+(3-i)*ancho,i%2?-.81:-.07,
        guia&&t>7&&t<11.8?-1:1,t<7||t>12&&t<19,saluda?'saludo':'');
    });
  }
  const pie=tramo(t,1,3)-tramo(t,16,19);
  const camina=t>1&&t<3||t>16&&t<19;
  const ancho=id==='futbol'?8.8:id==='siesta'?4.4:6.28;
  const giro=id==='nieve'?tramo(t,6,9)-tramo(t,11,14):0;
  const otro=id==='mapa'?'grande':tipo;
  const segundo=otro==='chico'?1:otro==='mameluco'?2:3;
  return [
    oso('guia',0,-ancho-(1-pie)*2+giro*1.68,0,1,camina||giro>0&&giro<1,t>12&&t<14?'saludo':''),
    oso(otro,segundo,ancho+(1-pie)*1.88,-.46,-1,camina,t>13.1&&t<15.9?'saludo':''),
  ];
}

// En la orilla grande ya hay un pescador a la izquierda del muelle.
// La pareja baja al primer plano, fuera de las ondas. La separación
// reserva sitio para la boya y el arco del pez en la zona central.
export function orilla(base,t){
  const {cx,cy,rx,ry,ancho}=base.lago;
  const {k,u,x,H}=base;
  const centro=cx+(ancho?.26*rx:0);
  const lado=Math.min(rx*(ancho?.285:.45),10.5*k);
  // Entre la línea de nado y las orejas del guía cabe la estela
  // de los patitos, aun si la familia pesca justo al pasar la fila.
  const agua=cy+ry*.5+3*Math.min(1.65,rx/77,ry/13);
  const suelo=Math.max(cy+ry+2.5*k,agua+11.3*k);
  return elenco('pesca',base,t).map((v,i)=>({...v,unidad:v.k*u,
    x:centro+lado*(i?1:-1)+(v.x-x)*.19,
    y:Math.min(H-2*k,suelo+1.43*k*tramo(t,0,3)),
  }));
}
export function lance(base,guia,t){
  const {cx,cy,rx,ry,ancho}=base.lago;
  const {k}=base;
  const inicio=guia.x+2.31*guia.unidad,mano=guia.y-2.76*guia.unidad;
  const x=cx+(ancho?.26:.02)*rx+1.19*k*Math.sin(t*1.2),y=cy+ry*.36+.3*k*Math.sin(t*2.9);
  const nado=(t%8)/8;
  const lanza=tramo(nado,.28,.47)-tramo(nado,.7,.92);
  const salto=Math.sin(Math.PI*tramo(nado,.41,.8));
  const punta=Math.max(inicio+guia.unidad*5.54,x+(inicio-x)*(.12+lanza*.26));
  const alto=Math.min(y-3.7*k,mano-k*(7.4+4.8*lanza));
  return {inicio,mano,x,y,nado,lanza,salto,punta,alto};
}

const detalles={
  molino:['rueda','agujeros','hojas','eje','brisa','velas','giro'],
  farol:['niebla','plano','tablas','vidrios','luz','comitiva','reflejo'],
  retrato:['pruebas','pluma','rama','tripode','espera','canto','torogoz'],
  barco:['mapa','pliegue','proa','ventanas','vela','remanso','viaje'],
};
const parejas={
  molino:[[2,0],[2,3],[0,2],[1,2],[2,1],[0,1,2,3],[2,1]],
  farol:[[0,1],[0,2],[2,0],[1,2],[3,1],[0,1,2,3],[1,0]],
  retrato:[[3,2],[1,3],[0,3],[2,3],[3,1],[0,1,2,3],[0,1,2,3]],
  barco:[[0,1],[1,2],[2,0],[3,2],[0,1],[0,1,2,3],[1,0]],
};
const reparto=['guia','chico','mameluco','grande'];
export function escenificar({pieza,i,fin}){
  return {pieza,dia:i,fin,detalle:detalles[pieza][i],pareja:parejas[pieza][i].map(n=>reparto[n])};
}

export function viajeDePapel({fuente,k},chico,t){
  const agua=tramo(t,5.6,7.66);
  const a=chico.x-2.33*k,b=chico.y-2.76*k;
  const x=fuente[0]+3.78*fuente[2]*Math.cos((t-7.66)*.81);
  const y=fuente[1]+.27*fuente[2]*Math.sin(t*2.47);
  return {x:a+agua*(x-a),y:b+agua*(y-b),k:k*.63*(1-.28*agua)};
}

export function enLaMesa(episodio,base,t){
  const {x,y,k,u}=base;
  const {pareja}=episodio;
  const grupo=pareja.length>2,inicio=tramo(t,0,3),salida=tramo(t,13,16);
  return pareja.map((tipo,i)=>{
    const lado=i<pareja.length/2?1:-1,rol=reparto.indexOf(tipo);
    const dx=(grupo?(i===0||i===3?11.78:5.04):6.35)+1.19*(1-inicio+salida);
    const escala=[1.08,.85,.95,1][rol];
    if(episodio.pieza==='barco'&&episodio.fin&&base.fuente){
      // El menor se acerca con el barco orientado hacia la pila. El guía
      // se queda un paso detrás para acompañarlo hasta la orilla.
      const parte=tramo(t,1.24,5.62),vuelve=tramo(t,12.12,16);
      const paso=parte-vuelve;
      const meta=base.fuente[0]+10.2*base.fuente[2]+(i===0?1.7:10.35)*k;
      const inicial=x-lado*6.35*k;
      return {tipo,rol,lado:vuelve>0?1:-1,gesto:i===1&&t>7&&t<10.5?'saludo':'',
        k:escala*k/u,unidad:escala*k,marcha:paso>0&&paso<1,luz:1,
        fase:2*Math.PI*(t*(paso>0&&paso<1?1.73:.65)+i*.39),
        x:inicial+(meta-inicial)*paso,y:y-i*1.36*k};
    }
    return {tipo,rol,lado,gesto:t>10.4+i*.32&&t<12.48+i*.32?'saludo':'',
      k:escala*k/u,unidad:escala*k,marcha:t<3||t>13,luz:1,
      fase:2*Math.PI*(t*(t<3||t>13?1.4:.54)+i*.39),
      x:limitar(x-lado*dx*k,base.iz,base.der),y:y-(grupo&&dx>10?1.25:0)*k};
  });
}

// 327 · Velocidad y sentido son públicos. La llegada de una cotización
// no interrumpe una entrega, una misa ni el abrazo de medianoche.
export function brisa(p,hoy,animo){
  if(p.tormenta||['posada','tamales','iglesia','doce','regalos','patrias'].includes(p.motivo)||
     /^(ss-|d-|vi-)/.test(p.turno))return 0;
  const semana=({fresco:-1,abrigo:-2,aire:1,plaza:2})[animo]??0;
  return hoy*semana>0&&Math.abs(semana)>Math.abs(hoy)?semana:hoy||semana;
}

// reloj marca solo segundos a la vista. La pausa se cuenta desde el
// final y se espera una transición natural para volver a salir.
export function programarBrisa(reloj,nivel,ahora,cambio){
  if(!nivel){reloj.acto=null;return null;}
  if(!reloj.acto&&cambio&&ahora>=(reloj.despues??0)){
    const duracion=nivel<0?12:14;
    reloj.acto={duracion,nivel,t:0,inicio:ahora,escena:nivel<0?'pan':'globo'};
    reloj.despues=ahora+duracion+120;
  }
  const a=reloj.acto;
  if(!a)return null;
  a.t=ahora-a.inicio;
  if(a.t>=a.duracion){reloj.acto=null;return null;}
  return a;
}

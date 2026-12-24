// 309 · Un mandado de una acera a otra y alguien que se detiene a saludar.
// Un solo reloj para la calle, la familia y la ráfaga. El precio, si se
// sigue en este aparato, solo aporta la dirección e intensidad del viento.
import {tallerCalle} from './movimiento.js';
import {describirCalle} from './calle-quieta.js';
import {telar,aguaDeLaPila,pasarRecado} from './arte-calle-viva.js';
import {escenaDiciembre,serieDeCasas,barcaDeDiciembre} from './diciembre.js';
import {relatoEnCalle} from './costumbres-calle.js';
import {hornada} from './pan-de-yema.js';
import {recreo,temporada,brisa,programarBrisa,patio,primerPlano} from './recreo.js';
import {prepararRecreo} from './arte-recreo.js';
const cap=(x,a,b)=>Math.max(a,Math.min(b,x));

const costumbre={
  'tp-mejenga':'partido','tp-cuentos':'cuento','tp-mangos':'cosecha',
  'tp-atolada':'comal','tp-charcos':'charcos','tp-lluvia':'lluvia',
  'vi-globos':'globos',misa:'iglesia',mercado:'mercado',desfile:'patrias',salida:'escuela',
};
export function programaCalle(dia,h,tiempo='despejado',turno='') {
  const md=dia.slice(5),escena=escenaDiciembre(dia,h),navidad=!!escena;
  const noche=h>=18.5||h<5.5;
  const mojado=['lluvia','aguacero','llovizna'].includes(tiempo);
  const relato=escena?.id??'',domingo=new Date(dia+'T12:00Z').getUTCDay()===0;
  const especial=relato==='nuevo'||relato==='abrazo'?'doce':
    relato==='posada'&&h>=17.5&&h<21?'posada':
    (md==='12-25'||md==='01-06')&&h>=7&&h<19?'regalos':
    md==='12-24'&&h>=11?relato==='misa'?'iglesia':'tamales':
    md==='12-31'&&h>=17.5?'doce':md==='09-15'&&h>=6&&h<18?'patrias':'';
  const motivo=especial||costumbre[turno]||(h<4.8||h>=22?'ronda':mojado?'lluvia':
    h<9||h>=10&&h<11&&!domingo?'horno':h<11.5?'mercado':h<14?'comal':h<17?domingo?'cometas':'escuela':h<18.6?'fresca':navidad?'faroles':'serenata');
  const puesto=({horno:'pan',mercado:'fruta',comal:'comal',escuela:'aula',fresca:'cafe',serenata:'cafe',
    lluvia:'cafe',posada:'farol',tamales:'tamales',patrias:'fruta',regalos:'tren',doce:'farol',faroles:'farol',
    cometas:'fruta',partido:'fruta',cuento:'aula',iglesia:'farol',globos:'fruta',charcos:'cafe',cosecha:'fruta'})[motivo]??'';
  const casa=escena?.casa??-1;
  const adorno=motivo!=='ronda'&&escena?.pieza||'';
  return {motivo,navidad,barca:barcaDeDiciembre(escena),noche,mojado,claro:h>=5.3&&h<17.7,puesto,adorno,casa,
    color:serieDeCasas[casa]?.color??'',piezas:escena?.piezas??0,relato,fecha:dia,hora:h,tormenta:tiempo==='aguacero',
    turno,aportes:escena?.aportes?.length??0};
}
const libretos={
  partido:['pelota','pelota','agua'],cuento:['libro','farol','cesta'],iglesia:['farol','musica','farol'],
  cosecha:['fruto','cesta','agua'],globos:['globo','globo','fruto'],charcos:['paraguas','paraguas','agua'],
  horno:['pan','cesta','correo'], mercado:['cesta','flores','correo'], comal:['plato','pan','agua'],
  cometas:['cometa','flores','correo'],escuela:['libro','cometa','correo'],fresca:['flores','cesta','agua'],serenata:['musica','farol','pan'],
  lluvia:['paraguas','paraguas','correo'],ronda:['farol','gato','gato'],patrias:['bandera','musica','correo'],
  posada:['farol','musica','farol'],tamales:['plato','farol','cesta'],regalos:['regalo','estrella','juguete'],
  doce:['estrella','musica','farol'],faroles:['farol','regalo','estrella'],
};
export function coreografia(calle,programa) {
  const {u:k,centro:c,iglesia,puertas,yg,H,W}=calle;
  const desde=Math.max(5*k,calle.limites[0]+3.6*k),hasta=Math.min(W-5*k,calle.limites[1]-2.9*k);
  const puerta=puertas[0]??hasta;
  const a=cap(iglesia??c-30*k,desde,c-12*k),b=cap(puerta,c+13*k,hasta);
  // Dejar los primeros planos de los vecinos que ya ocupan el banco,
  // el picnic o el coro. Los dos que se saludan eligen un claro cercano.
  const fijos=(calle.presentes?.()??[]).filter(v=>v.y>=yg-k&&v.y<yg+6*k&&v.x>=desde&&v.x<=hasta);
  let centro=cap(c-2*k,a+7*k,b-6*k),costo=Infinity;
  for(const paso of [-2,0,2,-4,4,-6,6]){
    const sitio=cap(c+paso*k,a+8*k,b-7*k);
    if(calle.fuente&&sitio<calle.fuente[0]+12*k)continue;
    const solape=fijos.reduce((s,v)=>s+Math.max(0,5.2-Math.abs(Math.abs(v.x-sitio)/k-3.75)),0);
    const carga=solape+Math.abs(paso+2)*.29;
    if(carga<costo){costo=carga;centro=sitio;}
  }
  const alto=Math.max(0,Math.min(5.8,(H-yg)/k-1));
  const sitio=(x,y)=>[cap(x,desde,hasta),yg+Math.min(alto,y)*k];
  const pan=programa.motivo==='horno'&&hornada(calle,fijos,sitio);
  if(pan)return {actores:pan.actores,calle,programa,puesto:pan.puesto,fijos,pan,
    destino:pan.mesa,portal:calle.portal??sitio(c+14*k,.4)};
  const [iz,der,otro]=libretos[programa.motivo];
  // Al detenerse, se miran y saludan. En la madrugada la plaza queda
  // para el farolero y un gato. Los pasos siguen su propio ritmo.
  const duerme=programa.motivo==='ronda';
  const grupo=programa.motivo==='posada';
  const puertaA=sitio(a,.7),puertaB=sitio(b,.8),izq=sitio(centro-3.8*k,5.18),dcha=sitio(centro+3.7*k,4.8);
  const atrio=sitio(a+3*k,3.5),mercado=sitio(b-2.5*k,4.4);
  const banco=sitio(calle.kiosko?.[0]??c-13*k,1.5);
  const callejon=sitio(Math.max(b+6*k,puertas[1]??hasta),2.8);
  const dos=programa.relato==='paseo'?'camara':programa.navidad&&otro==='correo'?'regalo':otro;
  const portal=calle.portal??[...sitio(c+14*k,.4),.9*k];
  const reyes=programa.relato==='reyes';
  // En el móvil solo suelen caber dos casas. Alba recibe en el horno
  // y Celia en la escuela incluso si la fila cambia de longitud.
  let anfitrion, casa=b;
  if(grupo&&puertas.length){
    const oficio=serieDeCasas[programa.casa]?.local,turno=programa.casa%puertas.length;
    anfitrion=(oficio&&calle.umbrales?.find(c=>c[oficio]))||calle.umbrales?.[turno];
    casa=anfitrion?.puerta[0]??puertas[turno];
  }
  const destino=reyes&&calle.escuela?calle.escuela:sitio(casa,1.2);
  // Los dos vecinos se reúnen al centro y regresan por su lado. El
  // tercero saluda desde el mercado y cruza durante el relevo, cuando
  // la primera pareja ya ha dejado libres las dos puertas.
  const actores=[
    {tipo:iz,rol:0,k:1,guion:[
      [0,puertaA,1],[1.4,atrio,1],[7,izq,1],[11,izq,1,'saludo'],
      [17,banco,-1],[22,banco,1,'espera'],[27,atrio,-1],[30,puertaA,-1],
      [46,puertaA,1],[48,atrio,1],[54,izq,1],[57,izq,1,'saludo'],[62,puertaA,-1],
    ]},
    {tipo:der,rol:1,k:.9,guion:[
      [0,puertaB,-1],[1.4,mercado,-1],[7,dcha,-1],[11,dcha,-1,'saludo'],
      [19,mercado,1],[22,mercado,-1,'espera'],[25,puertaB,1],
      [34,puertaB,1],[38,callejon,1],[40,callejon,-1,'saludo'],
      [49,dcha,-1],[57,dcha,-1,'espera'],[62,puertaB,1],
    ]},
  ];
  if(!duerme)actores.push({tipo:dos,rol:2,k:.79,guion:[
    [0,puertaB,-1],[4.8,puertaB,-1],[8,mercado,-1],[10,mercado,-1,'saludo'],[12.8,puertaB,1],
    [26,puertaB,-1],[31,dcha,-1],[33,dcha,-1,'espera'],
    [39,banco,-1],[42,atrio,-1],[45,puertaA,-1],[62,puertaA,1],
  ]});
  if(grupo)actores.push({tipo:'estrella',rol:3,k:.74,guion:[]});
  // La posada sale del atrio. Los cuatro faroles toman el mismo
  // camino, con un pequeño desfase. La casa anfitriona va rotando.
  if(grupo){
    const ancho=Math.min(6.85,(destino[0]-a)/k/4.2);
    // El primero espera a que salgan los demás. Mantienen su orden
    // tanto de ida como de vuelta, incluso en las calles más estrechas.
    for(const [fila,j] of [1,0,3,2].entries()){
      const v=actores[j],s=fila*.36;
      const y=4.25+(fila%2)*1.2;
      const aLaPar=x=>sitio(x-k*ancho*fila,y);
      const partida=aLaPar(centro+3.7*k);
      const meta=aLaPar(destino[0]);
      const belen=aLaPar(portal[0]);
      // Todos recorren el mismo tramo por segundo. El último entra
      // primero y los demás se van en orden, con aire entre faroles.
      const pasos=3.8-fila;
      const regreso=sitio(a+pasos*k*ancho,y);
      // Los tres del atrio se incorporan por orden. Antes, la estrella
      // atravesaba al último farol, que aparecía junto al kiosco.
      if(!fila)v.guion=v.guion.filter(([t])=>t<=11);
      else {
        const retraso=(fila-1)*ancho*k;
        const salida=7*retraso/Math.max(izq[0]-a,2.3*ancho*k);
        const espera=fila===1?izq:sitio(izq[0]-retraso,y);
        v.guion=[[0,puertaA,1]];
        if(salida)v.guion.push([salida,puertaA,1]);
        v.guion.push([7,espera,1],[11,espera,1,'saludo']);
      }
      v.guion.push([12.5+s,partida,1,'espera'],[21+s,meta,1],[27,meta,1,'saludo'],
        [34,belen,-1],[38,belen,1,'espera'],[45,regreso,-1],[48,regreso,-1,'saludo'],
        [48+pasos*3.2,puertaA,-1],[62,puertaA,1]);
    }
  }
  // En Navidad se abre la caja a la izquierda del primer oso. Los
  // vagones salen por delante de la fuente sin pisar el intercambio.
  const estacion=Math.max(desde+10*k,Math.min(c-9*k,izq[0]-8*k));
  const esperaGato=programa.relato==='regalos'?estacion-13.4*k:c-17*k;
  const sombra=sitio((calle.fuente?.[0]??a)+2.3*k,3);
  if(!grupo&&!duerme&&!programa.mojado)actores.push({tipo:'gato',rol:4,k:.81,guion:programa.navidad?[
    // Primero observa el tren desde el atrio. Solo cruza las vías
    // después de la última vuelta, también en la mañana de los regalos.
    [0,sombra,1],[7,sombra,1],[15,sitio(esperaGato,2.6),1],[29,sitio(esperaGato,2.6),-1],
    [35,sombra,-1],[39,sombra,1],[48,callejon,1],[51,callejon,-1],[61,sombra,-1],[62,sombra,1],
  ]:[
    [0,callejon,-1],[8,callejon,-1],[15,sombra,-1],[19,sombra,1],[28,banco,1],[34,banco,-1,'espera'],[41,sombra,-1],[52,sombra,1],[60,callejon,1],[62,callejon,-1],
  ]});
  // La tiendita ocupa el vano de una fachada, sin agrandar las casas
  // ni tapar la escuela cuando está abierta.
  const local=programa.puesto==='aula'?calle.umbrales?.find(c=>c.aula):
    programa.puesto==='pan'?calle.umbrales?.find(c=>c.horno):calle.umbrales?.findLast(c=>!c.aula);
  const puesto=programa.puesto?(local??calle.umbrales?.at(-1))?.puerta:null;
  return {actores,calle,programa,puesto,portal,destino,lucero:anfitrion?.lucero,fijos,estacion};
}

const pasoDelante=calle=>calle.fondo>=17.8*calle.u;
export const compas=(p,t)=>(t*(p.motivo==='ronda'?.57:p.mojado?1.22:1)+3.55)%62;
export function instante({actores,programa,calle,fijos,pan},segundos,t=compas(programa,segundos)) {
  const resultado=[];
  for(const {tipo,rol,k,guion:g} of actores) {
    let i=1;
    while(i<g.length-1 && g[i][0]<t)i++;
    const [t0,[x0,y0]]=g[i-1], [t1,[x1,y1],lado,gesto]=g[i];
    const p=(t-t0)/(t1-t0),f=p*.68+.32*(p*p*(3-2*p));
    const marcha=Math.abs(x1-x0)+Math.abs(y1-y0)>.3;
    if(!marcha&&!gesto&&tipo!=='gato')continue;
    const aparece=i>1&&!g[i-1][3]&&g[i-2][1]===g[i-1][1]||t0===0;
    const oculta=i===g.length-1||!g[i+1][3]&&g[i+1][1]===g[i][1];
    const luz=tipo==='gato'?1:cap(Math.min(aparece?p*5:1,oculta?(1-p)*5:1),0,1);
    const fase=(t*(tipo==='gato'?2.5:1.36+rol*.1)+rol*.3)*Math.PI*2;
    const abrazo=programa.relato==='abrazo'&&rol<2&&t>7&&t<11?Math.sin((t-7)*Math.PI/4)**2:0;
    const x=x0+(x1-x0)*f+abrazo*(rol===0?1:-1)*1.45*calle.u;
    let y=y0+(y1-y0)*f;
    if(pasoDelante(calle)){
      // Los vecinos saludan desde la acera (0–5). El recado cruza por
      // los adoquines centrales (12–13) y el gato usa la orilla baja.
      // La profundidad se decide al componer la plaza, sin esquivar a
      // cada vecino en cada cuadro ni dar saltos al pasar por la pila.
      // Cuando llueve el gato se resguarda y los paraguas ocupan
      // la fila siguiente sin cubrir la entrada de la escuela.
      // La hornada tiene su propio reparto sin gato. El gorro de Alba
      // y la flor de la maestra pasan por debajo de la fila del aula.
      const fila=tipo==='gato'?16.92:pan?14.95:programa.mojado?13.57:11.94;
      y=calle.yg+fila*calle.u+(y-calle.yg)*(tipo==='gato'?.061:.22);
    }else{
      // En una plaza sin espacio delante, pasar por detrás del agua.
      if(tipo!=='gato'&&fijos.length){
        // Al pasar delante de alguien baja un escalón hacia la cámara.
        // Un arco continuo, sin mover al vecino de su lugar.
        let borde=y;
        for(const v of fijos){
          const d=Math.abs(v.x-x)/calle.u;
          if(d<6)borde=Math.max(borde,v.y+4.3*calle.u-d*d*.23*calle.u);
        }
        const max=calle.yg+calle.u*(programa.piezas>=8||programa.motivo==='tamales'?5.9:8.15);
        y=Math.min(calle.H-calle.u,max,borde);
      }
      if(calle.fuente){
        const [cx,,z]=calle.fuente;
        const paso=cap((Math.abs(x-cx)/z-3.45)/5,0,1);
        const atras=calle.yg+.76*z;
        y=Math.min(y,atras+paso*paso*(3-2*paso)*6*calle.u);
      }
    }
    resultado.push({tipo,rol,k:k*.9,lado,marcha,gesto,luz,fase,abrazo,intercambio:t>=7&&t<=11?(t-7)/4:-1,x,y});
  }
  return resultado.sort((m,n)=>m.y-n.y);
}

function destello(ctx,x,y,r,luz){
  ctx.globalAlpha=luz;
  ctx.drawImage(resplandor(),x-r,y-r,r*2,r*2);
  ctx.globalAlpha=1;
}
let halo;
function resplandor(){
  if(!halo) {
    halo=document.createElement('canvas');
    halo.width=halo.height=32;
    const l=halo.getContext('2d');
    const g=l.createRadialGradient(16,16,0,16,16,16);
    g.addColorStop(0,'#fffddd');g.addColorStop(.15,'#fffaa2');g.addColorStop(.29,'#ffb63c9c');g.addColorStop(1,'#ff982000');
    l.fillStyle=g;l.fillRect(0,0,32,32);
  }
  return halo;
}
// Elegir al cambiar el turno, antes de dibujar. Una ventana junto a
// una cara pasa el relevo a la otra. Si ambas están ocupadas, baja la luz.
export function lucesDelPortal({calle,fijos}){
  const ocupada=([x,,k])=>fijos.some(v=>Math.abs(x-v.x)<3.74*k);
  return calle.umbrales.map(({ventanas,puerta},i)=>{
    const lado=i%2;
    const ventana=ocupada(ventanas[lado])?ventanas[1-lado]:ventanas[lado];
    return {ventana,puerta,brillo:ocupada(ventana)?.19:.83,entrada:ocupada(puerta)?.15:.62};
  });
}
// El lazo enciende la manopla de la otra orilla y la bola de nieve
// devuelve el saludo. Pausas desiguales, ninguna animación entre gestos.
// Todo avanza con los paseantes y se congela al salir del encuadre.
export function ecoDeNavidad(t) {
  const f=t%91;
  return f>=6&&f<9?'saludo':f>=42&&f<45?'juego':'';
}
function ambiente(ctx,{calle,programa:p,luces},t,invierno) {
  const {centro:x,yg:y,u:k,pino}=calle;
  for(const [i,casa] of luces.entries()){
    const fase=(t+9.7*i)%27;
    if(fase>16)continue;
    const nivel=Math.min(1,fase/2,(16-fase)/1.8);
    const [px,py,r]=casa.ventana;
    if(!p.claro||p.motivo==='horno'||p.mojado){
      destello(ctx,px,py,r*4.1,nivel*casa.brillo);
      if(fase>7&&fase<13){
        const [a,b]=casa.puerta;
        destello(ctx,a,b-3*r,r*5,nivel*casa.entrada*Math.sin((fase-7)/6*Math.PI));
      }
    }
  }
  if(p.navidad) {
    if(invierno){
      const f=t%91-(invierno==='saludo'?6:42);
      const j=invierno==='saludo'?f:3-f;
      if(j<1.4)destello(ctx,x,y-.6*k-25*pino,6.2*pino,.94*Math.sin(j*Math.PI/1.4));
    }
    // Misma copa que pinoPlaza, de la base al lazo. El brillo avanza
    // despacio por la guirnalda y deja ver las bolas que ya están pintadas.
    for(let i=0;i<4;i++) {
      const a=pino*(5.9-1.16*i),b=y-.6*k-pino*[5.2,12.4,19,24.9][i];
      for(const lado of [-1,1]){
        const luz=(.52+.43*Math.sin(t*1.49-i*1.3+lado*.84))*(p.noche?.93:.69);
        destello(ctx,x+a*lado,b,3.3*pino,luz);
      }
    }
  }
  if(!p.claro&&calle.kiosko) {
    const [cx,cy,a]=calle.kiosko;
    destello(ctx,cx,cy-6.67*a,5.13*a,.58+.071*Math.sin(t*1.38));
  }
  if(!p.claro&&!p.mojado) {
    for(let i=0;i<5;i++) {
      const fase=t*(.41+.09*i)+i*1.7;
      destello(ctx,x+Math.cos(fase)*k*(15+i*2.3),y-k*(3+i*1.6+2*Math.sin(fase)),1.69*k,.47+.34*Math.sin(fase*3));
    }
  }
}
// Desde la mano, dónde brilla cada cosa en el dibujo nuevo de los osos.
const brilla={farol:18,estrella:-92,camara:2,plato:-12};
function acento(ctx,actor,k,t,ropa){
  const {tipo,lado,x,y}=actor;
  if(actor.abrazo||!actor.luz)return;
  const mano=tipo in brilla&&ropa?.mano(actor);
  if(mano){
    // El mismo destello, llevado a donde este oso tiene la mano.
    const viejo={farol:[4.3,4.81],estrella:[3.84,9],camara:[2.61,3.46],plato:[4,5]}[tipo];
    ctx.save();
    ctx.translate(mano[0]-x-lado*viejo[0]*k,mano[1]+brilla[tipo]*mano[2]-y+viejo[1]*k);
    acento(ctx,actor,k,t);
    ctx.restore();
    return;
  }
  if(tipo==='farol')destello(ctx,x+lado*4.3*k,y-4.81*k,3.75*k,actor.luz*(.59+.13*Math.sin(t*3.9)));
  if(tipo==='estrella')destello(ctx,x+lado*3.84*k,y-9*k,3.17*k,actor.luz*(.61+.15*Math.sin(t*2.6)));
  if(tipo==='camara'&&actor.intercambio>.2){
    const q=cap((actor.intercambio-.2)/.6,0,1);
    destello(ctx,x+lado*2.61*k,y-3.46*k,5.12*k,Math.sin(Math.PI*q)*.88);
  }
  if(tipo==='pan'||tipo==='plato'||tipo==='musica'){
    const m=tipo==='musica';
    ctx.save();
    ctx.translate(x+lado*3*k,y-(m?6:5)*k);
    ctx.scale(lado*k,k);
    ctx.lineWidth=m?.46:.34;
    ctx.lineCap='round';
    ctx.strokeStyle=m?'#ffe477':'#fff7db';
    for(let i=0;i<2;i++){
      const q=(t*.55+i*.5)%1;
      ctx.globalAlpha=.78*Math.sin(q*Math.PI)*actor.luz;
      const dx=m?.52+q*.74:1+q*1.9,dy=-3.8*q;
      ctx.beginPath();
      ctx.moveTo(dx,dy);
      if(m){ctx.lineTo(dx,dy-1.6);ctx.lineTo(dx+.88,dy-1.4);ctx.moveTo(dx,dy);ctx.lineTo(dx-.45,dy);}
      else ctx.quadraticCurveTo(dx+.85,dy-.81,dx-.14,dy-1.8);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// 435 · Los osos nuevos son más anchos. Los dos que se encuentran dejan
// un poco más de sitio mientras están juntos: se separan y vuelven a su
// ruta poco a poco, y solo en los ratos en que no se cruzan.
export function dejarSitio({calle:{u},programa:p},vecinos,tramo){
  if(p.motivo==='posada')return;
  const [a,b]=[0,1].map(r=>vecinos.find(v=>v.rol===r&&v.tipo!=='gato'));
  if(!a||!b||a.abrazo||b.abrazo)return;
  const entra=[[1.4,17],[48,62]].map(([i,f])=>cap(Math.min(tramo-i,f-tramo)/1.5,0,1)).find(Boolean)??0;
  const falta=8.4*u*(a.k+b.k)/2-Math.abs(b.x-a.x);
  if(!entra||falta<=0)return;
  const paso=Math.sign(b.x-a.x)*falta/2*entra*entra*(3-2*entra);
  a.x-=paso;b.x+=paso;
}

// Una entrega tiene dos pares de manos y un solo objeto. Durante el
// relevo las figuras dejan sus accesorios habituales en la mochila.
const recados={
  horno:'hogaza',mercado:'mango',comal:'comal',cosecha:'mango',
  cometas:'barquito',escuela:'libro',cuento:'libro',fresca:'flor',
  serenata:'cancion',iglesia:'cancion',patrias:'escarapela',globos:'flor',
  posada:'farol',faroles:'farol',tamales:'tamal',doce:'estrella',regalos:'regalo',
};
export function encuentro({calle,programa:p,pan},vecinos){
  if(pan||p.mojado||p.relato==='juegos')return null;
  const pieza=p.relato==='abrazo'?'corazon':recados[p.motivo];
  if(!pieza)return null;
  const a=vecinos.find(v=>v.rol===0);
  if(!a||a.intercambio<=0||a.intercambio>=1)return null;
  const b=vecinos.find(v=>v.rol===1);
  if(!b)return null;
  const u=calle.u, t=a.intercambio;
  const paso=cap((t-.19)/.56,0,1);
  const mezcla=paso*paso*(3-2*paso);
  const pulso=Math.sin(paso*Math.PI);
  const lado=Math.sign(b.x-a.x)||1;
  // Siempre por debajo del hocico del más pequeño, incluso si uno
  // está un escalón más atrás o intercambian los sitios.
  const k=Math.min(a.k,b.k), manos=Math.min(2.22*k,Math.abs(b.x-a.x)/(2*u));
  const abrazo=pieza==='corazon';
  const x=abrazo?(a.x+b.x)/2:a.x+lado*manos*u+(b.x-a.x-lado*manos*u*2)*mezcla;
  const y=a.y+(b.y-a.y)*mezcla-u*k*(2.29+.33*pulso);
  const op=cap(Math.min(t,1-t)*8,0,1)*Math.min(a.luz,b.luz);
  if(!abrazo){
    a.trato=t<.56?'ofrece':'gracias';
    b.trato=t<.74?'ofrece':'gracias';
    a.lado=lado;b.lado=-lado;
    // Uno se inclina al ofrecer y el otro al recoger el encargo.
    a.inclina=.057*Math.sin(Math.PI*cap(t/.62,0,1))**2;
    b.inclina=.057*Math.sin(Math.PI*cap((t-.42)/.58,0,1))**2;
  }
  return {pieza,x,y,k:k*u,lado,op,pulso,rx:k*1.96,ry:k*1.3};
}
// Durante el descanso del kiosco escuchar el primer silbato. La lectura
// del tren es puntual y solo cambia la mirada, nunca la ruta ni la entrega.
export function pausaEnPlaza({programa:p,pan},vecinos,t,pasaTren) {
  if(pan||p.mojado||p.noche||p.turno==='ss-silencio'||p.motivo==='posada'||p.motivo==='doce')return;
  const a=vecinos.find(v=>v.rol===0),b=vecinos.find(v=>v.rol===1);
  if(!a||a.marcha||a.gesto!=='espera')return;
  const desfase=(Number(p.fecha.slice(-2))%3)*.26;
  const inicio=17.34+desfase, fin=21.7-desfase;
  if(t<inicio||t>=fin)return;
  const mirando=pasaTren();
  const peso=Math.min(1,(t-inicio)*3,(fin-t)*3);
  a.trato=mirando?'silbato':'descanso';
  a.lado=mirando?-1:1;
  a.inclina=(mirando?-.09:.046)*peso;
  a.fase=(t-inicio)*Math.PI*1.45;
  if(!b||b.marcha||b.tipo==='gato'||b.gesto!=='espera'||t<19.24+desfase)return;
  b.lado=-1;
  // La segunda patita saluda cuando baja la primera.
  b.trato=mirando?'saluda':'conversa';
  b.fase=(t-19.23)*Math.PI*2;
  b.inclina=.12*peso*Math.sin(b.fase*.5)**2;
}
// En el regreso los dos se detienen en el mismo claro. Las poses
// viven solo durante ese encuentro, nunca alteran la ruta de vuelta.
export function respuesta({programa:p,pan},vecinos,t) {
  if(t<=54||t>=57||pan||p.mojado||p.relato==='juegos'||p.turno==='ss-silencio')return;
  const a=vecinos.find(v=>v.rol===0),b=vecinos.find(v=>v.rol===1);
  if(!a||!b||a.marcha||b.marcha||a.tipo==='gato'||b.tipo==='gato')return;
  const compas=(t-54)*Math.PI,peso=Math.sin(compas/3)**2;
  const musico=a.tipo==='musica'?a:b.tipo==='musica'?b:null;
  if(musico){
    // A cada rasgueo le contesta una palmada, con un leve retraso.
    const publico=musico===a?b:a;
    musico.trato='canta';
    musico.fase=compas*3;
    musico.inclina=.077*peso*Math.sin(musico.fase);
    publico.trato='palmas';
    publico.fase=musico.fase-.94;
    publico.salto=.37*peso*Math.max(0,Math.sin(publico.fase));
  }else if(a.tipo==='libro'){
    a.trato='lee';
    a.fase=compas*2;
    b.inclina=.068*peso;
    b.salto=.49*peso*Math.sin(compas)**2;
  }else if(['mercado','comal','cosecha','fresca','tamales'].includes(p.motivo)){
    // El primer vecino acerca la canasta. El otro prueba lo que trajo.
    a.inclina=.086*peso;
    b.trato='prueba';
    b.fase=compas*2-.79;
  }else if(p.motivo==='regalos'||p.motivo==='faroles'){
    const recibe=a.tipo==='regalo'?b:a;
    recibe.trato='gracias';
    recibe.salto=.85*peso*Math.sin(compas)**2;
    recibe.inclina=-.068*peso;
  }
}
// El arte adicional se pide solo si hay una ráfaga. Un fallo de red
// deja el turno normal en pantalla. No se añade otro bucle de dibujo.
let broma,pendiente;
function pedirBrisa(){
  if(broma||pendiente)return;
  const url=new URL('./rafaga.js',import.meta.url);
  url.search=new URL(import.meta.url).search;
  pendiente=import(url.href).then(m=>{broma=m.dibujarBroma;},()=>{pendiente=null;});
}
// Mantener el tiempo de la calle al cambiar el origen del reloj.
// Un salto hacia atrás hacía negativos los radios de las ondas de la pila.
export function pasoCalle(anterior,ahora) {
  return anterior && ahora>anterior ? Math.min(.2,(ahora-anterior)/1000) : 0;
}
export function montarCalle(host,calle,previa) {
  const raiz=document.documentElement,escena=host.closest('.escena');
  const {W,H,u,yg,limites,lago}=calle;
  const x=Math.max(0,Math.floor(limites[0]-5*u));
  const frente=Math.min(W-x,Math.ceil(limites[1]+6*u-x));
  const tejado=Math.max(0,Math.floor(yg-34*u));
  if(![x,tejado,frente,H].every(Number.isFinite)||frente<50||H-tejado<20)return ()=>{};
  const l=document.createElement('canvas');
  l.className='v-paseantes';
  l.setAttribute('aria-hidden','true');
  const ctx=l.getContext('2d');
  if(!ctx)return ()=>{};
  // 350 · El lago solo entra en el lienzo durante el lance. Mantener
  // píxeles transparentes hasta el muelle suavizaba los ojos de los
  // paseantes también en la calle, los cuentos y el taller.
  function marco(agua){
    const y=agua?Math.max(0,Math.floor(Math.min(tejado,agua.cy-22*u))):tejado;
    const w=agua?Math.min(W-x,Math.max(frente,Math.ceil(agua.cx+agua.rx-x))):frente;
    const h=Math.min(H-y,Math.ceil(Math.max(yg+Math.max(16.5*u,calle.fondo??0),agua?agua.cy+agua.ry+16*u:0)-y));
    const escala=Math.min(devicePixelRatio||1,3,Math.sqrt(369000/(w*h)));
    return {y,w,h,escala};
  }
  let plaza,muelle,franja;
  function encuadrar(q){
    const destino=muelle&&q.escena==='familia'?muelle:plaza;
    if(franja===destino)return;
    franja=destino;
    const {y,w,h,escala}=franja;
    const ancho=Math.ceil(w*escala),alto=Math.ceil(h*escala);
    // Contraer antes de ampliar mantiene el límite incluso entre escrituras.
    if(l.width>ancho)l.width=ancho;
    if(l.height!==alto)l.height=alto;
    if(l.width<ancho)l.width=ancho;
    Object.assign(l.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
    // El molde y su origen deben compartir la misma cuadrícula de píxeles.
    ctx.setTransform(escala,0,0,escala,-Math.round(x*escala),-Math.round(y*escala));
  }
  // 435 · Los osos con el motor gráfico. El lienzo de siempre queda de
  // fondo, encima van los osos y delante el agua y lo que se pasan de
  // mano en mano. Sin aceleración no se crea ninguno de los dos.
  let tablado=null,ropa=null,vestir=null,pideOsos=false,enTablado=false;
  const delantera=document.createElement('canvas'),ctxFrente=delantera.getContext('2d');
  delantera.className='v-paseantes-frente';
  delantera.setAttribute('aria-hidden','true');
  function llamarOsos(){
    if(pideOsos||!ctxFrente||!calle.motor?.())return;
    pideOsos=true;
    const usar=(m,t)=>{
      if(!t||baja.signal.aborted)return;
      tablado=t;vestir=m.vestuario;
      cambiarRopa();
    };
    const taller=tallerCalle('osos-calle'),listo=taller.modulo?.escenarioListo();
    if(listo){usar(taller.modulo,listo);return;}
    taller.pendiente.then(async m=>usar(m,await m.escenario(()=>baja.signal.aborted)))
      .catch(e=>console.warn('La calle sigue con los osos de siempre.',e));
  }
  function cambiarRopa(){
    if(!tablado||!obra)return;
    ropa?.liberar();
    ropa=vestir(obra,plaza.escala);
    tablado.vestir(ropa,{x,...plaza},pasoDelante(calle)?null:calle.fuente);
    delantera.width=Math.ceil(plaza.w*plaza.escala);
    delantera.height=Math.ceil(plaza.h*plaza.escala);
    Object.assign(delantera.style,{left:x+'px',top:plaza.y+'px',width:plaza.w+'px',height:plaza.h+'px'});
    ctxFrente.setTransform(plaza.escala,0,0,plaza.escala,-Math.round(x*plaza.escala),-Math.round(plaza.y*plaza.escala));
  }
  // Los del turno también pasan al motor: salen del dibujo grande cuando
  // ya se ven aquí y vuelven a él si este lienzo se va.
  function devolverQuietos(){
    calle.enLienzo?.(false);
    tablado?.despedir();
  }
  function guardarOsos(){
    enTablado=false;
    devolverQuietos();
    tablado?.guardar();
    delantera.remove();
    delantera.width=delantera.height=1;
    ropa?.liberar();
    tablado=ropa=null;
    pideOsos=false;
  }
  function pintarOso(g,vecino,escala){
    if(!ropa?.pintar(g,vecino))material.pintar(g,vecino,escala);
  }
  // Entre dos cuadros de la calle, los osos siguen su paso a 60 por segundo.
  function ososAhora(ahora){
    const t=tiempo+Math.min(.2,Math.max(0,ahora-anterior)/1000),curso=recreo(plan,t);
    const andan=curso.escena==='calle'?vecindario(t,curso.t).vecinos:[];
    tablado.quietos(calle.presentes?.()??[],calle.enLienzo&&(()=>calle.enLienzo(true)));
    return {vecinos:andan,t:ahora/1000,calma:bajo||!andan.length};
  }
  function alTablado(si){
    if(tablado&&!tablado.vivo)devolverQuietos();
    si&&=Boolean(tablado?.vivo);
    if(si===enTablado)return;
    enTablado=si;
    delantera.toggleAttribute('hidden',!si);
  }

  let nivel=0,patioJuego;
  const reloj=previa?.reloj??{ahora:0};
  // La primera entrega sale después de la subida inicial. Compartir el
  // reloj evita otro ciclo de animación y una descarga en modo quieto.
  let reparto,pedido=false;
  function entregar(dt){
    if(!calle.ruta||reloj.ahora<4)return;
    if(reparto){reparto.pasar(dt,obra.programa);return;}
    if(pedido||document.getElementById('principal')?.inert)return;
    pedido=true;
    tallerCalle('reparto').pendiente.then(m=>{
      if(!baja.signal.aborted)reparto=m.montarReparto(host,calle.ruta,reloj);
    }).catch(()=>{}); // La calle también funciona sin este detalle opcional.
  }
  let obra,material,relato,clave='',activo=false,aLaVista=false,bajo=false;
  let programado,cuadro,tiempo=0,anterior=0,plan,juegos,comprobar=0;
  const boton=host.parentElement?.querySelector('#m-pueblo');
  const bronce=host.querySelector('.v-capa-campana');
  const agua=escena?.querySelector('#m-laguna');
  let gesto='';
  function orilla(siguiente){
    if(gesto===siguiente||!agua)return;
    gesto=siguiente;
    if(gesto)agua.dataset.invierno=gesto;
    else delete agua.dataset.invierno;
  }
  const centro=bronce?.viewBox.baseVal;
  const avisos={campana:centro?[centro.x+centro.width/2,centro.y+centro.width*.18]:null,paso:false};
  let salio=false,leer=0;
  function senales(id,t,ahora){
    const repica=id==='campana'&&t>.65&&t<16;
    if(bronce&&bronce.hasAttribute('data-repique')!==repica)bronce.toggleAttribute('data-repique',repica);
    if(id!=='anden'){salio=false;avisos.paso=false;return;}
    if(t>=1.18&&!salio){
      salio=true;
      document.dispatchEvent(new Event('libro:salida-tren'));
      leer=0;
    }
    if(ahora>=leer){
      avisos.paso=salio&&calle.pasaTren?.();
      leer=ahora+240;
    }
  }
  const baja=new AbortController();
  const oir=(el,tipo,fn)=>el.addEventListener(tipo,fn,{signal:baja.signal});
  const reducido=matchMedia('(prefers-reduced-motion: reduce)');
  function turno(){
    const C=window.libroCielo,dia=C.dia(),hora=C.hora();
    const p=programaCalle(dia,hora,C.tiempo(dia,hora)?.estado,raiz.dataset.turno);
    const hoy=calle.viento?.();
    nivel=hoy==null?0:brisa(p,hoy,raiz.dataset.animo);
    if(nivel)pedirBrisa();
    const siguiente=temporada(p,raiz.dataset.abrigo,raiz.hasAttribute('data-eclipse'));
    const id=[dia,p.motivo,p.mojado,p.noche,p.claro,p.turno,p.relato,p.tormenta,siguiente.actividad,siguiente.capa,siguiente.continuo,
      siguiente.taller?.id,siguiente.taller?.cielo].join('/');
    if(id===clave)return;
    // Al redimensionar se conserva el paso. El calendario o un turno nuevo
    // empiezan por su propio inicio, aunque se reconstruya toda la montaña.
    const continua=!obra&&previa?.clave===id;
    if(!continua) {
      reloj.acto=null;
      reloj.ultima='';
    }
    tiempo=continua?previa.tiempo:0;
    plan=continua?previa.plan:siguiente;
    p.capa=plan.capa;
    delete l.dataset.escena;
    l.dataset.actividad=plan.actividad;
    l.dataset.taller=plan.taller?.id??'';
    l.dataset.carta=plan.taller?.cielo??'';
    l.dataset.lluviaEstrellas=plan.taller?.meteoros??'';
    l.dataset.cuento=plan.episodio.pieza;
    l.dataset.capitulo=String(plan.episodio.i+1);
    clave=id;
    l.dataset.hora=p.motivo;
    l.dataset.puesto=p.puesto;
    l.dataset.relato=p.relato;
    l.dataset.adorno=p.adorno;
    material?.liberar();
    relato?.liberar();
    obra=coreografia(calle,p);
    obra.luces=lucesDelPortal(obra);
    patioJuego=primerPlano(patio(obra));
    l.toggleAttribute('data-hornada',!!obra.pan);
    plaza=marco(null);
    muelle=lago&&plan.actividad==='pesca'?marco(lago):null;
    encuadrar(reloj.acto??recreo(plan,tiempo));
    material=telar(obra,plaza.escala,host);
    relato=relatoEnCalle(obra,plaza.escala);
    juegos=prepararRecreo(obra,plan,ctx);
    cambiarRopa();
  }
  function pintarRecreo(g,vecino){
    pintarOso(g,vecino,franja.escala);
  }
  function dibujar(ahora) {
    if(!activo)return;
    if(!host.isConnected||(anterior&&!l.isConnected)){salir();return;}
    // Algunas pausas de la familia (p. ej. a las 12:45) caen entre
    // dos cambios del cielo. Compartir el reloj visible del fotograma.
    if(ahora>=comprobar||ahora<anterior){
      comprobar=ahora+7500;
      turno();
    }
    // Si la sierra pierde la tarjeta gráfica no hay ningún aviso: los osos vuelven a su lienzo de siempre en este mismo cuadro.
    if(tablado&&!calle.motor?.())guardarOsos();
    const dt=pasoCalle(anterior,ahora);
    reloj.ahora+=dt;
    entregar(dt);
    if(!reloj.acto)tiempo+=dt;
    anterior=ahora;
    const curso=recreo(plan,tiempo);
    const cambio=tiempo<2.5||curso.escena!==reloj.ultima||curso.t<reloj.ultimoPaso;
    const viento=programarBrisa(reloj,broma&&patioJuego.k>0?nivel:0,reloj.ahora,cambio);
    reloj.ultima=curso.escena;
    reloj.ultimoPaso=curso.t;
    const q=viento??curso;
    encuadrar(q);
    const {y,w,h}=franja;
    ctx.clearRect(x-1,y-1,w+2,h+2);
    material.fachada(ctx,reloj.ahora);
    orilla(obra.programa.navidad&&!bajo&&franja!==muelle&&!viento?ecoDeNavidad(reloj.ahora):'');
    ambiente(ctx,obra,reloj.ahora,gesto);
    if(l.dataset.escena!==q.escena){
      l.dataset.escena=q.escena;
      const detalle=viento?{remate:Math.abs(viento.nivel)>1}:plan;
      boton?.setAttribute('aria-description',describirCalle(obra.programa,detalle,q.escena));
    }
    senales(q.escena==='taller'?plan.taller.id:'',q.t,ahora);
    const pesca=franja===muelle;
    if(escena&&escena.hasAttribute('data-pesca')!==pesca)escena.toggleAttribute('data-pesca',pesca);
    llamarOsos();
    alTablado(q.escena==='calle');
    if(q.escena==='calle')barrio(q.t);
    else {
      const barco=q.escena==='cuento'&&plan.episodio.pieza==='barco';
      if(calle.fuente)aguaDeLaPila(ctx,calle.fuente,reloj.ahora,obra.programa,!barco);
      if(viento)broma(ctx,patioJuego,viento,pintarOso);
      else juegos(q,pintarRecreo,destello,avisos);
    }
    // El primer drawImage en un lienzo conectado puede obligar al navegador
    // a medir toda la montaña antes de tiempo. Insertarlo ya pintado, en el
    // mismo cuadro y detrás del sendero, evita también un lienzo en blanco.
    if(!l.isConnected)host.insertBefore(l,host.querySelector(':scope > svg.frente'));
    // En la calle los osos van encima; en un juego o un taller, detrás de
    // quienes lo hacen, que se pintan en el lienzo de siempre.
    if(tablado?.vivo){
      if(enTablado){if(tablado.canvas.previousSibling!==l)l.after(tablado.canvas,delantera);}
      else if(tablado.canvas.nextSibling!==l)l.before(tablado.canvas);
      tablado.correr(ososAhora);
    }
    // La pantalla puede refrescar a 240 Hz. Solo hace falta otro cuadro
    // cuando se pueda distinguir el siguiente apoyo de las patas.
    programado=setTimeout(()=>{if(activo)cuadro=requestAnimationFrame(dibujar);},bajo?72:44);
  }
  let mira=false,otraLectura=0;
  function silbato(){
    if(!mira&&reloj.ahora>=otraLectura){
      mira=Boolean(calle.pasaTren?.());
      otraLectura=reloj.ahora+.48;
    }
    return mira;
  }
  // Quién está en la calle en este instante y qué hace.
  function vecindario(t,tramo){
    const vecinos=instante(obra,t,tramo);
    if(ropa)dejarSitio(obra,vecinos,tramo);
    if(tramo>17&&tramo<22)pausaEnPlaza(obra,vecinos,tramo,silbato);
    else mira=false;
    if(tramo>54)respuesta(obra,vecinos,tramo);
    return {vecinos,recado:tramo>7&&tramo<11?encuentro(obra,vecinos):null};
  }
  function barrio(tramo){
    const {y,w,h}=plaza;
    relato.fondo(ctx,tiempo,tramo,destello);
    const {vecinos,recado}=vecindario(tiempo,tramo);
    const delante=pasoDelante(calle);
    // Lo que va por delante de los osos.
    const g=enTablado?ctxFrente:ctx;
    if(enTablado)ctxFrente.clearRect(x-1,y-1,w+2,h+2);
    if(calle.fuente&&delante)aguaDeLaPila(ctx,calle.fuente,reloj.ahora,obra.programa);
    if(calle.fuente&&!delante) {
      const [cx,cy,k]=calle.fuente;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x-1,y-1,w+2,h+2);
      // El camino pasa por detrás del vaso y del surtidor.
      ctx.moveTo(cx-8.92*k,cy-k);
      ctx.ellipse(cx,cy-k,8.92*k,2.4*k,0,Math.PI,Math.PI*2);
      ctx.lineTo(cx+8.92*k,cy+1.6*k);ctx.lineTo(cx-8.92*k,cy+1.6*k);
      ctx.closePath();
      ctx.clip('evenodd');
    }
    relato.juegos(ctx,tiempo,vecinos);
    for(const vecino of vecinos){
      if(!enTablado)pintarOso(ctx,vecino);
      if(!vecino.trato||vecino.trato==='canta')acento(g,vecino,u*vecino.k,tiempo,ropa);
    }
    if(recado)pasarRecado(g,recado);
    if(calle.fuente&&!delante){
      ctx.restore();
      aguaDeLaPila(g,calle.fuente,reloj.ahora,obra.programa);
    }
    relato.frente(g,tiempo,tramo,vecinos,pintarOso);
  }
  function parar(conservar = false){
    reparto?.guardar();
    clearTimeout(programado);
    cancelAnimationFrame(cuadro);
    anterior=0;
    tablado?.parar();
    if (conservar !== true) {
      bronce?.removeAttribute('data-repique');
      orilla('');
    }
    activo=false;
  }
  function liberar(){
    parar();
    escena?.removeAttribute('data-pesca');
    boton?.removeAttribute('aria-description');
    guardarOsos();
    l.remove();
    l.width=l.height=1;
    franja=null;
    material?.liberar();
    relato?.liberar();
    material=null;
    relato=null;
    juegos=null;
    clave='';
  }
  function revisar(){
    if(raiz.dataset.efectos!=='todos'||reducido.matches||raiz.hasAttribute('data-reposo')){liberar();return;}
    // El ahorro de datos o una avería del motor retiran su lienzo: la calle sigue con el de siempre.
    if(tablado&&!calle.motor?.())guardarOsos();
    if(raiz.hasAttribute('data-am-pausa')){parar(true);return;}
    const seVe=aLaVista&&!document.hidden&&host.isConnected&&!host.hasAttribute('data-en-pueblo')
      &&!escena?.hasAttribute('data-desliza')&&!host.closest('[hidden]')
      &&!raiz.matches('[data-reposo],[data-tv-duerme],[data-discreto],[data-escena-fuera],[data-lente],[data-sala],[data-mueve=fiesta-hito],[data-sin]');
    if(raiz.matches('[data-discreto],[data-mueve=fiesta-hito]'))devolverQuietos();
    if(!seVe){parar();return;}
    turno();
    bajo=raiz.hasAttribute('data-ligero');
    if(activo)return;
    comprobar=performance.now()+7500;
    activo=true;
    cuadro=requestAnimationFrame(dibujar);
  }
  // El área visible es la del pueblo. Una vez que se ha pasado la
  // montaña no queda ningún temporizador ni ningún frame programado.
  const vista=new IntersectionObserver(avisos=>{aLaVista=avisos.at(-1).isIntersecting;revisar();});
  vista.observe(host.querySelector('.v-pueblo')??host);
  const cambios=new MutationObserver(revisar);
  cambios.observe(raiz,{attributeFilter:['data-dia','data-efectos','data-escena-fuera','data-mueve','data-reposo','data-am-pausa','data-tv-duerme','data-lente','data-sala','data-discreto','data-sin','data-cielo','data-lluvia','data-ligero','data-turno','data-abrigo','data-eclipse','data-animo']});
  cambios.observe(host,{attributeFilter:['data-en-pueblo']});
  if(escena)cambios.observe(escena,{attributeFilter:['data-desliza','hidden']});
  const suceso=()=>revisar();
  for(const tipo of ['libro:clima','libro:turno','libro:dia','libro:viento','pageshow'])oir(window,tipo,suceso);
  oir(reducido,'change',suceso);
  if(navigator.connection)oir(navigator.connection,'change',suceso);
  oir(document,'visibilitychange',suceso);
  oir(window,'pagehide',parar);
  function salir(){
    baja.abort();
    vista.disconnect();
    cambios.disconnect();
    const pausa=clave?{clave,tiempo,plan,reloj}:previa;
    liberar();
    return pausa;
  }
  return salir;
}

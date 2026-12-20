// Una lámina diminuta por postura reutilizada durante todo el turno.
// Las coordenadas van en unidades de calle. El suelo de cada figura es 0.
import {tiendas} from './arte-pueblo.js';
const crema='#fff6dd',piel='#efba83',tinta='#362135',oro='#ffcb56';
const verdeHoja='#35854e';
// La familia del mirador. El pañuelo se reconoce también al tamaño
// del sendero. Se conservan los colores y el oficio de cada uno.
const abrigos={pascua:'#e3373b',flores:'#ee558b',lluvia:'#14afaf',verano:'#fa8031',nieve:'#558cdf'};
const casa={
  guia:['#ffe2bb','#e69a6c','#ee6d29'],grande:['#fff5dc','#eeb889','#286378'],
  chico:['#ffd797','#cb754d','#8b6ab6'],mameluco:['#fff1cc','#e9b279','#249e9c'],
};
const chaquetas=['#db443a','#13a495','#4263ac','#86459a'];
const pi=Math.PI;
export function puntos(ctx,ps,c,w=0){
  ctx.beginPath();
  for(let i=0;i<ps.length;i+=2){
    if(i===0)ctx.moveTo(ps[i],ps[i+1]);
    else ctx.lineTo(ps[i],ps[i+1]);
  }
  if(w){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke();}
  else {ctx.fillStyle=c;ctx.closePath();ctx.fill();}
}
export function ovalo(ctx,x,y,rx,ry,c){
  ctx.fillStyle=c;
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,2*pi);
  ctx.fill();
}
export function estrella(ctx,x,y,tam,c){
  const pts=[];
  for(let i=0;i<10;i++){
    const a=i*pi/5-pi/2,k=i%2?.49*tam:tam;
    pts.push(x+k*Math.cos(a),y+k*Math.sin(a));
  }
  puntos(ctx,pts,c);
}

// Moldes de curvas de la cara y la ropa. Es un repertorio cerrado de
// siluetas, común a todas las tallas; no guarda actores ni fotogramas.
const moldes=new Map();
function curva(ctx,d,c){
  if(!moldes.has(d))moldes.set(d,new Path2D(d));
  ctx.fillStyle=c;
  ctx.fill(moldes.get(d));
}
function pintarFigura(ctx,{tipo,rol,sueno,sorpresa,sinGorra},q,fase,accion) {
  const l=(ps,c,w)=>puntos(ctx,ps,c,w);
  const o=(x,y,r,c,t=r)=>ovalo(ctx,x,y,r,t,c);
  const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  const paso=accion==='anda'?Math.sin(fase):0,brinco=accion==='anda'?Math.abs(Math.cos(fase)):.23*Math.cos(fase);
  ctx.lineJoin='round';
  ctx.lineCap='round';
  if(tipo==='gato'){
    l([-1,-1.2,-3,-1.5,-4.1,-2.9,-3.8,-3.8-.45*Math.sin(fase)],tinta,.64);
    for(const i of [-1,1])l([1.1*i,-1,1.18*i-.51*i*paso,-.15],tinta,.57);
    o(0,-1.35-.14*brinco,2,'#bf652b',.98);
    o(1.54,-2.14,1.36,tinta,1.09);
    l([.24,-2.41,.4,-3.97,1.55,-3.1,2.9,-3.95,2.72,-2.15],tinta);
    o(1.3,-2.38,.21,oro);o(2.39,-2.38,.21,oro);
    o(1.94,-1.71,.65,crema,.31);
    return;
  }
  const alba=tipo==='alba',lino=tipo==='lino',docente=tipo==='docente',reparto=alba||lino||docente;
  const familia=casa[tipo];
  const paraguas=tipo==='paraguas'||q.mojado&&!reparto&&!familia&&
    !['posada','doce','tamales','regalos'].includes(q.motivo);
  const tela=familia?.[2]??(lino?'#2565ad':docente?'#058575':alba?'#db3931':q.navidad?['#d8323d','#11805e','#ca5d2c','#3968af'][rol]:chaquetas[rol]);
  const ribete=lino?'#77e5fa':docente?'#fc6b32':rol%2?oro:'#85ede0';
  const sombra=familia?.[1]??'#b96c55',perfil='#532e3b',marfil=familia?.[0]??'#fffbeb',harina=alba||tipo==='pan',oficio=harina||tipo==='plato';
  const saluda=accion==='saluda'||accion==='gracias'||accion==='canta'||accion==='prueba',regalo=tipo==='regalo'||tipo==='juguete';
  const forma=(d,c)=>curva(ctx,d,c);
  const sentado=accion==='descanso',silbato=accion==='silbato';
  // Patas cortas, un pie apoyado y el otro en el aire. Cada zapato
  // cambia de inclinación al despegar y al volver al suelo.
  for(const i of [-1,1]){
    const avance=i*paso;
    const remate=accion==='patea'&&i>0;
    const x=sentado?i*1.44+.32:remate?1.53:i*.82+avance*.72;
    const levanta=remate?.75:accion==='anda'?Math.max(0,i*Math.cos(fase)):0;
    l([i*.69,-2.22,x,-.65-levanta*.5],perfil,1.02);
    ctx.save();
    ctx.translate(x,-.41-levanta*.69);
    ctx.rotate(sentado?i*.29:remate?-.32:.26*avance);
    o(.14,0,.85,tinta,.45);
    o(.21,-.16,.77,'#864335',.34);
    l([-.35,-.32,.31,-.27],oro,.17);
    ctx.restore();
  }
  ctx.translate(0,sentado?1.01+.05*Math.cos(fase):-brinco*.24);
  if(tipo==='guia'||tipo==='libro'||tipo==='correo'||tipo==='cesta'){
    r(-2.48,-4.37,1.87,2.82,'#833e2c');
    forma('M-2.57-4.35h2.11v.82q-1.1 1.32-2.11 0Z',oro);
    o(-1.92,-3.36,.19,perfil);
  }
  forma('M-1.17-4.87Q-2.1-4.2-2.04-2.08Q-1.84-.98 .02-1.18Q2.02-1 1.97-2.11Q1.8-4.66 1.1-4.79Z',perfil);
  forma('M-1.12-4.8Q-2-4-1.96-1.99Q-.76-1.36 1.86-1.88Q2.1-3.58 1.19-4.8Z',tela);
  l([-1.86,-2.05,-.7,-1.83,1.73,-1.98],ribete,.31);
  if(oficio){
    forma('M-.95-4.56H1.1L1.54-2.06Q.16-1.4-1.34-1.96Z',marfil);
    l([-.54,-3.01,.48,-2.96,.4,-2.38,-.57,-2.39],'#efcf95',.17);
  }else if(tipo==='libro'||tipo==='correo')l([-1.33,-4.38,1.53,-1.99],'#ffc67a',.45);
  else{
    o(.35,-3.37,.18,oro);o(.35,-2.62,.18,oro);
  }
  if(familia){
    const cinta=abrigos[q.capa]??oro;
    l([-1.37,-4.27,-2.59,-3.88-.24*paso,-2.86,-3.24-.46*paso],cinta,.79);
    l([-1.53,-4.2,-.38,-3.96,1.66,-4.19],cinta,.96);
    l([-1.37,-4.37,-.46,-4.14,1.37,-4.37],crema,.19);
    if(tipo==='mameluco'){
      l([-1.46,-3.88,-.83,-2.84,.86,-2.84,1.35,-3.95],'#233f69',.53);
      o(-.83,-2.95,.23,oro);o(.86,-2.95,.23,oro);
    }
  }else if(q.navidad||harina) {
    l([-1.5,-4.19,-2.68,-3.77-.27*paso,-3.19,-4.13-.37*paso],ribete,.66);
    l([-1.7,-4.24,.12,-3.99,1.71,-4.21],tela,.92);
    l([-1.46,-4.04,-.54,-3.89,1.67,-4.11],ribete,.33);
  }
  // Cabeza en tres cuartos. El mechón, los reflejos en los ojos y
  // las puntas de las orejas siguen la inclinación de la mirada.
  ctx.save();
  ctx.translate(.11+.1*paso,-6.46);
  ctx.rotate(silbato?-.32:sueno?.19:accion==='abrazo'?.17:saluda?-.12:.065*paso);
  for(const i of [-1,1]) {
    o(1.94*i,-1.57,.89,sombra);o(1.94*i,-1.68,.81,crema);o(1.94*i,-1.65,.48,'#d6815e');
  }
  o(0,.02,2.61,piel,2.3);
  o(.09,-.11,2.48,marfil,2.09);
  forma('M-1.74-1.71q.4-.65 1.17-.67l-.21-.27q.69-.01 1.02.32l.21-.31q.65.25.8.79Z',marfil);
  o(-1.13,.68,.52,'#fa9272',.26);
  o(2.01,.57,.32,'#fa9272',.21);
  o(.8,.85,1.08,'#ffdfb2',.82);
  for(const i of [-.54,1.64]){
    if(silbato){
      o(i+.09,-.4,.39,tinta,.46);
      o(i,-.54,.13,marfil);
    }else if(sorpresa){
      o(i,-.32,.63,tinta,.71);
      o(i-.14,-.53,.27,marfil);
      l([i-.32,-1.39,i+.05,-1.62,i+.46,-1.51],perfil,.19);
    }else if(sueno||accion==='abrazo'||saluda){
      ctx.strokeStyle=tinta;ctx.lineWidth=.31;ctx.beginPath();ctx.arc(i,.09,.35,3.49,5.98);ctx.stroke();
    }else{
      o(i,-.19,.35,tinta,.43);
      o(i-.08,-.31,.12,marfil);
    }
  }
  forma('M.32.5C.28.19 1.32.13 1.28.49Q.78 1.21 .32.5Z',tinta);
  ctx.strokeStyle=tinta;ctx.lineWidth=.15;
  ctx.beginPath();ctx.moveTo(.8,.66);ctx.lineTo(.8,.87);
  ctx.quadraticCurveTo(.34,1.39,.09,.92);ctx.moveTo(.8,.87);ctx.quadraticCurveTo(1.21,1.34,1.42,.88);ctx.stroke();
  if(sorpresa){
    o(.79,1.12,.49,perfil,.46);
    o(.8,1.28,.31,'#ff7066',.16);
  }else if(accion==='conversa'||tipo==='musica'&&saluda)o(.82,1.2,.34,perfil,accion==='conversa'?.26+.17*Math.sin(fase):.28);
  if(docente){
    // Lentes de carey y flor de la maestra de la escuela.
    ctx.strokeStyle=perfil;ctx.lineWidth=.22;
    for(const x of [-.54,1.64]){
      ctx.beginPath();ctx.arc(x,-.18,.86,0,pi*2);ctx.stroke();
    }
    l([.29,-.26,.83,-.26],perfil,.22);
    l([-1.38,-.21,-2.24,-.53],perfil,.21);
    for(let i=0;i<5;i++)o(-1.47+.55*Math.sin(i*1.257),-2.03+.55*Math.cos(i*1.257),.46,'#ee3d49');
    o(-1.47,-2.03,.44,oro);
  }else if(sinGorra){
    forma('M-.92-1.71q.11-.82.89-1.28l-.02.51.94-.38-.17.9Z',marfil);
  }else if(lino){
    forma('M-2.05-1.78Q-1.96-3.62-.08-3.55Q1.43-3.46 2.02-2.06Z',tela);
    forma('M-.53-2.01Q.73-2.54 2.31-2.16L3.12-1.54L.11-1.83Z',oro);
    o(-.57,-3.55,.26,oro);
  }else if(tipo==='guia'){
    // Sombrero de guardabosques, ala vuelta y escudo de la sierra.
    forma('M-2.1-2.31L-1.65-3.64Q-1.3-4.21-.43-3.88L1.18-4Q1.77-3.96 2.14-2.05Z','#8b492c');
    forma('M-1.96-2.44L-1.42-3.52L-.57-3.48L1.26-3.81L1.83-2.47Z','#e69b4c');
    o(0,-2.12,3.18,'#7a362a',.44);
    o(.09,-2.3,3.09,'#ffcc76',.36);
    o(1.03,-2.99,.53,'#0a6a67');
    l([.72,-2.86,1.03,-3.18,1.31,-2.88],marfil,.15);
  }else if(tipo==='chico'){
    forma('M-2-2Q-2.52-4.77-3.38-3.75Q-2.6-5.81.43-4.02Q1.78-3.53 2.09-2.06Z','#784c9c');
    o(-3.26,-3.58,.76,'#ffa453');o(-3.37,-3.69,.57,oro);
    l([-2.11,-2.01,0,-2.44,2.01,-2.19],'#ffc4cc',.66);
    estrella(ctx,-.73,-3.28,.5,'#ffdc6f');
  }else if(tipo==='mameluco'){
    l([-2.36,-1.72,-.27,-2.62,2.47,-2.13],'#673d39',.71);
    for(const lado of [-1,1]){
      const a=.08+1.1*lado;
      o(a,-2.58,1.08,'#8d473c');o(a,-2.61,.94,'#ffa244');
      o(a,-2.68,.75,'#24445a');o(a-.12,-2.78,.53,'#37bec6');
      o(a+.06,-2.86,.26,marfil);
    }
  }else if(tipo==='grande'){
    forma('M-2.31-2.32C-3.03-3.86-1.02-4.04-.47-3.67C.46-3.84 2.52-3.61 2.13-2.22Z','#184052');
    forma('M-2.16-2.58Q-1.87-3.82-.52-3.48Q1.57-3.86 1.92-2.48Z','#337177');
    l([-1.83,-2.25,1.38,-2.19,2.54,-1.82],oro,.38);
    o(.26,-3.69,.31,'#ee7042');
  }else if(harina){
    forma('M-1.87-2.68Q-2.96-3.71-1.72-4.23Q-1.4-4.39-.93-4.25Q-.19-5.13.63-4.33Q2.68-4.74 1.86-2.78L1.56-1.87L-1.69-1.78Z','#eeb780');
    forma('M-1.84-2.96C-2.72-3.6-1.92-4.56-1.06-4.08C-.75-4.94.53-4.97.71-4.21C1.89-4.78 2.56-3.43 1.47-2.81L1.44-2.1H-1.54Z',marfil);
    l([-1.63,-2.12,-.12,-2.04,1.65,-2.27],tela,.42);
    for(const i of [-1,0,1])l([i*.86-.09,-3.34-.3*(1-Math.abs(i)),i*.71,-2.66],'#eacfa7',.21);
  }else if(paraguas){
    l([-1.79,-1.96,-.23,-2.22,1.97,-1.76],ribete,.37);
  }else if(q.navidad){
    forma('M-2.11-1.99Q-.71-5.82-3.2-3.31Q-2.77-5.64.35-4.03Q1.58-3.59 2.04-1.9Z',tela);
    o(-3.23,-3.22,.75,piel);o(-3.17,-3.3,.7,marfil);
    l([-2.07,-1.85,-.17,-2.02,2.04,-1.89],marfil,.66);
  }else if(rol===1){
    o(.03,-2.05,3.07,'#be6935',.57);o(.01,-2.22,3.1,oro,.48);
    forma('M-1.83-2.43L-1.62-3.31Q-.25-3.92 1.43-3.38L1.79-2.37Z','#f4ac48');
    l([-1.65,-2.59,-.35,-2.43,1.53,-2.58],tela,.4);
  }else if(rol===0){
    forma('M-2.16-1.87Q-1.41-4.75 1.79-2.65L2.21-1.93Z',tela);
    l([.41,-1.9,2.37,-1.94,2.92,-1.72],oro,.4);
  }
  ctx.restore();
  const carga=oficio||tipo==='cesta'||tipo==='flores'||tipo==='fruto';
  const mano=saluda?-5.74-.74*Math.sin(fase):-2.53+.46*paso;
  if(sorpresa){
    for(const i of [-1,1]){
      const alto=-5.14+.56*paso*i;
      l([1.51*i,-3.72,3.13*i,-3.86,3.56*i,alto],tela,1.04);
      o(3.56*i,alto,.79,piel);o(3.56*i,alto-.14,.71,marfil);
      o(3.56*i,alto-.05,.35,'#e88663');
    }
    return;
  }
  if(silbato){
    // El brazo señala el viaducto, con las dos orejas despejadas.
    l([-1.47,-3.52,-2.3,-2.6, -1.03,-2.12],tela,1.1);
    o(-1,-2.12,.64,marfil);
    const alto=-5.43+.55*Math.sin(fase);
    l([1.46,-3.46,2.61,-3.66,3.52,alto],tela,1.13);
    o(3.52,alto,.78,piel);
    o(3.53,alto-.12,.71,marfil);
    return;
  }
  if(sentado||accion==='conversa'){
    for(const lado of [-1,1]){
      const dx=sentado?1.22:1.83,dy=sentado?-2.1:-3.62+lado*.56*Math.sin(fase);
      l([lado*1.51,-3.49,lado*2,-2.8,lado*dx,dy],tela,1.05);
      o(lado*dx,dy,.69,piel);
      o(lado*dx,dy-.09,.61,marfil);
    }
    return;
  }
  if(accion==='palmas'||accion==='prueba'){
    // Manos a la altura del pecho. El farol queda en el suelo durante
    // la canción. Las cuatro poses comparten la caché del caminante.
    const palmas=accion==='palmas', ritmo=.5+.5*Math.cos(fase);
    const centro=.46, manos=palmas?1.48-.91*ritmo:.93;
    const y=palmas?-3.14-.23*ritmo:-2.37-1.23*ritmo;
    if(tipo==='farol'){
      l([-3.23,-1.3,-2.69,-2.43,-2.11,-1.3],tinta,.29);
      r(-3.55,-1.62,1.74,1.63,'#c14027');r(-3.31,-1.43,1.27,1.19,'#ffed8f');
    }
    if(!palmas){
      o(centro,y,1.12,'#b45a25',.8);
      o(centro,y-.13,1,'#ffc662',.63);
      l([.14,y-.48,.41,y-.21,.78,y-.56],marfil,.21);
    }
    for(const i of [-1,1]){
      const x=centro+i*manos;
      l([i*1.4,-3.36,i*1.63,-2.23,x,y],tela,1.23);
      o(x,y,.66,piel);o(x,y-.06,.56,marfil);
    }
    return;
  }
  if(accion==='ofrece'||accion==='gracias'){
    // El codo sostiene el lado de atrás. La pata libre se extiende
    // y, al agradecer, vuelve al pecho sin invadir la otra cara.
    const estira=accion==='ofrece';
    l([-1.39,-3.56,-1.86,-2.39,-.15,-2.1],tela,1.14);
    o(-.16,-2.03,.55,crema);
    const x=estira?2.87:1.37;
    l([1.19,-3.66,2.08,-2.51,x,-2.01],tela,1.05);
    o(x,-2.02,.7,piel);o(x,-2.08,.65,marfil);
    return;
  }
  if(carga&&!saluda){
    l([-1.33,-3.52,-1.88,-2.16,-.18,-2.08],tela,1.13);
  }else if(accion!=='canta'){
    l([-1.33,-3.52,saluda?-2.52:-2.16,-3.23,saluda?-3.33:-2.27,mano],tela,1.07);
    o(saluda?-3.33:-2.27,mano,.64,piel);
    o(saluda?-3.29:-2.23,mano-.09,.59,crema);
  }
  l([1.18,-3.68,2.16,-2.76],tela,1);
  if(accion==='abrazo'){
    l([-1.67,-3.84,-.85,-2.73,1.57,-3.13,2.54,-3.66],tela,1.18);
    o(2.61,-3.72,.72,crema);return;
  }else if(reparto||familia){
    o(2.12,-2.63,.62,piel);o(2.27,-2.76,.57,crema);
    if(alba&&!saluda)o(-1.82,-2.26,.58,crema);
    return;
  }else if(paraguas){
    // La varilla bordea la oreja. Cuatro paños y un remate a juego
    // caben incluso cuando las dos sombrillas se dan la cara.
    const sol=rol===1?'#83edcb':rol===0?'#ffd065':'#91dcff';
    const ala=rol===1?'#007c89':rol===0?'#d93338':'#2d5ba2';
    l([1.74,-2.87,1.83,-2.1,2.35,-2.21,2.45,-3.61,3.07,-4.27,3.07,-9.5],perfil,.38);
    l([2.98,-4.24,2.98,-9.5],oro,.13);
    o(-.08,-12.09,.34,oro);
    forma('M-4.04-9.28Q-3.27-11.92 0-12Q3.21-11.93 4.04-9.28Q3.04-8.5 2.02-9.28Q1-8.42 0-9.28Q-1-8.42-2.02-9.28Q-3.04-8.5-4.04-9.28Z',perfil);
    forma('M-3.94-9.35Q-3.11-11.84 0-11.95Q3.15-11.84 3.94-9.35Q3.04-8.75 2-9.35Q.99-8.64 0-9.35Q-1-8.64-2-9.35Q-3.04-8.75-3.94-9.35Z',ala);
    forma('M-2-9.35Q-1.91-11.39 0-11.95V-9.35Q-1-8.64-2-9.35ZM0-11.95Q1.88-11.56 2-9.35Q3.04-8.75 3.94-9.35Q3.15-11.84 0-11.95Z',sol);
    l([-3.06,-10.56,-2.36,-11.08,-1.52,-11.36],marfil,.22);
    o(1.08,-10.14,.32,marfil);
    o(3.46,-8.9,.19,'#a3edff',.33);
    o(2.35,-2.9,.57,crema);
    return;
  }else if(tipo==='farol'){
    l([2,-3.12,3,-6.3,4.28,-6.16],tinta,.51);
    o(4.3,-4.5,2.64,'#ffc34346');
    r(3.36,-5.8,1.85,2.6,'#b5412a');r(3.57,-5.46,1.44,1.92,'#fffba4');
  }else if(tipo==='estrella'||tipo==='bandera'){
    l([2.1,-1.74,3.86,-9.03],tinta,.36);
    if(tipo==='estrella')estrella(ctx,3.87,-8.9,2.2,'#ffe059');
    else{
      r(3.63,-9.1,4.1,2.8,'#2767c6');r(3.53,-8.19,4.1,.93,crema);
    }
  }else if(tipo==='cometa'){
    o(2.2,-3.32,.83,oro);o(2.2,-3.32,.4,tinta);
  }else if(tipo==='camara'){
    l([-.58,-4.76,1.08,-2.92,1.89,-4.45],oro,.37);
    forma('M.43-4.65H3.62Q4.09-4.61 4.07-4.13V-2.59Q4.08-2.01 3.61-2.01H.34Q-.12-2.02-.09-2.64V-4.22Q-.06-4.63.43-4.65Z',tinta);
    r(.44,-5.02,1.32,.62,oro);r(.21,-4.22,.86,.5,marfil);
    o(2.56,-3.44,1.27,'#b9fcff');o(2.56,-3.44,.89,'#296785');o(2.85,-3.6,.42,crema);
  }else if(tipo==='globo'){
    l([1.73,-2.8,5.21,-9.77],crema,.26);
    o(5.29,-10.59,1.74,rol?'#25cdce':'#ef4c46',1.99);o(4.58,-11.13,.43,crema);
  }else if(tipo==='libro'){
    // El libro se abre por debajo de la bufanda, con una hoja suelta.
    forma('M-.08-4.06Q.84-4.32 1.91-3.71Q2.84-4.29 4-4.12V-1.57Q2.93-1.77 1.91-1.18Q.87-1.79-.08-1.57Z','#205497');
    forma('M.18-3.97Q1.15-4.04 1.91-3.53Q2.97-4.12 3.74-3.98V-1.89Q2.99-2.1 1.91-1.55Q1.21-2.04.18-1.91Z',marfil);
    l([1.9,-3.54,1.9,-1.63],'#bd8454',.21);
    l([.44,-3.12,.98,-3.08,1.37,-2.79],'#3d8c97',.22);
    if(accion==='lee'){
      const x=1.88+1.67*Math.cos(fase);
      l([1.9,-3.45,x,-4.38,x,-2.44,1.9,-1.52],'#ffc56a');
    }
  }else if(tipo==='pelota'){
    l([-.5,-3.59,1.18,-2.93,1.8,-3.32],oro,.41);
  }else if(regalo){
    r(.48,-4.18,3.56,2.64,rol?'#f4583c':'#187765');r(.19,-4.51,4.15,.69,oro);r(1.86,-4.72,.66,3.17,oro);
    o(1.51,-4.81,.72,oro,.39);o(2.96,-4.8,.67,oro,.37);
  }else if(tipo==='musica'){
    l([.2,-2.56,4.87,-4.56],'#834135',.65);
    l([4.37,-4.42,5.23,-4.83],perfil,.85);
    o(4.42,-4.95,.17,oro);o(5.07,-4.27,.17,oro);
    o(.72,-2.56,1.61,'#a55430',1.36);o(1.99,-3,1.16,'#a55430',.91);
    o(.76,-2.65,1.4,oro,1.17);o(1.99,-3.1,1.1,'#ef9a3c',.84);
    o(1.38,-2.89,.62,marfil);o(1.38,-2.89,.42,tinta);
    l([.07,-2.31,4.84,-4.52],'#fff3d9',.12);
    o(2.96,-3.27,.44,crema);
    if(accion==='canta'){
      const y=-2.75+.75*Math.sin(fase);
      l([-1.35,-3.45,-1.22,-2.48,.65,y],tela,1.02);
      o(.73,y,.57,marfil);
    }
    return;
  }else if(tipo==='agua'){
    o(2.58,-2.95,1.6,'#52b8d8');r(2.03,-5,1.3,1.04,'#2a7882');
  }else if(tipo==='correo'){
    r(.44,-4.43,3.03,2.47,crema);l([.52,-4.39,2.02,-3.03,3.33,-4.39],'#964738',.19);
  }else {
    // La canasta descansa sobre la cintura: las hogazas no tapan la
    // cara. Las hendiduras y el paño distinguen pan, fruta y flores.
    const plato=tipo==='plato';
    o(1.66,-2.83,2.36,'#854434',.69);
    if(plato){
      o(1.66,-3.05,2.19,marfil,.63);
      o(1.66,-3.25,1.61,oro,.49);
      l([.71,-3.36,1.71,-3.26,2.24,-3.4],verdeHoja,.21);
    }else{
      for(const i of [0,1,2]){
        const x=i*1.14+.49,y=-3.09-(i%2)*.25;
        if(tipo==='flores'){
          l([x,-2.76,x,-4.19],verdeHoja,.31);
          for(const lado of [-1,1])o(x+lado*.35,y-.52,.4,i===1?marfil:'#ee4a75');
          o(x,y-.77,.46,i===1?marfil:'#ee4a75');o(x,y-.5,.31,oro);
        }else if(tipo==='fruto'||tipo==='cesta'){
          o(x,y,.72,i===1?'#ef4a39':'#ff952a');
          l([x-.31,y-.55,x+.23,y-.93],verdeHoja,.33);
        }else{
          o(x,y,.81,'#c56727',.78);
          o(x-.11,y-.07,.68,'#ffbf51',.63);
          l([x-.35,y-.42,x+.04,y-.11],marfil,.22);
        }
      }
      forma('M-.75-2.82L.01-1.44Q1.47-.91 3.31-1.37L4.01-2.85Z','#a4522e');
      l([-.61,-2.81,1.72,-2.68,3.94,-2.79],oro,.42);
      l([-.02,-1.95,1.72,-1.87,3.43,-1.99],'#e9a454',.26);
      forma('M2.41-2.81H3.98L3.31-1.54Z',marfil);
    }
    if(!saluda)o(-.3,-2.29,.56,crema);
  }
  const mx=tipo==='musica'?.13:carga?(saluda?1.4:2.39):1.74;
  o(mx,-2.45,.57,crema);
  o(mx-.12,-2.58,.22,marfil);
}

// Como las caras, se dibujan a la densidad de los adoquines.
// El blanco cálido del canto ayuda a leerlos a la luz de los faroles.
export function pasarRecado(ctx,{x,y,k,lado,pieza,pulso,op}) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(lado*k,k);
  ctx.globalAlpha*=op;
  ctx.lineCap='round';ctx.lineJoin='round';
  const l=(ps,c,w)=>puntos(ctx,ps,c,w);
  const o=(a,b,rx,ry,c)=>ovalo(ctx,a,b,rx,ry,c);
  const r=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h);};
  const f=(d,c)=>curva(ctx,d,c);
  const azul='#2474b8',hoja='#348357',rojo='#dd333c';
  switch(pieza){
    case 'barquito':
      l([-1.09,.32,-.05,-1.25,1.12,.32],crema);
      l([-.05,-1.25,.12,.12,1.12,.32],'#90d5ef');
      l([-1.93,-.18,0,.28,1.93,-.18,1.14,.98,-1.14,.98],rojo);
      l([-1.93,-.18,0,.28,1.93,-.18],oro,.23);
      break;
    case 'libro':
      f('M-1.88-.62Q-.96-.97 0-.38Q.94-.95 1.88-.62V1Q.76.84 0 1.23Q-.86.79-1.88 1Z',azul);
      f('M-1.61-1Q-.92-1.27 0-.7Q.92-1.27 1.61-1V.56Q.51.4 0 .84Q-.65.42-1.61.56Z',crema);
      l([0,-.61,0,.84],'#d48e59',.22);
      r(.73,-1,.42,1,rojo);
      break;
    case 'mango':
      o(.11,.21,1.35,.99,rojo);o(-.18,.01,1.15,.82,'#ffa62f');
      o(-.68,-.26,.36,.19,crema);
      f('M.13-.56Q.27-1.51 1.67-1.09Q1.12-.19.13-.56Z',hoja);
      break;
    case 'flor':
      l([-1.51,.82,.41,-.18],hoja,.38);
      f('M-.55.24Q-1.81.64-1.55-.97Q-.31-.72-.55.24Z','#73c953');
      for(const i of [-1,1])for(const j of [-1,1])o(.55+i*.57,j*.52,.61,.59,j<0?'#ff858f':rojo);
      o(.55,0,.55,.55,oro);
      break;
    case 'hogaza':
    case 'comal':
      o(0,.41,1.95,.66,azul);o(0,.19,1.88,.55,crema);
      o(0,-.11,1.53,pieza==='comal'?.55:.89,'#c87630');
      o(-.07,-.32,1.36,pieza==='comal'?.43:.72,'#ffbc4c');
      for(const i of [-1,1])l([i*.49,-.61,i*.49-.21,-.11],crema,.22);
      break;
    case 'tamal':
      l([-1.85,-.26,.99,-1.03,1.84,.3,-.93,1.1],hoja);
      l([-1.85,-.26,1.1,-.41,1.84,.3,-.93,1.1],'#7bb044');
      l([-.51,-.84,.35,.96],oro,.35);
      break;
    case 'escarapela':
      for(const i of [-1,1])l([.07,-.24,i*1.21,1.12,i*1.58,.48],crema);
      o(0,-.25,1,1,azul);o(0,-.25,.63,.63,crema);o(0,-.25,.28,.28,oro);
      break;
    case 'cancion':
      l([-.89,.5,-.89,-.72,.96,-1,.96,.23],oro,.46);
      o(-1.19,.69,.67,.5,crema);o(.63,.48,.66,.51,crema);
      break;
    case 'farol':
      r(-.96,-.86,1.92,1.84,rojo);r(-.61,-.65,1.22,1.41,oro);
      o(0,.14,.37,.55,'#fffbe0');
      l([-1.17,-.67,0,-1.3,1.17,-.67],tinta);
      r(-1.1,.87,2.2,.32,'#7c3942');
      break;
    case 'estrella':
      estrella(ctx,0,0,1.28,oro);estrella(ctx,0,0,.73,crema);
      break;
    case 'corazon':
      ctx.scale(.8+.19*pulso,.8+.19*pulso);
      f('M0 1.19C-2.86-.35-1.1-1.99 0-.81C1.1-1.99 2.86-.35 0 1.19Z','#fc3b54');
      o(-.79,-.54,.22,.22,crema);
      break;
    default:
      r(-1.52,-.61,3.04,1.69,rojo);r(-1.7,-.9,3.4,.46,oro);r(-.25,-.96,.5,2.04,crema);
      for(const i of [-1,1])o(i*.45,-1,.56,.3,oro);
  }
  ctx.restore();
}

// Dibujar la ropa una vez por turno. Cada cuadro reaprovecha las
// siluetas a la densidad efectiva de la calle, incluso en un iPhone ×3.
export function telar(obra,escalaPlaza,host) {
  const cache=new Map();
  // Evitar que el vestuario de todos los relatos permanezca en memoria.
  // Mantener los últimos moldes dentro de 5 MB de píxeles RGBA en total.
  let area=0;
  function guardar(clave,foto){
    area+=foto.width*foto.height;
    while(cache.size&&(area>1250000||cache.size>=96)){
      const [id,c]=cache.entries().next().value;
      area-=c.width*c.height;
      c.width=c.height=1;
      cache.delete(id);
    }
    cache.set(clave,foto);
  }
  // En el muelle la misma figura puede pedir otra densidad. La clave
  // del molde ya incluye su tamaño, también al volver a la plaza.
  function pintar(ctx,actor,escala=escalaPlaza) {
    const {rol,tipo,marcha,fase,gesto}=actor;
    const k=obra.calle.u*actor.k;
    if(!(k>0))return;
    const d=Math.min(12,k*escala);
    const accion=actor.trato??(actor.abrazo>.21?'abrazo':marcha?'anda':gesto==='saludo'?'saluda':'mira');
    const i=Math.round(fase/(2*pi)*(marcha?10:4))%(marcha?10:4);
    const clave=tipo+'-'+rol+'-'+accion+'-'+i+(actor.sueno?'s':'')+(actor.sorpresa?'!':'')+(actor.sinGorra?'g':'')+'-'+d;
    let lienzo=cache.get(clave);
    if(lienzo){
      cache.delete(clave);
      cache.set(clave,lienzo);
    }else {
      lienzo=document.createElement('canvas');
      lienzo.width=Math.ceil(16*d);lienzo.height=Math.ceil(14*d);
      const cara=lienzo.getContext('2d');
      if(!cara)return;
      cara.setTransform(d,0,0,d,7*d,13*d);
      pintarFigura(cara,actor,obra.programa,2*pi*i/(marcha?10:4),accion);
      const {noche,mojado,claro}=obra.programa;
      cara.globalCompositeOperation='source-atop';
      cara.fillStyle=noche?'#24366050':mojado?'#3a576e37':claro?'#723a2013':'#8c472e21';
      cara.fillRect(-7,-13,16,14);
      guardar(clave,lienzo);
    }
    ctx.save();
    ctx.translate(Math.round(actor.x*escala)/escala,Math.round(actor.y*escala)/escala);
    ctx.scale(actor.lado*k,k);
    ctx.globalAlpha*=actor.luz;
    ovalo(ctx,0,0,tipo==='gato'?3.1:2.68,.57,'#18203266');
    if(actor.salto)ctx.translate(0,-actor.salto);
    if(actor.abrazo)ctx.rotate(.094*actor.abrazo);
    if(actor.inclina)ctx.rotate(actor.inclina);
    // Copia 1:1. El segundo suavizado borraba los ojos y la línea
    // del gorro en pantallas con tres píxeles por punto.
    if(k*escala<=12){
      ctx.scale(1/(k*escala),1/(k*escala));
      ctx.drawImage(lienzo,-Math.round(7*k*escala),-Math.round(13*k*escala));
    }else ctx.drawImage(lienzo,-7,-13,16,14);
    ctx.restore();
  }
  const tienda=prepararTienda(obra,host);
  return {pintar,fachada:tienda.vapor,liberar:()=>{
    tienda.quitar();
    for (const c of cache.values())c.width=c.height=1;
    cache.clear();area=0;
  }};
}


// El adorno viaja en el mismo barquito al cambiar de escena. Su forma
// cabe dentro del vaso. Solo cambian los remates y la carga.
function barcaDeFiesta(ctx,{figura,color},t){
  const burdeos='#972c39',blanco='#fff8e4',sol='#ffbf32';
  const l=(xy,c,w)=>puntos(ctx,xy,c,w);
  const o=(x,y,r,c)=>ovalo(ctx,x,y,r,r,c);
  if(figura==='paquete'){
    ctx.fillStyle='#e53844';ctx.fillRect(-1.11,-2.24,2.22,1.74);
    for(const d of [-1,1])ovalo(ctx,.49*d,-2.43,.59,.36,sol);
    l([0,-.57,0,-2.38],sol,.43);
    l([-1.2,-2,1.2,-2],blanco,.31);
  }else if(figura==='tren'){
    // La chimenea y el techo de la locomotora de juguete.
    l([-1.37,-.48,-1.37,-2.71,.04,-2.71,.04,-1.92,1.47,-1.92,1.47,-.48],color);
    l([-.96,-2.15,-.51,-2.15],blanco,.52);
    l([-1.51,-2.65,.18,-2.65],sol,.43);
    l([1,-2,1,-2.64],burdeos,.51);
    for(const x of [-.9,.79])o(x,-.69,.45,sol);
  }else if(figura==='corona'){
    l([-1.32,-.53,-1.71,-2.45,-.61,-1.78,0,-3.27,.66,-1.78,1.7,-2.46,1.31,-.53],sol);
    for(const d of [-1,0,1])o(1.58*d,d?-2.45:-3.17,.33,blanco);
    o(0,-1.25,.42,'#cc3957');
  }else if(figura==='farol'||figura==='candela'){
    const farol=figura==='farol';
    if(farol){
      l([-.57,-2.64,0,-3.44,.57,-2.64],sol,.25);
      l([-1.3,-2.41,0,-3.21,1.3,-2.41],color);
    }
    ctx.fillStyle=color;ctx.fillRect(-1.04,-2.49,2.08,2.06);
    ctx.fillStyle=blanco;ctx.fillRect(-.71,-2.27,1.42,1.56);
    const y=farol?-1.68:-2.94;
    const brilla=.5+.5*Math.sin(t*5.3);
    o(0,y,1.85+.46*brilla,'#ffc63853');
    ovalo(ctx,.12*brilla,y,.4,.65+.28*brilla,farol?sol:'#fff884');
    o(0,y+.24,.29,blanco);
  }else if(figura==='lucero'){
    o(0,-1.94,2.38,'#fdbc3b61');
    estrella(ctx,0,-1.89,1.78,sol);
    estrella(ctx,0,-1.89,.74+.14*Math.cos(t*3.9),blanco);
  }else{
    l([-.09,-.64,-.09,-3.09,-1.61,-.64],blanco);
    l([.23,-.64,.23,-2.72,1.42,-.64],color);
    l([0,-3.29,1.4,-3.02,0,-2.52],sol);
  }
  l([-2.33,-.56,-1.23,.41,1.28,.41,2.27,-.56],burdeos);
  l([-2.28,-.54,2.23,-.54],'#ffcf72',.38);
}

function rondaDeLuces(ctx,{luces,color},t){
  // Las luces se encienden al pasar una onda. Durante las posadas se
  // suma una por cada casa que abrió la puerta, de izquierda a derecha.
  const paso=(t*1.78)%(luces+3)-1;
  for(let i=0;i<luces;i++){
    const x=(i-3.5)*1.93, y=2.19-.0197*x*x;
    const luz=Math.max(0,1-Math.abs(i-paso));
    if(luz){
      ovalo(ctx,x,y,.96+1.26*luz,1+1.37*luz,'#ffbe3955');
      ovalo(ctx,x,-.66,.47+.93*luz,.13+luz*.14,'#fffabbc4');
    }
    ovalo(ctx,x,y,.43+.18*luz,.52+.21*luz,i%2?color:oro);
    ovalo(ctx,x-.05,y-.07,.26+.14*luz,.3+.19*luz,'#fffbd3');
  }
}

// Dos arcos de agua y un barquito de papel con una vela doblada. Todas
// las luces y los objetos de la calle comparten un único fotograma.
export function aguaDeLaPila(ctx,[x,y,k],t,{noche,mojado,barca},barquito=true) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(k,k);
  ctx.lineJoin=ctx.lineCap='round';
  // El mástil de piedra queda delante de los pasos que cruzan el atrio.
  puntos(ctx,[-2.26,-1,-.78,-1.84,-.55,-5.1,-2.9,-6.1,-3.52,-7,3.52,-7,2.9,-6.1,.55,-5.1,.78,-1.84,2.26,-1],noche?'#724d4b':'#b26d43');
  ovalo(ctx,0,-7,3.8,.82,noche?'#f7c374':'#ffecae');
  ovalo(ctx,0,-7.11,2.99,.48,'#219ea4');
  ovalo(ctx,0,-7.88,.82,.89,oro);
  for(const lado of [-1,1]){
    for(let j=0;j<4;j++){
      const a=(t*1.86+j*.25+(lado===1?.1:0))%1;
      const u=lado*(2.96+2.84*a*(2-a)), v=-7+5.6*a*a;
      ovalo(ctx,u,v,.23,.37,'#fffde6');
      if(j>1)continue;
      const b=(t*1.37+lado*.19+j*.5+1)%1;
      ovalo(ctx,lado*2.66*b,-8-7*b*(1-b)+.85*b,.22,.32,'#c9ffff');
    }
    const q=(t*1.08+lado*.15+1)%1;
    ctx.globalAlpha=1-q;
    ctx.strokeStyle='#e1fff9';
    ctx.lineWidth=.32;
    ctx.beginPath();
    ctx.ellipse(5.9*lado,-1.33,.24+1.26*q,.16+q*.34,0,0,2*pi);ctx.stroke();
    ctx.globalAlpha=1;
  }
  if(barca)rondaDeLuces(ctx,barca,t);
  if(!mojado&&barquito) {
    ctx.translate(3.24*Math.cos(t*.51),.28*Math.sin(t*2.47));
    ctx.rotate(.16*Math.sin(t*2.85));
    if(barca)barcaDeFiesta(ctx,barca,t);
    else{
      puntos(ctx,[-1.92,-.55,-.8,.32,1,.32,1.76,-.55],'#ff6937');
      puntos(ctx,[.05,-.62,.05,-2.68,-1.28,-.62],crema);
      puntos(ctx,[.19,-.62,.19,-2.6,1.02,-.62],oro);
    }
  }
  ctx.restore();
}

// El mostrador forma parte del edificio. Un único sello vectorial
// detrás de los vecinos y delante de las fachadas, sin tapar a nadie.

function prepararTienda({puesto,programa,calle},host) {
  const local=host.querySelector('.v-pueblo > .v-tiendita');
  if(!puesto||!local)return {vapor(){},quitar(){}};
  // La lona de tiendas.svg sube 8,97 unidades desde el umbral.
  // En Navidad la guirnalda llega a 1,62 bajo la cornisa. Conservar
  // un poco de aire entre las cintas y el toldo de cada fachada.
  const [x,y,escala]=puesto,t=programa.puesto;
  const alto=calle?.umbrales?.find(v=>v.puerta===puesto)?.alto??9;
  const k=escala*Math.min(.75,(alto-(programa.navidad?2:1.15))/8.97);
  local.setAttribute('transform',`translate(${x} ${y}) scale(${k})`);
  local.setAttribute('href',tiendas+'#tienda-'+t);
  const vapor=['pan','cafe','comal','tamales'].includes(t);
  function nube(g,reloj){
    if(!vapor)return;
    g.save();g.translate(x,y);g.scale(k,k);
    g.strokeStyle=crema;
    g.lineWidth=.39;g.lineCap='round';
    for(let i=0;i<3;i++){
      const q=(reloj*.52+i*.36)%1;
      const px=i*1.04-1+Math.cos(q*5)*.51+4.5*q,py=-7.7-2.25*q;
      g.globalAlpha=.88*Math.sin(pi*q);
      g.beginPath();g.moveTo(px,py);
      g.bezierCurveTo(px+.7,py-.36,px-.71,py-1.08,px+.4,py-1.68);
      g.stroke();
    }
    g.restore();
  }
  return {vapor:nube,quitar(){local.removeAttribute('href');local.removeAttribute('transform');}};
}

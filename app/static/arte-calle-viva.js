// Una lámina diminuta por postura reutilizada durante todo el turno.
// Las coordenadas van en unidades de calle. El suelo de cada figura es 0.
const crema='#fff6dd',piel='#efba83',tinta='#362135',oro='#ffcb56';
const chaquetas=['#db443a','#13a495','#4263ac','#86459a'];
const pi=Math.PI;
function puntos(ctx,ps,c,w=0){
  ctx.beginPath();
  for(let i=0;i<ps.length;i+=2){
    if(i===0)ctx.moveTo(ps[i],ps[i+1]);
    else ctx.lineTo(ps[i],ps[i+1]);
  }
  if(w){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke();}
  else {ctx.fillStyle=c;ctx.closePath();ctx.fill();}
}
function ovalo(ctx,x,y,rx,ry,c){
  ctx.fillStyle=c;
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,2*pi);
  ctx.fill();
}
function estrella(ctx,x,y,tam,c){
  const pts=[];
  for(let i=0;i<10;i++){
    const a=i*pi/5-pi/2,k=i%2?.49*tam:tam;
    pts.push(x+k*Math.cos(a),y+k*Math.sin(a));
  }
  puntos(ctx,pts,c);
}

function pintarFigura(ctx,{tipo,rol},q,fase,accion) {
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
  const tela=q.navidad?['#d8323d','#138160','#cf632b','#486fb9'][rol]:chaquetas[rol];
  const ribete=rol%2?oro:'#85ede0';
  for(const i of [-1,1]){
    const x=i*.77+i*paso*.86,y=-.3-Math.max(0,i*Math.cos(fase))*(accion==='anda'?.63:0);
    l([i*.66,-2.14,x,y],tinta,.87);
    o(x+.17,y,.77,tinta,.38);
  }
  ctx.translate(0,-brinco*.26);
  const regalo=tipo==='regalo'||tipo==='juguete';
  if(tipo==='libro'||tipo==='correo'||tipo==='pan'){
    r(-2.47,-4.35,1.86,2.82,'#833e2c');r(-2.56,-4.27,1.7,1.24,oro);
  }
  o(-.4,-2.74,1.65,'#3d2634',1.74);
  l([-1.31,-4.81,1.36,-4.81,2,-1.63,-1.95,-1.63],tela);
  l([-1.78,-1.93,1.75,-1.93],ribete,.41);
  if(['plato','pan'].includes(tipo))l([-.7,-4.39,1,-4.39,1.47,-1.95,-1.1,-1.95],crema);
  if(tipo==='libro'||tipo==='correo')l([-1.1,-4.68,1.7,-2.05],'#ffc67a',.46);
  if(q.navidad) {
    l([-1.5,-4.31,-2.61,-3.48-.27*paso,-3.15,-3.58-.37*paso],ribete,.75);
    l([-1.6,-4.53,1.6,-4.48],ribete,.82);
  }
  ctx.save();
  ctx.translate(.12+.11*paso,-6.28);
  ctx.rotate(.05*paso);
  for(const i of [-1,1]) {
    o(1.93*i,-1.54,.88,crema);o(1.93*i,-1.54,.5,'#ce7d51');
  }
  o(0,.04,2.59,piel,2.3);o(.04,-.17,2.5,crema,2.12);
  o(1,.83,1.04,'#ffddac',.72);
  o(-1.06,.6,.53,'#fa9272',.26);
  o(.92,.58,.37,tinta,.3);
  for(const i of [-.48,1.69])o(i,-.21,.32,tinta,accion==='saluda'?.19:.4);
  if(tipo==='pan'){
    o(-.3,-2.29,1.91,crema,.8);o(-.95,-2.94,1.17,crema,.74);o(.48,-2.97,1,crema,.68);
    r(-1.92,-2.03,3.63,.43,tela);
  }else if(q.navidad){
    l([-2.21,-1.76,-1.15,-3.8,-2.78,-3.22,-1.76,-4.4,.77,-3.88,2.25,-1.67],tela);
    o(-2.75,-3.18,.76,crema);l([-2.14,-1.86,2.05,-1.82],crema,.65);
  }else if(rol===1){
    o(0,-1.99,3.05,oro,.56);o(-.22,-2.59,1.81,'#ee963a',.86);r(-1.85,-2.43,3.49,.43,tela);
  }else if(rol===0){
    l([-2.51,-1.94,-1.39,-2.84,.8,-3.04,2.39,-1.82],tela);
    l([.4,-1.71,2.93,-1.91],oro,.48);
  }
  ctx.restore();
  const saluda=accion==='saluda',mano=saluda?-5.63-.94*Math.sin(fase):-2.38+.38*paso;
  l([-1.31,-3.77,-2.39,mano],tela,.91);
  o(-2.42,mano,.58,crema);
  l([1.18,-3.68,2.08,-2.96],tela,.9);
  if(q.mojado||tipo==='paraguas'){
    l([2.15,-2.74,2.18,-10.3],tinta,.38);
    o(.57,-9.61,5.25,tela,2.07);
    o(.62,-9.88,2.64,oro,1.74);
    l([-4.38,-9.07,5.52,-9.07],crema,.47);
  }else if(tipo==='farol'){
    l([2,-3.12,3,-6.3,4.28,-6.16],tinta,.51);
    o(4.3,-4.5,2.64,'#ffc34346');
    r(3.36,-5.8,1.85,2.6,'#b5412a');r(3.57,-5.46,1.44,1.92,'#fffba4');
  }else if(tipo==='estrella'||tipo==='bandera'||tipo==='cometa'){
    l([2.1,-1.74,3.86,-9.03],tinta,.36);
    if(tipo==='estrella')estrella(ctx,3.87,-8.9,2.2,'#ffe059');
    else if(tipo==='cometa'){
      l([3.88,-9,6,-7.79,4.27,-5.6,2.79,-7.8],oro);l([3.86,-9,5.9,-7.8,3.97,-7.59],tela);
    }else {
      r(3.63,-9.1,4.1,2.8,'#2767c6');r(3.53,-8.19,4.1,.93,crema);
    }
  }else if(regalo||tipo==='libro'){
    r(.48,-4.18,3.56,2.64,rol?'#f4583c':'#187765');r(.19,-4.51,4.15,.69,oro);r(1.86,-4.72,.66,3.17,oro);
    o(1.51,-4.81,.72,oro,.39);o(2.96,-4.8,.67,oro,.37);
  }else if(tipo==='musica'){
    l([.2,-2.58,4.54,-4.98],'#824336',.76);
    o(.88,-2.78,1.56,'#e28a36',1.27);o(1.63,-3.19,.55,tinta);
  }else if(tipo==='agua'){
    o(2.58,-2.95,1.6,'#52b8d8');r(2.03,-5,1.3,1.04,'#2a7882');
  }else if(tipo==='correo'){
    r(.44,-4.43,3.03,2.47,crema);l([.52,-4.39,2.02,-3.03,3.33,-4.39],'#964738',.19);
  }else {
    l([.17,-3.03,4.08,-3.03,3.38,-1.56,1.08,-1.56],'#b66531');
    for(let j=0;j<3;j++)o(1+j,-3.67+.22*(j%2),.8,tipo==='flores'?'#f56494':j===1?'#fff0b2':'#e9a23f',tipo==='pan'?1.54:.81);
    l([.2,-3.25,4.16,-3.25],oro,.55);
  }
  o(1.74,-2.62,.55,crema);
}

// Dibujar la ropa una vez por turno. Cada cuadro reaprovecha las
// siluetas a la densidad efectiva de la calle, incluso en un iPhone ×3.
export function telar(obra,escala) {
  const cache=new Map();
  function pintar(ctx,actor) {
    const {rol,tipo,marcha,fase,gesto}=actor;
    const k=obra.calle.u*actor.k;
    const accion=marcha?'anda':gesto==='saludo'?'saluda':'mira';
    const i=Math.round(fase/(2*pi)*(marcha?10:4))%(marcha?10:4);
    const clave=rol+'-'+accion+'-'+i;
    let lienzo=cache.get(clave);
    if(!lienzo) {
      lienzo=document.createElement('canvas');
      const d=Math.min(12,k*escala);
      lienzo.width=Math.ceil(16*d);lienzo.height=Math.ceil(14*d);
      const cara=lienzo.getContext('2d');
      if(!cara)return;
      cara.setTransform(d,0,0,d,7*d,13*d);
      pintarFigura(cara,{tipo,rol},obra.programa,2*pi*i/(marcha?10:4),accion);
      const {noche,mojado,claro}=obra.programa;
      cara.globalCompositeOperation='source-atop';
      cara.fillStyle=noche?'#24366050':mojado?'#3a576e37':claro?'#723a2013':'#8c472e21';
      cara.fillRect(-7,-13,16,14);
      cache.set(clave,lienzo);
    }
    ctx.save();
    ctx.translate(Math.round(actor.x*escala)/escala,Math.round(actor.y*escala)/escala);
    ctx.scale(actor.lado*k,k);
    ctx.globalAlpha=actor.luz;
    ovalo(ctx,0,0,tipo==='gato'?3.1:2.68,.57,'#18203266');
    // Copia 1:1. El segundo suavizado borraba los ojos y la línea
    // del gorro en pantallas con tres píxeles por punto.
    if(k*escala<=12){
      ctx.scale(1/(k*escala),1/(k*escala));
      ctx.drawImage(lienzo,-Math.round(7*k*escala),-Math.round(13*k*escala));
    }else ctx.drawImage(lienzo,-7,-13,16,14);
    ctx.restore();
  }
  const fachada=prepararTienda(obra,escala,cache);
  return {pintar,fachada,liberar:()=>{
    for (const c of cache.values())c.width=c.height=1;
    cache.clear();
  }};
}

// Dos arcos de agua y un barquito de papel con una vela doblada. Todas
// las luces y los objetos de la calle comparten un único fotograma.
export function aguaDeLaPila(ctx,[x,y,k],t,{noche,mojado}) {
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
  if(!mojado) {
    ctx.translate(3.24*Math.cos(t*.51),.28*Math.sin(t*2.47));
    ctx.rotate(.16*Math.sin(t*2.85));
    puntos(ctx,[-1.92,-.55,-.8,.32,1,.32,1.76,-.55],'#ff6937');
    puntos(ctx,[.05,-.62,.05,-2.68,-1.28,-.62],crema);
    puntos(ctx,[.19,-.62,.19,-2.6,1.02,-.62],oro);
  }
  ctx.restore();
}

// Toldo y mostrador de una puerta real. Las ocho telas comparten el
// mismo dibujo en reposo. Solo sube el vapor de los platos calientes.
function prepararTienda({puesto,programa},escala,cache) {
  if(!puesto)return ()=>{};
  const [x,y,k]=puesto;
  const t=programa.puesto,d=k*escala;
  const panel=document.createElement('canvas');
  panel.width=Math.ceil(15*d); panel.height=Math.ceil(13*d);
  const ctx=panel.getContext('2d');
  if(!ctx)return ()=>{};
  cache.set('tienda',panel);
  ctx.setTransform(d,0,0,d,7.5*d,12*d);
  const u=t==='aula',oscuro=programa.noche?'#44344a':'#762f26';
  const color=u?'#27867e':t==='fruta'?'#d24838':t==='pan'?'#ed7130':t==='cafe'?'#138676':'#ce3039';
  const rect=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h);};
  const el=(a,b,r,c,h=r)=>ovalo(ctx,a,b,r,h,c);
  const linea=(ps,c,w=.22)=>puntos(ctx,ps,c,w);
  ctx.lineJoin=ctx.lineCap='round';
  rect(-4.77,-6.1,9.54,5.87,oscuro);
  rect(-4.2,-6.1,8.4,5.64,u?'#125156':programa.noche?'#ff9a4a':'#b56431');
  if(u) {
    puntos(ctx,[-2.98,-4.84,-.33,-4.39,0,-3.99,0,-1.7,-2.98,-2.24],crema);
    puntos(ctx,[.1,-4.08,1.16,-4.75,3,-4.94,3,-2.59,.1,-1.7],oro);
    linea([-2.3,-3.82,-.75,-3.45,-.75,-3.11,-2.31,-3.5],oscuro,.2);
    linea([.74,-3.28,1.29,-4,2.22,-3.04],crema,.34);
  }else{
    rect(-5,-2.2,10,1.91,color);
    rect(-5.4,-2.62,10.8,.65,oro);
    for(const z of [-4,4])rect(z-.32,-5.8,.65,3.25,'#753b2d');
    if(t==='pan'||t==='fruta'){
      for(let i=0;i<5;i++){
        const a=(i-2)*1.33,b=-3.04-(i%2)*.29;
        ctx.save();ctx.translate(a,b);ctx.rotate(.38);
        if(t==='pan') {
          el(0,0,.7,oro,1.44);linea([-.35,-.35,.24,-.54],crema,.24);linea([-.29,.29,.3,.13],crema,.21);
        }else{
          el(.28,-.97,.62,'#299758',.25);el(0,0,.86,i===1||i===4?'#93db73':i%2?oro:'#ff6042');
          el(-.36,-.38,.18,crema);
        }
        ctx.restore();
      }
    }else if(t==='farol'||t==='tren'){
      for(const a of [-2.39,2.39]){
        linea([a,-5.91,a,-4.5],oscuro);
        el(a,-4.6,1.56,'#ffe79b5e');rect(a-.75,-5.39,1.5,1.87,rojoLuz);
        rect(a-.56,-5,1.12,1.04,crema);
      }
      estrella(ctx,0,-3.93,1.36,crema);
    }else {
      const olla=t==='tamales';
      el(0,-3.06,2.79,oscuro,olla?1.3:.55);
      el(0,olla?-4.2:-3.44,2.93,'#374354',.62);
      for(let i=-1;i<=1;i++) {
        if(olla) puntos(ctx,[i*1.2-.92,-4.12,i*1.2-.56,-5.41,i*1.2+.77,-4.21],i===-1?'#75a955':'#b1d562');
        else el(i*1.59,-3.53,.72,crema,.3);
      }
    }
  }
  const a=12/7;
  for(let i=0;i<7;i++) {
    const x0=i*a-6,c=i%2?crema:color;
    puntos(ctx,[x0*.8,-8.67,(x0+a)*.8,-8.67,x0+a+.1,-6.49,x0-.1,-6.49],c);
    el(x0+a/2,-6.35,a*.52,c,.84);
    if(!(i%2))linea([x0+.2,-6.11,x0+a-.27,-6.11],oro,.23);
  }
  linea([-4.85,-8.8,4.84,-8.8],oscuro,.49);
  if(programa.navidad)estrella(ctx,0,-9.45,1.39,oro);
  if(programa.noche){
    ctx.globalCompositeOperation='source-atop';
    rect(-7,-12,14,13,'#2b275628');
  }
  const vapor=['pan','cafe','comal','tamales'].includes(t);
  return (g,reloj)=>{
    g.save();g.translate(x,y);g.scale(k,k);
    g.drawImage(panel,-7.5,-12,panel.width/d,panel.height/d);
    if(vapor){
      g.strokeStyle=crema;
      g.lineWidth=.39;g.lineCap='round';
      for(let i=0;i<3;i++){
        const q=(reloj*.52+i*.36)%1;
        const px=i*1.49-1.45+Math.cos(q*5)*.62,py=-8.7-3.1*q;
        g.globalAlpha=.88*Math.sin(pi*q);
        g.beginPath();g.moveTo(px,py);
        g.bezierCurveTo(px+.7,py-.36,px-.71,py-1.08,px+.4,py-1.68);
        g.stroke();
      }
    }
    g.restore();
  };
}
const rojoLuz='#de492f';

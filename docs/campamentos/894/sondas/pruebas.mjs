// Una sesión en el navegador, con su propio lienzo. No toca el libro.
export async function pruebas({v,mapa,reloj,detalle,escribe,cuadro,comprobar,senal}) {
  const {r,e,cam}=v.tele.presta, gl=r.getContext(), origen=performance.now(), t=()=>performance.now()-origen;
  const {ancho,alto,nivel}=v.info, limite=detalle?52700:11600;
  const tiempo=e.children.find(o=>o.hoy && o.userData?.lejos && typeof o.pon==='function');
  const seco={lluvia:0,gris:0,charcos:0,frente:0,cortina:0,vapor:0};
  const lluvia={lluvia:1,gris:1,charcos:.5,vapor:0};
  const percentil=(a,p=.5)=>a.length ? [...a].sort((a,b)=>a-b)[Math.ceil(p*a.length)-1]:NaN;
  const red=(a,d=2)=>Number.isFinite(a)?a.toFixed(d):'—';
  const media=a=>a.reduce((n,x)=>n+x,0)/a.length;
  const cabecera=['894 v2 · '+mapa+' · '+ancho+'×'+alto+' px · nivel '+nivel], lineas=[];
  const informa=(c)=>escribe(c,Math.min(1,t()/limite));
  if (!tiempo) throw Error('El mapa no expone el clima común.');
  const pon=moja=>tiempo.pon(moja?lluvia:seco,true);
  const valida=()=>{
    comprobar();
    if (senal.aborted || gl.isContextLost() || r.domElement.width!==ancho || r.domElement.height!==alto || v.info.nivel!==nivel)
      throw Error('Cambió el tamaño, el contexto o el nivel de detalle.');
  };
  const vivo=[[],[]], ritmo=[[],[]];
  const peorMedio=a=>{
    if (a.reduce((x,y)=>x+y,0)<500) return NaN;
    let j=0,s=0,menor=Infinity;
    for (let i=0;i<a.length;i++) {
      s+=a[i];
      while (s-a[j]>=500) s-=a[j++];
      if (s>=500) menor=Math.min(menor,1000*(i-j+1)/s);
    }
    return menor;
  };
  async function tramo(moja,ms,guarda) {
    pon(moja); valida();
    const fin=t()+ms;
    let anterior,desde=t();
    const intervalos=[];
    // Se cuentan cuadros producidos por el motor, no callbacks adicionales de la página.
    const original=r.render;
    r.render=function(s,c) {
      if (s===e && c===cam && !r.getRenderTarget()) {
        const a=t();
        if (a-desde>125 && anterior!==undefined && a>anterior) intervalos.push(a-anterior);
        anterior=a;
      }
      return original.apply(this,arguments);
    };
    try { do { await cuadro(); valida(); } while (t()<fin); }
    finally { r.render=original; }
    if (guarda) {
      vivo[+moja].push(...intervalos);
      ritmo[+moja].push(peorMedio(intervalos));
    }
  }
  // Calentar los dos caminos. La ventana de medición empieza después del primer armado.
  informa('Preparando los dos climas');
  await tramo(false,340,false); await tramo(true,420,false);
  for (const [i,moja] of [false,true,true,false].entries()) {
    informa((moja?'Lluvia':'Despejado')+' en movimiento · '+(i+1)+'/4');
    await tramo(moja,detalle?1900:1050,true);
  }
  for (const k of [0,1]) {
    const a=vivo[k], peor=ritmo[k].filter(Number.isFinite);
    lineas.push((k?'Lluvia':'Seco')+' · n '+a.length+' · '+red(1000/media(a),1)+' cuadros/s · p95 '+red(percentil(a,.95))+
      ' ms · peor ~0,5 s '+red(peor.length?Math.min(...peor):NaN,1)+' cuadros/s · >10 ms '+a.filter(x=>x>10).length);
  }
  v.pausa(true);
  reloj.fijo=true;
  pon(true);
  v.cuadro({t:40,dt:0,aguja:11,pasa:11});
  const {materiales,lago,objetos}=censo(r,e,cam);
  const lista=materiales.filter(x=>x.m.visible);
  const espejo=lago?.onBeforeRender, actualiza=r.shadowMap.needsUpdate, vista=r.getViewport({copy:q=>q.toArray()});
  const sin=()=>{};
  const cuenta=(k)=>lista.reduce((s,a)=>s+a[k],0);
  cabecera.push('Principal con lluvia · '+lista.length+' materiales · '+objetos+' objetos · '+cuenta('ll')+
    ' llamadas · '+cuenta('tri')+' triángulos · '+cuenta('puntos')+' puntos · '+cuenta('lineas')+' líneas');
  const info=v.info;
  cabecera.push(info.geometrias+' geometrías · '+info.texturas+' texturas · '+info.programas+' programas');
  const casos=[];
  const agrega=(nombre,clave,grupo=[])=>casos.push({nombre,clave,grupo,pruebas:[]});
  agrega('control A/A','control');
  agrega('actualizar sombra','sombra');
  if (lago) agrega('actualizar reflejo','espejo');
  agrega('mitad de área','area');
  for (const c of ['lluvia','agua','transparentes','humo','nubes','velos','suelo']) {
    const grupo=lista.filter(a=>a.capas.has(c));
    if (grupo.length) agrega(c,'capa',grupo);
    else lineas.push(c+' · sin envío identificado');
  }
  for (const c of new Set(lista.map(a=>a.clase))) agrega(c,'familia',lista.filter(a=>a.clase===c));
  const comunes=casos.length;
  const nombre=a=>'M'+a.id+' '+a.clase+' '+[...a.capas].join('+')+' ['+[a.ll,a.tri,a.puntos,a.lineas]+']';
  if (detalle) for (const a of lista) agrega(nombre(a),'material',[a]);
  let ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
  if (ext && gl.getQuery(ext.TIME_ELAPSED_EXT,gl.CURRENT_QUERY)) ext=null;
  if (ext) gl.getParameter(ext.GPU_DISJOINT_EXT);
  let disjunta=false, perdidas=0;
  const cola=[];
  function recoge() {
    if (!ext || disjunta) return;
    while (cola.length && gl.getQueryParameter(cola[0].q,gl.QUERY_RESULT_AVAILABLE)) {
      const {q,d}=cola.shift(),ns=gl.getQueryParameter(q,gl.QUERY_RESULT);
      gl.deleteQuery(q);
      if (Number.isFinite(ns) && ns>0) d.gpu=ns/1e6;
      else perdidas++;
    }
    if (gl.getParameter(ext.GPU_DISJOINT_EXT)) disjunta=true;
  }
  // Una pareja por pulso. El orden AB, BA, BA, AB reparte el sesgo del primer dibujo.
  // Las dos consultas son consecutivas y nunca se anidan. La espera queda fuera de ambas.
  function dibuja(c,b,medir) {
    const dato={}, oculta=b?c.grupo:[];
    const mitad=b && c.clave==='area';
    try {
      for (const a of oculta) a.m.visible=false;
      if (mitad) r.setViewport(vista[0],vista[1],vista[2]*Math.SQRT1_2,vista[3]*Math.SQRT1_2);
      if (lago) lago.onBeforeRender=c.clave==='espejo'&&!b?espejo:sin;
      r.shadowMap.needsUpdate=c.clave==='sombra'&&!b;
      r.info.reset();
      const q=medir && ext && !disjunta && gl.createQuery();
      if (q) gl.beginQuery(ext.TIME_ELAPSED_EXT,q);
      try { r.render(e,cam); }
      finally { if (q) { gl.endQuery(ext.TIME_ELAPSED_EXT); cola.push({q,d:dato}); } }
      dato.ll=r.info.render.calls; dato.tri=r.info.render.triangles;
      return dato;
    } finally {
      for(const a of oculta) a.m.visible=true;
      if (mitad) r.setViewport(...vista);
      if(lago) lago.onBeforeRender=espejo;
      r.shadowMap.needsUpdate=actualiza;
    }
  }
  try {
    for (const c of casos.slice(0,4)) { dibuja(c,false,false); await cuadro(); valida(); }
    const hasta=detalle?23200:limite;
    for (const [i,c] of casos.entries()) {
      if (t()>limite || ((disjunta || !ext) && i>=comunes)) break;
      const fin=t()+Math.max(0,i<comunes?(hasta-t())/(comunes-i):(limite-t())/(casos.length-i));
      if (i<comunes || (i-comunes)%12===0) informa(i<comunes?'Comparando · '+c.nombre:'Materiales · '+(i-comunes+1)+'/'+lista.length);
      // En equipos sin temporizador basta un recuento estructural. Repetirlo no daría un tiempo de GPU.
      do {
        await cuadro();valida();recoge();
        if (cola.length>=40) continue;
        const k=c.pruebas.length%4, ba=k===1 || k===2;
        const uno=dibuja(c,ba,true), dos=dibuja(c,!ba,true);
        c.pruebas.push({ba,a:ba?dos:uno,b:ba?uno:dos});
      } while(ext && !disjunta && t()<fin);
    }
    while (ext && !disjunta && cola.length && t()<limite+850) { await cuadro();valida();recoge(); }
    recoge();
    perdidas+=cola.length;
    const utiles=!!ext && !disjunta;
    cabecera.push('GPU · '+(!ext?'sin contador':disjunta?'lecturas invalidadas por discontinuidad':'pares en ms')+' · pendientes o nulas '+perdidas);
    lineas.push('Quitar o evitar | menos llamadas | menos tri | pares AB/BA | ms A−B en AB / en BA | centro | señal');
    let ruido=Infinity;
    for (const [i,c] of casos.entries()) {
      const todas=c.pruebas;
      if (!todas.length) {
        if (c.clave!=='material') lineas.push(c.nombre+' · sin contraste');
        continue;
      }
      const delta=k=>percentil(todas.map(({a,b})=>a[k]-b[k]));
      const pares=utiles?todas.filter(p=>p.a.gpu && p.b.gpu):[];
      const ab=pares.filter(q=>!q.ba).map(q=>q.a.gpu-q.b.gpu);
      const ba=pares.filter(q=>q.ba).map(q=>q.a.gpu-q.b.gpu);
      const x=percentil(ab),y=percentil(ba),centro=(x+y)/2;
      const n=Math.min(ab.length,ba.length);
      // Promediar órdenes opuestos en parejas adyacentes y medir el ruido en un falso cambio.
      const bloques=[];
      for (let j=1;j<todas.length;j+=2) {
        const l=todas[j-1],d=todas[j];
        if (!utiles || l.ba===d.ba || ![l.a,l.b,d.a,d.b].every(q=>q.gpu)) continue;
        bloques.push((l.a.gpu-l.b.gpu+d.a.gpu-d.b.gpu)/2);
      }
      if (!i && bloques.length>=8) ruido=percentil(bloques.map(Math.abs),.75);
      const supera=n>=8 && bloques.length>=8 && Math.abs(centro)>ruido && Math.sign(x)===Math.sign(y) &&
        (percentil(bloques,.25)>0 || percentil(bloques,.75)<0);
      const sinCambio=c.grupo.length>0 && !(delta('ll')>0);
      const valor=!i?'control':sinCambio?'sin contraste':!utiles?'sin reloj':n<8?'breve':supera?'repetir':'incierta';
      lineas.push([c.nombre,delta('ll'),delta('tri'),ab.length+'/'+ba.length,red(x,3)+' / '+red(y,3),red(centro,3),valor].join(' | '));
    }
    if (detalle) {
      const faltan=casos.slice(comunes).filter(c=>!c.pruebas.length);
      if (faltan.length) lineas.push('Solo censo [llamadas,triángulos,puntos,líneas] · '+faltan.map(c=>c.nombre).join(' · '));
    }
    cabecera.push('Ruido del control p75 '+red(ruido,3)+' ms · '+red(t()/1000,1)+' s tras la carga');
    return [...cabecera,...lineas].join('\n');
  } finally {
    if (!gl.isContextLost()) for (const {q} of cola) gl.deleteQuery(q);
    if (lago) lago.onBeforeRender=espejo;
    r.shadowMap.needsUpdate=actualiza;
  }
}

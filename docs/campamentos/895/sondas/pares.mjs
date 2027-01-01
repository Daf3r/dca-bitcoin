// Estadística pura. También funciona con muestras inventadas en Node.
export function informe895(datos) {
  const {mapa,an,al,nivel,t,fase,js,gpu,sombra,espejo,prog,tex,geo,mat,n,entrada,previos,alarma,
    reloj,disjunta,soportaGC,pausas,largas,antes,pendientes,perdidas,resolucion,primerEnvio,ligero}=datos;
  const ms=datos.ventana||0, visible=ms?datos.montado+ms:60000;
  const dos=(x,d=2)=>Number.isFinite(x)?x.toFixed(d):'—';
  const pc=(a,b)=>b?dos(100*a/b,1)+'%':'—';
  const cuantil=(a,k)=>a.length?a[Math.max(0,Math.ceil(k*a.length)-1)]:NaN;
  const rango=a=>{
    const v=a.filter(Number.isFinite).sort((x,y)=>x-y);
    return [cuantil(v,.5),cuantil(v,.95),cuantil(v,.99)].map(x=>dos(x)).join('/');
  };
  const legal=reloj && !disjunta, tiempo=i=>legal && gpu[i]>0?gpu[i]:NaN;
  const grupo=i=>sombra[i]?espejo[i]?'ambas':'sombra':espejo[i]?'reflejo':'principal';
  const todos=[],inicio=[],estable=[],bloques=Array.from({length:6},()=>[]),cruce=[];
  const filas=[],intervalo=i=>t[i+1]-t[i];
  // Se requiere el comienzo del siguiente dibujo para cerrar cada intervalo.
  for(let i=0;i+1<n;i++){
    if(t[i]<0 || !(intervalo(i)>0) || t[i]>=(ms?visible:90000)) continue;
    todos.push(i);
    if (t[i]<60000) inicio.push(i);
    else if(fase[i]===fase[i+1] && fase[i]>=0 && fase[i]<6) {estable.push(i);bloques[fase[i]].push(i);}
    else cruce.push(i);
  }
  const marco=(i,limite=10)=>{
    if(intervalo(i)<=limite) return 'dentro';
    const g=tiempo(i),j=js[i];
    if(!Number.isFinite(g) || !(j>0)) return 'sin dato';
    return g>limite?(j>limite?'ambos':'GPU'):(j>limite?'JS':'resto');
  };
  const peor=idx=>{
    let minimo=Infinity;
    for (let iz=0,de=0;de<idx.length;de++) {
      if(de && idx[de]!==idx[de-1]+1) iz=de;
      while(iz<de && t[idx[de]+1]-t[idx[iz+1]]>=500) iz++;
      const lapso=t[idx[de]+1]-t[idx[iz]];
      if (lapso>=500) minimo=Math.min(minimo,1000*(de-iz+1)/lapso);
    }
    return minimo;
  };
  const describe=(nombre,idx)=>{
    const dt=idx.map(intervalo),j=idx.map(i=>js[i]>0?js[i]:NaN),g=idx.map(tiempo);
    const total=dt.reduce((s,x)=>s+x,0),validas=g.filter(Number.isFinite).length;
    filas.push([nombre,idx.length,validas,dos(1000*idx.length/total,1),dos(peor(idx),1),rango(dt),rango(j),rango(g),
      dt.filter(x=>x>10).length,dt.filter(x=>x>16).length].join(' | '));
  };
  const nombre=k=>(k%2?'lluvia':'seco')+' '+(1+Math.floor(k/2));
  const cuenta=(etiqueta,idx)=>{
    const c={dentro:0,JS:0,GPU:0,ambos:0,resto:0,'sin dato':0};
    for(const i of idx)c[marco(i)]++;
    const fuera=idx.length-c.dentro;
    filas.push(etiqueta+' · n '+idx.length+' · '+Object.entries(c).map(([k,q])=>k+' '+pc(q,idx.length)+' ('+q+')').join(' · '));
    if(fuera)filas.push('   De los '+fuera+' tardíos · '+Object.entries(c).slice(1).map(([k,q])=>k+' '+pc(q,fuera)).join(' · '));
  };
  const cruza=(a,b,z)=>z.some(([s,e])=>s<b && e>a);
  const eventos=(a,b,items)=>{
    if(cruza(a,b,pausas))items.push('GC registrado');
    if(cruza(a,b,largas))items.push('tarea larga');
    return items.length?items.join(','):'sin señal registrada';
  };
  const suceso=i=>{
    const cosas=[];
    for(const [q,k] of [[prog,'P'],[tex,'T'],[geo,'G'],[mat,'M']]) if(q[i]) cosas.push(k+q[i]);
    if(datos.fuera?.[i])cosas.push('P fuera del dibujo '+datos.fuera[i]);
    if(datos.huesos?.[i])cosas.push('T huesos '+datos.huesos[i]);
    if(datos.inicial?.[i])cosas.push('T fuentes nuevas '+datos.inicial[i]);
    return eventos(t[i],t[i+1],cosas);
  };
  filas.push('895 · '+mapa+' · '+an+'×'+al+' px · nivel '+nivel+' · '+(ligero?'móvil, límite intencional':'PC')+
    ' · '+(reloj?disjunta?'GPU discontinua, tiempos retirados':'GPU EXT':'sin reloj GPU')+(datos.tanda?' · '+datos.tanda:'')+(datos.revision?' · '+datos.revision:''));
  if(datos.detalle)filas.push('Detalle local · respuestas '+datos.detalle.respuestas+' de '+datos.detalle.pedidos+' · errores '+datos.detalle.fallos);
  filas.push('Primer dibujo desde el inicio '+dos(primerEnvio)+' ms · fin '+dos(t[n-1]/1000,3)+' s · temporizador '+resolucion+
    ' · consultas omitidas o nulas '+perdidas+' · pendientes '+pendientes);
  if(Number.isFinite(datos.montado)){
    const primer=datos.detras, vistos=inicio.filter(i=>i>=primer);
    const peorAnterior=datos.pulsoMax;
    const maximo=indice=>indice.length?dos(indice.reduce((m,i)=>Math.max(m,intervalo(i)),0)):'—';
    filas.push('Listo para quitar la foto '+dos(datos.montado)+' ms · dibujos detrás '+primer+
      ' · pausa máxima antes del primer dibujo '+dos(peorAnterior)+' ms');
    filas.push('De listo a la siguiente entrega '+dos(t[primer]+js[primer]-datos.montado)+
      ' ms · primer intervalo posterior '+dos(intervalo(primer))+' ms · máximo en el primer segundo '+maximo(vistos.filter(i=>t[i]<datos.montado+1000))+' ms');
    filas.push((ms?'Ya visible durante '+ms/1000+' s':'Ya visible hasta 60 s')+' · '+vistos.length+' intervalos · >16 ms '+vistos.filter(i=>intervalo(i)>16).length+
      ' · >10 ms '+vistos.filter(i=>intervalo(i)>10).length+' · enlaces durante el dibujo '+
      vistos.reduce((n,i)=>n+prog[i]-(datos.fuera?.[i]||0),0));
  }
  filas.push('GC '+(soportaGC?'observable':'no observable')+' · tareas largas '+(alarma?'observables':'no observables')+
    ' · solicitudes antes del primer cuadro P/T/G/M '+antes.join('/'));
  if(datos.trabajos){
    const parte=datos.trabajos.filter(t=>t.tipo==='pieza');
    const grupos=datos.trabajos.filter(t=>t.tipo==='une');
    const usos=datos.trabajos.filter(t=>t.tipo==='reusa');
    const patios=datos.trabajos.filter(t=>t.tipo==='patios');
    const estado=q=>q.i>=0&&q.i+2<n&&t[q.i]<=q.a&&q.b<=t[q.i]+js[q.i]+.01;
    const valido=parte.map(q=>q.parte).join(',')==='0,1,2,3'&&parte.every(estado);
    const visible=q=>q.i>=datos.detras;
    filas.push('Apertura del tren · '+(valido?'4 piezas medidas':'INCOMPLETA · faltan piezas o su intervalo')+
      ' · visibles '+parte.filter(visible).length+' · grupos de lejos en toda la prueba '+grupos.length+' · reutilizados '+usos.length);
    for(const q of patios)filas.push('Talleres · comienzo '+dos(q.a)+' ms · construcción '+dos(q.b-q.a)+' ms · termina a '+
      dos(q.b-datos.montado)+' ms respecto a quitar la foto');
    filas.push('Pieza | cuadro | ms desde la entrega | armado ms | grupos en dos cuadros | unión ms | intervalo | JS | GPU | intervalo siguiente | JS | GPU | G/M | G/M siguiente | reutilizados | comprobación ms');
    for(const q of parte){
      if(!estado(q))continue;
      const i=q.i,par=grupos.filter(g=>g.i===i||g.i===i+1);
      const guardadas=usos.filter(g=>g.i===i||g.i===i+1);
      const gm=k=>geo[k]+'/'+mat[k];
      filas.push(['Tren '+q.parte,i+1,dos(t[i]-datos.montado),dos(q.b-q.a),par.length,
        dos(par.reduce((s,g)=>s+g.b-g.a,0)),dos(intervalo(i)),dos(js[i]),dos(tiempo(i)),
        dos(intervalo(i+1)),dos(js[i+1]),dos(tiempo(i+1)),gm(i),gm(i+1),guardadas.length,
        dos(guardadas.reduce((s,g)=>s+g.b-g.a,0))].join(' | '));
    }
  }
  const tirones=todos.filter(i=>intervalo(i)>16);
  const tramo=i=>ms?(i<datos.detras?'detrás':'visible'):fase[i]<0?'inicio seco':nombre(fase[i]);
  const simplifica=(k,idx)=>{
    const l=idx.filter(i=>intervalo(i)>16);
    const cuenta=['JS','GPU','ambos','resto','sin dato'].map(tipo=>l.filter(i=>marco(i,16)===tipo).length);
    return [k,idx.length,l.length,...cuenta].join(' | ');
  };
  filas.push('Tirones >16 ms por comienzo. A la derecha, qué tiempo del mismo cuadro superó también 16 ms.');
  filas.push('Tramo | n | tirones | solo JS | solo GPU | ambos | ninguno | sin dato');
  const visibles=ms?inicio.filter(i=>i>=datos.detras):[];
  const partes=ms?[[0,1],[1,4],[4,ms/1000]].map(([a,b])=>[a+'–'+b+' s visibles',
    visibles.filter(i=>t[i]>=datos.montado+a*1000 && t[i]<datos.montado+b*1000)]):[];
  if(ms){
    filas.push(simplifica('Detrás de la foto',inicio.filter(i=>i<datos.detras)));
    for(const [titulo,idx] of partes)filas.push(simplifica(titulo,idx));
    filas.push(simplifica('Visibles',visibles));
    // La suma de lo que excede el límite permite distinguir un atasco largo de varios pequeños.
    const sobra=limite=>dos(visibles.reduce((s,i)=>s+Math.max(0,intervalo(i)-limite),0));
    filas.push('Exceso visible sobre 10 ms '+sobra(10)+' ms · sobre 16 ms '+sobra(16)+' ms');
  }else filas.push(simplifica('0–60 inicio seco',inicio));
  if(!ms)for(let k=0;k<6;k++) filas.push(simplifica((60+5*k)+'–'+(65+5*k)+' '+nombre(k),todos.filter(i=>fase[i]===k)));
  filas.push(simplifica('Total',todos));
  const aLaVez=tirones.filter(i=>marco(i,16)==='ambos');
  const cuantos=(p)=>aLaVez.filter(p).length;
  filas.push('Ambos >16 · '+aLaVez.length+' · con P '+cuantos(i=>prog[i])+' · con T '+cuantos(i=>tex[i])+
    ' · con P y T '+cuantos(i=>prog[i] && tex[i])+' · sin P ni T '+cuantos(i=>!prog[i] && !tex[i]));
  if(datos.inicial)filas.push('De ambos · enlace dentro del dibujo '+cuantos(i=>prog[i]>datos.fuera[i])+
    ' · alguna fuente de textura nueva '+cuantos(i=>datos.inicial[i])+
    ' · todos los envíos de textura eran de huesos '+cuantos(i=>tex[i] && tex[i]===datos.huesos[i]));
  filas.push('Intervalo, JS hasta entrega y GPU del dibujo completo en ms, p50/p95/p99. No se suman.');
  filas.push('Tramo | n | con GPU | cuadros/s | peor ~0,5 s | intervalo | JS | GPU | >10 | >16');
  describe('Desde el primer dibujo',todos);
  if(ms){
    describe('Visibles',visibles);
    for(const [titulo,idx] of partes)describe(titulo,idx);
  }else{
    describe('0–60 s',inicio);
    describe('60–90 s sin cruces',estable);
  }
  const seco=estable.filter(i=>fase[i]%2===0),lluvia=estable.filter(i=>fase[i]%2===1);
  if(!ms){describe('Seco estable',seco);describe('Lluvia estable',lluvia);}
  if(!ms)for(let k=0;k<6;k++) describe(nombre(k)+' '+(60+5*k)+'–'+(65+5*k)+' s',bloques[k]);
  const breve=filas.slice();
  if(datos.huesos){
    const suma=(a,idx)=>idx.reduce((s,i)=>s+a[i],0);
    filas.push('En el recorrido, envíos de textura '+suma(tex,todos)+' · de huesos '+suma(datos.huesos,todos)+
      ' · fuentes distintas vistas por primera vez '+suma(datos.inicial,todos));
  }
  for(const k of ['principal','sombra','reflejo','ambas']){
    const idx=estable.filter(i=>grupo(i)===k);
    if(idx.length) describe('Estable · '+k,idx);
  }
  if(cruce.length) describe('Cruces o salida',cruce);
  filas.push('Presupuesto 10 ms. En los tardíos, qué medida supera 10 ms. JS incluye llamadas al controlador. Resto = ninguna supera el umbral.');
  const empiezan=filas.length-1;
  cuenta('Todos',todos);if(ms)cuenta('Visibles',visibles);else cuenta('60–90 s',estable);
  breve.push(...filas.slice(empiezan));
  if(!ms){cuenta('0–60 s',inicio);cuenta('Seco',seco);cuenta('Lluvia',lluvia);}
  if(ms?(!partes.every(([,idx])=>idx.length>=2) || t[n-1]<visible):!bloques.every(b=>b.length>=2)) {
    const msg='INCOMPLETA · faltan intervalos en alguna tanda';
    breve.push(msg);filas.push(msg);
  }
  const clave='P enlace de programa, T subida de textura, G/M primer envío de geometría/material. Coincidencia temporal, sin demostrar causalidad. * cruza tanda o final.';
  const campos='Segundo | tramo | intervalo ms | JS ms | GPU ms | supera 16 | dibujo | coincidencias';
  const linea=i=>[dos(t[i]/1000,3),tramo(i)+(fase[i]!==fase[i+1]?' *':''),dos(intervalo(i)),
    dos(js[i]||NaN),dos(tiempo(i)),marco(i,16)==='resto'?'ninguno':marco(i,16),grupo(i),suceso(i)].join(' | ');
  const peores=[...tirones].sort((a,b)=>intervalo(b)-intervalo(a)||a-b).slice(0,30);
  breve.push('Peores '+peores.length+' de '+tirones.length+' tirones · '+clave,campos,...peores.map(linea));
  filas.push('Todos los tirones en orden · '+clave,campos);
  for(const i of tirones)filas.push(linea(i));
  filas.push('Antes del primer cuadro · carga '+dos(entrada)+' ms. Estos pulsos de página no tienen dibujo al que atribuir tiempos de JS y GPU.');
  for(const [a,b] of previos) if(b-a>16) filas.push(dos(a/1000,3)+' | pulso previo | '+dos(b-a)+' | — | — | — | — | '+eventos(a,b,[]));
  if(cruce.length)filas.push('Intervalos de frontera, segundo/ms · '+cruce.map(i=>dos(t[i]/1000,3)+'/'+dos(intervalo(i))).join(' · '));
  return {corto:breve.join('\n'),largo:filas.join('\n')};
}

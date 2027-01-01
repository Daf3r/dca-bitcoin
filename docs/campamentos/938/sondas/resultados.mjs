// Los límites se indexan por el dibujo que empieza el trabajo, no por el siguiente.
export function tramos895(d,q){
 const {t,js,gpu,n,prog,fuera}=d;
 const red=x=>Number.isFinite(x)?Math.round(x*1000)/1000:null;
 const legal=d.reloj&&!d.disjunta;
 const problemas=[];
 const pide=(ok,s)=>{if(!ok)problemas.push(s);};
 const sec=q.termina();
 pide(sec&&q.n===n,'cambió el recorrido');
 const hitos=q.hitos.map(h=>({...h,lluvia:red(h.lluvia),frente:red(h.frente),reloj:red(h.reloj),
   i:Math.min(h.i,n-1),t:red(t[Math.min(n-1,h.i)]-d.montado)}));
 const lugar=nombre=>hitos.find(h=>h.nombre===nombre)||{};
 const fin=lugar('final');
 const fases=[],picos=[];
 const bloque=(nombre,i0,i1)=>{
   const tr=[],cpu=[],tarjeta=[];
   let tot=0,diez=0,lentos=0,sobra=0,usados=0,sinDibujo=0,maximo=0,mas=i0;
   for(let i=i0;i<Math.min(i1,n-1);i++){
     const x=t[i+1]-t[i];
     if(!(x>0))throw Error('El motor repitió la marca de un dibujo');
     if(x>maximo){maximo=x;mas=i;}
     tr.push(x);tot+=x;cpu.push(js[i]);
     if(legal&&gpu[i]>0)tarjeta.push(gpu[i]);
     if(x>10)diez++;
     if(x>16){lentos++;sobra+=x-16;}
     usados+=prog[i]-fuera[i];sinDibujo+=fuera[i];
   }
   const orden=a=>a.sort((x,y)=>x-y);
   orden(tr);orden(cpu);orden(tarjeta);
   const p=(a,f)=>red(a[Math.ceil(a.length*f)-1]);
   const pico={i:mas,t:red(t[mas]-d.montado),dt:red(maximo),js:red(js[mas]),
     gpu:legal&&gpu[mas]>0?red(gpu[mas]):null,p:prog[mas]-fuera[mas],tinta:d.tex[mas],g:d.geo[mas],m:d.mat[mas]};
   return {nombre,n:tr.length,hz:red(1000*tr.length/tot),p50:p(tr,.5),p95:p(tr,.95),p99:p(tr,.99),
     cpu95:p(cpu,.95),gpu95:p(tarjeta,.95),muestras:tarjeta.length,diez,lentos,sobra:red(sobra),usados,sinDibujo,pico};
 };
 const inicio=d.detras,final=n-1;
 let a=inicio,parte='inicio';
 for(const h of hitos){
   fases.push(bloque(parte,a,h.i));pide(h.i-a>=2,'tramo sin dibujos '+parte);
   a=h.i;parte=h.nombre;
 }
 const total=bloque('total',inicio,final);
 const principal=q.pulso?'portada':q.tipo==='temporada'?'fiesta':'lluvia';
 const clave=lugar(principal).i;
 if(q.pulso){
   pide(lugar('plaza').sitio==='plaza'&&lugar('plaza').llego&&lugar('tele').sitio==='portada'&&lugar('tele').llego,'viaje a la plaza');
   pide(lugar('sala').tele&&lugar('sala').llego&&lugar('sala').sitio==='portada','encuadre de tele');
   pide(!fin.divisor,'retirada sin efecto');
   if(q.caso!=='B'||d.ligero)pide(!q.omitidos&&hitos.every(h=>!h.divisor),'se limitó el control');
 }else if(q.tipo==='temporada'){
   pide(lugar('nieve').visita&&lugar('fiesta').nieve&&lugar('cohetes').fiesta&&lugar('salida').cohetes,'faltó un acto');
   pide(lugar('cohetes').usa===(q.caso==='B')&&!fin.fiesta,'adornos');
 }else{
   pide(lugar('lluvia').lluvia===0&&fin.lluvia>0&&fin.frente>0,'agua');
   if(q.tipo==='larga')pide(fin.frente===1&&fin.lluvia===1,'transición inconclusa');
   if(q.caso==='B')pide(q.preparada&&!q.errores,'preparación incompleta al entrar el agua');
 }
 pide(total.n===fases.reduce((s,k)=>s+k.n,0),'huecos entre tramos');
 const k=Number.isInteger(clave)?clave:inicio;
 const primero={t:red(t[k]-d.montado),dt:red(t[k+1]-t[k]),js:red(js[k]),gpu:legal&&gpu[k]>0?red(gpu[k]):null};
 for(let i=inicio;i<final;i++){
   const dt=t[i+1]-t[i];
   if(dt<=16)continue;
   const b=fases.find((f,j)=>i<hitos[j].i);
   picos.push({dt:red(dt),linea:[q.caso,b?.nombre,red((t[i]-d.montado)/1000),red(dt),red(js[i]),legal&&gpu[i]>0?red(gpu[i]):'—',
     prog[i]-fuera[i],fuera[i],d.tex[i],d.geo[i],d.mat[i]].join(' | ')});
 }
 const datos={mapa:d.mapa,tipo:q.tipo,caso:q.caso,base:d.revision,an:d.an,al:d.al,nivel:d.nivel,ligero:d.ligero,legal,
   detalle:d.detalle,perdidas:d.perdidas,pendientes:d.pendientes,recorrido:d.ventana,espera:red(d.montado),foto:red(d.pulsoMax),n,problemas,
   preparada:q.preparada,omitidos:q.omitidos,goteras:q.goteras,frente:q.frente,resueltos:q.resueltos,apartadas:q.apartadas,hitos,total,fases,principal,primero};
 return {datos,picos};
}

export function muestra895(filas){
 const {mapa,tipo,base,an,al}=filas[0].datos;
 const s=['895 · '+mapa+' · '+tipo+' · '+base+' · '+an+'×'+al,
 'E es la primera entrada, A el comportamiento actual y B la propuesta. P cuenta enlaces de programa.',
 'Vuelta | tramo | cuadros | fps | p95 ms | pico ms | JS y GPU en el pico | >10 | >16 | exceso ms >16 | P en dibujo / fuera'];
 for(const {datos:d} of filas){
   s.push(d.caso+' · detalle '+d.detalle.respuestas+'/'+d.detalle.pedidos+' · foto '+d.espera+' ms · '+(d.legal?'GPU EXT':'GPU sin tiempo válido')+
     (d.problemas.length?' · INCOMPLETA · '+d.problemas.join(', '):''));
   if(d.tipo==='pulso')s.push('Pulsos sin dibujo por la opción '+d.omitidos+' · Divisores por tramo · '+d.hitos.map(h=>h.nombre+' '+(h.divisor||'libre')).join(' / '));
   for(const f of [d.total,...d.fases.filter(z=>[d.principal,'reserva','sala'].includes(z.nombre))]){
     s.push([d.caso,f.nombre,f.n,f.hz,f.p95,f.pico.dt,f.pico.js+' / '+(f.pico.gpu??'—'),f.diez,f.lentos,f.sobra,
       f.usados+' / '+f.sinDibujo].join(' | '));
   }
 }
 const p=filas.flatMap(r=>r.picos).sort((a,b)=>b.dt-a.dt);
 s.push('Peores '+Math.min(p.length,30)+' de '+p.length+' tirones visibles · s desde la portada, tiempos en ms',
 'Vuelta | tramo | s | intervalo | JS | GPU | P en dibujo | P fuera | T | G | M',...p.slice(0,30).map(q=>q.linea));
 return s.join('\n');
}

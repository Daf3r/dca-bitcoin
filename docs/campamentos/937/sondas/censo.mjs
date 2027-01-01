// Registra cuándo se piden recursos por primera vez. Ninguna duración es de una tarjeta física.
export async function censo({mapa,hilo,vueltas,caso,local,vistas,controla,detalle,original,retener=false,pulso=false}){
 const canvas=document.querySelector('canvas'),url=URL.createObjectURL(new Blob([hilo],{type:'text/javascript'}));
 const {montar}=prueba;
 document.documentElement.dataset.mundo=mapa;
 const formas=new WeakSet(),materiales=new WeakSet(),imagenes=new WeakSet();
 let total=0,r,e,gl,lago,v,problema,ahora,objeto,material,s=0,tramos=0;
 let camara;
 let foto;
 const serie=[];
 const alPintar=()=>{
   total++;
   if(foto){
     serie.push(foto937(foto,gl,r,original));
     foto='';
   }
 };
 // En la prueba visual se entrega una respuesta del ayudante por pulso.
 // Si se deja a la máquina decidir, las dos mitades pueden usar detalles distintos.
 const cola=[];
 let faltan=0;
 class Detalles extends Worker {
   oye;
   constructor(){
     super(url,{type:'module'});
     this.addEventListener('message',q=>{faltan--;cola.push(()=>this.oye?.(q));});
   }
   set onmessage(f){this.oye=f;}
   get onmessage(){return this.oye;}
   postMessage(...a){faltan++;super.postMessage(...a);}
   terminate(){faltan=cola.length=0;super.terminate();}
 }
 const pasa=async(ms)=>{
   if(controla){
     for(let i=0;faltan&&!cola.length;i++){
       if(i>5000)throw Error('No llegó el detalle');
       await __aguarda(1);
     }
     cola.shift()?.();
   }
   await __pasa(ms);
 };
 const participo={venado:false,fiesta:false,cohetes:false,nieve:false};
 const nombre=o=>o.name||Object.keys(o.userData||{}).slice(0,2).join('+')||o.type;
 const ruta=o=>{
    const ns=[];
    while(o&&o!==e){ns.unshift(nombre(o));o=o.parent;}
    return ns.join('/');
 };
 const paso=()=>{
   const q=r.getRenderTarget();
   return q?(q===lago?.getRenderTarget()?'reflejo':q.depthTexture?.isDepthTexture?'sombra':'otro'):'principal';
 };
 const grupo=o=>{
   if(!ahora)return '';
   for(let t=o;t;t=t.parent){
     const g=ahora.grupos.get(t);
     if(g)return g;
   }
   return '';
 };
 const marcador=()=>{
   const p=paso();
   return ahora.porPaso[p]??={programas:0,durante:0,subidas:0,bytes:0,formas:0,materiales:0,texturas:0,nuevas:0,huesos:0};
 };
 const cuenta=o=>{
   const g=grupo(o);
   if(!g)return;
   if(paso()==='principal'&&Object.hasOwn(participo,g))participo[g]=true;
   const lista=ahora.actores[g]??={primero:s,ultimo:s,principal:0,reflejo:0,sombra:0,otro:0};
   lista.ultimo=s;lista[paso()]++;
 };
 const anota=(clave)=>{
   if(!ahora?.detalle)return;
   const parte=ahora.detalle[clave]??={primero:s,ultimo:s,n:0};
   parte.ultimo=s;parte.n++;
 };
 const alArmar=q=>{
   r=q.r;e=q.e;camara=q.cam;gl=r.getContext();
   const link=gl.linkProgram,buffer=gl.bufferData,envia=r.renderBufferDirect;
   gl.linkProgram=function(){
     if(ahora){
       const p=marcador();p.programas++;if(objeto)p.durante++;
       ahora.enlaces.push({s,paso:paso(),alDibujar:!!objeto,grupo:grupo(objeto),origen:ruta(objeto),tipo:material?.type});
     }
     return link.apply(this,arguments);
   };
   gl.bufferData=function(t,d){
     if(ahora){
       const n=d?.byteLength??d??0, p=marcador();
       p.subidas++;p.bytes+=n;
       ahora.pico[s]=(ahora.pico[s]||0)+n;
     }
     return buffer.apply(this,arguments);
   };
   for(const k of ['texImage2D','texSubImage2D','texImage3D','texSubImage3D','compressedTexImage2D','compressedTexSubImage2D']){
     const previo=gl[k];
     gl[k]=function(...q){
       const a=q.at(-1);
       if(a!=null){
         const b=q.findLast(z=>z&&(typeof z==='object'||typeof z==='function'));
         const nuevo=b&&!imagenes.has(b);
         if(b)imagenes.add(b);
         if(ahora){
          const p=marcador();p.texturas++;
          if(nuevo)p.nuevas++;
          if(b && b===objeto?.skeleton?.boneTexture?.image?.data)p.huesos++;
         }
       }
       return previo.apply(this,q);
     };
   }
   r.renderBufferDirect=function(c,sc,g,m,o){
     const antes=r.info.render.calls,tri=r.info.render.triangles;
     if(ahora && ahora.ultimo!==s){
       const {vis}=actores937(),claro=vis.sueltos.claro;
       if(claro.cual==='venado')for(const v of claro.modelos())ahora.grupos.set(v,'venado');
       ahora.ultimo=s;
     }
     objeto=o;material=m;
     try{
       const resultado=envia.apply(this,arguments);
       if(r.info.render.calls>antes){
         if(ahora){
           cuenta(o);
           if(ahora.detalle)anota([paso(),ruta(o),m?.type,r.info.render.triangles-tri].join(' '));
           const q=ahora.envios[paso()]??={llamadas:0,triangulos:0};
           q.llamadas+=r.info.render.calls-antes;
           q.triangulos+=r.info.render.triangles-tri;
         }
         if(g&&!formas.has(g)){formas.add(g);if(ahora)marcador().formas++;}
         if(m&&!materiales.has(m)){materiales.add(m);if(ahora)marcador().materiales++;}
       }
       return resultado;
     }finally{objeto=material=null}
   };
 };
 // El motor recibe únicamente la lista que le entrega el mapa. En algunos
 // casos son grupos, no las mallas que usan el programa por primera vez.
 if(local)window.gala937=(l,compila)=>{
   const directos=new Set(l),hijos=new Set();
   for(const o of l)o.traverse(q=>{if(q.material&&!directos.has(q))hijos.add(q)});
   const ficha={s,directos:l.length,conMaterial:l.filter(o=>o.material).length,hijos:hijos.size};
   if(ahora)ahora.locales.push(ficha);
   const acompana=p=>{
     // Solo en el control de causa se retiene la notificación de la fiesta local
     // hasta la segunda vuelta del reloj. La compilación también debe terminar.
     if(retener&&ficha.s===-1&&ficha.hijos)
       p=Promise.all([p,new Promise(si=>setTimeout(si,75))]);
     // En el recorrido normal se devuelve la promesa original.
     const alta=performance.now();
     p.then(()=>{ficha.listoEn=s;ficha.demoraDeReloj=Math.round(performance.now()-alta);});
     return p;
   };
   if(local==='B'&&hijos.size)return acompana(compila([...l,...hijos]));
   const fin=compila(l);
   if(local==='C'&&hijos.size)r.compile({traverse:f=>hijos.forEach(f),traverseVisible(){}},camara,e);
   return acompana(fin);
 };
 const inicio=performance.now();
 montar(canvas,{fijo:true,altitud:.6,hora:'dia',doce:()=>39640+(performance.now()-inicio)/1000,
   caja:()=>[960,475],hilo:()=>controla?new Detalles():new Worker(url,{type:'module'}),
   dia:{hoy:'2027-06-10',turno:'',tiempo:{lluvia:0},pueblo:{n:16,parte:null,nuevo:'',recien:'',obras:6,lleva:0,arbol:12}},
   alArmar,alPintar}).then(x=>{v=x;},err=>{problema=err;});
 const estado=()=>{
   const a=actores937();
   return {visita:a.vis.cual,claro:a.vis.sueltos.claro.aqui.length,nieve:a.nev.visible,copos:a.copos&&a.nev.visible&&a.nev.children[0].visible,
     fiesta:!!a.nav?.visible,cohetes:a.nav?.fuerza.value||0,programas:r.info.programs.length,formas:r.info.memory.geometries,
     texturas:r.info.memory.textures,cuadros:total,nivel:v.info.nivel};
 };
 const abre=()=>({locales:[],actores:{},enlaces:[],porPaso:{},pico:{},grupos:new Map(),envios:{}});
 // B pide los programas de los objetos que se usarán. C adelanta también sus atributos,
 // con lista de materiales vacía. En A el montaje de la fiesta se hace al llegar su fecha.
 const prepara=async()=>{
   const antes=estado();
   if(antes.fiesta||actores937().nav||window.previa937||r.getRenderTarget())throw Error('La reserva no está limpia');
   s=-2;
   ahora=abre();
   const {T,adornos}=reserva937();
   if(adornos.parent)throw Error('La prueba no debe colgar los adornos');
   r.compile(adornos,camara,e);
   if(lago){
     const c=lago.getReflectionCamera(camara), lista=[];
     adornos.traverse(o=>{if(o.material&&o.layers.test(c.layers))lista.push(o)});
     if(lista.length)try{
        r.setRenderTarget(lago.getRenderTarget());
        r.compile({traverse:f=>lista.forEach(f),traverseVisible(){}},c,e);
     }finally{r.setRenderTarget(null)}
   }
   if(caso==='C'){
     const a=new T.Scene(),unicas=new Set();
     adornos.traverse(o=>{
       if(!o.geometry||unicas.has(o.geometry))return;
       unicas.add(o.geometry);
       const q=new T.Mesh(o.geometry,[]);
       q.frustumCulled=false;
       a.add(q);
     });
     const fondo=r.autoClear,sombra=r.shadowMap.needsUpdate;
     try{
       r.autoClear=false;r.shadowMap.needsUpdate=false;
       r.render(a,camara);
     }finally{r.autoClear=fondo;r.shadowMap.needsUpdate=sombra}
   }
   const {grupos,pico,...resto}=ahora;
   ahora=null;
   const tras=estado();
   if(Object.values(resto.envios).length||tras.cuadros!==antes.cuadros||tras.fiesta||adornos.parent||r.getRenderTarget())throw Error('La reserva se vio');
   await registra937({fase:'reserva',vuelta:0,pasos:0,antes,tras,...resto,pico:{ms:s,bytes:pico[s]||0}});
 };
 const etapaDe=async(vuelta,fase,cambios,pasos)=>{
   s=-1;
   const antes=estado();
   ahora=abre();
   if(detalle&&fase==='fiesta')ahora.detalle={};
   if(cambios)v.ponDia(cambios);
   const {vis,nev,nav,gal}=actores937();
   if(gal?.grupo)ahora.grupos.set(gal.grupo,'adornos del mapa');
   for(const [q,n]of[[vis.grupo,'visita'],[nev,'nieve'],[nev.children[0],'copos'],[nav,'fiesta'],[nav?.doce,'cohetes']])if(q)ahora.grupos.set(q,n);
   for(let k=0;k<pasos;k++){
     s=k*50;
     if(vistas){
       // Renovar el fondo de sombras y el espejo antes del dibujo leído.
       if(k===pasos-5){v.ahorra(true);window.__aciegas='fuera';}
       if(k===pasos-1){foto=fase;window.__aciegas=false;}
     }
     await pasa(50);
   }
   if(vistas){
     if(foto)throw Error('No se dibujó '+fase);
     window.__aciegas=true;
   }
   const {pico,grupos,ultimo,...resto}=ahora;
   ahora=null;
   const tras=estado();
   if(fase==='nieve'&&tras.nieve)participo.nieve=true;
   if(fase==='fiesta'&&caso!=='A'&&actores937().nav!==window.previa937)throw Error('Se duplicaron los adornos');
   if(tras.cuadros===antes.cuadros||tras.nivel!==antes.nivel)throw Error('Falta dibujo o ha cambiado el nivel');
   const [ms,bytes]=Object.entries(pico).sort((a,b)=>b[1]-a[1])[0]||[0,0];
   await registra937({fase,vuelta,pasos,antes,tras,...resto,pico:{ms:+ms,bytes}});
   tramos++;
 };
 try{
   for(let i=0;!v;i++){
     if(problema)throw problema;
     if(i>2400)throw Error('Montaje incompleto');
     await pasa(16);
     if(!(i%8))await __aguarda(5);
   }
   // Solo para el control de notificación. Sin KHR la entrada puede ocupar un pulso menos.
   if(pulso)await pasa(16);
   lago=actores937().lago;
   for(let i=0;i<260;i++)await pasa(250);
   if(!v.llego||!total)throw Error('Falta la portada');
   await etapaDe(0,'seco',null,12);
   if(caso!=='A')await prepara();
   for(let j=1;j<=vueltas;j++){
     await etapaDe(j,'visita',{fauna:'venado',andan:true},60);
     await etapaDe(j,'nieve',{invierno:{nevada:1,nieva:1,frio:1}},170);
     await etapaDe(j,'fiesta',{hoy:'2027-12-24',navidad:true,regalos:true,gala:'navidad'},48);
     await etapaDe(j,'cohetes',{cohetes:1},62);
     await etapaDe(j,'salida',{hoy:'2027-06-10',navidad:false,regalos:false,gala:'',fauna:'',invierno:{},cohetes:0},170);
   }
   return {error:gl.getError(),perdido:gl.isContextLost(),khr:!!gl.getExtension('KHR_parallel_shader_compile'),tramos,total,...(vistas?{serie}:{}),...participo};
 }finally{
   v?.destruye();
   URL.revokeObjectURL(url);
 }
}

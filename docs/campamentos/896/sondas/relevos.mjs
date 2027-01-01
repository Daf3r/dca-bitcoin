// Chromium y el libro de prueba local. Abrir otro mapa, desmontar el 3D o perder el contexto.
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
import assert from 'node:assert/strict';

import {recursos} from './recursos.mjs';
const raiz=process.env.VILLA_896?resolve(process.env.VILLA_896):fileURLToPath(new URL('../../../../',import.meta.url));
const de=f=>import(pathToFileURL(join(raiz,f)).href);
const {servidor,pagina}=await de('tests/segunda_base.mjs');
const {sinTarjeta,appSinTarjeta}=await de('tests/sin_tarjeta.mjs');
const {LISTOS}=await de('app/static/mapa.js');
const {chromium}=createRequire(join(raiz,'tests/package.json'))('playwright');
const modo=process.argv[2]||'mapas', primero=process.argv[3]||LISTOS[0].id;
const dibujo=process.env.DIBUJO||'reservas', vueltas=Number(process.env.VUELTAS||2);
const mapas=LISTOS.map(m=>m.id), desde=mapas.indexOf(primero);
const movil=process.env.TELEFONO==='1';
assert(!process.env.MUNDO && desde>=0 && Number.isInteger(vueltas) && vueltas>0 && vueltas<=12);
assert(['mapas','ciclos','perdida','visita'].includes(modo));
assert(['reservas','entero','logico'].includes(dibujo) && !(modo==='perdida' && dibujo==='logico'));
const s=await servidor('anio',raiz,'al-dia',primero);
let b;
const l=q=>console.log(JSON.stringify({modo,dibujo,...q}));
function observar(noDibujar) {
  performance.setResourceTimingBufferSize(1500);
  const estado=window.relevos={altas:0,bajas:0,perdidas:0,restauradas:0,objetos:[],marcas:[]};
  estado.marca=nombre=>estado.marcas.push([nombre,Math.round(performance.now())]);
  window.addEventListener('libro:tresd-listo',q=>estado.marca(q.detail?'anunciado':'respaldo'));
  if(noDibujar)for(const k of ['clear','drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','drawRangeElements']){
    const n=WebGL2RenderingContext.prototype[k];
    WebGL2RenderingContext.prototype[k]=function() {
      if (!this.canvas?.classList?.contains('valle-3d'))return n.apply(this,arguments);
    };
  }
  window.__THREE_DEVTOOLS__=new EventTarget();
  __THREE_DEVTOOLS__.addEventListener('observe',({detail:r})=>{
    if(!r.isWebGLRenderer || !r.domElement?.classList.contains('valle-3d'))return;
    estado.altas++;estado.marca('motor');
    const f=r.forceContextLoss;
    r.forceContextLoss=function(){estado.bajas++;return f.apply(this,arguments);};
    r.domElement.addEventListener('webglcontextlost',()=>estado.perdidas++);
    r.domElement.addEventListener('webglcontextrestored',()=>estado.restauradas++);
  });
}
async function conecta() {
  // En portada el módulo puede llegar por una importación sin enlace de precarga.
  const href=await new Promise((ok,mal)=>{
    const inicio=performance.now();
    const busca=()=>{
      const u=document.querySelector('link[href^="/tresd.js"]')?.href ??
        performance.getEntriesByType('resource').find(f=>new URL(f.name).pathname==='/tresd.js')?.name;
      if(u)ok(u);
      else if(performance.now()-inicio<90000)setTimeout(busca,100);
      else mal(Error('No se encontró la entrada 3D de la página de prueba'));
    };
    busca();
  });
  const m=await import(href);
  const q=window.relevos;
  q.motor=()=>m.orilla3d.valle();
  q.fija=si=>{q.marca(si?'encender':'apagar');return m.fijarTresD(si);};
  q.completo=tele=>{
    const v=q.motor(), r=v?.tele.presta.r;
    return !!v?.llego && !!r?.domElement?.isConnected && !r.getContext().isContextLost() &&
      v.info.geometrias>0 && v.info.triangles>0 && r.info.render.frame>=6 &&
      (!tele || ('tv' in document.documentElement.dataset && m.tele.turno && v.tele.va===1));
  };
  q.cambia=async id=>{
    const archivo=new URL('/nubes.js',location.href);
    archivo.search=new URL(href).search;
    const {cambiaMapa}=await import(archivo.href);
    return cambiaMapa(id);
  };
  q.recuerda=()=>{
    const v=q.motor(),{r,e}=v.tele.presta;
    const grupo={renderer:r,lienzo:r.domElement,escena:e,motor:v,contexto:r.getContext()};
    q.objetos.push(Object.fromEntries(Object.entries(grupo).map(([k,v])=>[k,new WeakRef(v)])));
  };
  q.muestra=()=>{
    const v=q.motor(),r=v?.tele.presta.r,d=document.documentElement.dataset;
    const {altas,bajas,perdidas,restauradas}=q;
    const anteriores=q.objetos.map(o=>Object.entries(o).filter(([,x])=>!!x.deref()).map(([k])=>k));
    const vivo=!!r && r.domElement.isConnected && !r.getContext().isContextLost();
    return {mapa:d.mundo||'valle',tele:'tv' in d,vivo,lienzos:document.querySelectorAll('canvas.valle-3d').length,
      altas,bajas,perdidas,restauradas,anteriores,marcas:q.marcas.slice(-8),
      ...(vivo && {geometrias:v.info.geometrias,texturas:v.info.texturas,programas:v.info.programas,
        cuadros:r.info.render.frame,gl:window.corteGL?.(r.getContext())})};
  };
}
try{
  b=await chromium.launch({args:['--disable-gpu-watchdog','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
  const {p,abrir,cerrar}=await pagina(b,s.url,{width:movil?390:1280,height:movil?844:720,escala:.5,
    hora:'11',config:{tresd:'3d',solas:'0','tv.duerme':'0'}});
  p.setDefaultTimeout(480000);
  const c=await p.context().newCDPSession(p);
  let fallos=0,fuera=0,documentos=0;
  p.on('pageerror',()=>fallos++);
  p.on('request',q=>{if(q.url().startsWith('http')&&!q.url().startsWith(s.url+'/'))fuera++;});
  p.on('domcontentloaded',()=>documentos++);
  if(dibujo==='logico')await p.addInitScript({content:'('+sinTarjeta+')();('+appSinTarjeta+')();'});
  else await p.addInitScript(recursos);
  await p.addInitScript(observar,dibujo==='reservas');
  const formas=process.env.FORMAS_896==='1';
  if(formas)assert(modo==='visita'&&(process.env.VISTA_896||'orilla')==='orilla');
  const mide=async(fase,i,meta,activo)=>{
    const a=await c.send('Runtime.getHeapUsage');
    await c.send('HeapProfiler.collectGarbage');await c.send('HeapProfiler.collectGarbage');
    const z=await c.send('Runtime.getHeapUsage'),d=await c.send('Memory.getDOMCounters');
    const q=await p.evaluate(()=>relevos.muestra());
    if(formas&&fase!=='base'){
      q.identidad=await p.evaluate(t=>identidad896(t),fase);
      assert.equal(q.identidad.visita,i);
      if(fase==='vista')assert(q.identidad.formasVista>0&&q.identidad.bloquesVista>0);
    }
    l({fase,i,documentos,jsAntes:a.usedSize,js:z.usedSize,externa:z.backingStorageSize,nodos:d.nodes,
      oyentes:d.jsEventListeners,docs:d.documents,fallos,fuera,...q});
    assert.equal(q.mapa,meta);
    if(activo!==null) {
      assert.equal(q.vivo,activo);
      assert.equal(q.lienzos,Number(activo));
      if(activo) {
        assert.equal(q.altas-q.bajas,1);
        if(dibujo!=='logico')assert(q.gl.vivos.Buffer>0 && q.gl.vivos.Texture>0);
      }
    }
    return q;
  };
  const listo=async tele=>{
    try{await p.waitForFunction(t=>{
      if(!relevos.completo(t))return false;
      relevos.marca('completo');
      return true;
    },tele);}
    catch(e){
      // Distinguir una espera de la cámara de un motor que no se volvió a montar.
      const estado=await p.evaluate(t=>{
        const q=relevos,v=q.motor(),r=v?.tele.presta.r;
        return {altas:q.altas,bajas:q.bajas,perdidas:q.perdidas,restauradas:q.restauradas,
          lienzos:document.querySelectorAll('canvas.valle-3d').length,oculta:document.hidden,
          listo:!!v?.llego,cuadros:r?.info.render.frame,triangulos:v?.info.triangles,
          contexto:r&&!r.getContext().isContextLost(),viaje:v?.tele.va,geometrias:v?.info.geometrias,
          conectado:r?.domElement.isConnected,completo:q.completo(t),marcas:q.marcas.slice(-8),ahora:Math.round(performance.now())};
      },tele);
      l({fase:'espera agotada',documentos,fallos,fuera,...estado});
      throw e;
    }
  };
  l({fase:'inicio',primero,version:b.version(),vueltas,movil});
  await abrir(modo==='mapas'?'/#tv':'/');
  await p.evaluate(conecta);
  await listo(modo==='mapas');
  await mide('base',0,primero,true);
  if(modo==='mapas'){
    for(let i=1;i<=mapas.length*vueltas;i++){
      const siguiente=mapas[(i+desde)%mapas.length];
      const llega=p.waitForEvent('domcontentloaded');
      const cambia=p.evaluate(k=>relevos.cambia(k),siguiente).catch(e=>{
        if(!e.message.includes('Execution context was destroyed'))throw e;
        return true;
      });
      const [ok]=await Promise.all([cambia,llega]);
      assert(ok,'El servidor de prueba no aceptó el mapa');
      await p.evaluate(conecta);
      await p.waitForFunction(()=>relevos.completo(false));
      await p.evaluate(()=>{location.hash='tv';});
      await listo(true);
      const q=await mide('mapa',i,siguiente,true);
      assert(q.tele);assert.equal(documentos,i+1);
    }
  }else if(modo==='visita'){
    if(formas){
      const {identidad}=await import('./identidad.mjs');
      await p.evaluate(identidad);
    }
    const {idaYVuelta}=await import('./viaje-real.mjs');
    await idaYVuelta({p,listo,mide,vueltas,primero,l});
    assert.equal(documentos,1);
  }else if(modo==='ciclos'){
    for(let i=1;i<=vueltas;i++){
      await p.evaluate(()=>{relevos.recuerda();relevos.fija(false);});
      await p.waitForFunction(()=>!relevos.motor() && !document.querySelector('canvas.valle-3d'));
      await p.evaluate(()=>new Promise(ok=>setTimeout(ok,1800)));
      await mide('apagado',i,primero,false);
      await p.evaluate(()=>relevos.fija(true));
      await listo(false);
      await mide('reinicio',i,primero,true);
    }
  }else{
    for(let i=1;i<=vueltas;i++){
      await p.evaluate(()=>{
        const q=relevos;
        q.recuerda();
        const ext=q.motor().tele.presta.r.getContext().getExtension('WEBGL_lose_context');
        if(!ext)throw Error('No hay extensión para simular pérdida');
        q.devolver=()=>ext.restoreContext();
        ext.loseContext();
      });
      await p.waitForFunction(n=>relevos.perdidas>=n,i);
      await p.evaluate(()=>new Promise(ok=>setTimeout(ok,700)));
      await mide('sin contexto',i,primero,null);
      await p.evaluate(()=>{relevos.devolver();delete relevos.devolver;});
      await p.evaluate(()=>new Promise(ok=>setTimeout(ok,3000)));
      const z=await mide('tras restaurar',i,primero,null);
      if(!z.vivo && z.lienzos===0){
        // Se deja constancia del fallo antes de probar el mando manual.
        await p.evaluate(()=>{relevos.fija(false);relevos.fija(true);});
      }
      await listo(false);
      await mide('recuperado',i,primero,true);
    }
  }
  assert.equal(fallos,0);assert.equal(fuera,0);
  await cerrar();
  l({fase:'fin'});
}finally{await b?.close();s.parar();}

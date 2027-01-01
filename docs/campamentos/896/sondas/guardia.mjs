// Desde la raíz: node docs/campamentos/896/sondas/guardia.mjs valle
// Requiere solo los entornos de prueba del repositorio. Todo va al servidor ficticio local.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
import {recursos} from './recursos.mjs';
const raiz=process.env.VILLA_896?resolve(process.env.VILLA_896):fileURLToPath(new URL('../../../../',import.meta.url));
const modulo=ruta=>import(pathToFileURL(join(raiz,ruta)).href);
const {servidor,pagina}=await modulo('tests/segunda_base.mjs');
const {relojDeCine}=await modulo('valle3d/reloj-de-cine.mjs');
const {LISTOS}=await modulo('app/static/mapa.js');
const {chromium}=createRequire(join(raiz,'tests/package.json'))('playwright');
const mundo=process.argv[2]||'valle', minutos=Number(process.env.MINUTOS || 720), paso=Number(process.env.PASO || 500);
assert.ok(LISTOS.some(m=>m.id===mundo),'Escoge un mapa disponible');
assert.ok(Number.isInteger(minutos) && minutos>0 && minutos<=1440 && [50,100,250,500,1000,2000].includes(paso));
const l=(datos)=>console.log(JSON.stringify({mundo,...datos}));
const fecha=Date.parse('2026-12-12T17:20:00-06:00');
if (process.env.MUNDO) throw Error('Usa el mapa del argumento, sin MUNDO');
const s=await servidor('anio',raiz,'al-dia',mundo);
let b;
try {
  b=await chromium.launch({args:['--disable-gpu-watchdog','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
  const {p,abrir}=await pagina(b,s.url,{width:1280,height:720,escala:.5,diaReal:true,
    config:{tresd:'3d',solas:'0','tv.duerme':'0'}});
  p.setDefaultTimeout(360000);
  const c=await p.context().newCDPSession(p);
  let fallos=0,remotas=0;
  p.on('pageerror',()=>fallos++);
  p.on('request',q=>{if(q.url().startsWith('http')&&!q.url().startsWith(s.url+'/'))remotas++;});
  await p.addInitScript(recursos);
  await p.addInitScript(()=>{
    for (const k of ['hora','dia','madrugada']) localStorage.removeItem('libro.'+k);
    window.guardias={dias:0,turnos:0,perdidas:0,oculta:0,relevos:0};
    window.addEventListener('libro:dia',()=>guardias.dias++);
    window.addEventListener('libro:turno',()=>guardias.turnos++);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)guardias.oculta++;});
    document.addEventListener('webglcontextlost',ev=>{if(ev.target.matches('canvas.valle-3d')) guardias.perdidas++;},true);
    window.__THREE_DEVTOOLS__=new EventTarget();
    window.__THREE_DEVTOOLS__.addEventListener('observe',({detail:r})=>{
      if (r.isWebGLRenderer && r.domElement.matches('canvas.valle-3d')) guardias.relevos++;
    });
  });
  await p.addInitScript({content:'('+relojDeCine+')(0,'+fecha+');window.__aciegas=true;'});
  const noches=Number(process.env.NOCHES||0),planes=process.env.PLANES||'';
  const vueltas=Number(process.env.MADRUGADAS||0),intervalo=Number(process.env.INTERVALO||10000);
  assert(Number.isInteger(vueltas)&&vueltas>=0&&vueltas<=5&&!(vueltas&&noches));
  assert(['','uno','final'].includes(planes));
  if(planes){
    assert(noches>=7,'Usa al menos siete cambios de fecha');
    const {observaPlanes}=await import('./planes.mjs');
    await p.addInitScript(observaPlanes,planes);
  }
  assert(Number.isInteger(noches)&&noches>=0&&noches<=21);
  const camara=process.env.CAMARA_896||'', reabrir=Number(process.env.REABRIR_896||0);
  assert(!reabrir||camara==='orilla'&&Number.isInteger(reabrir)&&reabrir>=2&&reabrir<=5&&!process.env.APAGA_896);
  assert(['','orilla','portada'].includes(camara));
  assert(!camara||(!vueltas&&!noches));
  if(camara)l({fase:'camara',version:b.version(),camara});
  else if(noches)l({fase:'fechas',version:b.version(),paso:2000,noches,planes});
  else if(vueltas)l({fase:'madrugadas',version:b.version(),vueltas,intervalo});
  else l({fase:'carga',version:b.version(),paso,minutos});
  await abrir('/?mundo='+mundo+'#tv');
  await p.evaluate(async()=>{
    const link=document.querySelector('link[href^="/tresd.js"]');
    const {orilla3d,tele}=await import(link.href);
    window.activo=()=>orilla3d.valle();
    window.lista=()=>!!tele.turno && !!activo()?.tele?.presta?.r && activo().tele.va===1;
  });
  await p.waitForFunction(()=>lista() && activo().info.geometrias>0 && !document.querySelector('dialog[open]'));
  await p.evaluate(async()=>{
    __congela();
    const objetivo=Date.parse('2026-12-12T17:30:00-06:00');
    if (Date.now()>=objetivo-1000) throw Error('Se agotó la preparación anterior al muestreo');
    __salta(objetivo-Date.now()-1000);
    await __pasa(500);
    window.__aciegas=false;
    await __pasa(500);
    window.__aciegas=true;
    window.arranque=Date.now();
    window.lectura=()=>{
      const v=activo(),r=v?.tele.presta.r,d=document.documentElement.dataset;
      if (!r || r.getContext().isContextLost() || !r.domElement.isConnected) throw Error('Perdido el contexto');
      const {geometrias,texturas,programas,nivel,ancho,alto}=v.info;
      const escenario=v.tele.presta.e,formas=new Set(),materiales=new Set(),mapas=new Set();
      escenario.traverse(o=>{
        if (o.geometry) {formas.add(o.geometry);if (o.geometry.userData.entera) formas.add(o.geometry.userData.entera);}
        if (o.material) for(const m of [o.material].flat()) materiales.add(m);
      });
      for (const m of materiales) {
        for (const v of Object.values(m)) if (v?.isTexture) mapas.add(v);
        for (const x of Object.values(m.uniforms || {})) if (x?.value?.isTexture) mapas.add(x.value);
      }
      return {
        ms:Math.round(Date.now()-arranque),hora:new Date(Date.now()-6*3600000).toISOString().slice(0,19),
        mapa:d.mapa || d.mundo || 'valle',tv:'tv' in d,duerme:'tvDuerme' in d,fecha:libroCielo.dia(),
        ...guardias,...__pendientes(),geometrias,texturas,programas,ancho,alto,nivel,
        formas:formas.size,materiales:materiales.size,mapas:mapas.size,cuadros3d:r.info.render.frame,
        gl:corteGL(r.getContext()),planes:window.plan896?.leer()
      };
    };
  });
  const mide=async(minuto,fase='corte')=>{
    const antes=await c.send('Runtime.getHeapUsage');
    await c.send('HeapProfiler.collectGarbage');
    await c.send('HeapProfiler.collectGarbage');
    const despues=await c.send('Runtime.getHeapUsage');
    const nodos=await c.send('Memory.getDOMCounters');
    const z=await p.evaluate(()=>lectura());
    l({fase,minuto,jsAntes:antes.usedSize,js:despues.usedSize,externa:despues.backingStorageSize,
      dom:nodos.nodes,oyentes:nodos.jsEventListeners,documentos:nodos.documents,...z,fallos,remotas});
    assert.equal(z.mapa,mundo);assert(z.tv&&!z.duerme);assert.equal(z.ms,minuto*60000);
    assert(z.geometrias>0 && z.texturas>0 && z.gl?.vivos?.Buffer>0);
    return z;
  };
  const inicio=await mide(0);
  if(camara){
    const apagar=process.env.APAGA_896==='1';
    const prueba=apagar||reabrir?await import('./suelta-orilla.mjs'):await import('./orilla.mjs');
    if(apagar)assert.equal(camara,'orilla');
    await prueba.ruta({p,c,l,camara});
    if(apagar)await prueba.apaga({p,c,l});
    if(reabrir)await prueba.reabre({p,c,l},reabrir);
    assert.equal(fallos,0);assert.equal(remotas,0);
    l({fase:'fin-camara'});
  }else if(noches){
    const {medianoches}=await import('./dias.mjs');
    await medianoches({p,c,inicio,mide,l,noches});
    if(planes==='final'){
      const ultimo=392+(noches-1)*1440;
      await p.evaluate(()=>plan896.deja(6));
      const seis=await mide(ultimo,'control-seis');
      await p.evaluate(()=>plan896.deja(1));
      const uno=await mide(ultimo,'control-uno');
      assert.equal(seis.planes.guardados,6);
      assert.equal(uno.planes.guardados,1);
      assert.equal(uno.cuadros3d,seis.cuadros3d);
    }
    assert.equal(fallos,0);assert.equal(remotas,0);
    l({fase:'fin-fechas',noches});
  }else if(vueltas){
    const {madrugadas}=await import('./madrugada.mjs');
    await madrugadas({p,mide,l,vueltas,intervalo});
    assert.equal(fallos,0);assert.equal(remotas,0);
    l({fase:'fin-madrugadas',vueltas});
  }else{
    let ultimo=inicio;
    for (let m=1;m<=minutos;m++) {
      // No se salta ninguna alarma. Entre controles se preparan los recursos, pero no se rasteriza.
      // El último cuadro de cada media hora sí se manda completo a WebGL.
      const corte=m%30===0 || m===minutos;
      const q=await p.evaluate(async({paso,corte})=>{
        const vistas=new Set();
        for (let i=paso;i<=60000;i+=paso) {
          window.__aciegas=!(corte && i===60000);
          await __pasa(paso);
          const v=activo();
          if (v) vistas.add(v.vista);
        }
        window.__aciegas=true;
        return {vistas:[...vistas],cuadros:activo()?.tele.presta.r.info.render.frame};
      },{paso,corte});
      if (m<=3 || m%5===0) l({fase:'avance',minuto:m,...q,fallos,remotas});
      if (corte) ultimo=await mide(m);
    }
    assert(ultimo.cuadros3d>inicio.cuadros3d);
    if (minutos>=391) assert(ultimo.dias>inicio.dias && ultimo.fecha!==inicio.fecha);
    assert.equal(ultimo.perdidas,0);assert.equal(fallos,0);assert.equal(remotas,0);
    l({fase:'fin',minutos});
  }
} finally { await b?.close(); s.parar(); }

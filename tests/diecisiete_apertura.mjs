// 382 · Separar la silueta, el saldo y la hoja completa sin depender de la velocidad del equipo.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

// 421 · Una lectura tardía no bloquea la entrada ni pisa otra más reciente.
async function historialAlAbrir(b,s) {
  const {p,abrir,cerrar}=await pagina(b,s.url,{muestra:true,dia:'2026-12-12',efectos:'ninguno'});
  p.setDefaultTimeout(30_000);
  let soltar,peticiones=0;
  const espera=new Promise(fin=>{soltar=fin;});
  const consulta='**/api/historico?*';
  const anterior=[['2026-12-01',69000],['2026-12-02',70000]];
  const reciente=[...anterior,['2026-12-03',71000]];
  await p.route(consulta,async ruta=>{
    const turno=++peticiones;
    if(turno===1)await espera;
    await ruta.fulfill({json:{precios:turno===1?anterior:reciente}});
  });
  try {
    const primera=p.waitForRequest(consulta);
    await abrir();
    const solicitud=await primera;
    assert.ok(await p.isVisible('#tramo'));
    assert.equal(peticiones,1,'la apertura consume la lectura anticipada una sola vez');
    await p.evaluate(async()=>{
      const {cargarHistorico}=await import(document.querySelector('link[href^="/datos.js"]').href);
      await cargarHistorico();
    });
    const serie=()=>p.evaluate(async()=>{
      const {S}=await import(document.querySelector('link[href^="/estado.js"]').href);
      return S.historico;
    });
    assert.deepEqual(await serie(),reciente);
    soltar();
    await (await solicitud.response()).finished();
    await p.evaluate(()=>new Promise(fin=>requestAnimationFrame(()=>requestAnimationFrame(()=>fin()))));
    assert.equal(peticiones,2);
    assert.deepEqual(await serie(),reciente,'la lectura inicial no puede borrar el cierre más reciente');
    console.log('421 · Las tarjetas no esperan al histórico y la última consulta prevalece');
  } finally {soltar();await cerrar();}
}

// 522 · El dibujo adelantado empieza en un rato libre, pero va en su propio turno: lo que cede desde ese callback queda con prioridad
// de fondo, y con el valle en 3D ocupando la página no terminaba nunca.
async function dibujoEnSuTurno(b,s) {
  const {p,abrir,cerrar}=await pagina(b,s.url,{muestra:true});
  await p.addInitScript(()=>{
    let libre=false;
    const {requestIdleCallback:ocio}=window, ceder=window.scheduler.yield.bind(window.scheduler);
    window.cede=[0,0];
    window.requestIdleCallback=(f,o)=>ocio.call(window,plazo=>{libre=true;try{f(plazo);}finally{libre=false;}},o);
    window.scheduler.yield=()=>{window.cede[+libre]++;return ceder();};
  });
  try {
    await abrir();
    const [aparte,enRatoLibre]=await p.evaluate(()=>window.cede);
    assert.ok(aparte>3&&enRatoLibre===0,`cede ${enRatoLibre} veces dentro de un rato libre`);
    console.log('522 · El dibujo adelantado no queda con prioridad de fondo');
  } finally {await cerrar();}
}

// 431 · Incluso con la montaña pendiente, la portada ya conoce la fecha
// de la primera compra. Si los cierres llegan antes que el dibujo, el aviso
// debe ocupar su sitio desde el primer cuadro del tramo.
async function serieAntesDelPaisaje(b,s) {
  const {p,cerrar}=await pagina(b,s.url,{muestra:true,dia:'2026-12-12',efectos:'ninguno'});
  p.setDefaultTimeout(20_000);
  let soltar, peticiones=0;
  const espera=new Promise(fin=>{soltar=fin;});
  await p.route('**/valle-inicial.js?*',async ruta=>{
    await espera;
    await ruta.continue();
  });
  await p.route('**/api/historico?*',async ruta=>{
    peticiones++;
    const precios=Array.from({length:7},(_,i)=>[new Date(Date.now()-(7-i)*864e5).toISOString().slice(0,10),160000-10000*i]);
    await ruta.fulfill({json:{precios}});
  });
  try {
    await p.goto(s.url+'/?motor=svg',{waitUntil:'commit'});
    await p.waitForFunction(()=>performance.getEntriesByName('libro:saldo').length>0);
    await p.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>new URL(r.name).pathname==='/api/historico'));
    assert.equal(peticiones,1);
    await p.evaluate(()=>{
      const tramo=document.getElementById('tramo');
      const observar=new MutationObserver(()=>{
        if(tramo.hidden)return;
        window.primerAviso=!document.getElementById('caida').hidden;
        observar.disconnect();
      });
      observar.observe(tramo,{attributes:true,attributeFilter:['hidden']});
    });
    soltar();
    await p.waitForFunction(()=>window.primerAviso!==undefined);
    assert(await p.evaluate(()=>window.primerAviso),'el aviso de caída no debe empujar el tramo al terminar la apertura');
    assert.equal(peticiones,1);
    console.log('431 · La primera tarjeta ya reserva el aviso conocido');
  } finally {soltar();await cerrar();}
}

const b=await chromium.launch(), s=await servidor('portafolio');
try {
  await dibujoEnSuTurno(b,s);
  await historialAlAbrir(b,s);
  await serieAntesDelPaisaje(b,s);
  for (const [width,height,unidad,letra=''] of [
    [320,568,'sats'], [412,823,'sats'], [1440,900,'sats'],
    [390,844,'btc'], [320,640,'usd','muy-grande'], [844,390,'usd'],
  ]) {
    const {p,cerrar}=await pagina(b,s.url,{width,height,config:{unidad,letra},muestra:true,dia:'2026-12-12'});
    p.setDefaultTimeout(30000);
    let mostrar,terminar;
    const saldo=new Promise(fin=>{mostrar=fin;}), hoja=new Promise(fin=>{terminar=fin;});
    await p.route('**/saldo.js*',async ruta=>{await saldo;await ruta.continue();});
    await p.route('**/styles.css*',async ruta=>{await hoja;await ruta.continue();});
    const medir=()=>p.evaluate(()=>{
      const caja=id=>document.getElementById(id).getBoundingClientRect();
      const precio=caja('cotizacion'),cifra=caja('s-sats');
      const icono=document.querySelector('.cot-moneda').getBoundingClientRect();
      return {
        y:caja('s-valor').y,x:precio.x,unidad:document.getElementById('s-unidad').textContent,
        dentro:icono.left>=precio.left-1 && caja('precio').right<=precio.right+1 &&
          precio.right<=innerWidth+1 && cifra.right<=innerWidth+1,
      };
    });
    try {
      const cabecera=Promise.all(['yo','compras','precio'].map(nombre=>
        p.waitForResponse(r=>new URL(r.url()).pathname==='/api/'+nombre)));
      await p.goto(s.url+'/?motor=svg',{waitUntil:'commit'});
      await p.waitForSelector('.sk-grande');
      await cabecera;
      await p.evaluate(()=>document.fonts.ready);
      // 408 · El primer paisaje vive en el documento. No roba el gesto
      // del ojo ni deja una segunda ladera al llegar el valle completo.
      const fondo=p.locator('#montana > .albor');
      assert.deepEqual(await fondo.evaluateAll(nodos=>nodos.map(n=>[
        n.getAttribute('aria-hidden'),getComputedStyle(n).pointerEvents,
        n.querySelector('use')?.getBBox().height>0,n.clientWidth===n.parentElement.clientWidth,
      ])),[['true','none',true,true]]);
      const antes=await medir();
      assert.equal(antes.unidad,'','No adelantar sats si se ha elegido BTC o USD');
      assert.ok(antes.dentro,JSON.stringify({width,antes}));
      await p.locator('#s-saldo-v').evaluate(el=>el.focus());
      assert.equal(await p.locator('#s-saldo-v:focus').count(),0);
      mostrar();
      await p.waitForFunction(()=>performance.getEntriesByName('libro:saldo').length>0);
      const listo=await medir();
      assert.equal(listo.unidad,unidad==='sats'?'sats':unidad.toUpperCase());
      assert.ok(listo.dentro,JSON.stringify({width,listo}));
      if (unidad==='sats') {
        // Esta muestra tiene siete cifras. Usar el mismo alto evita un salto
        // de unos 26 a 38 px entre la silueta y el primer saldo.
        assert.ok(Math.abs(antes.y-listo.y)<2,JSON.stringify({width,antes,listo}));
        if (width>=400) assert.ok(Math.abs(antes.x-listo.x)<3,JSON.stringify({width,antes,listo}));
      }
      await p.locator('#s-saldo-v').focus();
      await p.keyboard.press('Enter');
      const despues=await p.textContent('#s-unidad');
      assert.notEqual(despues,listo.unidad);
      terminar();
      await p.waitForSelector('#m-yo');
      assert.equal(await fondo.count(),0);
      assert.equal(await p.textContent('#s-unidad'),despues);
      console.log(width,height,unidad,Math.round(antes.y),Math.round(listo.y),despues);
    } finally {
      mostrar(); terminar();
      await cerrar();
    }
  }
  // 386 · Una lectura cortada después de recibir las cabeceras es un
  // fallo de transporte. No debe vaciar las cartas ni envenenar un 304.
  const {p,abrir,cerrar}=await pagina(b,s.url,{width:320,height:640,muestra:true,efectos:'ninguno'});
  p.setDefaultTimeout(25000);
  let respuesta={status:200,contentType:'application/json',body:'[{"id":'};
  await p.route('**/api/capsulas',r=>r.fulfill(respuesta));
  await abrir();
  const cartas=()=>p.evaluate(async()=>{
    const {S}=await import(document.querySelector('link[href^="/estado.js"]').href);
    return S.capsulas?.map(c=>c.id) ?? null;
  });
  const actualizar=()=>p.evaluate(async()=>{
    const {actualizarSuave}=await import(document.querySelector('link[href^="/datos.js"]').href);
    await actualizarSuave({regreso:true});
  });
  assert.deepEqual(await cartas(),[]);
  respuesta={json:[{id:22,abierta:false,abre_fecha:'2030-01-01'}]};
  await actualizar();
  assert.deepEqual(await cartas(),[22]);
  for (respuesta of [{status:204},{body:'null'},{body:'{}'},{body:'['}]) {
    await actualizar();
    assert.deepEqual(await cartas(),[22]);
    assert.equal(await p.locator('#cap-lista [data-id="22"]').count(),1);
  }
  respuesta={json:[]};
  await actualizar();
  assert.deepEqual(await cartas(),[]);
  const marcas=[];
  await p.route(/\/api\/traslados\?corte$/,r=>{
    marcas.push(r.request().headers()['if-none-match']);
    if (marcas.length===1) return r.fulfill({json:[{id:8}],headers:{ETag:'"completa"'}});
    if (marcas.length===2) return r.fulfill({body:'null',headers:{ETag:'"erronea"'}});
    return r.fulfill({status:304});
  });
  const leer=()=>p.evaluate(async()=>{
    const {api}=await import(document.querySelector('link[href^="/estado.js"]').href);
    return api('/api/traslados?corte').catch(e=>e.status);
  });
  assert.deepEqual(await leer(),[{id:8}]);
  assert.equal(await leer(),0);
  assert.deepEqual(await leer(),[{id:8}]);
  assert.deepEqual(marcas,[undefined,'"completa"','"completa"']);
  await cerrar();
  console.log('386 · cartas interrumpidas y recuperación de la última lectura completa');
} finally {s.parar();await b.close();}

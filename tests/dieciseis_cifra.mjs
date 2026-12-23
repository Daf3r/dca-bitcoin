// 362 · El primer saldo y su cubierta funcionan sin el resto de los cálculos.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

async function comprobarMeta(p) {
  await p.waitForSelector('#t-progreso[open] #t-ritmo:focus');
  assert.ok(await p.locator('#t-ritmo').evaluate(e=>{
    const r=e.getBoundingClientRect();
    return r.top>=0 && r.bottom<=innerHeight && e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
  }),'el ritmo se ve y se puede tocar');
}

const css=await readFile(new URL('../app/static/styles.css',import.meta.url),'utf8');
assert.ok(css.trimEnd().endsWith(':root { --fin-estilos: 1; }'),'insertar las reglas nuevas antes de la marca de fin de styles.css');
// 432 · Un recurso puede quedar pendiente sin emitir ni load ni error.
async function demoraAlAbrir(b,s,archivo,salida) {
  const {p,cerrar}=await pagina(b,s.url,{width:320,height:640,muestra:true,efectos:'ninguno',config:{letra:'muy-grande'}});
  p.setDefaultTimeout(25_000);
  let liberar,entradas=0;
  const pausa=new Promise(fin=>{liberar=fin;});
  const filtro='**/'+archivo+'*';
  p.on('response',r=>{if(r.request().isNavigationRequest()&&new URL(r.url()).pathname==='/'&&r.ok())entradas++;});
  await p.route(filtro,async r=>{await pausa;await r.continue();},{times:1});
  await p.clock.install({time:new Date('2026-12-12T16:00:00Z')});
  const aviso=p.locator('#aviso-btn');
  try {
    const retenida=p.waitForRequest(filtro);
    await p.goto(s.url+'/?motor=svg'+(salida==='cubierta'?'#discreto':''),{waitUntil:'domcontentloaded'});
    assert.equal(new URL(p.url()).pathname,'/');
    await retenida;
    await p.clock.fastForward(3000);
    assert.equal(await aviso.isVisible(),false,'la espera habitual no necesita un botón');
    if(salida==='recargar'){
      await p.tap('#prox button');
      await p.clock.fastForward(500);
      assert(await p.locator('#espera-vista').isVisible());
    }
    await p.clock.fastForward(16000);
    assert.equal(await p.locator('#espera-vista').isVisible(),false,'no superponer dos avisos');
    if(salida==='cubierta'){
      assert(await p.locator('#d-privado[open]').isVisible());
      assert.equal(await aviso.isVisible(),false,'la cubierta tiene prioridad');
      await p.tap('#pr-abrir');
      await aviso.waitFor({state:'visible'});
    }
    assert.equal(await aviso.isVisible(),true,'se puede recargar aunque la petición no haya dado error');
    assert.equal(await aviso.textContent(),'Recargar');
    assert.equal(await p.locator('#aviso-sello .oso-pose-invita').isVisible(),true);
    assert.equal(await p.locator('#aviso-sello .oso-pose-invita').evaluate(el=>el.getAnimations().length),0,'el farolero, quieto sin efectos');
    assert.notEqual(await aviso.evaluate(el=>getComputedStyle(el).backgroundImage),'none','el botón tiene contraste también con inicio.css');
    assert.equal(entradas,1,'nunca recargar por su cuenta');
    assert(await aviso.evaluate(el=>{
      const r=el.getBoundingClientRect();
      return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&el.contains(document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2));
    }),'Recargar queda al alcance en 320 px');
    if(salida==='recargar'){
      const vuelta=p.waitForEvent('framenavigated',f=>f===p.mainFrame());
      await aviso.tap();
      await vuelta;
      await p.waitForLoadState('domcontentloaded');
    }else if(salida==='otro aviso'){
      await p.evaluate(async()=>{
        const {avisar}=await import(document.querySelector('link[href^="/avisar.js"]').href);
        avisar('Mensaje posterior');
      });
    }else await aviso.focus();
    liberar();
    await p.waitForFunction(()=>!document.getElementById('principal').inert&&document.getElementById('sk-cards').hidden&&document.getElementById('m-yo'));
    assert.equal(entradas,salida==='recargar'?2:1);
    if(salida==='otro aviso')assert.equal(await p.textContent('#aviso-txt'),'Mensaje posterior');
    else {
      assert.equal(await p.locator('#aviso-btn:text("Recargar")').isVisible(),false);
      if(salida==='continuar')assert(await p.locator('#principal').evaluate(el=>el===document.activeElement),'el foco pasa al libro al retirar el botón');
    }
    console.log('432 · Espera interrumpible',archivo,salida);
  }finally{liberar();await cerrar();}
}


const b=await chromium.launch(), s=await servidor('portafolio');
try {
  await demoraAlAbrir(b,s,'styles.css','continuar');
  await demoraAlAbrir(b,s,'app.js','recargar');
  await demoraAlAbrir(b,s,'styles.css','otro aviso');
  await demoraAlAbrir(b,s,'styles.css','cubierta');
  for (const caso of ['personal','recordada','teclado','lectura','discreto','tv']) {
    const lector=caso==='lectura';
    const {p,cerrar}=await pagina(b,s.url,{
      width:caso==='tv'?1366:caso==='teclado'?1280:390, height:caso==='tv'?768:844, dia:'2026-12-15',
      lector,muestra:true,efectos:'ninguno',config:caso==='recordada'?{pestana:'graficos'}:{},
    });
    const recursos=[];
    p.on('request',r=>recursos.push(new URL(r.url())));
    const veces=ruta=>recursos.filter(u=>u.pathname==='/'+ruta).length;
    let soltar;
    const espera=new Promise(fin=>{soltar=fin;});
    await p.route('**/lib.js*',async r=>{await espera;await r.continue();});
    try {
      const tardio=p.waitForRequest('**/lib.js*');
      await p.goto(s.url+(caso==='discreto'?'/#discreto':caso==='tv'?'/#tv':'/'),{waitUntil:'domcontentloaded'});
      const peticion=await tardio;
      const clave=new URL(peticion.url()).search;
      assert.match(clave,/^\?v=[a-f0-9]+$/);
      assert.equal(recursos.find(u=>u.pathname==='/calculos-portada.js')?.search,clave);
      assert.equal(await p.locator('#principal').evaluate(e=>e.inert),true);
      assert.equal(await p.locator('#m-yo').count(),0);
      if(caso==='discreto'){
        await p.waitForSelector('#d-privado[open]');
        assert.ok(await p.locator('#s-saldo-v').isHidden());
        assert.doesNotMatch(await p.locator('body').ariaSnapshot(),/sats|1,211,769/);
      }else{
        // Tomar la marca antes de soltar la descarga detecta si la cifra
        // vuelve a depender de lib.js, sin imponer un límite de milisegundos.
        await p.waitForFunction(()=>performance.getEntriesByName('libro:saldo').length>0);
        if(caso==='teclado'){
          await p.locator('#prox button').press('Enter');
          await p.waitForFunction(()=>document.querySelector('#espera-vista').textContent.includes('la meta'));
          await p.keyboard.press('Escape');
          assert.equal(await p.textContent('#espera-vista'),'');
        }else if(caso!=='tv'){
          assert.equal(await p.textContent('#t-saldo'),lector?'Saldo del libro':'Tu saldo');
          assert.equal(await p.textContent('#s-unidad'),'sats');
          await p.tap('#s-saldo-v');
          assert.equal(await p.textContent('#s-unidad'),'BTC');
          if(!lector){
            await p.tap('#prox button');
            assert.equal(await p.locator('#t-progreso').evaluate(e=>e.open),false,'el detalle aún está oculto');
            await p.waitForFunction(()=>document.querySelector('#espera-vista').textContent.includes('la meta'));
          }
          await p.tap('#s-ocultar');
          assert.equal(await p.textContent('#espera-vista'),'');
          await p.waitForSelector('#d-privado[open]');
          assert.ok(await p.locator('#s-saldo-v').isHidden());
          await p.tap('#pr-abrir');
          assert.equal(await p.textContent('#s-unidad'),'BTC');
          if(!lector)await p.tap('#prox button');
        }
      }
      soltar();
      await p.waitForFunction(()=>document.querySelector('#sk-cards').hidden);
      if(caso==='discreto'){
        assert.ok(await p.locator('#s-saldo-v').isHidden());
        await p.click('#pr-abrir');
      }else if(caso==='tv')await p.waitForSelector('html[data-tv] #m-yo');
      else if(caso!=='teclado')assert.equal(await p.textContent('#s-unidad'),'BTC');
      await p.waitForSelector('#montana #m-yo',{state:'attached'});
      if(caso==='personal'||caso==='recordada'){
        await comprobarMeta(p);
        assert.equal(await p.getAttribute('#principal','data-pestana'),'resumen');
      }else if(caso==='teclado'){
        assert.equal(await p.locator('#t-progreso').evaluate(e=>e.open),false,'Escape cancela la visita');
        assert.equal(await p.evaluate(()=>scrollY),0);
        // En horizontal el detalle entero puede ser más alto que la pantalla.
        await p.setViewportSize({width:568,height:320});
        await p.locator('#prox button').press('Enter');
        await comprobarMeta(p);
      }
      assert.equal(await p.textContent('#espera-vista'),'');
      // La URL versionada también se conserva en la reexportación.
      assert.ok(await p.evaluate(async v=>{
        const a=await import('/calculos-portada.js'+v), b=await import('/lib.js'+v);
        return a.resumen===b.resumen && a.hoyISO===b.hoyISO && a.serieValor===b.serieValor;
      },clave));
      for(const ruta of ['calculos-portada.js','lib.js','api/compras','api/yo','api/precio']){
        assert.equal(veces(ruta),1,caso+' · '+ruta);
      }
      console.log('362 · '+caso+' · saldo independiente, versión y consultas únicas');
    }finally{soltar();await cerrar();}
  }
  // La cabecera también se ve al volver a otra pestaña. Abrir el
  // detalle en un Resumen oculto deja al lector en el mismo sitio.
  for(const pestana of ['graficos','historia','movimientos','todo']){
    const todo=pestana==='todo', movil=pestana==='graficos'||pestana==='historia';
    const {p,cerrar}=await pagina(b,s.url,{
      width:movil?430:1280,height:873,muestra:true,
      config:todo?{pestanas:'todo',pestana:'graficos'}:{pestana},
    });
    try {
      await p.goto(s.url+'/',{waitUntil:'domcontentloaded'});
      await p.waitForSelector('#tramo:not([hidden])',{state:'attached'});
      assert.equal(await p.getAttribute('#principal','data-pestana'),todo?null:pestana);
      if(movil)await p.tap('#prox button');
      else await p.locator('#prox button').press('Enter');
      await p.waitForSelector('#principal:not([data-entra])');
      assert.equal(await p.getAttribute('#principal','data-pestana'),todo?null:'resumen','la meta se muestra desde '+pestana);
      assert.equal(await p.evaluate(()=>localStorage.getItem('libro.pestana')),todo?'graficos':null);
      await comprobarMeta(p);
      console.log('361 · Meta desde '+pestana);
    }finally{await cerrar();}
  }
  // La visita debe terminar tanto si el toque llega antes como después del fallo.
  for(const archivo of ['app.js','styles.css']){
    const {p,cerrar}=await pagina(b,s.url,{width:430,height:873,muestra:true,efectos:'todos'});
    let cortar;
    const corte=new Promise(fin=>{cortar=fin;});
    await p.route('**/'+archivo+'*',async r=>{
      await corte;
      // WebKit puede emitir «load» si solo ha llegado el principio de la hoja.
      if(archivo==='styles.css')await r.fulfill({status:200,contentType:'text/css',body:'html { color: black; }'});
      else await r.abort();
    },{times:1});
    try {
      await p.goto(s.url+'/',{waitUntil:'domcontentloaded'});
      await p.tap('#prox button');
      await p.waitForFunction(()=>document.querySelector('#espera-vista').textContent.includes('la meta'));
      cortar();
      await p.waitForFunction(()=>!document.querySelector('#principal').inert || document.querySelector('#aviso-btn').textContent==='Recargar');
      assert.equal(await p.locator('#principal').evaluate(e=>e.inert),true,'sin '+archivo+' no se activa un libro incompleto');
      await p.waitForSelector('#aviso-btn:text("Recargar")');
      assert.equal(await p.locator('#estilos-inicio').count(),archivo==='styles.css'?1:0,'la portada espera a la hoja completa');
      assert.equal(await p.textContent('#espera-vista'),'');
      await p.tap('#prox button');
      assert.equal(await p.textContent('#espera-vista'),'');
      assert.ok(await p.locator('#aviso-btn').isVisible());
      await p.tap('#s-ocultar');
      await p.waitForSelector('#d-privado[open]');
      assert.ok(await p.locator('#s-saldo-v').isHidden());
      await p.tap('#pr-abrir');
      await p.tap('#aviso-btn');
      await p.waitForSelector('#tramo:not([hidden])');
      assert.equal(await p.locator('#estilos-inicio').count(),0);
      assert.equal(await p.locator('#t-progreso').evaluate(e=>e.open),false,'recargar no repite el toque anterior');
      await p.tap('#prox button');
      await comprobarMeta(p);
      console.log('361 · El corte de '+archivo+' libera la espera, conserva la cubierta y permite recargar');
    }finally{cortar();await cerrar();}
  }
  // WebKit puede conservar una precarga fallida incluso al recargar.
  // Mientras siga caída, la cubierta y el primer saldo siguen utilizables.
  const prueba=await pagina(b,s.url,{width:390,height:844,muestra:true});
  try {
    const q=prueba.p;
    let sinRed=true, lecturas=0, intentos=0;
    q.on('request',r=>{if(new URL(r.url()).pathname==='/api/compras')lecturas++;});
    await q.route('**/lib.js*',async r=>{
      if(r.request().resourceType()==='fetch')intentos++;
      if(sinRed)await r.fulfill({status:503,headers:{'Cache-Control':'no-store'},body:''});
      else await r.continue();
    });
    await q.goto(s.url+'/',{waitUntil:'domcontentloaded'});
    await q.tap('#aviso-btn:text("Recargar")');
    await q.waitForSelector('#aviso-txt:text("Sigue sin cargar")');
    assert.equal(lecturas,1,'si falla el reintento no se abandona el saldo');
    assert.equal(intentos,1,'solo se recupera la biblioteca fallida');
    await q.tap('#s-saldo-v');
    assert.equal(await q.textContent('#s-unidad'),'BTC');
    sinRed=false;
    await q.tap('#aviso-btn');
    await q.waitForSelector('#tramo:not([hidden])');
    assert.equal(intentos,2);
    assert.equal(lecturas,2,'una sola recarga al recuperar la conexión');
    await q.tap('#prox button');
    await comprobarMeta(q);
    console.log('361 · Precarga fallida, segundo corte y regreso al libro');
  }finally{await prueba.cerrar();}
  // El reintento puede terminar después de pulsar el ojo. La medición
  // usa la misma portada y no debe destapar la cifra al volver a cargar.
  const medicion=await pagina(b,s.url,{width:430,height:873,muestra:true,tema:'oscuro'});
  let continuar;
  const demora=new Promise(fin=>{continuar=fin;});
  try {
    const q=medicion.p;
    let medidas=0;
    q.on('request',r=>{if(r.method()==='POST'&&new URL(r.url()).pathname==='/api/medidas')medidas++;});
    await q.route('**/styles.css*',async r=>{
      if(r.request().resourceType()==='fetch'){
        await demora;
        await r.continue();
      }else await r.abort();
    },{times:2});
    await q.goto(s.url+'/medir?motor=svg',{waitUntil:'domcontentloaded'});
    const recuperando=q.waitForRequest(r=>r.resourceType()==='fetch'&&new URL(r.url()).pathname==='/styles.css');
    await q.tap('#aviso-btn:text("Recargar")');
    await recuperando;
    await q.tap('#s-ocultar');
    await q.waitForSelector('#d-privado[open]');
    assert.match(q.url(),/#discreto$/);
    const vuelta=q.waitForEvent('domcontentloaded');
    continuar();
    await vuelta;
    assert.ok(await q.locator('html').evaluate(el=>el.hasAttribute('data-discreto')),'la cubierta se aplica antes de pintar en /medir');
    await q.waitForSelector('#d-privado[open]');
    await q.waitForFunction(()=>!document.querySelector('#principal').inert&&document.querySelector('#sk-cards').hidden);
    assert.equal(await q.title(),'Libro DCA');
    assert.ok(await q.locator('#s-saldo-v').isHidden());
    assert.doesNotMatch(await q.locator('body').ariaSnapshot(),/1,211,769|sats/);
    assert.equal(await q.locator('#d-medir').isVisible(),false);
    await q.tap('#pr-abrir');
    await q.waitForSelector('#d-medir[open] #me-otra');
    assert.equal(await q.textContent('#me-carga'),'—','un saldo cubierto no sirve para medir');
    assert.equal(await q.locator('#me-empezar').isVisible(),false);
    await q.tap('#me-otra');
    await q.waitForSelector('#d-medir[open] #me-empezar');
    assert.notEqual(await q.textContent('#me-carga'),'—');
    assert.equal(medidas,0);
    console.log('361 · La cubierta sobrevive a una recarga en Medir y permite empezar una medición visible');
  }finally{continuar();await medicion.cerrar();}
}finally{await b.close();s.parar();}

// 254–257 · La prueba usa el mismo resumen y el SVG que se sirven al teléfono.
// Solo cambia la lista de compras en memoria. Nunca se graba una compra.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { pagina, servidor } from './segunda_base.mjs';

const historial = Array.from({length:27},(_,i)=>({
  id:i+1,fecha:new Date(Date.UTC(2026,5,11+i*7)).toISOString().slice(0,10),
  monto:50,sats:76923,precio:65000,tipo:'compra',creado:i+100,destino:'exchange',
}));
async function cargar(p,n) {
  return p.evaluate(async compras=>{
    const modulo=n=>import(document.querySelector('link[href^="/'+n+'.js"]').href);
    const {S}=await modulo('estado'),{pintar}=await modulo('pintar');
    Object.assign(S,{compras,traslados:[],precio:65000,precioTs:Date.now(),viejo:false,fuente:'Coinbase'});
    pintar({montana:true});
  },historial.slice(0,n));
}

async function comprobar(p) {
  const limites=await p.locator('#d-equipo').evaluate(async d=>{
    const audit=await axe.run(d,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
    const nodos=[document.documentElement,d,...d.querySelectorAll('button:not([hidden]),#eq-taller')];
    const botones=nodos.filter(e=>e.matches('button')&&e.offsetWidth);
    return {
      infracciones:audit.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),
      fuera:nodos.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.id||e.value),
      chicos:botones.filter(e=>e.offsetWidth<44||e.offsetHeight<44).map(e=>e.id||e.value),
    };
  });
  assert.deepEqual(limites,{infracciones:[],fuera:[],chicos:[]});
}

// Observamos los cambios del propio SVG. Incluso en un navegador lento
// comprobamos cada gesto cuando ocurre, sin adivinar el instante de un frame.
async function relevo(p,lector) {
  await p.waitForFunction(()=>!document.querySelector('#m-yo.anda'));
  await cargar(p,24);
  const resultado=await p.evaluate(async()=>{
    const modulo=n=>import(document.querySelector('link[href^="/'+n+'.js"]').href);
    const {terminarSaludo,saludarGuia}=await modulo('vigias');
    const {subir}=await modulo('montana');
    const g=document.getElementById('m-osos');
    terminarSaludo(g);
    const trazos=()=>[...g.querySelectorAll('.oso-brazos')].map(e=>e.getAttribute('d')).join();
    const n=g.querySelectorAll('*').length, original=trazos();
    const limpio=()=>original===trazos()&&!document.querySelector('[data-vigia],[data-relevo],[data-responde]');
    if(!saludarGuia(g)) return limpio()?'quietos':'mal';
    terminarSaludo(g);
    if(!limpio()) return 'quedó la señal al cancelar';
    const pasos=[];
    const visto=await new Promise(resolver=>{
      const limite=setTimeout(()=>{m.disconnect(); resolver('faltó el relevo')},11500);
      const m=new MutationObserver(()=>{
        const b=g.querySelector('[data-vigia]');
        if(!g.dataset.relevo) {
          if (pasos.length) {
            m.disconnect();
            clearTimeout(limite);
            resolver('ok');
          }
          return;
        }
        const responde=document.querySelector('#m-yo .oso-tu[data-responde] .tu-festeja');
        pasos.push([g.dataset.relevo,b&&getComputedStyle(b).display,g.querySelectorAll('*').length===n,
          !!responde&&getComputedStyle(responde).display!=='none']);
      });
      m.observe(g,{attributes:true,attributeFilter:['data-relevo']});
      subir(23*76923,24*76923,100,{nivel:'compra',delta:76923});
    });
    return {visto,pasos,limpio:limpio()};
  });
  if (lector) assert.equal(resultado,'quietos');
  else assert.deepEqual(resultado,{visto:'ok',pasos:[
    ['catalejo','inline',true,false],['bandera','inline',true,false],['saludo','inline',true,true],
  ],limpio:true});
}

async function puesto(p,lector) {
  const b=p.locator('#eq-cima'), cartel=p.locator('#eq-turno');
  const mirar=()=>b.press('Enter');
  await p.locator('#m-parada').click();
  await p.locator('.or-tu').click();
  const prenda=await p.locator('#eq-perchas [aria-pressed=true]').getAttribute('value');
  assert.equal(await p.evaluate(()=>performance.getEntriesByType('resource').filter(e=>e.name.includes('/arte-vigias.js')).length),0);
  await mirar();
  await p.waitForSelector('#eq-vista [data-escena=navidad]');
  assert.equal((await b.innerText()).trim(),'Equipo');
  assert.equal(await p.locator('#eq-vista .vg-oso').count(),3);
  // Cada retrato es su tira, con la bufanda de Navidad puesta.
  assert.ok((await p.locator('#eq-vista .vg-oso > b').evaluateAll(l=>l.map(e=>getComputedStyle(e).backgroundImage))).every(u=>/cima-(guia|camisita|chiquitin)-navidad\.webp/.test(u)));
  assert.equal(await p.locator('#eq-taller').isVisible(),false);
  await comprobar(p);
  for(const [n,mensaje] of ['camisita','mayor','corazón'].entries()) {
    await p.locator('#eq-mirador button').nth(n).press('Space');
    assert.ok((await p.locator('#eq-respuesta').innerText()).includes(mensaje));
    assert.equal(await p.locator('#eq-vista .vg-cima').getAttribute('data-saluda'),String(n));
  }
  await p.locator('#eq-saludar').click();
  assert.equal(await p.locator('#eq-vista .vg-cima').getAttribute('data-saluda'),'todos');
  const animaciones=()=>p.locator('#eq-vista').evaluate(e=>e.getAnimations({subtree:true}).map(a=>a.effect.getTiming().iterations));
  if(lector) assert.deepEqual(await animaciones(),[]);
  else assert.deepEqual((await animaciones()).filter(n=>n!==Infinity),[1,1,1,1],'los tres saludan una vez y sube un corazón');
  await p.evaluate(()=>window.libroCielo.fijarHora(21));
  await p.waitForSelector('#eq-vista [data-escena=estrellas]');
  assert.ok((await cartel.innerText()).includes('Gemínidas'));
  assert.equal(await p.locator('#eq-vista .vg-cometa').count(),3);
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.locator('#eq-saludar').click();
  assert.deepEqual(await animaciones(),[]);
  await mirar();
  assert.equal(await p.locator('#eq-vista .vg-cima').count(),0);
  assert.equal(await p.locator('#eq-perchas [aria-pressed=true]').getAttribute('value'),prenda);
  await mirar();
  await p.waitForSelector('#eq-vista .vg-cima');
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>document.activeElement.matches('.or-tu')&&!document.querySelector('#eq-vista .vg-cima'));
  await p.evaluate(()=>window.libroCielo.fijarHora(13));
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>!document.querySelector('dialog[open]'));
  assert.equal(await p.locator('#eq-vista .vg-cima').count(),0,'sin observador ni ilustración al cerrar');
}

async function vestir(p,lector) {
  const guia=p.locator('#m-yo .oso-tu');
  const prendas=()=>p.locator('#eq-perchas button');
  const percha=id=>p.locator(`#eq-perchas button[value="${id}"]`);
  const abrir=p.locator('.or-tu');
  const usar=p.locator('#eq-usar');
  const abrirEquipo=async()=>{await p.click('#m-parada');await abrir.click();};
  const salir=async()=>{await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.querySelector('dialog[open]')&&document.activeElement.id==='m-parada');};
  const verificar=async nombre=>{
    assert.equal(await guia.getAttribute('data-traje'),nombre);
    assert.equal(await p.locator('#t-tramo').getAttribute('data-traje'),nombre);
  };
  const estado=()=>p.evaluate(()=>[...Object.keys(localStorage),...Object.keys(sessionStorage)].filter(x=>/traje|vestuario|equipo/u.test(x)));
  const antes=await estado();
  // (516) Cada llegada trae su traje, si el lugar tiene uno: antes de la primera, el del sendero.
  await cargar(p,5);
  await verificar('senda');
  await cargar(p,6);
  await verificar('faro');
  // (522) El equipo se abre tocando a «Tú» en la orilla.
  await p.click('#m-parada');
  await abrir.focus();
  await p.keyboard.press('Enter');
  await p.waitForSelector('#d-equipo:modal');
  assert.equal(await prendas().count(),7);
  assert.equal(await percha('faro').getAttribute('aria-pressed'),'true');
  await comprobar(p);
  const altura=async()=>(await percha('molino').boundingBox()).y;
  // La altura se compara con el diálogo abierto en su sitio, una vez
  // que terminó la entrada de la hoja y se cargaron las tipografías.
  await p.locator('#d-equipo').evaluate(async e=>{
    await document.fonts.ready;
    await Promise.allSettled(e.getAnimations().map(a=>a.finished));
  });
  const y=await altura();
  await percha('molino').click();
  const siguiente=await altura();
  assert.ok(Math.abs(siguiente-y)<=1,`la percha no se mueve al seleccionar otra prenda (${y} → ${siguiente})`);
  assert.equal(await usar.isVisible(),false,'una parada futura se puede mirar');
  assert.equal(await p.locator('#eq-retrato [data-traje=molino]').count(),1);
  await verificar('faro');
  await p.locator('#eq-pista').click();
  await p.waitForFunction(()=>/Molino del río/.test(document.querySelector('.or-letrero').getAttribute('aria-label')));
  // (522) «Ver ese lugar» cierra el Equipo y deja la orilla en esa parada; al volver al valle, el foco regresa al letrero del prado.
  assert.equal(await p.locator('#d-equipo').evaluate(d=>d.open),false);
  await salir();
  await abrirEquipo();
  // El evento close puede despacharse en el siguiente cuadro. Al volver
  // el foco ya no debe quedar ningún retrato, incluso si se reabre enseguida.
  await abrir.evaluate(b=>b.addEventListener('focus',()=>{
    window.fotosAlSalir=document.querySelectorAll('#eq-retrato .eq-guia').length;
  },{once:true}));
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>document.activeElement.matches('.or-tu'));
  assert.equal(await p.evaluate(()=>window.fotosAlSalir),0,'el retrato se guarda antes de devolver el foco');
  assert.equal(await p.locator('#eq-retrato .eq-guia').count(),0,'al cerrar no se siguen animando los dibujos');
  await salir();
  await cargar(p,24);
  await verificar('faro');
  await abrirEquipo();
  await percha('faro').focus();
  await p.keyboard.press('ArrowRight');
  assert.equal(await percha('molino').getAttribute('aria-pressed'),'true');
  await comprobar(p);
  assert.equal(await usar.isEnabled(),true);
  await p.evaluate(()=>{window.cumbreInicial=document.getElementById('m-osos')});
  await usar.click();
  await p.waitForFunction(()=>!document.querySelector('#d-equipo[open]') && document.activeElement.matches('.or-tu'));
  await salir();
  await verificar('molino');
  assert.equal(await p.evaluate(()=>window.cumbreInicial===document.getElementById('m-osos')),true,'solo cambia la ropa');
  if(lector) assert.equal(await p.locator('#m-yo .oso-tu').evaluate(e=>e.getAnimations().length),0);
  await cargar(p,24);
  await verificar('molino');
  await abrirEquipo();
  await p.locator('#eq-auto').click();
  await salir();
  await verificar('faro');
  await abrirEquipo();
  await percha('senda').click();
  await usar.click();
  await salir();
  await verificar('senda');
  await cargar(p,26);
  await verificar('faro');
  assert.deepEqual(await estado(),antes);
}

const b=await chromium.launch(),s=await servidor('portafolio');
try {
  for(const [width,height,lector] of [[390,844,false],[320,684,true],[1360,890,false]]) {
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height,lector,muestra:true,tema:lector?'claro':'oscuro',
      efectos:lector?'ninguno':'todos',dia:'2026-12-13',config:lector?{letra:'muy-grande'}:{}});
    try {
      p.setDefaultTimeout(16000);
      await p.clock.setFixedTime(new Date('2026-12-13T18:00:00Z'));
      await abrir();
      await p.evaluate(axe.source);
      const cambios=[];
      p.on('request',r=>{if(r.method()!=='GET')cambios.push(r.method())});
      await relevo(p,lector);
      await vestir(p,lector);
      await puesto(p,lector);
      assert.deepEqual(cambios,[]);
      console.log('OK · equipo',width,lector?'lectura':'administración');
    } finally { await cerrar() }
  }
} finally { await b.close();s.parar() }

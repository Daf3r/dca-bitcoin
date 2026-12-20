import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

// Una segunda sesión cambia la misma meta. Enviar un formulario antiguo
// nunca debe aceptar los datos nuevos sin dejar ver primero las dos versiones.
async function compararCumbres(b,s,p,foto){
  const otra=await pagina(b,s.url,{muestra:true});
  const url=s.url+'/api/meta-familiar';
  const ver=async()=> (await (await otra.p.request.get(s.url+'/api/yo/metas')).json()).familia;
  const poner=async(revision,meta)=>{
    const r=await otra.p.request.put(url,{headers:{'X-Libro':'1'},data:{revision,meta}});
    assert.equal(r.status(),200);
    return r.json();
  };
  const foco=async(selector)=>assert.ok(await p.locator(selector).evaluate(el=>{
    const r=el.getBoundingClientRect(),c=document.querySelector('#ru-contenido').getBoundingClientRect();
    return el===document.activeElement && r.top>=c.top-1 && r.bottom<=c.bottom+1;
  }),selector+' recibe el foco dentro de la zona visible');
  const editar='[data-editar=familia]';
  const miMeta={nombre:'Estación de las flores',sats:2200000,lugar:'estacion',bandera:'flor'};
  const lago={nombre:'Lago <b>Azul</b>',sats:3000000,lugar:'lago',bandera:'luna'};
  const llegar=async selector=>{
    const respuesta=p.waitForResponse(r=>r.url()===url);
    await p.locator(selector).scrollIntoViewIfNeeded();
    // La tarjeta de caída puede llegar tarde. El anclaje del navegador ajusta
    // scrollY para mantener la posición visual de la tarjeta del mapa.
    const posicion=()=>p.locator('#t-ruta').evaluate(e=>e.getBoundingClientRect().top);
    const fondo=await posicion();
    await p.click(selector);
    assert.equal((await respuesta).status(),409);
    await p.locator('#cm-cambio:focus').waitFor();
    assert.ok(await p.isHidden('#cm-reintentar'));
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    assert.ok(Math.abs(await posicion()-fondo)<2);
  };
  try{
    await p.setViewportSize({width:320,height:570});
    await p.click(editar);
    await p.click('#cm-cancelar');
    await foco(editar);
    await p.setViewportSize({width:844,height:350});
    await p.click(editar);
    await foco('#cm-nombre');
    await p.setViewportSize({width:320,height:636});
    await p.fill('#cm-nombre',miMeta.nombre);
    await p.fill('#cm-sats',String(miMeta.sats));
    await p.check('#cm-lugares input[value=estacion]');
    await p.check('#cm-banderas input[value=flor]');
    const primera=await poner('',lago);
    await llegar('#cm-guardar');
    assert.ok((await p.textContent('#cm-actual')).includes(lago.nombre));
    assert.equal(await p.locator('#cm-actual b b').count(),0);
    assert.ok(await p.isHidden('#cm-quitar'));
    assert.ok(await p.locator('#cm-sustituir').evaluate(e=>e.getBoundingClientRect().bottom<=document.getElementById('ru-contenido').getBoundingClientRect().bottom));
    assert.match(await p.textContent('#cm-borrador'),/2,200,000 sats.*Estación.*Flor/);
    assert.equal(await p.inputValue('#cm-nombre'),miMeta.nombre);
    assert.ok(await p.locator('#cm-editor').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await foto('420-comparar');
    await p.fill('#cm-nombre','Borrador');
    assert.match(await p.textContent('#cm-borrador'),/Borrador/);
    await p.press('#cm-nombre','Enter');
    await p.locator('#cm-cambio:focus').waitFor();
    assert.deepEqual(await ver(),primera);
    await p.click('#cm-cancelar');
    await foco(editar);
    assert.deepEqual(await ver(),primera);

    await p.click(editar);
    await p.fill('#cm-nombre','Nuevo lago');
    const sinMeta=await poner(primera.revision,null);
    await llegar('#cm-guardar');
    assert.match(await p.textContent('#cm-actual'),/Sin meta/);
    assert.ok(await p.isHidden('#cm-quitar'));
    assert.deepEqual(await ver(),sinMeta);
    // Incluso con la comparación abierta, una tercera versión vuelve a detener el guardado.
    const segunda=await poner(sinMeta.revision,miMeta);
    await llegar('#cm-sustituir');
    assert.ok((await p.textContent('#cm-actual')).includes(miMeta.nombre));
    assert.deepEqual(await ver(),segunda);
    await p.click('#cm-sustituir');
    await p.locator(editar).waitFor();
    const nueva=await ver();
    assert.deepEqual(nueva.meta,{...lago,nombre:'Nuevo lago'});
    await foco(editar);
    await p.click(editar);
    await p.click('#cm-quitar');
    const protegida=await poner(nueva.revision,miMeta);
    await llegar('#cm-borrar');
    assert.ok(await p.isHidden('#cm-confirmar'));
    assert.deepEqual(await ver(),protegida);
    await p.click('#cm-quitar');
    await p.click('#cm-borrar');
    await p.locator(editar).waitFor();
    assert.equal((await ver()).meta,null);
    assert.equal(await p.textContent('#cm-actual'),'');
    assert.equal(await p.textContent('#cm-borrador'),'');
    // Una versión retirada a la vez en las dos sesiones no debe reaparecer.
    const vacia=await ver();
    const otro=await poner(vacia.revision,miMeta);
    await p.click('#ru-ruta');
    await p.click('#ru-cumbres');
    await p.click(editar);
    await p.click('#cm-quitar');
    const yaBorrada=await poner(otro.revision,null);
    await p.click('#cm-borrar');
    await p.locator(editar).waitFor();
    assert.match(await p.textContent('[data-cumbre=familia] .cm-ok'),/ya se había quitado/);
    assert.deepEqual(await ver(),yaBorrada);
    console.log('420 · Dos sesiones comparan, conservan y vuelven a confirmar una meta');
  }finally{await otra.cerrar();}
}

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width:390,muestra:true,dia:'2026-12-14',tema:'oscuro'});
  await abrir();
  await p.click('#t-ruta');
  await p.click('#ru-cumbres');
  await p.locator('[data-editar="personal"]').waitFor();
  for(const [tipo,refugio] of [['personal','observatorio'],['familia','cabana']]){
    const portada=p.locator(`[data-cumbre="${tipo}"] .cm-portada`);
    assert.equal(await portada.locator('.cm-'+refugio).count(),1);
    assert.equal(await portada.locator('.cm-hito').count(),0);
  }
  await p.click('[data-editar="personal"]');
  assert.equal(await p.locator('#cm-lugares svg[aria-hidden=true][focusable=false]').count(),4);
  const meta='Ruta privada 349';
  await p.fill('#cm-nombre',meta);
  await p.fill('#cm-sats','1520000');
  for(const lugar of ['pinar','estacion','mirador','lago']){
    await p.check('#cm-lugares [value="'+lugar+'"]');
    await p.waitForSelector('#cm-muestra [data-paraje="'+lugar+'"]');
    assert.equal(await p.locator('#cm-muestra svg').first().evaluate((e,n)=>e.outerHTML.includes(n),meta),false);
    await p.locator('#cm-muestra').scrollIntoViewIfNeeded();
    await foto('292-'+lugar);
  }
  const filas=()=>p.locator('#cm-lugares input').evaluateAll(es=>new Set(es.map(e=>e.getBoundingClientRect().top)).size);
  assert.equal(await filas(),1);
  await p.setViewportSize({width:320,height:702});
  assert.equal(await filas(),2);
  assert.ok(await p.locator('#cm-editor').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await p.setViewportSize({width:390,height:844});
  // El editor muestra el mismo lago que la ficha. Retener la respuesta
  // para comprobar que no confundimos la vista previa con la meta guardada.
  const t=p.locator('article[data-cumbre="personal"]');
  let soltar;
  const espera=new Promise(resolve=>{soltar=resolve;});
  await p.route('**/api/yo/meta',async r=>{await espera;await r.continue();},{times:1});
  const peticion=p.waitForRequest(r=>r.url().endsWith('/api/yo/meta')&&r.method()==='PUT');
  await p.click('#cm-guardar');
  try{
    assert.equal((await peticion).postDataJSON().meta.lugar,'lago');
    assert.ok(await p.isVisible('#cm-muestra [data-paraje="lago"]')&&!await t.isVisible());
  }finally{soltar();}
  await t.locator('.cm-vista [data-paraje="lago"]').waitFor();
  assert.equal(await t.locator('h3').textContent(),meta);
  assert.match(await t.innerText(),/lago/i);
  assert.ok(await t.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
  assert.equal(await p.evaluate(n=>['#montana','#d-privado','#escena'].some(x=>document.querySelector(x)?.outerHTML.includes(n)),meta),false);
  await p.click('[data-editar=personal]');
  assert.ok(await p.isChecked('#cm-lugares [value=lago]'));
  await p.fill('#cm-sats','1020000');
  await p.click('#cm-guardar');
  await t.locator('.cm-hito').waitFor();
  assert.match(await t.innerText(),/lago/i);
  await foto('292-llegada');
  await compararCumbres(b,s,p,foto);
  await cerrar();
  console.log('292 · los cuatro lugares cambian la escena y el nombre queda fuera del paisaje');
}finally{s.parar();await b.close();}

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { servidor, pagina, abrirBosque } from './segunda_base.mjs';

const b = await chromium.launch(), s = await servidor('portafolio');
try {
  for (const width of [1240, 430, 390, 320]) {
    const {p,abrir,cerrar,foto} = await pagina(b,s.url,{width, height:width===320?640:width===390?844:860,
      tema:width===430?'claro':'oscuro', muestra:true, dia:'2026-12-12',
      efectos:width===320?'ninguno':'todos', config:width===320?{letra:'muy-grande'}:{}});
    const cargas = [], orillas = [];
    p.on('request',r=>{ if (new URL(r.url()).pathname==='/orillas.svg') orillas.push(r.url()); });
    p.on('request',r=>{ if (/(latveria|observatorio-polar)\.webp/.test(r.url())) cargas.push(r.url()); });
    await abrir();
    const medirValle=()=>p.evaluate(()=>{
      const m=document.querySelector('#montana');
      return {reloj:localStorage.getItem('libro.hora'),dia:localStorage.getItem('libro.dia'),
        banderas:m.parentElement.querySelectorAll('.m-bandera').length,via:m.querySelectorAll('.via-ferrea').length,
        sendero:m.querySelector('#m-sendero')?.getAttribute('d'),saldo:document.querySelector('#s-sats .sr').textContent};
    });
    const antes = await medirValle();
    assert.ok(antes.sendero?.startsWith('M') && antes.banderas>0 && antes.saldo);
    const tablero=p.locator('#m-retrato');
    assert.deepEqual(cargas,[]);
    if (width!==320) {
      assert.equal(await tablero.isVisible(),true);
      const libre=await tablero.evaluate(e=>{
        const r=e.getBoundingClientRect();
        return ['#m-pueblo','#m-agua','#m-fauna','.m-bandera'].every(sel=>[...document.querySelectorAll(sel)].every(b=>{
          const t=b.getBoundingClientRect();
          return r.left>=t.right||r.right<=t.left||r.top>=t.bottom||r.bottom<=t.top;
        }));
      });
      assert.ok(libre,'toques independientes');
      const separado=await tablero.evaluate(e=>{
        const r=e.getBoundingClientRect();
        return [...document.querySelectorAll('#montana .v-pueblo .v-techo-l')].every(tejas=>{
          const t=tejas.getBoundingClientRect();
          return r.left>=t.right||r.right<=t.left||r.bottom+1<=t.top;
        });
      });
      assert.ok(separado,'los postes del cartel no descansan encima de una casa');
      await tablero.click();
      assert.deepEqual(orillas,[], 'el valle habitual y las estampas no descargan los edificios');
      await p.click('#retratos-incursion');
      await p.waitForSelector('#montana[data-incursion] .in-castillo');
      await p.waitForFunction(()=>['.in-castillo','.in-torre','.in-cosmos'].every(sel=>
        document.querySelector('#montana '+sel+' use')?.getBBox().width>100));
      assert.equal(orillas.length,1,'el cielo y las dos orillas comparten una sola descarga');
      assert.match(orillas[0],/\/orillas\.svg\?v=[a-f0-9]{12}$/);
      assert.equal(await p.locator('#montana .in-torre').count(),1);
      assert.deepEqual(await medirValle(),antes);
      await foto('incursion-'+width);
      await tablero.click();
      assert.equal(await p.locator('#d-retrato figure:visible').count(),2);
      assert.equal(await p.locator('#d-retrato button#retratos-incursion').getAttribute('aria-pressed'),'true');
      await p.click('#retratos-incursion');
      assert.equal(await p.locator('#montana .in-castillo').count(),0);
      assert.deepEqual(await medirValle(),antes);
    }
    await p.click('#pestanas [data-pestana=historia]');
    const boton = p.locator('#dh-retrato');
    assert.equal(await boton.count(),1);
    // La portada también lleva data-vh el día que muestra el tronco.
    const tronco = p.locator('#dh-vistas button[data-vh="tronco"]');
    // La entrada de Historia y el desplazamiento hasta la galería son
    // independientes del diálogo. Confirmar qué se abrió antes de comparar
    // la selección al regreso, sin repetir el clic ni saltar la animación.
    await p.waitForSelector('#principal[data-pestana=historia]:not([data-entra])');
    await tronco.scrollIntoViewIfNeeded();
    await tronco.click();
    assert.equal(await tronco.getAttribute('aria-pressed'),'true',`Cámara seleccionada a ${width} antes del retrato`);
    await boton.scrollIntoViewIfNeeded();
    if (width===320) assert.deepEqual(cargas,[]);
    await foto('galeria-'+width);
    await boton.click();
    const d = p.locator('#d-retrato');
    await p.waitForFunction(()=>document.querySelector('#d-retrato[open] img')?.naturalWidth>1000);
    await p.waitForFunction(()=>[...document.querySelectorAll('#d-retrato img')].every(i=>i.complete&&i.naturalWidth>1000));
    assert.ok(cargas.length);
    for (const nombre of ['latveria','observatorio-polar']) {
      assert.ok(cargas.some(url=>url.includes(nombre+'.webp') && /\?v=[a-f0-9]+$/.test(url)));
    }
    assert.match(await d.innerText(),/Victor von Doom/);
    assert.doesNotMatch(await d.innerText(),/sats|BTC|Luna/);
    assert.equal(await d.evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
    await foto('retrato-'+width);
    await p.click('.retratos-par figure:nth-child(2) button');
    assert.equal(await p.locator('#d-retrato figure:visible').count(),1);
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('#d-retrato figure:visible').count(),2);
    const descarga = p.waitForEvent('download');
    await p.click('#retrato-guardar');
    const archivo = await descarga;
    assert.equal(archivo.suggestedFilename(),'latveria.webp');
    assert.deepEqual(await readFile(await archivo.path()),await readFile(new URL('../app/static/latveria.webp',import.meta.url)));
    await p.keyboard.press('Escape');
    await p.waitForSelector('#dh-retrato:focus');
    assert.equal(await tronco.getAttribute('aria-pressed'),'true',`Cámara conservada a ${width} al regresar`);
    await p.waitForSelector('#d-retrato img[src]',{state:'detached'});
    await abrirBosque(p);
    await p.click('#dh-cambiar-oso');
    assert.equal(await p.locator('#cr-osos .cr-retrato').count(),3);
    await foto('cronistas-'+width);
    await p.click('#cr-cancelar');
    if(width===320) {
      await p.click('#pestanas [data-pestana=resumen]');
      await p.click('#m-pueblo');
      await p.click('#pu-retrato');
      await p.click('#retratos-incursion');
      await p.waitForSelector('#montana[data-incursion] .in-castillo');
      assert.equal(await p.locator('dialog[open]').count(),0);
      assert.equal(await p.evaluate(()=>localStorage.getItem('libro.incursion')),'1');
    }
    await cerrar();
    console.log('OK · Retrato y cronistas a',width);
  }
} finally {await b.close(); s.parar();}

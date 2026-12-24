// Las tres piezas editoriales también se leen con letra grande y sin movimiento.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { servidor, pagina } from './segunda_base.mjs';
const b=await chromium.launch(), s=await servidor('portafolio');
try {
  for(const width of [1240,430,320]) {
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height:width<400?640:873,muestra:true,
      tema:width===430?'claro':'oscuro',efectos:width===320?'ninguno':'todos',dia:'2026-12-12',
      config:width===320?{letra:'muy-grande',contraste:'alto'}:{}});
    p.setDefaultTimeout(35000);
    const errores=[];
    p.on('console',msg=>{if(msg.type()==='error') errores.push(msg.text().slice(0,140))});
    await abrir();
    const cabe=async id=>assert.ok(await p.locator(id).evaluate(el=>el.scrollWidth<=el.clientWidth+1),id+' · '+width);
    if(width===1240) {
      // Sin ventas ni traslados, la columna de las cartas tiene sitio para las medallas.
      const boton=p.locator('#res-historia');
      const medallas=p.locator('#res-medallas');
      const lado=()=>medallas.evaluate(e=>e.parentElement.classList.contains('col-lateral'));
      assert.ok(await lado(),'medallas junto al Diario sin ventas ni traslados');
      await boton.focus();
      for(const ancho of [900,1100,1440,1240]){
        await p.setViewportSize({width:ancho,height:873});
        await p.waitForFunction(a=>document.querySelector('#res-medallas').parentElement.classList.contains('col-lateral')===(a>=1100),ancho);
        await p.waitForSelector('#res-historia:focus');
        await cabe('#res-medallas');
        if(ancho>=1100){
          const diferencia=await p.evaluate(()=>{
            const fin=id=>document.getElementById(id).getBoundingClientRect().bottom;
            return Math.abs(fin('diario')-fin('res-medallas'));
          });
          assert.ok(diferencia<320,'columnas a '+ancho+' px, diferencia de '+diferencia+' px');
        }
      }
    }
    if(await p.isVisible('#dia-abrir[aria-expanded=false]')) {
      // Mientras está plegado, el Diario solo necesita el perfil y el punto de altitud.
      assert.equal(await p.locator('#dia-grabado .dm-yo').count(),1);
      assert.equal(await p.locator('#dia-grabado .ed-oso').count(),0);
      await p.click('#dia-abrir');
    }
    await p.locator('#diario').scrollIntoViewIfNeeded();
    await p.waitForSelector('#dia-grabado .ed-oso',{state:'attached'});
    assert.equal(await p.locator('#dia-grabado svg .dm-yo').count(),1);
    assert.equal(await p.locator('#dia-grabado .ed-oso').count(),1);
    await cabe('#diario');
    assert.match(await p.locator('#dia-tiempo').evaluate((e) => getComputedStyle(e).backgroundImage), /foto-tiempo-(seca|lluviosa)-[0-3]/);
    await foto('diario-'+width);
    await p.click('#pestanas [data-pestana=movimientos]');
    await p.locator('#lista .fila[data-id]').first().click();
    await p.waitForSelector('#d-comp[open]');
    assert.equal(await p.locator('#cp-arte svg.ed-oso[aria-hidden=true]').count(),1);
    // (498) El matasellos es la foto del sello 3D de la semana, con su número encima.
    assert.match(await p.locator('#cp-sello svg.sello-sem-ico').evaluate((e)=>getComputedStyle(e).backgroundImage),/semanas\.webp/);
    assert.equal(await p.locator('#cp-sello .ss-num').count(),1);
    assert.equal(await p.locator('#cp-sello .ss-yo').count(),1);
    await cabe('#d-comp');
    await foto('ticket-'+width);
    await p.click('#cp-cerrar');
    await p.click('#pestanas [data-pestana=historia]');
    await p.click('#dh-cert');
    await p.waitForSelector('#d-cert[open]');
    assert.equal(await p.locator('#cert-lienzo .ed-oso').count(),1);
    assert.match(await p.textContent('#cert-desc'),/^Certificado de altitud/);
    await cabe('#d-cert');
    await foto('certificado-'+width);
    await p.click('#cert-lectura');
    assert.ok(await p.isVisible('#cert-desc'));
    await cabe('#d-cert');
    await p.keyboard.press('Escape');
    await p.waitForSelector('#dh-cert:focus');
    const escenas={tronco:'.rv-camara image[href*="foto-gal-"]',constelacion:'.foto-gal-cielo',torre:'.foto-gal-piedras',manta:'.foto-gal-telar',estratos:'.foto-gal-rio',partitura:'.foto-gal-atril'};
    for(const [vista,escena] of Object.entries(escenas)) {
      await p.click('#dh-vistas [data-vh='+vista+']');
      await p.waitForSelector('#dh-taller');
      await p.waitForSelector('#dh-lienzo > svg');
      assert.ok(await p.locator('#dh-lienzo '+escena).count()>0,'la escena de '+vista);
      await cabe('#dh-objeto');
      await foto(vista+'-'+width);
      if(vista==='tronco') {
        const corte=p.locator('#dh-recorrer');
        await corte.press('Home');
        assert.equal(await p.getAttribute('#dh-lienzo .rv-corte','width'),'0');
        await corte.press('End');
        assert.equal(await p.getAttribute('#dh-lienzo .rv-corte','width'),'640');
        assert.equal(await p.inputValue('#dh-desde'),await p.getAttribute('#dh-desde','min'));
        assert.equal(await p.inputValue('#dh-hasta'),await p.getAttribute('#dh-hasta','max'));
        continue;
      }
      const fin=p.locator('#dh-extremos button').last();
      await fin.click();
      const barra=p.locator('#dh-recorrer');
      assert.equal(await barra.inputValue(),await barra.getAttribute('max'));
      assert.equal(await fin.getAttribute('aria-pressed'),'true');
      await p.locator('#dh-extremos button').first().click();
      assert.equal(await barra.inputValue(),'1');
      assert.ok(await p.locator('#dh-detalle').innerText());
    }
    assert.deepEqual(errores,[]);
    await cerrar();
    console.log('OK · Diario, comprobante, certificado y seis obras a',width);
  }
} finally {await b.close();s.parar()}

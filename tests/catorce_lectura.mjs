// El mismo libro abierto en el móvil pequeño, en modo de lectura y en
// pantalla ancha. Los botones se prueban con el teclado del usuario.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const s=await servidor('portafolio'),b=await chromium.launch();
try{
  for(const [width,height,lector] of [[390,844,false],[320,664,true],[1440,920,false]]){
    const dia='2026-12-14';
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height,lector,dia,hora:10,muestra:true,
      tema:lector?'claro':'oscuro',efectos:lector?'ninguno':'todos',config:{delDia:dia,letra:lector?'muy-grande':''}});
    p.setDefaultTimeout(30000);
    await abrir();
    const aviso=p.locator('#caida');
    if(lector)assert.ok(!await aviso.isVisible());
    else{
      await aviso.waitFor();
      const txt=await aviso.innerText();
      assert.match(txt,/máximo de 30 días/i);
      assert.match(txt,/ejemplo/i);
      assert.ok(txt.length<=135,'la comparación se entiende de un vistazo');
      assert.ok((await aviso.boundingBox()).height<=123,'el aviso deja sitio a la próxima parada');
    }
    const ids=['dc-cerrar','dr-cerrar','dt-cerrar','dp-cerrar','gb-cerrar','db-cerrar','dg-cerrar','pe-cerrar'];
    if(!lector)ids.push('hoja-cerrar');
    for(const id of ids){
      const btn=p.locator('#'+id);
      assert.equal(await btn.locator('svg[aria-hidden=true]').count(),1,'una sola marca de cierre '+id);
      assert.equal(await btn.textContent(),'Cerrar');
    }
    await p.locator('#cuenta-btn').click();
    const cerrarCuenta=p.locator('#dc-cerrar');
    await cerrarCuenta.waitFor();
    const medidas=await cerrarCuenta.boundingBox();
    assert.ok(medidas.width>=48&&medidas.height>=48);
    assert.equal(await p.evaluate(()=>document.activeElement.id),'dc-cerrar');
    await foto('295-'+width+'-cuenta');
    await p.keyboard.press('Enter');
    assert.ok(!await p.locator('#d-cuenta').isVisible());
    assert.equal(await p.evaluate(()=>document.activeElement.id),'cuenta-btn');
    if(!lector){
      await p.locator('.anotar').first().click();
      await p.waitForSelector('#hoja-cerrar');
      await p.locator('#hoja-cerrar').click();
      await p.waitForSelector('#hoja',{state:'hidden'});
    }
    assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
    await cerrar();
    console.log('295 · aviso de precio y cierre común',width,lector?'lectura':'administración');
  }
}finally{await b.close();s.parar()}

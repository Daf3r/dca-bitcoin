// 214 · Guardado en el servidor de prueba y cierre antes de recibir la confirmación.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('autores');
try {
  const {p,abrir,cerrar}=await pagina(b,s.url,{width:390,height:852,muestra:true});
  p.setDefaultTimeout(35000);
  try {
    await abrir();
    const compras=()=>p.evaluate(async()=>(await fetch('/api/compras')).json());
    const borrador=()=>p.evaluate(async()=>{
      const {borradores}=await (await fetch('/api/yo')).json();
      if(!borradores || borradores.unico || !/^[a-f0-9]{24}$/.test(borradores.espacio))throw Error('Ámbito de borradores incorrecto');
      return JSON.parse(localStorage.getItem('libro.borrador.'+borradores.espacio));
    });
    const antes=await compras(),envios=[];
    let soltar,guardado;
    const espera=new Promise(r=>soltar=r), escrito=new Promise(r=>guardado=r);
    await p.route('**/api/compras',async ruta=>{
      if(ruta.request().method()!=='POST')return ruta.continue();
      envios.push(ruta.request().headers()['idempotency-key']);
      if(envios.length===1){
        const r=await ruta.fetch();
        guardado(r.status());
        await espera;
        return ruta.abort('connectionclosed');
      }
      await ruta.continue();
    });
    await p.evaluate(()=>localStorage.setItem('libro.borrador',JSON.stringify({tipo:'compra',t:Date.now(),sats:'3200'})));
    await p.click('#anotar');
    assert.equal(await p.inputValue('#h-sats'),'','No se atribuye un borrador antiguo en un libro de varios autores');
    await p.fill('#h-sats','23456');await p.fill('#h-usd','19.12');
    await p.click('#guardar');
    try {
      assert.equal(await Promise.race([escrito,p.waitForTimeout(12000).then(()=>0)]),201);
      await p.click('#hoja .cerrar');
      await p.waitForSelector('#hoja',{state:'hidden'});
    } finally { soltar(); }
    await p.waitForFunction(()=>document.querySelector('#guardar').getAttribute('aria-busy')!=='true');
    assert.equal((await compras()).length,antes.length+1);
    assert.equal(envios.length,1);
    assert.ok(envios[0] && !JSON.stringify(await borrador()).includes(envios[0]));
    await p.click('#anotar');
    assert.equal(await p.inputValue('#h-sats'),'23,456');
    const cambiar=async usuario=>{
      await p.click('#hoja .cerrar');
      await p.waitForSelector('#hoja',{state:'hidden'});
      await p.evaluate(async usuario=>{
        const post=async(ruta,data)=>{
          const r=await fetch(ruta,{method:'POST',headers:{'Content-Type':'application/json','X-Libro':'1'},body:JSON.stringify(data)});
          if(!r.ok)throw Error(ruta+' '+r.status);
        };
        await post('/api/logout',{});
        await post('/api/login',{usuario,clave:'clave-de-prueba-12'});
      },usuario);
      await abrir();
      await p.click('#anotar');
    };
    await cambiar('Sol');
    assert.equal(await p.inputValue('#h-sats'),'','La segunda cuenta no debe heredar el importe');
    assert.ok(await p.isHidden('#h-borrador'));
    await p.fill('#h-sats','5500');
    await cambiar('Luna');
    assert.equal(await p.inputValue('#h-sats'),'23,456');
    assert.equal(envios.length,1);
    assert.match(await p.innerText('#h-borrador'),/Movimientos/);
    await p.click('#guardar');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'h-revisado');
    assert.equal(envios.length,1);
    await p.click('#h-tipo [data-tipo=venta]');
    assert.ok(await p.isHidden('#h-revisado'));
    await p.fill('#h-sats','7800');
    await p.click('#h-tipo [data-tipo=compra]');
    assert.ok(await p.isVisible('#h-revisado'));
    assert.equal(await p.isChecked('#h-revisado'),false);
    await p.click('#h-borrador-no');
    assert.ok(await p.isHidden('#h-revisado'));
    assert.equal((await borrador()).tipo,'venta');
    assert.equal((await borrador()).sats,'7800');
    assert.equal(envios.length,1);
    assert.equal((await compras()).length,antes.length+1);
    await cambiar('Sol');
    assert.equal(await p.inputValue('#h-sats'),'5,500');
    assert.ok(await p.isHidden('#h-revisado'));
    assert.equal(envios.length,1);
    console.log('OK · Dos cuentas de escritura sin intercambio de borradores');
    console.log('OK · Un alta, una respuesta perdida, cierre y revisión sin ningún reenvío');
  }finally{await cerrar()}
}finally{await b.close();s.parar()}

// Usar los dólares de la última compra, incluida la fracción que cambia los sats.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try {
  // El libro de muestra tiene $17 de monto habitual. El segundo importe
  // coincide al redondear a dólares completos y debe conservar su atajo.
  for(const monto of [24.82,17.12,17]){
    const {p,abrir,cerrar}=await pagina(b,s.url,{width:390,height:852,muestra:true,dia:'2026-12-12'});
    p.setDefaultTimeout(30000);
    try{
      if(monto!==24.82){
        await p.goto(s.url+'/?motor=svg',{waitUntil:'domcontentloaded'});
        const status=await p.evaluate(async valor=>(await fetch('/api/compras',{
          method:'POST',headers:{'Content-Type':'application/json','X-Libro':'1'},
          body:JSON.stringify({tipo:'compra',fecha:'2026-12-12',monto:valor,sats:Math.round(valor*1300)}),
        })).status,monto);
        assert.equal(status,201);
      }
      await abrir();
      await p.click('#anotar');
      await p.waitForSelector('#hoja.abierta');
      const habitual=p.locator('#h-habitual'), repetir=p.locator('#h-repetir');
      const base=await habitual.innerText();
      const cifra=Number(base.match(/\$(\d+)/)?.[1]);
      assert.equal(cifra,17);
      if(monto===cifra){
        assert.equal(await repetir.isVisible(),false);
      }else{
        const atajo=await repetir.innerText();
        assert.ok(atajo.includes('$'+monto.toFixed(2)+' ≈'),atajo);
        const sats=atajo.match(/≈ ([\d,]+) sats/)[1];
        await repetir.click();
        assert.equal(await p.inputValue('#h-sats'),sats);
        assert.equal(await p.getAttribute('#h-sats','data-estimado'),'1');
      }
      console.log('OK · Repetir',monto);
    }finally{await cerrar()}
  }
}finally{await b.close();s.parar()}

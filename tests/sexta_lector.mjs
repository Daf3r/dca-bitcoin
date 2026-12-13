// 149 · Comprobaciones previas a la escucha real con VoiceOver y NVDA.
// El árbol de accesibilidad de Chromium no reproduce sus voces ni sus comandos.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';
const b=await chromium.launch(),s=await servidor('miles1000');
try{
  for(const lector of [false,true]){
    const {p,abrir,cerrar}=await pagina(b,s.url,{width:1180,height:775,lector,dia:'2026-12-12',efectos:'ninguno'});
    p.setDefaultTimeout(40000);
    await abrir();
    await p.click('#pestanas [data-pestana="movimientos"]');
    const boton=p.locator('#l-tabla');
    const escribir=[];
    p.on('request',r=>{if(/api\/(compras|traslados)/.test(r.url())&&r.method()!=='GET') escribir.push(r.method())});
    await p.evaluate(async()=>{
      const modulo=n=>import(document.querySelector('link[href*="/'+n+'.js"]').href);
      const {S}=await modulo('estado'),{pintar}=await modulo('pintar');
      const id=S.compras.filter(c=>!c.anulada_ts).sort((a,b)=>b.fecha.localeCompare(a.fecha))[0].id;
      S.compras=S.compras.map(c=>c.id!==id?c:{...c,nota:'Prueba de lectura del movimiento. '.repeat(6)});
      pintar();
    });
    await boton.focus();
    for(let i=0;i<2;i++){
      await boton.press('Enter');
      await p.waitForSelector('#dt-cerrar:focus');
      assert.equal(await p.locator('#d-tabla').getAttribute('aria-describedby'),'dt-nota');
      if(i===0) await p.evaluate(()=>{window.primeraFila=document.querySelector('#dt tbody tr')});
      else assert.ok(await p.evaluate(()=>window.primeraFila!==document.querySelector('#dt tbody tr')));
      const tabla=p.getByRole('table',{name:/compras, ventas y traslados/i});
      assert.deepEqual(await tabla.getByRole('columnheader').allTextContents(),
        ['Fecha','Tipo','Sats','Dólares','Precio de BTC','Hoy / ganancia','Nota','TXID']);
      assert.equal(await tabla.getByRole('rowheader').count(),600);
      assert.equal(await tabla.getByRole('cell',{name:/Prueba de lectura del movimiento/}).count(),1);
      if(i===0 && !lector){
        const editar=tabla.getByRole('button',{name:/editar/}).first();
        await editar.press('Enter');
        await p.waitForSelector('#h-sats:focus');
      }else if(lector)assert.equal(await tabla.getByRole('button',{name:/editar/}).count(),0);
      await p.keyboard.press('Escape');
      await p.waitForSelector('#l-tabla:focus');
      await p.waitForSelector('#dt tr',{state:'detached'});
      await p.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})));
      assert.equal(await p.locator('#dt-nota').textContent(),'');
    }
    assert.deepEqual(escribir,[]);
    await cerrar();
    console.log('OK 149 · Teclado, nota larga, 8 columnas y 600 filas',lector?'lectura':'edición');
  }
}finally{await b.close();s.parar()}

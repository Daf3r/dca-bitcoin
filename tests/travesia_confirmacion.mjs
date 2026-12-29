// 225 · Una consulta explícita, sin guardar dos veces aunque la respuesta se pierda.
import assert from 'node:assert/strict';
import axe from 'axe-core';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('autores');
const ruta='/api/envios/estado';
try {
  for(const [width,height,tipo] of [[390,844,'compra'],[320,640,'venta'],[844,390,'traslado'],[1440,900,'compra']]){
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{
      width,height,muestra:true,dia:'2026-12-12',tema:width===320||width===1440?'claro':'oscuro',
      efectos:width===320?'ninguno':width===844?'esenciales':'todos',
      config:width===320?{letra:'muy-grande',contraste:'alto'}:width===1440?{pestanas:'todo'}:{}
    });
    p.setDefaultTimeout(30000);
    try{
      await abrir();
      const destino=tipo==='traslado'?'/api/traslados':'/api/compras';
      const filas=()=>p.evaluate(async url=>(await fetch(url)).json(),destino);
      const antes=(await filas()).length;
      const clave=await p.evaluate(async()=>'libro.borrador.'+(await (await fetch('/api/yo')).json()).borradores.espacio);
      const borrador=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),clave);
      const envios=[],consultas=[];
      p.on('request',r=>{
        if(r.method()==='POST'&&r.url()===s.url+destino)envios.push(r.headers());
        if(r.url().startsWith(s.url+ruta))consultas.push([r.method(),r.url(),r.postData(),r.headers()['x-recibo'],r.headers()['idempotency-key']]);
      });
      let id;
      await p.route('**'+destino,async r=>{
        if(r.request().method()!=='POST')return r.continue();
        const respuesta=await r.fetch();
        id=(await respuesta.json()).id;
        return r.abort('connectionclosed');
      });
      await p.click('#anotar');
      await p.click('#h-tipo [data-tipo='+tipo+']');
      await p.fill('#h-sats',tipo==='compra'?'23456':'3000');
      if(tipo!=='traslado')await p.fill('#h-usd',tipo==='compra'?'19.12':'2.50');
      await p.click('#guardar');
      if(width===1440){
        // Es otra compra igual a la de 390. El aviso de duplicado sigue vigente.
        assert.match(await p.innerText('#hoja-error'),/otra compra/);
        assert.equal(envios.length,0);
        await p.click('#guardar');
      }
      await p.waitForFunction(()=>document.querySelector('#hoja-error').textContent.includes('confirmación'));
      assert.equal(envios.length,1);
      assert.equal((await filas()).length,antes+1);
      const codigo=envios[0]['x-recibo'],intento=envios[0]['idempotency-key'];
      assert.match(codigo,/^[a-f0-9]{32}$/);
      assert.notEqual(codigo,intento);
      assert.equal((await borrador()).consulta.codigo,codigo);
      assert.ok(!await p.evaluate(x=>JSON.stringify(localStorage).includes(x),intento));
      assert.ok(await p.isVisible('#h-consultar'),'Debe poder comprobarse inmediatamente después del corte');
      assert.equal(await p.innerText('#guardar'),'Reintentar el envío');
      assert.equal(await p.isVisible('#h-revisado'),false);
      await p.unroute('**'+destino);
      const cerrarHoja=async()=>{
        await p.click('#hoja .cerrar');
        await p.waitForSelector('#hoja',{state:'hidden'});
      };
      if(width!==1440){
        await cerrarHoja();
        if(width===390)await abrir();
        await p.click('#anotar');
      }
      await p.waitForSelector('#h-consultar');
      assert.equal(await p.evaluate(()=>document.activeElement.id),'h-consultar');
      assert.equal(consultas.length,0);
      assert.equal(await p.evaluate(()=>document.querySelector('.hoja-panel').scrollTop),0);
      assert.ok(!await p.evaluate(x=>document.documentElement.outerHTML.includes(x),codigo));
      const comprobar=async estado=>{
        const n=consultas.length;
        await p.click('#h-consultar');
        await p.waitForFunction(e=>document.querySelector('#h-incierto').dataset.estado===e,estado);
        assert.equal(consultas.length,n+1);
        assert.deepEqual(consultas.at(-1),['GET',s.url+ruta,null,codigo,undefined]);
        assert.equal(await p.isChecked('#h-revisado'),false);
        assert.equal(envios.length,1);
      };
      await foto('comprobar-'+width);
      if(width===390){
        // Una pestaña que ya ha cambiado de tipo ignora la respuesta en vuelo.
        let soltar;
        const espera=new Promise(r=>soltar=r);
        await p.route('**'+ruta,async r=>{
          const original=await r.fetch();
          await espera;
          await r.fulfill({response:original}).catch(()=>{});
        },{times:1});
        await p.check('#h-revisado');
        const entrada=p.waitForRequest(s.url+ruta);
        await p.click('#h-consultar');
        await entrada;
        try{
          assert.equal(await p.isEnabled('#guardar'),false);
          assert.equal(await p.isChecked('#h-revisado'),false);
          await p.evaluate(()=>document.querySelector('#h-consultar').click());
          await p.click('#h-tipo [data-tipo=venta]');
        }finally{soltar()}
        await p.click('#h-tipo [data-tipo=compra]');
        assert.equal(await p.getAttribute('#h-incierto','data-estado'),'pendiente');
        assert.equal(consultas.length,1);
        await p.route('**'+ruta,r=>r.abort('connectionclosed'),{times:1});
        await comprobar('error');
        assert.match(await p.innerText('#h-alerta-envio'),/comprobar/);
        await p.route('**'+ruta,r=>r.fulfill({json:{estado:'sin-confirmar'}}),{times:1});
        await comprobar('sin-confirmar');
        assert.match(await p.innerText('#h-alerta-envio'),/todavía/i);
        await p.fill('#h-sats','29456');
        assert.equal((await borrador()).consulta.codigo,codigo);
      }
      if(width===844){
        const status=await p.evaluate(async path=>(await fetch(path,{method:'DELETE',headers:{'X-Libro':'1'}})).status,destino+'/'+id);
        assert.equal(status,204);
      }
      await comprobar(width===844?'anulado':'confirmado');
      assert.match(await p.innerText('#h-alerta-envio'),width===844?/anuló/:/guardó/);
      assert.ok(await p.isHidden('#h-recibo'),'Las cifras del borrador no son las del envío original');
      await foto('confirmado-'+width);
      if(width===390)assert.equal(await p.inputValue('#h-sats'),'29,456');
      assert.equal((await borrador()).consulta.codigo,codigo);
      assert.ok(await p.evaluate(()=>[...document.querySelectorAll('#h-incierto button,#h-incierto label')].filter(e=>e.offsetWidth).every(e=>e.offsetHeight>=48)));
      assert.ok(await p.evaluate(()=>document.querySelector('.hoja-panel').scrollWidth<=document.querySelector('.hoja-panel').clientWidth+1));
      if(width===390||width===320){
        await p.evaluate(axe.source);
        assert.deepEqual(await p.evaluate(async()=> (await axe.run('#h-borrador',{
          runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
        })).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])),[]);
      }
      if(width===844){
        await p.click('#guardar');
        assert.equal(await p.evaluate(()=>document.activeElement.id),'h-revisado');
      }else{
        assert.equal(await p.isDisabled('#guardar'),true);
        assert.equal(await p.innerText('#guardar'),'Original guardado');
        await p.check('#h-revisado');
        assert.ok(await p.isEnabled('#guardar'));
        assert.ok(await p.isVisible('#h-recibo'));
        await p.uncheck('#h-revisado');
        assert.ok(await p.isDisabled('#guardar'));
      }
      assert.equal(envios.length,1);
      await p.click('#h-movimientos');
      await p.waitForSelector('#hoja',{state:'hidden'});
      assert.equal(await p.evaluate(()=>document.activeElement.id),'t-compras');
      assert.ok(await p.isVisible('#t-compras'));
      // Un recibo caducado o alterado no se envía aunque el borrador siga vivo.
      await p.evaluate(([k,v])=>{
        const d=JSON.parse(localStorage.getItem(k));
        if(v===320)delete d.consulta;
        else if(v===390)d.consulta.codigo='inválido';
        else d.consulta.vence=Date.now()-1;
        localStorage.setItem(k,JSON.stringify(d));
      },[clave+'.'+tipo,width]);
      // La copia común aún conserva el código válido. La ficha tiene la última palabra.
      assert.equal((await borrador()).consulta.codigo,codigo);
      await p.click('#anotar');
      assert.ok(await p.isHidden('#h-consultar'));
      assert.ok(await p.isVisible('#h-revisado'));
      await p.click('#h-borrador-no');
      assert.equal(await borrador(),null);
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),clave+'.'+tipo),null);
      assert.equal(envios.length,1);
      assert.equal((await filas()).length,antes+(width===844?0:1));
      console.log('OK ·',tipo,width,'con respuesta perdida y sin repetir el alta');
    }finally{await cerrar()}
  }
}finally{s.parar();await b.close()}

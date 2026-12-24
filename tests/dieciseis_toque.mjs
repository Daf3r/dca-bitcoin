// 361 · El primer toque del libro no depende de tres interiores.
// La misma descarga sirve para la espera anticipada y para el propio botón.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const b=await chromium.launch(), s=await servidor('anio');
try {
  const {p,abrir,cerrar}=await pagina(b,s.url,{
    width:412,height:823,hora:14,efectos:'ninguno',
    config:{'pueblo.casa':JSON.stringify({pared:'jade',teja:'pino'})},
  });
  const visitas=['paseo','interiores','observatorio'];
  const puertas={};
  for (const nombre of visitas) {
    let soltar;
    const espera=new Promise(fin=>{soltar=fin;});
    puertas[nombre]={soltar,peticiones:[]};
    await p.route('**/'+nombre+'.js*',async r=>{
      puertas[nombre].peticiones.push(r.request().url());
      await espera;
      await r.continue();
    });
  }
  const mostrar=nombre=>p.waitForFunction(n=>document.querySelector('#espera-vista').textContent.includes(n),nombre);
  const libre=()=>p.waitForSelector('#espera-vista:empty',{state:'attached'});
  const ir=nombre=>p.tap('#pestanas [data-pestana="'+nombre+'"]');
  try {
    await abrir();
    assert.equal(await p.locator('#montana[data-pared="jade"][data-teja="pino"]').count(),1);
    const version=await p.$eval('script[src*="/app.js"]',e=>new URL(e.src).search);
    assert.match(version,/^\?v=[a-f0-9]+$/);
    await p.tap('#m-pueblo');
    await mostrar('pueblo');
    await p.tap('#s-ocultar');
    await p.waitForSelector('#d-privado[open]');
    await libre();
    await p.tap('#pr-abrir');
    await p.waitForSelector('html:not([data-discreto])',{state:'attached'});
    await p.tap('#m-pueblo');
    await mostrar('pueblo');
    await p.tap('#anotar');
    await p.waitForSelector('#hoja-cerrar');
    await libre();
    puertas.paseo.soltar();
    await p.tap('#hoja-cerrar');
    await p.waitForSelector('#hoja',{state:'hidden'});
    await ir('movimientos');
    await p.waitForSelector('#principal[data-pestana="movimientos"]');
    assert.equal(await p.isVisible('#d-pueblo'),false);

    await ir('graficos');
    await p.tap('#ob-abrir');
    await mostrar('Observatorio');
    await p.keyboard.press('Escape');
    await libre();
    puertas.observatorio.soltar();
    await ir('resumen');
    await p.tap('#m-pueblo');
    await p.waitForSelector('#d-pueblo[open] .pu-fuente');
    assert.equal(await p.isVisible('#d-observatorio'),false);
    await p.tap('#pu-cerrar');

    await p.locator('.m-bandera').first().tap();
    await p.tap('#m-interior');
    await mostrar('refugio');
    puertas.interiores.soltar();
    await p.waitForSelector('#d-refugio[open] #rf-lamina .rf-cuarto');
    await p.keyboard.press('Escape');
    await p.waitForSelector('#m-interior:focus');
    await p.keyboard.press('Escape');
    await ir('graficos');
    await p.tap('#ob-abrir');
    await p.waitForSelector('#d-observatorio[open] #ob-curva svg');
    for(const nombre of visitas) {
      assert.deepEqual(puertas[nombre].peticiones,[s.url+'/'+nombre+'.js'+version]);
    }
    console.log('361 · Un viaje por interior, con versión. Anotar y Movimientos disponibles, casa al día, tres esperas canceladas y una completada.');
  } finally {
    for (const puerta of Object.values(puertas)) puerta.soltar();
    await cerrar();
  }

  const baja=await pagina(b,s.url,{width:390,height:844,efectos:'ninguno'});
  try {
    let intentos=0;
    await baja.p.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true}}));
    await baja.p.route('**/paseo.js*',r=>{intentos++;return r.abort();});
    await baja.abrir();
    assert.equal(intentos,0);
    await baja.p.tap('#m-pueblo');
    await baja.p.waitForSelector('#aviso-txt:text("No se pudo abrir el pueblo")');
    assert.equal(intentos,1);
    await baja.p.tap('#anotar');
    await baja.p.waitForSelector('#hoja-cerrar');
    console.log('361 · Ahorro de datos, fallo del interior y compra disponible.');
  } finally { await baja.cerrar(); }

  await comprobarDestinos();
} finally { await b.close(); s.parar(); }

// El primer toque puede llegar antes de la lista de wallets. El borrador
// se puede seguir escribiendo, pero el destino depende de esa respuesta.
async function comprobarDestinos(){
  for(const caso of ['borrador','preferencia','traslado']){
    const {p,cerrar}=await pagina(b,s.url,{width:caso==='traslado'?320:412,height:823,efectos:'ninguno'});
    let soltar, lecturas=0;
    const pendiente=new Promise(fin=>{soltar=fin;});
    const envios=[];
    try {
      await p.goto(s.url+'/healthz');
      const {clave,lugar}=await p.evaluate(async caso=>{
        const yo=await (await fetch('/api/yo')).json();
        const clave='libro.borrador.'+yo.borradores.espacio;
        const r=await fetch('/api/wallets',{method:'POST',headers:{'Content-Type':'application/json','X-Libro':'1'},
          body:JSON.stringify({nombre:'Prueba '+caso})});
        if(!r.ok)throw Error('No se pudo crear la wallet de prueba');
        const lugar=String((await r.json()).id);
        if(caso==='preferencia')localStorage.setItem('libro.metodo','billetera:'+lugar);
        else localStorage.setItem(clave,JSON.stringify({
          t:Date.now(),sats:'32109',tipo:caso==='traslado'?'traslado':'compra',
          ...(caso==='traslado'?{sentido:'entre_wallets',walletDe:lugar,wallet:''}:{usd:'23.1',lugar}),
        }));
        return {clave,lugar};
      },caso);
      if(caso==='preferencia'){
        let traslados=0;
        await p.route('**/api/traslados',r=>++traslados===2
          ?r.fulfill({status:503,json:{error:'Prueba sin traslados'}}):r.continue());
      }
      await p.route('**/api/wallets',async r=>{
        lecturas++;
        await pendiente;
        if(caso==='preferencia'&&lecturas===1)return r.fulfill({status:503,json:{error:'Prueba sin wallets'}});
        await r.continue();
      });
      p.on('request',r=>{if(r.method()==='POST'&&/\/api\/(compras|traslados)$/.test(r.url()))envios.push(r.postDataJSON());});
      const wallets=p.waitForRequest('**/api/wallets');
      await p.goto(s.url+'/',{waitUntil:'domcontentloaded'});
      await wallets;
      if(caso==='borrador'){
        // Cancelar en el mismo cuadro en que se abrió, con la petición aún en vuelo.
        await p.evaluate(()=>{
          document.getElementById('anotar').click();
          document.getElementById('hoja-cerrar').click();
        });
        await p.waitForSelector('#hoja',{state:'hidden'});
        await p.evaluate(()=>new Promise(fin=>requestAnimationFrame(()=>fin())));
        assert.equal(await p.locator('#hoja.abierta').count(),0);
      }
      await p.tap('#anotar');
      await p.waitForSelector('#h-sats:focus');
      assert.equal(await p.inputValue('#h-sats'),caso==='preferencia'?'':'32,109');
      await p.fill('#h-sats','32111');
      const posicion=()=>p.locator('#h-sats').evaluate(campo=>[campo.getBoundingClientRect().top,campo.selectionStart]);
      const antes=await posicion();
      await p.keyboard.press('Enter');
      const borrador=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),clave);
      const destino=caso==='traslado'?'walletDe':'lugar';
      assert.equal((await borrador())[destino],lugar,'el primer cambio mantiene el destino');
      assert.ok(await p.isDisabled('#guardar'));
      assert.ok(await p.isHidden('#h-recibo'));
      assert.ok(await p.isHidden('#h-destino-caja'));
      assert.ok(await p.isHidden('#h-wallet-caja'));
      assert.ok(await p.isVisible('#hoja-calc .ar-wallet'));
      assert.deepEqual(envios,[]);
      soltar();
      if(caso==='preferencia'){
        await p.waitForSelector('#h-reintentar');
        const separacion=await p.locator('#hoja-calc').evaluate(caja=>{
          const [oso,aviso,boton]=['.ar-wallet','#hc-uno','#h-reintentar'].map(s=>caja.querySelector(s).getBoundingClientRect());
          const panel=caja.getBoundingClientRect();
          return Math.min(oso.top-panel.top,aviso.top-oso.bottom,boton.top-aviso.bottom,panel.bottom-boton.bottom);
        });
        assert.ok(separacion>=6,'el aviso y el botón dejan sitio al oso');
        assert.ok(await p.isDisabled('#guardar'));
        await p.fill('#h-usd','23.10');
        assert.equal((await borrador()).lugar,lugar);
        // Dos toques seguidos comparten lectura. Vuelven los nombres, pero faltan los traslados.
        const parcial=p.waitForResponse(r=>r.url().endsWith('/api/traslados')&&r.status()===503);
        await p.locator('#h-reintentar').evaluate(b=>{b.click();b.click();});
        await parcial;
        await p.waitForSelector('#h-reintentar[aria-busy="false"]');
        assert.equal(lecturas,2);
        assert.ok(await p.isDisabled('#guardar'));
        assert.ok(await p.isHidden('#h-recibo'));
        assert.equal((await borrador()).lugar,lugar);
        await p.tap('#h-reintentar');
      }
      const grupo=caso==='traslado'?'#h-de':'#h-destino';
      await p.waitForSelector(grupo+' [aria-checked="true"]');
      assert.equal(await p.getAttribute(grupo+' [aria-checked="true"]','data-v'),lugar);
      assert.equal(await p.inputValue('#h-sats'),'32,111');
      assert.equal(await p.locator('#hoja-calc .ar-wallet').count(),0);
      if(caso==='preferencia'){
        assert.equal(await p.locator('#h-destino [aria-checked="true"]:focus').count(),1);
      }else{
        assert.equal(await p.evaluate(()=>document.activeElement.id),'h-sats');
        assert.deepEqual(await posicion(),antes,'la respuesta conserva el campo y el cursor');
      }
      assert.equal(lecturas,caso==='preferencia'?3:1);
      assert.deepEqual(envios,[]);
      if(caso==='traslado'){
        assert.match(await p.textContent('#hoja-t'),/de «Prueba traslado» a «Mi wallet»/);
        assert.match(await p.innerText('#h-recibo'),/Prueba traslado → Mi wallet/);
      }
      if(caso==='borrador'){
        const huecos=await p.locator('#h-cambia').evaluate(detalle=>{
          const abierto=detalle.open;
          const medidas=[false,true].map(abrir=>{
            detalle.open=abrir;
            return document.getElementById('h-fecha-caja').getBoundingClientRect().top-detalle.getBoundingClientRect().bottom;
          });
          detalle.open=abierto;
          return medidas;
        });
        assert.ok(huecos.every(h=>h>=6),'la fecha deja sitio al desglose plegado y abierto');
        await p.tap('#guardar');
        if(await p.isVisible('#hoja-error.hoja-aviso'))await p.tap('#guardar');
        await p.waitForSelector('#hoja',{state:'hidden'});
        assert.deepEqual(envios.map(e=>[e.sats,e.destino,e.wallet_id]),[[32111,'billetera',Number(lugar)]]);
      }
    } finally { soltar();await cerrar(); }
  }
  console.log('361 · Primer toque sin destinos, borrador, reintento y traslado. Un solo envío a la wallet elegida.');
}

// 368–369 · Recorrer los meses y comparar fechas en Historia.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';
import {compararFechas,cierresDelViaje} from '../app/static/viajes.js';
import {camaraTiempo,viajeRio,muelles} from '../app/static/arte-viajes.js';

const dia='2026-12-15';
const items=[
  {fecha:'2026-07-10',sats:90_000},
  {fecha:'2026-07-10',sats:10_000,extra:true},
  {fecha:'2026-09-04',sats:25_000,tipo:'venta'},
  {fecha:'2026-09-15',sats:5_000,tipo:'venta',gasto:true},
  {fecha:'2026-09-30',sats:1_000},
  {fecha:'2026-12-15',sats:47_000},
  {fecha:'2026-12-17',sats:20_000},
];
const meses=cierresDelViaje(items,dia);
assert.equal(meses.length,6);
assert.deepEqual(meses.map(m=>m.saldoFin),[100000,100000,71000,71000,71000,118000]);
assert.deepEqual(meses.map(m=>m.comprados),[100000,0,1000,0,0,47000]);
assert.deepEqual(meses.map(m=>m.vendidos),[0,0,30000,0,0,0]);
assert.equal(meses[0].desde,'2026-07-10');
assert.equal(meses[0].hasta,'2026-07-31');
assert.equal(meses.at(-1).hasta,dia);
assert.deepEqual(cierresDelViaje([],dia),[]);
assert.deepEqual(compararFechas(items,'2026-07-10',dia),{antes:100000,despues:118000,cambio:18000});
assert.equal(compararFechas(items,'2026-08-31','2026-09-15').cambio,-30000);
assert.equal(compararFechas(items,'2026-07-10','2026-07-10').cambio,0);
for(const n of [1,2,3,5,6,23,87,187]) {
  for(let i=0;i<n;i++) {
    const lista=Array.from({length:n},(_,k)=>({mes:`${2010+Math.floor((k+6)/12)}-${String((k+6)%12+1).padStart(2,'0')}`})),visibles=muelles(lista,i);
    assert.ok(visibles.length<=12 && visibles.includes(i));
    assert.ok(visibles.every((m,k)=>m>=0 && m<n && lista[m].mes.slice(0,4)===lista[i].mes.slice(0,4) && (!k||m===visibles[k-1]+1)));
  }
}
const fechas=(a,b)=>[{fecha:'2026-07-10',alto:a,dice:'10 jul 2026'},{fecha:'2026-12-15',alto:b,dice:'15 dic 2026'}];
for(const svg of [viajeRio(meses,{sel:3}),...[[.6,.2],[.4,.4],[0,1]].map(([a,b])=>camaraTiempo(fechas(a,b)))]) {
  assert.doesNotMatch(svg,/undefined|NaN|Infinity|<script\b/);
  // Las únicas imágenes son las fotos de la propia app.
  for (const [,href] of svg.matchAll(/<image\b[^>]*href="([^"]+)"/g)) assert.match(href,/\/foto-(gal-[a-z]+(-luz)?|canoas)\.webp$/);
  assert.equal((svg.match(/<image\b/g)??[]).length,(svg.match(/<image\b[^>]*href="/g)??[]).length);
  const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size);
  for (const [,ref] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref));
  assert.ok(svg.match(/<[a-zA-Z]/g).length<=400);
}
assert.equal(viajeRio(meses,{sel:0}).match(/data-i="/g).length,6);
assert.ok(viajeRio(meses,{sel:0}).includes('rv-bote'));
assert.ok(camaraTiempo(fechas(.5,.2)).includes('rv-corte'));
// Sin saldo no hay sendero encendido; con él, sí.
assert.equal(camaraTiempo(fechas(0,0)).includes('-luz.webp'),false);
assert.ok(camaraTiempo(fechas(0,.1)).includes('-luz.webp'));

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  for(const width of [430,320,1280]) {
    const lector=width===320;
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height:width===320?680:900,lector,muestra:true,dia,
      tema:lector?'claro':'oscuro',config:lector?{letra:'muy-grande',contraste:'alto'}:{}});
    const pedidos=[];
    let soltar;
    const libre=new Promise(r=>{soltar=r;});
    p.on('request',r=>{if(r.url().includes('/arte-viajes.js'))pedidos.push(r.url());});
    if(width===430)await p.route('**/arte-viajes.js*',async r=>{await libre;await r.continue();});
    if(lector)await p.emulateMedia({reducedMotion:'reduce'});
    await abrir();
    assert.equal(pedidos.length,0,'la apertura del resumen no pide el paisaje');
    await p.click('#pestanas [data-pestana="historia"]');
    if(width===430) {
      await p.click('#dh-vistas [data-vh="tronco"]');
      await p.waitForSelector('#dh-lienzo .rv-reserva');
      await p.locator('#dh-recorrer').press('End');
      await p.click('#dh-vistas [data-vh="estratos"]');
      await p.locator('#dh-recorrer').press('Home');
      soltar();
      await p.waitForSelector('#dh-lienzo .rv-rio');
      assert.equal(await p.getAttribute('#dh-lienzo .pieza.sel','data-i'),'0','una descarga tardía respeta la pestaña y el mes actuales');
      await p.locator('#dh-recorrer').press('End');
    }
    const dibujo=p.locator('#dh-lienzo'),campo=p.locator('#dh-recorrer');
    const elegir=async v=>{
      // (504) Tocar el cuadro que ya está abierto lo cierra.
      const cuadro=p.locator('#dh-vistas [data-vh="'+v+'"]');
      if(await cuadro.getAttribute('aria-pressed')!=='true')await cuadro.click();
      await dibujo.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
      await p.waitForSelector('#dh-lienzo[data-visible] > svg');
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      assert.ok(await dibujo.locator('image').evaluateAll(l=>l.every(e=>/^\/foto-[a-z-]+\.webp\?v=[0-9a-f]{12}$/.test(e.getAttribute('href')))));
      assert.equal(await dibujo.locator('img').count(),0);
      assert.equal(await dibujo.locator('*').count()<=400,true);
      assert.ok(await dibujo.evaluate(e=>[...e.querySelectorAll('[id]')].every(n=>document.getElementById(n.id)===n)));
    };
    await elegir('estratos');
    assert.equal(pedidos.length,1);
    assert.match(pedidos[0],/\.js\?v=[0-9a-f]{12}$/);
    assert.equal(await p.innerText('#dh-nombre'),'El viaje del río');
    assert.equal(await p.innerText('#dh-cierre'),'Saldo actual');
    const n=Number(await campo.getAttribute('max'));
    assert.ok(n>5);
    assert.equal(await campo.inputValue(),String(n));
    const barco=await dibujo.locator('.rv-barca').elementHandle();
    if(!lector)await p.waitForFunction(()=>['.rv-barca','.rv-lumbre'].every(c=>document.querySelector('#dh-lienzo '+c).getAnimations().length>0));
    else assert.equal(await dibujo.evaluate(e=>e.getAnimations({subtree:true}).length),0);
    // El tercer muelle contando desde hoy, dentro del mismo año.
    await dibujo.locator(`.rv-embarcadero[data-i="${n-4}"] circle[fill="transparent"]`).click();
    assert.equal(await campo.inputValue(),String(n-3));
    assert.equal(await p.textContent('#dh-cierre'),'Saldo final');
    assert.ok(await barco.evaluate(el=>el.isConnected),'la canoa no se rehace al cambiar de muelle');
    await campo.press('Home');
    // La cámara parte del primer día. El río suma el mes completo.
    const operaciones=await p.evaluate(()=>fetch('/api/compras').then(r=>r.json()));
    const primerDia=operaciones.map(c=>c.fecha).sort()[0];
    const primerMes=operaciones.filter(c=>c.fecha.slice(0,7)===primerDia.slice(0,7));
    const suma=lista=>lista.reduce((a,c)=>a+(c.tipo==='venta'?-1:1)*c.sats,0);
    const sats=n=>n.toLocaleString('en-US')+' sats';
    assert.ok(primerMes.length>1);
    assert.equal(await p.innerText('#dh-entradas'),'+'+sats(suma(primerMes.filter(c=>c.tipo!=='venta'))));
    assert.equal(await p.innerText('#dh-salidas'),'0 sats');
    assert.equal(await p.innerText('#dh-saldo-mes'),sats(suma(primerMes)));
    await p.click('#dh-sig');
    assert.equal(await campo.inputValue(),'2');
    assert.equal(await dibujo.locator('.pieza.sel').getAttribute('data-i'),'1');
    await elegir('tronco');
    assert.equal(await p.innerText('#dh-nombre'),'La cámara del tiempo');
    assert.equal(await p.innerText('#dh-antes'),sats(suma(primerMes.filter(c=>c.fecha===primerDia))));
    const inicial=await p.inputValue('#dh-desde'),final=await p.inputValue('#dh-hasta');
    const total=p.locator('#dh-diferencia strong'), valor=await total.innerText();
    assert.match(valor,/^\+[\d,]+ sats$/);
    assert.ok(await p.locator('.rv-elegir span').first().innerText().then(t=>/dic 2025/.test(t)));
    await campo.press('Home');
    assert.equal(await dibujo.locator('.rv-corte').getAttribute('width'),'0');
    await campo.press('End');
    assert.equal(await dibujo.locator('.rv-corte').getAttribute('width'),'640');
    await campo.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    const rect=await campo.boundingBox();
    await p.mouse.move(rect.x+rect.width-3,rect.y+rect.height*.5);
    await p.mouse.down();
    await p.mouse.move(rect.x+rect.width*.27,rect.y+rect.height*.5,{steps:6});
    await p.mouse.up();
    assert.ok(Math.abs(Number(await campo.inputValue())-27)<=2,'recorrer la cortina');
    assert.equal(await total.innerText(),valor);
    await p.fill('#dh-desde',final);
    assert.equal(await total.innerText(),'0 sats');
    assert.equal(await p.getAttribute('#dh-diferencia','data-signo'),'0');
    assert.equal(await p.innerText('#dh-antes'),await p.innerText('#dh-despues'));
    if(width===1280) {
      const antes=await campo.inputValue();
      await p.click('#pestanas [data-pestana="resumen"]');
      await p.evaluate(()=>window.libroCielo.fijarHora(21));
      await p.click('#const-estrella');
      await p.click('#dh-volver-constancia');
      await p.click('#pestanas [data-pestana="historia"]');
      assert.equal(await p.inputValue('#dh-desde'),final);
      assert.equal(await campo.inputValue(),antes);
      assert.equal(await total.innerText(),'0 sats');
    }
    await p.click('#dh-limpiar');
    assert.equal(await p.inputValue('#dh-desde'),inicial);
    assert.equal(await p.inputValue('#dh-hasta'),final);
    assert.equal(await total.innerText(),valor);
    assert.equal(await campo.inputValue(),'50');
    if(lector)assert.equal(await dibujo.evaluate(e=>e.getAnimations({subtree:true}).length),0);
    await elegir('manta');
    assert.equal(await p.locator('.dh-pista #dh-recorrer').count(),1);
    assert.equal(await campo.inputValue(),'0');
    assert.equal(await p.isVisible('#dh-viaje'),false);
    await cerrar();
    console.log('368 y 369 · Muelle, palada, dos fechas, arrastre, teclado y vuelta a la manta',width);
  }
}finally{await b.close();s.parar()}

// 346 · Una misma orilla para el álbum, la galería y el taller de Piedras.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';
import {piedrasTorre} from '../app/static/lib.js';
import {colocarCantos} from '../app/static/arte-piedras.js';
import {piedras} from '../app/static/arte-taller.js';
import {torre,TOPE_NODOS} from '../app/static/arte-historia.js';

let nodos=0,compras=0;
for (const cantidad of [...Array.from({length:41},(_,i)=>i),41,52,80,201,10000]) {
  const lista=piedrasTorre(Array.from({length:cantidad},(_,id)=>({
    id,fecha:'2026-08-10',sats:1000+id%11*10000,extra:id%4!==3,
  })));
  const sitios=colocarCantos(lista);
  assert.equal(sitios.length,lista.length);
  assert.equal(lista.reduce((s,p)=>s+p.n,0),cantidad);
  compras+=cantidad;
  for(const [i,s] of sitios.entries()) {
    assert.equal(s.i,i);
    assert.ok(s.x-s.w/2>0 && s.x+s.w/2<240 && s.y-s.h/2>24 && s.y+s.h/2<235,JSON.stringify(s));
    assert.ok(s.base || sitios.slice(0,i).some(t=>Math.abs(t.x-s.x)<(s.w+t.w)/3 &&
      t.y>s.y && t.y-s.y<(s.h+t.h)/2),'Cada canto se apoya en otro o en la orilla');
  }
  const galeria=torre(lista,{galeria:true,sel:lista.at(-1)?.i});
  const taller=piedras(lista,sitios);
  const sala=torre(lista,{tele:true,sel:lista.at(-1)?.i});
  const geometria=s=>Array.from(s.matchAll(/class="rio-canto" transform="([^"]+)"/g),m=>m[1]);
  assert.deepEqual(geometria(galeria),geometria(taller));
  assert.deepEqual(geometria(galeria),geometria(sala));
  assert.equal(geometria(sala).length,lista.length);
  assert.doesNotMatch(sala,/dh-horizonte|h-rio-/);
  for(const dibujo of [galeria,taller,sala]) {
    assert.doesNotMatch(dibujo,/NaN|undefined|Infinity|2026-|<text|<script|foreignObject|data:/);
    // Los cantos salen de la tira de la app; lo demás apunta a su propio símbolo.
    for(const [,href] of dibujo.matchAll(/href="([^"]+)"/g)) assert.match(href,/^#|\/foto-cantos\.webp$/);
    assert.equal((dibujo.match(/hm-veta hm-v/g)||[]).length,lista.filter(p=>p.nExtra).length);
    nodos=Math.max(nodos,dibujo.match(/<[a-z]/g).length);
    assert.ok(nodos<=TOPE_NODOS);
  }
}
console.log('346 ·',compras,'compras entre todos los casos · máximo',nodos,'nodos');
const b=await chromium.launch();
try {
  for (const [ancho,escenario] of [[320,'miles5000'],[430,'portafolio'],[1280,'hoy']]) {
    const s=await servidor(escenario);
    try {
      const quieto=ancho===320;
      const {p,abrir,cerrar}=await pagina(b,s.url,{
        width:ancho,height:873,lector:quieto,muestra:escenario==='portafolio',
        tema:quieto?'claro':'oscuro',efectos:quieto?'ninguno':'todos',
        config:quieto?{letra:'muy-grande'}:{},dia:'2026-12-15',
      });
      const errores=[];
      p.on('console',m=>{if(m.type()==='error')errores.push(m.text().slice(0,150));});
      try {
        await abrir();
        await p.click('#pestanas [data-pestana="historia"]');
        await p.click('#dh-vistas [data-vh="torre"]');
        await p.waitForSelector('#dh-lienzo .h-torre');
        const lienzo=p.locator('#dh-lienzo');
        await lienzo.scrollIntoViewIfNeeded();
        await p.waitForSelector('#dh-lienzo[data-visible]');
        const n=await lienzo.locator('.pieza').count();
        assert.equal(n,ancho===320?40:ancho===430?26:1);
        const vigilar=async raiz=>{
          const rio=raiz.locator('.rio-boya');
          assert.equal(await rio.evaluate(el=>el.getAnimations().length),quieto?0:1);
          return rio.elementHandle();
        };
        const boya=await vigilar(lienzo);
        const k=Math.floor(n/2);
        await lienzo.locator('.pieza').nth(k).click();
        const valor=()=>p.inputValue('#dh-recorrer');
        assert.equal(await valor(),String(k+1));
        assert.equal(await lienzo.locator('.pieza.sel').getAttribute('data-i'),String(k));
        assert.equal(await lienzo.locator('.rio-marca path').count(),3);
        await lienzo.press('Home');
        assert.equal(await valor(),'1');
        await lienzo.press('End');
        assert.equal(await valor(),String(n));
        assert.ok(await boya.evaluate(el=>el.isConnected));
        await p.click('#dh-taller');
        await p.waitForSelector('#dv-taller[open]');
        const taller=p.locator('#dv-escena');
        const otraBoya=await vigilar(taller);
        const visibles=()=>taller.locator('.rio-canto:not([display="none"])').count();
        assert.equal(await visibles(),n);
        await taller.locator('.rio-canto .rio-toque').nth(k).click();
        assert.equal(await visibles(),k+1);
        if (n>1) {
          await p.click('#dv-quitar');
          assert.equal(await visibles(),k);
          await p.click('#dv-poner');
          assert.equal(await visibles(),k+1);
        }
        assert.ok(await otraBoya.evaluate(el=>el.isConnected));
        if (quieto) assert.equal(await taller.evaluate(el=>el.getAnimations({subtree:true}).length),0);
        assert.equal(await p.textContent('#dv-volver'),'Ver esta piedra');
        await p.click('#dv-volver');
        await p.waitForSelector('#dh-recorrer:focus');
        assert.equal(await valor(),String(k+1));
        assert.equal(await lienzo.locator('.pieza.sel').count(),1);
        assert.deepEqual(errores,[]);
        console.log('346 ·',ancho,'px ·',n,n===1?'piedra':'piedras','· Selección directa, teclado y regreso sin reconstruir el río.');
      } finally { await cerrar(); }
    } finally { s.parar(); }
  }
} finally { await b.close(); }

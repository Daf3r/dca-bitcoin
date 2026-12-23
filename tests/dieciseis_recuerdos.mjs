// 367 · El recuerdo expuesto enlaza el movimiento concreto, aunque se compre dos veces el mismo día.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';
import {postalRecuerdo} from '../app/static/arte-recuerdos.js';
import {recuerdos} from '../app/static/recuerdos.js';
import {historia,resumen} from '../app/static/lib.js';

const dia='2026-12-15';
const compras=[
  {id:1,fecha:'2025-12-15',sats:95000,monto:50,precio:52631},
  {id:2,fecha:dia,sats:4000,monto:2,extra:true,precio:50000,nota:'no usar en la postal'},
  {id:3,fecha:dia,sats:5000,monto:3,extra:true,precio:60000},
  {id:4,fecha:dia,sats:2000,monto:1,precio:50000,tipo:'venta'},
];
const libro=resumen(compras,50000,dia);
const {eventos}=historia(libro,dia,{cartas:[
  {id:20,texto:'privada',abierta:true,abierta_ts:Date.parse(dia+'T15:10:00Z')/1000},
  {id:21,texto:'cerrada',abierta:false},
]});
const fotos=recuerdos(libro.items,eventos);
assert.equal(fotos[0].numero,1);
assert.equal(fotos.find(f=>f.clase==='hito'&&f.meta===100000)?.id,3);
assert.deepEqual(fotos.filter(f=>f.clase==='extra').map(f=>f.numero),[2,3]);
assert.deepEqual(fotos.filter(f=>f.clase==='carta').map(f=>f.carta),[20]);
assert.ok(fotos.some(f=>f.arte==='bosque' && !f.id));
assert.ok(!fotos.some(f=>f.clase==='hoy'||f.id===4));
assert.doesNotMatch(JSON.stringify(fotos),/no usar|privada|cerrada/);
assert.deepEqual(recuerdos([],[]),[]);

for (const escena of ['primera','campamento','bosque','lluvia','sendero','racha','carta']) {
  const svg=postalRecuerdo(escena);
  assert.match(svg,/role="img" aria-label="[^"]+"/);
  assert.doesNotMatch(svg,/undefined|NaN|Infinity|<image\b|<script\b|href=/);
  const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size);
  for (const [,ref] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref));
}

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  for(const width of [390,320,1366]){
    const lector=width===320;
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height:width===320?680:890,dia,hora:15,tema:lector?'claro':'oscuro',muestra:true,lector,config:lector?{letra:'muy-grande',contraste:'alto'}:{}});
    const peticiones=new Set();
    p.on('request',r=>{if(r.url().includes('/arte-recuerdos.js'))peticiones.add(r.url())});
    if(lector)await p.emulateMedia({reducedMotion:'reduce'});
    await abrir();
    assert.equal(peticiones.size,0,'la portada no descarga las postales');
    await p.click('#pestanas [data-pestana="historia"]');
    const grupo=p.locator('#dh-memoria');
    await grupo.scrollIntoViewIfNeeded();
    const foto=grupo.locator('.rv-paisaje > svg');
    await foto.waitFor();
    assert.equal(await grupo.locator('image,img').count(),0,'escena dibujada en el navegador');
    assert.equal(peticiones.size,1);
    assert.ok([...peticiones].every(u=>/\.js\?v=[0-9a-f]{12}$/.test(u)));
    const camino=grupo.locator('input[type=range]');
    await grupo.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    if(!lector)await p.waitForFunction(()=>document.querySelector('#dh-memoria .rv-lamina').getAnimations().length);
    assert.ok(await foto.locator('*').count()<=260);
    const n=Number(await camino.getAttribute('max'));
    if(n>8) {
      const hito=grupo.locator('.rv-hito').nth(2);
      const x=await hito.boundingBox(), r=await camino.boundingBox();
      const medio=x.x+x.width/2;
      const esperado=1+Math.round((medio-r.x-24)/(r.width-48)*(n-1));
      await p.mouse.click(medio,x.y+x.height/2);
      assert.equal(Number(await camino.inputValue()),esperado,'la marca corresponde al punto tocado');
    }
    await camino.press('Home');
    assert.match(await grupo.innerText(),/primera compra/i);
    assert.equal(await grupo.locator('[data-anterior]').isDisabled(),true);
    assert.match(await camino.getAttribute('aria-valuetext'),/primera compra/i);
    await p.click('#dh-memoria [data-abrir]');
    await p.waitForSelector('#d-comp[open]');
    assert.equal(await p.innerText('#cp-t'),'Compra n.º 1');
    // El navegador puede devolver el foco antes de entregar «close».
    // Si ya se eligió el deslizador, el comprobante debe respetarlo.
    const conserva=await camino.evaluate(c=>new Promise(fin=>{
      const d=document.getElementById('d-comp');
      d.addEventListener('close',()=>fin(document.activeElement===c),{once:true});
      d.close();
      c.focus({preventScroll:true});
    }));
    assert.ok(conserva,'el cierre tardío no roba el foco al deslizador');
    await p.keyboard.press('ArrowRight');
    assert.equal(await camino.inputValue(),'2');
    await camino.press('Home');
    await p.click('#dh-memoria [data-abrir]');
    await p.keyboard.press('Escape');
    await p.waitForSelector('#dh-memoria [data-abrir]:focus');
    await camino.press('ArrowRight');
    assert.equal(await camino.inputValue(),'2');
    await foto.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    const rect=await foto.boundingBox();
    await p.mouse.move(rect.x+rect.width*.8,rect.y+rect.height/2);
    await p.mouse.down();
    await p.mouse.move(rect.x+rect.width*.2,rect.y+rect.height/2,{steps:5});
    await p.mouse.up();
    assert.equal(await camino.inputValue(),'3','deslizar sobre la ilustración');
    await camino.press('End');
    assert.equal(await camino.inputValue(),await camino.getAttribute('max'));
    assert.equal(await grupo.locator('[data-siguiente]').isDisabled(),true);
    await grupo.locator('[data-anterior]').click();
    const k=Number(await camino.inputValue());
    assert.equal(k,Number(await camino.getAttribute('max'))-1);
    await p.click('#dh-vistas [data-vh="torre"]');
    await p.waitForFunction(()=>!document.querySelector('#dh-memoria').hasAttribute('data-visible'));
    assert.equal(await grupo.evaluate(e=>e.getAnimations({subtree:true}).length),0);
    await p.click('#dh-vistas [data-vh="linea"]');
    assert.equal(Number(await camino.inputValue()),k);
    assert.ok(await grupo.evaluate(e=>e.scrollWidth<=e.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1));
    if(lector)assert.equal(await grupo.evaluate(e=>e.getAnimations({subtree:true}).length),0);
    await cerrar();
  }
  const {p,abrir,cerrar}=await pagina(b,s.url,{muestra:true,dia});
  await p.route('**/arte-recuerdos.js*',r=>r.abort());
  await abrir();
  await p.click('#pestanas [data-pestana="historia"]');
  await p.click('#dh-vistas [data-vh="linea"]');
  await p.locator('#dh-memoria').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
  await p.waitForSelector('#dh-memoria[hidden]:not([aria-busy])',{state:'attached'});
  await p.click('#dh-sec-linea > summary');
  await p.waitForSelector('#dh-linea .h-ev');
  await cerrar();
  console.log('367 · Recuerdos por fecha y compra, aniversarios, cartas, carga diferida, comprobante, teclado y regreso en tres pantallas.');
}finally{await b.close();s.parar()}

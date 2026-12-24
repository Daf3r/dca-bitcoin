// 370 y 371 · Las figuras del cielo y el hilo del telar pertenecen al
// mismo libro. Una semana puede cruzar el mes y una racha, el año.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';
import {estrellasConstelacion,mesesDelCielo,semanasManta,tramosDeManta} from '../app/static/lib.js';
import {TOPE_NODOS,constelacion,figuraDelMes,posicionesCielo} from '../app/static/arte-historia.js';

const compra=(fecha,sats,id)=>({fecha,sats,id});
const libro=[
  compra('2027-01-02',180,4),compra('2026-12-31',160,3),compra('2026-12-31',100,2),
  compra('2026-12-22',20,1),compra('2027-01-06',200,5),
  {fecha:'2027-01-13',tipo:'venta',sats:5},compra('2027-01-26',10,6),
];
const semanal=estrellasConstelacion(libro,12,3);
assert.equal(semanal.length,4);
assert.deepEqual(mesesDelCielo(libro,semanal),[
  {mes:'2026-12',n:3,sats:280,indices:[0,1]},
  {mes:'2027-01',n:3,sats:390,indices:[1,2,3]},
]);
const unaPorCompra=estrellasConstelacion(libro,12);
assert.deepEqual(mesesDelCielo(libro,unaPorCompra),[
  {mes:'2026-12',n:3,sats:280,indices:[0,1,2]},
  {mes:'2027-01',n:3,sats:390,indices:[3,4,5]},
]);
assert.deepEqual(mesesDelCielo([],[]),[]);
const tramos=dia=>tramosDeManta(semanasManta(libro,dia).celdas,dia);
assert.deepEqual(tramos('2027-02-07'),[
  {tipo:'racha',a:0,b:2,n:5,sats:660},
  {tipo:'pausa',a:3,b:4,n:0,sats:0},
  {tipo:'racha',a:5,b:5,n:1,sats:10},
  {tipo:'curso',a:6,b:6,n:0,sats:0},
]);
assert.equal(tramos('2027-02-08').at(-2).tipo,'pausa');
assert.equal(tramos('2027-01-31').at(-1).tipo,'racha');
assert.deepEqual(tramosDeManta([]),[]);

for(const n of [1,2,12,300,301,600,601,5000]) {
  const items=Array.from({length:n},(_,i)=>compra('2026-10-30',i+1,i+1));
  const estrellas=estrellasConstelacion(items,12),pos=posicionesCielo(estrellas);
  const [mes]=mesesDelCielo(items,estrellas);
  const red=figuraDelMes(pos,mes.indices);
  assert.equal(mes.sats,n*(n+1)/2);
  assert.equal(mes.n,n);
  assert.equal(red.match(/class="hv-trazo" d="([^"]+)/)?.[1].split('M').length??1,pos.length);
  const svg=constelacion(estrellas)+red;
  assert.ok((svg.match(/<[a-z]/gi)??[]).length<=TOPE_NODOS);
  assert.doesNotMatch(svg,/NaN|Infinity|undefined|<image |<script /);
}
console.log('370 y 371 · Semana compartida, cambio de año, domingo, pausas y libro denso');

const b=await chromium.launch(),s=await servidor('portafolio');
try {
  for(const width of [430,320,1280]) {
    const grande=width===320;
    const {p,abrir,cerrar}=await pagina(b,s.url,{hoy:'2026-12-15',width,height:grande?680:920,
      muestra:true,dia:'2026-12-15',tema:grande?'claro':'oscuro',
      config:grande?{letra:'muy-grande',contraste:'alto'}:{}});
    if(grande)await p.emulateMedia({reducedMotion:'reduce'});
    // Dejar un hueco en mitad del tejido y la última semana abierta.
    await p.route('**/api/compras',async r=>{
      const response=await r.fetch(),filas=await response.json();
      await r.fulfill({response,json:filas.filter(c=>!c.fecha.startsWith('2026-07'))});
    });
    const errores=[];
    p.on('pageerror',e=>errores.push(e.message));
    await abrir();
    await p.click('#pestanas [data-pestana="historia"]');
    await p.locator('#dh-cordillera').scrollIntoViewIfNeeded(); // la pared se cuelga a cuatro mil puntos de distancia: con el libro que se abre (485), arriba del todo aún queda más lejos
    await p.waitForSelector('#dh-fotos[data-clave]'); // la pared de fotos, ya colgada: lo de abajo no se mueve más
    const vista=v=>p.click('#dh-vistas [data-vh="'+v+'"]');
    const mes=p.locator('#dh-grupo'),campo=p.locator('#dh-recorrer');
    const svg=p.locator('#dh-lienzo>svg'),trazo=svg.locator('.hv-trazo');
    const altura=()=>p.locator('#dh-sig').evaluate(e=>e.getBoundingClientRect().top+scrollY);
    const estable=async y=>assert.ok(Math.abs(await altura()-y)<1,'posición de las flechas a '+width);
    const sinRecorte=async()=>{
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      assert.ok(await p.locator('#dh-enfoque').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    };
    await vista('constelacion');
    const inicio=await altura();
    assert.equal(await mes.inputValue(),'');
    assert.equal(await mes.locator('option').filter({hasText:'Julio 2026'}).count(),0);
    await mes.selectOption({label:'Noviembre 2026'});
    await estable(inicio);
    assert.equal(await p.innerText('#dh-suma span'),'4 compras');
    assert.equal(await p.innerText('#dh-suma strong'),'+73,287 sats');
    assert.equal((await trazo.getAttribute('d')).split('M').length,4);
    const primera=await trazo.elementHandle();
    await campo.press('ArrowLeft');
    assert.ok(await primera.evaluate(n=>n.isConnected),'al recorrer el mes se conserva la figura');
    assert.match(await p.innerText('#dh-detalle'),/nov 2026/);
    await sinRecorte();
    await p.click('#dh-limpiar');
    assert.equal(await trazo.count(),0);
    assert.equal(await mes.inputValue(),'');
    // El perfil de la estrella y su zona táctil deben coincidir.
    await svg.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    const [x,y]=await svg.locator('.h-estrella[data-i="3"]').evaluate(c=>{
      const r=c.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];
    });
    await p.mouse.click(x,y);
    assert.equal(await campo.inputValue(),'4');
    assert.notEqual(await mes.inputValue(),'');
    if(grande)assert.equal(await trazo.evaluate(e=>e.getAnimations().length),0);

    await vista('manta');
    const tejido=await svg.elementHandle(),base=await altura();
    const pausa=await mes.locator('option').filter({hasText:'Pausa'}).first().getAttribute('value');
    await mes.selectOption(pausa);
    assert.equal(await p.innerText('#dh-suma strong'),'Sin compras');
    assert.equal(await p.isVisible('#dh-ver'),false);
    await estable(base);
    await mes.selectOption({label:'En curso'});
    assert.equal(await p.innerText('#dh-suma span'),'Semana abierta');
    await campo.press('ArrowLeft');
    assert.match(await p.innerText('#dh-suma strong'),/^\+[\d,]+ sats$/);
    assert.equal(await p.isVisible('#dh-ver'),true);
    assert.ok(await tejido.evaluate(e=>e.isConnected));
    await estable(base);
    await sinRecorte();
    await vista('torre');
    assert.equal(await p.isVisible('#dh-enfoque'),false);
    assert.equal(await mes.locator('option').count(),0);
    assert.deepEqual(errores,[]);
    await cerrar();
    console.log('370 y 371 · Elegir un mes, tocar una estrella y recorrer un hilo, una pausa y la semana abierta',width);
  }
}finally{await b.close();s.parar()}

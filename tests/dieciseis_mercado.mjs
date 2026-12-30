// 372 · Mismo presupuesto, dos meses. El precio de mercado no interviene.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';
import {resumen} from '../app/static/calculos-portada.js';
import {mesesDeMercado,compararMercado} from '../app/static/balanza.js';
import {puesto,monedas,billete} from '../app/static/arte-mercado.js';

const compras=[
  {id:1,fecha:'2025-12-17',monto:50,sats:50000},
  {id:2,fecha:'2025-12-21',monto:100,sats:190000,extra:true},
  {id:3,fecha:'2026-06-01',monto:40,sats:70000,tipo:'venta'},
  {id:4,fecha:'2026-11-04',monto:50,sats:100000},
  {id:5,fecha:'2026-11-06',monto:100,sats:200000,tipo:'venta'},
];
const anios=resumen(compras,null,'2026-12-12').anios;
const movimientos=[...compras,{id:6,fecha:'2026-12-08',monto:50,sats:70000}]
  .map(c=>({tipo:'compra',extra:false,destino:'exchange',precio:c.monto*1e8/c.sats,...c})).reverse();
const tresMeses=resumen(movimientos,null,'2026-12-12').anios;
const [a,b]=mesesDeMercado(anios);
assert.deepEqual(mesesDeMercado(anios.toReversed()),[
  {mes:'2025-12',sats:240000n,pagado:15000000000n},
  {mes:'2026-11',sats:100000n,pagado:5000000000n},
]);
assert.deepEqual(mesesDeMercado([]),[]);
assert.deepEqual(mesesDeMercado([{anio:'2026',meses:[0,2,0],satsMes:[100,0,0]}]),[]);
const base=compararMercado(a,b,50);
assert.deepEqual(base.sats,[80000n,100000n]);
assert.equal(base.decimas,250n);
assert.deepEqual(base.barras,[.8,1]);
assert.equal(base.diferencia,25);
assert.ok(base.angulo>0);
const vuelta=compararMercado(b,a,50);
assert.equal(vuelta.angulo,-base.angulo);
assert.equal(Math.round(vuelta.diferencia),-20);
assert.equal(compararMercado(a,a,50).diferencia,0);
assert.equal(compararMercado(a,null,50).angulo,0);
const [c,d]=mesesDeMercado([{anio:'2026',meses:[100,100],satsMes:[101,113]}]);
assert.equal(compararMercado(c,d,1).diferencia,compararMercado(c,d,1000).diferencia);
const [mitad,debajo,encima]=mesesDeMercado([{
  anio:'2026',meses:[17.6,17.60000001,17.59999999],satsMes:[33374,33374,33374],
}]);
assert.deepEqual(compararMercado(mitad,debajo,50).sats,[94813n,94812n]);
assert.deepEqual(compararMercado(mitad,encima,50).sats,[94813n,94813n]);
assert.ok(compararMercado(mitad,encima,50).angulo>0);
assert.equal(compararMercado(mitad,mitad,100).sats[0],189625n);
const [suma,mismo]=mesesDeMercado([{anio:'2026',meses:[.1+.2,.6],satsMes:[715,1430]}]);
assert.equal(compararMercado(suma,mismo,1000).diferencia,0);
const [uno,poco]=mesesDeMercado([{anio:'2026',meses:[2,2.00000001],satsMes:[1,1]}]);
assert.deepEqual(compararMercado(uno,poco,1).sats,[1n,0n]);
const dibujo=puesto()+monedas(1)+monedas(1);
assert.ok(dibujo.match(/<[a-z]/gi).length<=400);
assert.doesNotMatch(dibujo+billete(),/NaN|Infinity|undefined|<image |<script /);
console.log('372 · Ponderación por dólares pagados, año, mes sin compras, sentido y redondeo');

const navegador=await chromium.launch(),s=await servidor('portafolio');
try {
  for(const width of [430,320,1280]) {
    const grande=width===320;
    const {p,abrir,cerrar}=await pagina(navegador,s.url,{
      width,height:grande?700:940,muestra:true,lector:grande,
      tema:grande?'claro':'oscuro',dia:'2026-12-15',
      config:grande?{letra:'muy-grande',contraste:'alto'}:{},
    });
    if(grande)await p.emulateMedia({reducedMotion:'reduce'});
    const caja=p.locator('#mercado-valle');
    const primera=p.locator('#mv-a'),segunda=p.locator('#mv-b');
    const ir=tab=>p.click('#pestanas [data-pestana="'+tab+'"]');
    const enfocar=async()=>{
      const arte=p.locator('#mv-arte');
      await arte.scrollIntoViewIfNeeded();
      await arte.evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));
    };
    // Mantener la misma fuente de compras en apertura y en cada refresco
    // de la app, incluso si una petición llega durante la descarga del arte.
    await p.route('**/api/compras',r=>r.fulfill({json:movimientos}));
    const reten=Promise.withResolvers();
    // Cargar el gráfico real después de cambiar el presupuesto. La
    // comparación conserva ambos campos al recibir o perder los cierres.
    const nodo=Promise.withResolvers(),tren=Promise.withResolvers();
    if(width===1280){
      await p.route('**/api/red',async r=>{await nodo.promise;await r.continue();});
      await p.route(/\/arte-red\.js\?v=/,async r=>{await tren.promise;await r.continue();});
    }
    const cierres=Promise.withResolvers();
    await p.route(/\/api\/historico\?/,async r=>{
      await cierres.promise;
      if(grande)await r.fulfill({json:{precios:[]}});
      else await r.continue();
    });
    let peticiones=0;
    await p.route(/\/arte-mercado\.js\?v=/,async r=>{
      peticiones++;
      await reten.promise;
      await r.continue();
    });
    // Leer el resultado de cada libro simulado en el mismo turno que lo
    // dibuja. Entre dos consultas de Playwright puede llegar un refresco
    // del histórico y volver a pintar los tres meses del servidor.
    const observar=(datos,usuario)=>caja.evaluate(async(e,{datos,usuario})=>{
      if(datos!==undefined){
        const modulo=n=>import(document.querySelector('link[href^="/'+n+'.js"]').href);
        const {actualizarBalanza}=await modulo('balanza');
        const {S}=await modulo('estado');
        actualizarBalanza(datos,usuario??S.usuario,S.rol);
      }
      const cabe=e.scrollWidth<=e.clientWidth+1 && document.documentElement.scrollWidth<=innerWidth+1 &&
        [...e.querySelectorAll('select,button')].every(c=>!c.offsetWidth||c.offsetHeight>=44);
      if(datos===undefined)return {cabe};
      const campo=n=>e.querySelector('#mv-'+n);
      const visible=el=>el.offsetHeight>0 && getComputedStyle(el).visibility==='visible';
      return {
        cabe,visible:visible(e),texto:e.textContent,
        monto:campo('usd').innerText,mes:campo('a').value,meses:campo('a').options.length,
        selector:visible(campo('b')),contraste:visible(campo('diferencia')),
        primero:campo('sats-a').innerText,segundo:campo('sats-b').innerText,diferencia:campo('diferencia').innerText,
      };
    },{datos,usuario});
    const sinRecorte=async()=>assert.ok((await observar()).cabe);
    try {
      await abrir();
      assert.equal(peticiones,0);
      await ir('graficos');
      await caja.locator(':scope > summary').click(); // 503 · comparar dos meses se abre al tocarlo
      // El cambio de pestaña desplaza al comienzo de Gráficos.
      await p.locator('#principal[data-entra]').waitFor({state:'detached'});
      await enfocar();
      await p.waitForSelector('#mv-arte[data-visible]');
      await sinRecorte();
      assert.equal(await p.innerText('#mv-usd'),'$50');
      assert.equal(await primera.inputValue(),'2026-11');
      assert.equal(await segunda.inputValue(),'2026-12');
      await p.click('#mv-mas');
      assert.equal(await p.innerText('#mv-usd'),'$100');
      await primera.selectOption('2026-12');
      assert.equal(await segunda.inputValue(),'2026-11');
      const boton=p.locator('#mv-mas');
      await boton.evaluate(e=>{
        e.focus({preventScroll:true});
        e.scrollIntoView({behavior:'instant',block:'center'});
      });
      const posicion=()=>boton.evaluate(e=>{
        const r=e.getBoundingClientRect();
        const toque=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        return {y:r.y,activo:e===document.activeElement&&e.contains(toque)};
      });
      const antes=await posicion();
      assert.ok(antes.activo);
      cierres.resolve();
      // Con una función async no esperaría: la promesa ya cuenta como cierta.
      const estado=await p.evaluateHandle(async()=>(await import(document.querySelector('link[href^="/estado.js"]').href)).S);
      await p.waitForFunction(s=>s.histEstado!=='cargando',estado);
      const despues=await posicion();
      assert.ok(despues.activo && Math.abs(antes.y-despues.y)<=1,JSON.stringify({width,antes,despues}));
      assert.equal(await primera.inputValue(),'2026-12');
      assert.equal(await segunda.inputValue(),'2026-11');
      assert.equal(await p.innerText('#mv-usd'),'$100');
      if(width===1280){
        // La puerta de la red llega después: nada de lo que se lee se mueve.
        nodo.resolve();
        await p.waitForSelector('#pu-red:not([hidden])');
        await p.evaluate(()=>new Promise(fin=>requestAnimationFrame(()=>requestAnimationFrame(()=>fin()))));
        const conNodo=await posicion();
        assert.ok(conNodo.activo && Math.abs(despues.y-conNodo.y)<=1,JSON.stringify({despues,conNodo}));
        // El dibujo de la locomotora puede llegar después del nodo.
        // No reemplazar la descripción que ya se está leyendo ni mover
        // el presupuesto al completar la estación.
        await p.evaluate(()=>document.getElementById('red').removeAttribute('data-cerrada'));
        await p.evaluate(()=>document.dispatchEvent(new CustomEvent('libro:puerta')));
        const detalle=await p.locator('#red-cola-t b').elementHandle();
        const vagones=p.locator('#red-cubos .red-cubo-p');
        assert.ok(await vagones.count()>0);
        tren.resolve();
        await p.waitForSelector('#red-motor .re-conductor',{state:'attached'});
        assert.ok(await detalle.evaluate(e=>e.isConnected));
        const conTren=await posicion();
        assert.ok(conTren.activo && Math.abs(conNodo.y-conTren.y)<=1,JSON.stringify({conNodo,conTren}));
        for(const ancho of [1600,1440,1099,1100,1280]){
          await p.setViewportSize({width:ancho,height:940});
          await p.waitForFunction(w=>innerWidth===w,ancho);
          assert.ok(await boton.evaluate(e=>document.activeElement===e));
          assert.equal(await primera.inputValue(),'2026-12');
          assert.equal(await segunda.inputValue(),'2026-11');
          assert.equal(await p.innerText('#mv-usd'),'$100');
          await sinRecorte();
        }
      }
      await primera.selectOption('2025-12');
      await p.click('#mv-menos');
      assert.equal(await p.innerText('#mv-sats-a'),'80,000 sats');
      assert.equal(await p.innerText('#mv-sats-b'),'100,000 sats');
      assert.equal(await p.innerText('#mv-diferencia'),'25% más sats');
      await segunda.selectOption('2025-12');
      assert.equal(await primera.inputValue(),'2026-11');
      assert.equal(await p.innerText('#mv-diferencia'),'20% menos sats');
      assert.match(await p.innerText('#mv-anuncio'),/Por cada \$50.*100,000.*80,000.*20% menos sats/);
      await enfocar();
      reten.resolve();
      await p.locator('#mv-arte svg .mv-monedas use').first().waitFor();
      assert.equal(peticiones,1);
      const svg=p.locator('#mv-arte svg');
      const plato=await svg.elementHandle();
      assert.ok(await svg.evaluate(e=>parseFloat(getComputedStyle(e).getPropertyValue('--mv-giro'))<0));
      assert.ok(await svg.evaluate(e=>[...e.querySelectorAll('use')].every(v=>v.getBBox().width>1)));
      assert.ok(await svg.evaluate(e=>e.querySelectorAll('*').length<=400));
      if(grande)assert.equal(await svg.evaluate(e=>e.getAnimations({subtree:true}).length),0);
      await sinRecorte();
      await observar(tresMeses);
      assert.equal(await primera.inputValue(),'2026-11');
      await p.locator('#mv-mas').press('Enter');
      assert.equal(await p.innerText('#mv-sats-b'),'160,000 sats');
      for(const [boton,tope] of [['mas','$1,000'],['menos','$1']]) {
        const tecla=p.locator('#mv-'+boton);
        await tecla.evaluate(e=>{for(let i=0;i<9;i++)e.click()});
        assert.equal(await tecla.getAttribute('aria-disabled'),'true');
        assert.equal(await p.innerText('#mv-usd'),tope);
        assert.equal(await p.innerText('#mv-diferencia'),'20% menos sats');
        await sinRecorte();
      }
      const otra=await observar(anios,'Otra cuenta');
      assert.equal(otra.monto,'$50');
      assert.equal(otra.mes,'2025-12');
      const unMes=await observar(anios.slice(0,1));
      assert.equal(unMes.meses,1);
      assert.equal(unMes.mes,'2025-12');
      assert.equal(unMes.monto,'$50');
      assert.equal(unMes.selector,false);
      assert.equal(unMes.contraste,false);
      assert.equal(unMes.primero,'80,000 sats');
      assert.ok(unMes.cabe && unMes.visible);
      const vacio=await observar([]);
      assert.equal(vacio.visible,false);
      assert.equal(vacio.meses,0);
      assert.doesNotMatch(vacio.texto,/80,000|100,000|2025/);
      await observar(anios);
      assert.ok(await plato.evaluate(e=>e.isConnected));
      // 33 374 / 17.60 × 50 es exactamente 94 812.5. El redondeo binario
      // en dos pasos daba un sat menos en ambos rótulos de la tarjeta.
      for(const [usd,sats] of [[17.6,'94,813'],[17.60000001,'94,812'],[17.59999999,'94,813']]) {
        const par=await observar([{anio:'2026',meses:[usd,17.6],satsMes:[33374,33374]}]);
        assert.equal(par.primero,sats+' sats');
        assert.equal(par.segundo,'94,813 sats');
      }
      const mesPlano=tasa=>({anio:'2026',meses:[100,100],satsMes:[100000,tasa]});
      for(const [sats,texto] of [[100000,'Los mismos sats'],[99999,'<0.1% menos sats'],[1,'>99.9% menos sats'],[101250,'1.3% más sats'],[98750,'1.3% menos sats']]) {
        const plano=await observar([mesPlano(sats)]);
        assert.equal(plano.diferencia,texto);
      }
      await ir('resumen');
      await p.waitForSelector('#mv-arte[data-visible]',{state:'detached'});
      assert.equal(await caja.isVisible(),false);
      assert.equal(await svg.evaluate(e=>e.getAnimations({subtree:true}).length),0);
      console.log('372 · Carga diferida, inversión, presupuesto, cuenta, mes único y salida',width);
    } finally {
      nodo.resolve();
      tren.resolve();
      cierres.resolve();
      reten.resolve();
      await cerrar();
    }
  }
  // Se puede estar leyendo la balanza sin haber tocado sus botones.
  // Un clic en Gráficos deja el foco en la barra en unos navegadores y
  // en el documento en otros. La misma respuesta no debe mover a quien
  // está leyendo la columna de los gráficos.
  for(const lado of ['puesto','graficos']){
    const {p,abrir,cerrar}=await pagina(navegador,s.url,{
      width:1440,height:900,muestra:true,efectos:'ninguno',dia:'2026-12-12',
    });
    const nodo=Promise.withResolvers();
    await p.route('**/api/red',async r=>{await nodo.promise;await r.continue();});
    try{
      await abrir();
      await p.click('#pestanas [data-pestana="graficos"]');
      await p.waitForSelector('#spd:not([hidden])');
      assert.equal(await p.locator('#spd-dia').getAttribute('max'),'30','El cable abarca los 30 días del libro aunque el servidor esté en otra fecha');
      await p.locator('#principal[data-entra]').waitFor({state:'detached'});
      await p.click('#mercado-valle > summary');
      const arte=p.locator('#mv-arte');
      await arte.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
      await p.waitForSelector('#mv-arte[data-visible] svg');
      const {x,width}=await arte.boundingBox();
      if(lado==='graficos')await p.evaluate(()=>document.activeElement.blur());
      await p.mouse.move(lado==='puesto'?x+width/2:360,450);
      const columna=lado==='puesto'?'#mercado-valle':'.col-principal';
      await p.waitForSelector(columna+':hover');
      const posicion=()=>arte.evaluate(e=>({
        y:e.getBoundingClientRect().top,scroll:scrollY,foco:document.activeElement.dataset.pestana||document.activeElement.tagName,
      }));
      const antes=await posicion();
      nodo.resolve();
      await p.waitForSelector('#pu-red:not([hidden])');
      await p.evaluate(()=>new Promise(fin=>requestAnimationFrame(()=>requestAnimationFrame(fin))));
      const despues=await posicion();
      assert.equal(despues.foco,antes.foco);
      const eje=lado==='puesto'?'y':'scroll';
      assert.ok(Math.abs(antes[eje]-despues[eje])<=1,JSON.stringify({lado,antes,despues}));
      console.log('372 · Respuesta tardía del nodo durante la lectura sin tocar los controles',lado);
    }finally{nodo.resolve();await cerrar();}
  }
}finally{await navegador.close();s.parar()}

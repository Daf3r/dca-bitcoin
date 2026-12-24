// 241 a 246 · Lectura comparada con un libro ficticio, solo en memoria.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {comprobarToque,pagina,servidor} from './segunda_base.mjs';
import {usd,usdSigno,entero,nivelDelLago} from '../app/static/lib.js';

// Las lecturas periódicas de 30 y 60 s deben ver el mismo escenario que
// la prueba. El libro inicial del servidor tiene 52 compras y ninguna venta.
const muestras=new WeakMap();
async function cargar(p,datos) {
  if(!muestras.has(p)){
    const muestra={};
    muestras.set(p,muestra);
    await p.route(/\/api\/(compras|traslados|wallets|precio)$/,r=>{
      const clave=new URL(r.request().url()).pathname.split('/').at(-1);
      if(r.request().method()!=='GET' || !(clave in muestra))return r.continue();
      const json=clave==='precio'
        ? {precio:muestra.precio,ts:muestra.precioTs??Date.now(),viejo:muestra.viejo??false,fuente:'Prueba'}
        : muestra[clave];
      return r.fulfill({json});
    });
  }
  Object.assign(muestras.get(p),datos);
  return p.evaluate(async datos=>{
    const modulo=n=>import(document.querySelector('link[href^="/'+n+'.js"]').href);
    const {S}=await modulo('estado'),{pintar}=await modulo('pintar');
    Object.assign(S,datos);
    pintar({montana:true});
    const {R}=await modulo('estado');
    return {total:R.total,realizada:R.realizada,gan:R.gan,inv:R.inv};
  },datos);
}
async function revisar(p,selector){
  assert.ok(await p.locator(selector).isVisible(),selector);
  // El detalle de un mes se despliega con un fundido corto: el contraste se mide cuando ya terminó.
  await p.waitForFunction(s=>document.querySelector(s).getAnimations({subtree:true})
    .every(a=>a.playState!=='running' || a.effect.getTiming().iterations===Infinity),selector);
  const estado=await p.locator(selector).evaluate(async e=>{
    const errores=await axe.run(e,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
    return {axe:errores.violations.map(r=>[r.id,r.nodes.map(n=>n.target)]),pagina:document.documentElement.scrollWidth>innerWidth+1,
      seccion:e.scrollWidth>e.clientWidth+1,datos:/NaN|Infinity|undefined/.test(e.textContent)};
  });
  assert.deepEqual(estado,{axe:[],pagina:false,seccion:false,datos:false},selector);
}
const compra=(id,fecha,monto,sats,tipo='compra')=>({id,fecha,tipo,monto,sats,precio:1e8*monto/sats,destino:'exchange',extra:0,nota:''});
const libro=[
  compra(1,'2025-12-17',480,960000),compra(2,'2026-01-12',210,350000),
  compra(3,'2026-03-09',140,400000),compra(4,'2026-04-07',42,80000,'venta'),
  compra(5,'2026-10-10',.01,20),compra(6,'2026-12-11',175,302000),
];
async function cerrarComprobante(p){
  // El navegador devuelve el foco antes del evento close. El comprobante
  // también lo devuelve al recibirlo, incluso si se repintó la lista.
  const cierre=await p.locator('#d-comp[open]').evaluateHandle(d=>{
    const estado={listo:false};
    d.addEventListener('close',()=>{estado.listo=true},{once:true});
    return estado;
  });
  try{
    await p.keyboard.press('Escape');
    await p.waitForFunction(c=>c.listo,cierre);
  }finally{await cierre.dispose()}
}

// Al soltar el dedo, el borde del botón tiene que seguir bajo él, incluso
// durante la primera entrada de la tarjeta. Recorrer la animación sin esperas.
async function entradaEstable(p, selector) {
  await p.waitForSelector('#principal:not(.entra):not([data-entra]) '+selector,{state:'visible'});
  const estado=await p.locator(selector).evaluate(el=>{
    const tarjeta=el.closest('article');
    const estaba=tarjeta.hasAttribute('data-aparece');
    tarjeta.toggleAttribute('data-aparece',true);
    try{
      const entrada=tarjeta.getAnimations({subtree:true}).find(a=>a.animationName==='pagina-llega');
      if(!entrada)return 'sin animación';
      const cuadro=t=>{
        entrada.currentTime=t;
        const {x,y,width,height}=el.getBoundingClientRect();
        return [x,y,width,height];
      };
      entrada.pause();
      const inicio=cuadro(0),fin=cuadro(entrada.effect.getTiming().duration);
      entrada.finish();
      return {inicio,fin};
    }finally{tarjeta.toggleAttribute('data-aparece',estaba)}
  });
  assert.notEqual(estado,'sin animación',selector);
  assert.deepEqual(estado.inicio,estado.fin,selector+' conserva su zona de toque durante la entrada');
}

async function anual(p){
  const anio=p.locator('#anios details[data-anio="2026"]');
  const bars=anio.locator('.an-bosque i');
  const alto=i=>bars.nth(i).evaluate(e=>Number(e.dataset.h));
  assert.equal(await bars.count(),12);
  assert.equal(await p.locator('#anios dd').count(),0);
  await comprobarToque(p,['#an-usd','#an-sats']);
  assert.equal(await p.getAttribute('#an-usd','aria-pressed'),'true');
  assert.equal(await alto(0),210/480);
  assert.equal(await alto(3),0);
  assert.equal(await p.locator('#anios .an-tope').count(),1);
  assert.equal(await p.locator('#anios .an-tope').getAttribute('data-mes'),'Dic');
  assert.ok(await bars.evaluateAll(es=>es.every(e=>{
    const r=e.getBoundingClientRect(),c=e.parentElement.getBoundingClientRect();
    return r.left>=c.left && r.right<=c.right;
  })));
  // 464 · Un bosque: del pie a la punta, cada pino mide lo que se juntó. Un mes sin compras es un claro con flores; antes de la primera
  // compra solo hay prado. El de diciembre lleva luces, el mes en curso se señala y el más alto dice su cifra.
  const pino=(a,i)=>p.locator(`#anios details[data-anio="${a}"] .an-bosque i`).nth(i).evaluate(e=>{
    const s=getComputedStyle(e,'::before');
    return s.content==='none'?null:[Math.round(100*parseFloat(s.height)/1.157/e.clientHeight),s.backgroundImage.match(/foto-(pino-\d)-/)[1]];
  });
  assert.deepEqual(await Promise.all([pino(2025,0),pino(2025,11),pino(2026,0),pino(2026,11)]),
    [null,[100,'pino-3'],[Math.round(100*210/480),'pino-0'],[Math.round(100*175/480),'pino-3']]);
  assert.equal((await pino(2026,3))[1],'pino-6');
  assert.equal(await p.locator('#anios .an-ahora').getAttribute('data-mes'),'Dic');
  assert.equal(await p.locator('#anios .an-tope').innerText(),'$480');
  assert.ok(await alto(9)>0);
  assert.equal(await bars.nth(9).getAttribute('data-mes'),'Oct');
  assert.notEqual(await bars.nth(9).getAttribute('class'),await bars.nth(3).getAttribute('class'));
  await anio.locator('summary').press('Enter');
  await anio.locator('dd').last().waitFor();
  assert.equal(await anio.locator('dd').count(),12);
  assert.equal(await anio.locator('button[data-periodo="2026-04"]').count(),0);
  const oct=anio.locator('button[data-periodo="2026-10"]');
  assert.match(await oct.innerText(),/0.01/);
  assert.match(await oct.innerText(),/20 sats/);
  await p.locator('#an-sats').press('Space');
  assert.equal(await p.getAttribute('#an-sats','aria-pressed'),'true');
  assert.equal(await alto(0),350000/960000);
  assert.equal(await p.locator('#anios .an-tope').innerText(),'960,000 sats');
  assert.equal(await alto(2),400000/960000);
  assert.equal(await anio.evaluate(e=>e.open),true);
  await oct.focus();
  await cargar(p,{precio:52800});
  assert.ok(await oct.evaluate(e=>e===document.activeElement));
  assert.equal(await anio.evaluate(e=>e.open),true);
  await revisar(p,'#rep-anios');
  await anio.locator('summary').press('Enter');
  await anio.locator('dd').last().waitFor({state:'detached'});
}

async function precios(p){
  // El primer sondeo puede devolver cierres parciales. Esperar al último
  // evita que su respuesta sustituya la serie de 18 días a mitad de la prueba.
  const estado=await p.evaluateHandle(async()=>{
    const {S}=await import(document.querySelector('link[href^="/estado.js"]').href);
    return S;
  });
  try{
    await p.waitForFunction(s=>s.histEstado==='ok' && !s.histPendiente && !s.histError,estado,{timeout:40000});
  }finally{await estado.dispose()}
  const fecha=await p.evaluate(()=>new Date().toISOString().slice(0,10));
  const desde=Date.parse(fecha)-18*864e5;
  const historico=Array.from({length:18},(_,i)=>[new Date(desde+i*864e5).toISOString().slice(0,10),50000])
    .filter((_,i)=>i!==1 && i!==2);
  await cargar(p,{historico,precio:40000,viejo:false,errorPrecio:false});
  const dia=p.locator('#spd-dia');
  assert.equal(await dia.getAttribute('max'),'18');
  assert.equal(await dia.inputValue(),'18');
  assert.equal(await p.textContent('#spd-v'),entero(2500));
  assert.match(await p.getAttribute('#spd-l','aria-label'),/18 días/);
  const r=await dia.boundingBox();
  await dia.click({position:{x:r.width/2,y:r.height/2}});
  assert.equal(await dia.inputValue(),'9');
  // 464 · La cabina viaja con calma: las cifras cambian ya y ella llega después, colgada del cable.
  assert.ok(await p.locator('#spd').evaluate(e=>e.hasAttribute('data-viaja')||document.documentElement.dataset.efectos==='ninguno'));
  assert.equal(await p.textContent('#spd-v'),entero(2000));
  await p.waitForSelector('#spd:not([data-viaja])');
  const rodillo=await p.evaluate(()=>{
    const c=document.getElementById('spd-cabina'),l=document.querySelector('#spd-trazo polyline');
    for(const a of c.getAnimations()){a.pause();a.currentTime=0;} // sin la brisa, que la mece un grado
    const caja=c.getBoundingClientRect(),cable=l.points[6].matrixTransform(l.getScreenCTM());
    for(const a of c.getAnimations())a.play();
    return {x:caja.left+caja.width/2,y:caja.top+caja.height*.106-cable.y,cable:cable.x};
  });
  assert.ok(Math.abs(rodillo.x-(r.x+r.width/2))<1 && Math.abs(rodillo.x-rodillo.cable)<1 && Math.abs(rodillo.y)<1,'El rodillo va sobre el cable: '+JSON.stringify(rodillo));
  await dia.press('Home');
  assert.equal(await p.textContent('#spd-v'),entero(2000));
  assert.equal(await p.textContent('#spd-cuando'),'Hoy +500 sats');
  assert.match(await dia.getAttribute('aria-valuetext'),/500 sats más/);
  await dia.press('ArrowRight');
  assert.match(await dia.getAttribute('aria-valuetext'),/sin cierre/i);
  assert.equal(await p.textContent('#spd-v'),'—');
  assert.equal(await p.locator('#spd-cabina').isVisible(),false);
  assert.equal(await p.locator('#spd-trazo polyline').count(),1);
  assert.match(await p.getAttribute('#spd-l','aria-label'),/2 días sin cierre/);
  await dia.press('ArrowRight');
  await dia.press('ArrowRight');
  assert.equal(await p.textContent('#spd-v'),entero(2000));
  await cargar(p,{precio:48000});
  assert.equal(await dia.inputValue(),'3');
  assert.equal(await p.textContent('#spd-v'),entero(2000));
  assert.ok(await dia.evaluate(e=>e===document.activeElement));
  await revisar(p,'#spd');
  await p.locator('#spd-hoy').press('Enter');
  assert.equal(await dia.inputValue(),'18');
  assert.equal(await p.textContent('#spd-v'),entero(1e8/48000));
  await revisar(p,'#spd');

  const bajo=p.locator('#extremos [data-recibo="3"]');
  assert.equal(await p.locator('#extremos .ext').count(),2);
  assert.match(await bajo.innerText(),/35,000/);
  await revisar(p,'#rep-ext');
  await bajo.press('Enter');
  await p.waitForSelector('#d-comp[open]');
  await cargar(p,{precio:72100});
  await cerrarComprobante(p);
  await p.waitForFunction(()=>document.activeElement.dataset.recibo==='3');
  await revisar(p,'#rep-ext');
  const hasta=Date.parse(fecha)-2*864e5;
  await cargar(p,{viejo:true,precioTs:hasta});
  assert.match(await p.innerText('#spd'),/sin actualizar/i);
  assert.equal(await dia.getAttribute('max'),'16');
  assert.match(await p.getAttribute('#spd-l','aria-label'),/hasta el .*sin actualizar/i);
  assert.match(await dia.getAttribute('aria-valuetext'),/sin actualizar/i);
  assert.doesNotMatch(await p.innerText('#spd'),/hoy/i);
  await dia.press('Home');
  assert.equal(await p.textContent('#spd-cuando'),'Cierre UTC');
  await dia.press('End');
  assert.equal(await p.locator('#lienzo .g-pulso').count(),0);
  assert.match(await p.textContent('#g-lectura .sr'),/BTC \$50,000 al cierre/);
  assert.doesNotMatch(await p.textContent('#g-lectura'),/hoy/i);
  await p.click('#g-ampliar');
  await p.waitForSelector('#d-grafico[open]');
  assert.equal(await p.locator('#dg-lienzo .g-pulso').count(),0);
  assert.match(await p.textContent('#dg-lectura'),/50,000/);
  await p.keyboard.press('Escape');
  await p.waitForSelector('#d-grafico',{state:'hidden'});
  if(await p.locator('#vistas [data-vista="valor"]').isVisible()){
    await p.click('#vistas [data-vista="valor"]');
    await p.waitForSelector('#valor');
    assert.match(await p.textContent('#v-lectura'),/Al cierre/);
    assert.doesNotMatch(await p.textContent('#v-lectura'),/hoy/i);
    await p.click('#vistas [data-vista="precio"]');
    await p.waitForSelector('#lienzo');
  }
  const recientes=libro.map(c=>({...c,fecha}));
  await cargar(p,{compras:recientes});
  assert.ok(await p.locator('#vistas [data-vista="valor"]').isHidden(),'evitar una vista sin ningún cierre desde la primera compra');
  await cargar(p,{compras:libro});
  assert.match(await p.innerText('#rep-ext'),/sin actualizar/i);
  await cargar(p,{precio:null,viejo:false});
  assert.equal(await p.isVisible('#spd'),false);
  assert.equal(await p.isVisible('#pm-hoy-t'),false);
  assert.equal(await p.locator('#extremos .ext').count(),2);
  const iguales=libro.map(r=>({...r,precio:50000}));
  await cargar(p,{compras:iguales,precio:50000});
  assert.equal(await p.locator('#extremos .ext').count(),1);
  assert.match(await p.innerText('#rep-ext'),/mismo precio/i);
  await revisar(p,'#rep-ext');
  await cargar(p,{compras:libro,precio:48000,historico:historico.slice(0,10)});
  assert.equal(await p.isVisible('#spd'),false);
}

async function resultado(p) {
  const t=p.locator('#rep-ganancia');
  const ver=async()=>{
    await revisar(p,'#rep-ganancia');
    assert.ok(await t.evaluate(e=>[...e.querySelectorAll('dd')].every(v=>{
      const r=v.getBoundingClientRect(),c=e.getBoundingClientRect();
      return r.width>0&&r.left>=c.left&&r.right<=c.right&&v.scrollWidth<=v.clientWidth+1;
    })));
  };
  const f=await cargar(p,{compras:libro,precio:40000});
  await comprobarToque(p,['.gan-ayuda summary']);
  assert.equal(await p.textContent('#t-ganancia'),'Resultado');
  assert.equal(await p.textContent('#gan-tipo'),'Pérdida total');
  assert.equal(await p.textContent('#gan-total'),usdSigno(f.total));
  assert.equal(await p.textContent('#gan-real'),usdSigno(f.realizada));
  assert.equal(await p.textContent('#gan-noreal'),usdSigno(f.gan));
  assert.equal(await p.textContent('#gan-inv'),usd(f.inv));
  assert.equal(await p.textContent('#gan-valor'),usd(f.gan+f.inv));
  // 515 · El lago: la marca es el costo y el agua queda a la altura del cambio de valor.
  const lago=()=>p.locator('#gan-escena').evaluate(e=>({lado:e.dataset.lado,seco:e.hasAttribute('data-seco'),nivel:+e.style.getPropertyValue('--nivel'),
    regla:[...e.querySelectorAll('.gan-poste b')].map(b=>b.textContent)}));
  const nivel=(gan,inv)=>{const {regla,nivel}=nivelDelLago({gan,inv});return [regla,+nivel.toFixed(4)];};
  let l=await lago();
  assert.deepEqual([l.lado,l.seco,l.nivel],['baja',false,nivel(f.gan,f.inv)[1]]);
  assert.ok(l.nivel<0 && l.regla[0]===`+${nivel(f.gan,f.inv)[0]}%` && l.regla[3]===`−${nivel(f.gan,f.inv)[0]}%`,JSON.stringify(l));
  // Con el agua quieta en su sitio, la marca queda por encima del nivel, y al revés cuando vale más.
  const alturas=()=>p.evaluate(async()=>{
    const e=document.querySelector('#gan-escena');
    e.scrollIntoView({block:'center'});
    for(let k=0;k<80 && !e.dataset.llego;k++)await new Promise(r=>setTimeout(r,50));
    await Promise.allSettled([...e.querySelectorAll('.gan-marea')].flatMap(x=>x.getAnimations()).map(a=>a.finished));
    const r=e.querySelector('.gan-lago').getBoundingClientRect();
    return (e.querySelector('.gan-marea').getBoundingClientRect().top-r.top)/r.height;
  });
  const baja=await alturas();
  assert.ok(Math.abs(baja-(.52-.25*l.nivel))<.01,`el agua, a la altura del valor: ${baja}`);
  await ver();
  await t.locator('summary').press('Enter');
  await cargar(p,{precio:110000,viejo:true});
  assert.equal(await p.textContent('#gan-tipo'),'Ganancia total');
  assert.match(await t.innerText(),/sin actualizar/i);
  assert.ok(await t.locator('details').evaluate(e=>e.open));
  assert.match(await t.innerText(),/promedio ponderado/);
  l=await lago();
  assert.ok(l.lado==='sube' && l.nivel>0 && l.nivel<=1 && await alturas()<.52,JSON.stringify(l));
  await ver();
  await cargar(p,{precio:null,viejo:false});
  assert.equal(await p.textContent('#gan-valor'),'—');
  assert.equal(await p.textContent('#gan-noreal'),'—');
  assert.equal(await p.textContent('#gan-total'),'—');
  assert.equal(await p.textContent('#gan-real'),usdSigno(f.realizada));
  l=await lago();
  assert.deepEqual([l.lado,l.seco,l.regla.join('')],['',true,'']);
  assert.ok(await t.locator('.gan-barca').isHidden(),'sin precio, la barca no dice ninguna altura');
  await ver();
  const simples=[1,2,3].map(i=>compra(i,'2026-05-0'+i,10,10000));
  await cargar(p,{compras:simples.concat(compra(4,'2026-05-04',10,10000,'venta')),precio:100000});
  assert.equal(await p.textContent('#gan-total'),'$0.00');
  l=await lago();
  assert.deepEqual([l.lado,l.nivel],['',0]);
  await ver();
  const largo=await cargar(p,{compras:libro,precio:240000000});
  // Forzar también la relectura en los equipos que terminan en menos de un minuto.
  await p.evaluate(async()=>{
    const datos=await import(document.querySelector('link[href^="/datos.js"]').href);
    await datos.actualizarSuave();
    await datos.consultarPrecio();
  });
  assert.equal(await p.textContent('#gan-total'),usdSigno(largo.total));
  await ver();
  await t.locator('summary').press('Enter');
  await cargar(p,{compras:simples,precio:43000});
  assert.ok(await t.isHidden());
  await cargar(p,{compras:libro,precio:48000});
}

async function movimientos(p,lector) {
  const fecha='2026-12-12';
  const traslado={id:21,sentido:'entre_wallets',wallet_id:0,wallet_destino_id:2,sats:100000,comision:302,comision_id:17,fecha,creado:7};
  const gasto={...compra(17,fecha,.12,302,'venta'),nota:'Comisión de red',creado:6};
  const venta={...compra(18,fecha,.12,302,'venta'),nota:'Comisión de red',creado:5};
  const nota={...compra(19,fecha,1,2000),nota:'<b>Una nota</b>'};
  await cargar(p,{compras:[...libro,gasto,venta,nota],traslados:[traslado],wallets:[{id:2,nombre:'Caja <b>nueva</b>'}]});
  await p.click('#pestanas [data-pestana="movimientos"]');
  const primerMes=p.locator('#lista details[data-balance="2026-12"]');
  const titulo=primerMes.locator('summary');
  assert.match(await titulo.innerText(),/303,396 sats/);
  assert.deepEqual(await titulo.locator('h3 small .nw').evaluateAll(a=>a.map(e=>e.getClientRects().length)),[1,1,1]);
  await titulo.press('Enter');
  assert.match(await primerMes.innerText(),/304,000 sats/);
  assert.match(await primerMes.innerText(),/604 sats/);
  assert.match(await primerMes.innerText(),/302 sats/);
  assert.match(await primerMes.innerText(),/100,000 sats/);
  await cargar(p,{precio:45000});
  assert.ok(await titulo.evaluate(e=>e===document.activeElement&&e.parentElement.open));
  const comision=p.locator('#lista .fila[data-id="17"]');
  const ordinaria=p.locator('#lista .fila[data-id="18"]');
  assert.equal(await p.locator('#lista [data-comision]').count(),1);
  assert.match(await comision.innerText(),/Comisión de red/);
  assert.match(await ordinaria.innerText(),/Venta o gasto/);
  assert.match(await p.innerText('#lista'),/<b>Una nota<\/b>/);
  assert.match(await p.innerText('#lista'),/Caja <b>nueva<\/b>/);
  await revisar(p,'#compras');
  await comision.press('Enter');
  await p.waitForSelector('#d-comp[open]');
  assert.equal(await p.textContent('#cp-t'),'Comisión de red');
  assert.doesNotMatch(await p.innerText('#cp-datos'),/Recibiste|Se recibió/);
  assert.equal(await p.isVisible('#cp-editar'),!lector);
  await p.click('#cp-vinculo');
  assert.equal(await p.textContent('#cp-t'),'Traslado');
  assert.match(await p.innerText('#cp-datos'),/100,000 sats/);
  await p.locator('#cp-vinculo').press('Enter');
  assert.equal(await p.textContent('#cp-t'),'Comisión de red');
  await revisar(p,'#d-comp');
  await cerrarComprobante(p);
  await p.waitForFunction(()=>document.activeElement.dataset.id==='17');
  await ordinaria.press('Enter');
  await p.waitForSelector('#d-comp[open]');
  assert.match(await p.textContent('#cp-t'),/^Venta o gasto n.º /);
  assert.equal(await p.isVisible('#cp-vinculo'),false);
  await cerrarComprobante(p);
  await p.fill('#l-buscar','Una nota');
  await p.waitForFunction(()=>document.querySelectorAll('#lista .fila').length===1);
  assert.match(await primerMes.innerText(),/Cambio del filtro/);
  assert.match(await primerMes.innerText(),/2,000 sats/);
  assert.doesNotMatch(await primerMes.innerText(),/Saldo del libro|Saldo al cierre/);
  await revisar(p,'#compras');
  await p.click('#l-limpiar');
  assert.equal(await p.isVisible('#l-tabla'),p.viewportSize().width>=1100);
  if (p.viewportSize().width<1100) return;
  await p.click('#l-tabla');
  assert.match(await p.innerText('#dt tbody tr:nth-child(2) td:first-of-type'),/Comisión de red/);
  const resultado=p.locator('#dt tbody tr td:nth-child(6)');
  assert.equal(await resultado.first().textContent(),'','Un traslado no realiza un resultado');
  assert.match(await resultado.nth(1).textContent(),/\$/,'Comisión expresada en dólares');
  assert.match(await resultado.nth(2).textContent(),/\$/,'Salida expresada en dólares');
  assert.match(await resultado.nth(3).textContent(),/%$/,'Cambio del precio desde la compra');
  await p.keyboard.press('Escape');
}

const browser=await chromium.launch(),s=await servidor('portafolio');
try {
  for(const width of [390,1360,320]){
    const {p,abrir,cerrar}=await pagina(browser,s.url,{diaReal:true,width,height:width===320?665:914,muestra:true,
      tema:width===320?'claro':'oscuro',dia:'2026-12-13',lector:width===320,
      efectos:width===390?'todos':'ninguno',config:width===320?{letra:'muy-grande'}:{}});
    p.setDefaultTimeout(23000);
    try{
      await abrir();
      await p.evaluate(axe.source);
      const datos=await cargar(p,{compras:libro,traslados:[],precio:48000});
      if(width===390){
        await entradaEstable(p,'#sem-ant');
      }
      await p.click('#pestanas [data-pestana="graficos"]');
      await p.click('#pu-anios'); // 503 · los años se abren desde su puerta
      if(width===390)await entradaEstable(p,'#an-sats');
      await anual(p);
      await precios(p);
      await resultado(p);
      await p.click('#pestanas [data-pestana="resumen"]');
      await movimientos(p,width===320);
      console.log('OK · lectura del libro',width,entero(libro.length),usd(datos.inv),usdSigno(datos.total));
    }finally{await cerrar()}
  }
}finally{await browser.close();s.parar()}

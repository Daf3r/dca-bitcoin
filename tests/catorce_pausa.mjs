import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';
const b=await chromium.launch(), dia='2026-12-14';
const s=await servidor('portafolio');
try{
  const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width:390,muestra:true,dia,hora:12,tema:'oscuro'});
  await p.clock.setFixedTime(new Date(dia+'T18:00:00Z'));
  await abrir();
  await p.locator('#balance-mes').scrollIntoViewIfNeeded();
  assert.equal(await p.locator('#bp-sello svg').count(),0,'el presupuesto plegado no prepara el oso');
  await p.click('#bm-abrir');
  const agenda=()=>p.locator('#bp-pueblo time').evaluateAll(dias=>dias.map(t=>[
    t.dateTime,t.closest('li').classList.contains('bp-luna'),
  ]));
  const numero=await p.textContent('#t-cantidad');
  await p.click('#bp-abrir');
  const diaSemana=p.locator('#bp-dia'),semanal=p.locator('#bp-semanal');
  await semanal.fill('50');
  await diaSemana.selectOption('1');
  await p.fill('#bp-extras','100');
  assert.match(await p.innerText('#bp-prevision'),/\$300\.00/);
  assert.deepEqual(await agenda(),['07','14','21','28'].map(d=>['2026-12-'+d,false]));
  assert.match(await p.textContent('#bp-cuando'),/Lunes/);
  await p.check('#bp-pausar');
  await p.fill('#bp-desde','2026-12-21');
  await p.fill('#bp-hasta','2026-12-14');
  await p.click('#bp-guardar');
  assert.ok(await p.locator('#bp-editor').isVisible());
  await p.fill('#bp-desde','2026-12-14');
  await p.fill('#bp-hasta','2026-12-21');
  assert.match(await p.innerText('#bp-prevision'),/\$200\.00/);
  assert.deepEqual(await agenda(),[['2026-12-07',false],['2026-12-14',true],['2026-12-21',true],['2026-12-28',false]]);
  assert.equal(await p.getAttribute('#bp-sello','data-pose'),'duerme');
  assert.match(await p.textContent('#bp-cuando'),/2 en pausa/);
  await p.locator('#bp-editor').scrollIntoViewIfNeeded();
  assert.equal(await p.evaluate(()=>document.querySelector('#bp-desde').offsetTop===document.querySelector('#bp-hasta').offsetTop),true);
  assert.ok(await p.locator('#bp-guardar').evaluate(e=>e.getBoundingClientRect().height>=48));
  assert.ok(await p.locator('#bp-editor').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await foto('287-editor');
  await p.click('#bp-guardar');
  await p.waitForSelector('#bp-editor',{state:'hidden'});
  await p.waitForSelector('#toca[data-estado=pausa]');
  assert.doesNotMatch(await p.innerText('#caida-txt'),/reponer/);
  assert.ok(await p.locator('#caida-ejemplo').isHidden());
  assert.equal(await p.textContent('#caida-ejemplo'),'');
  assert.match(await p.innerText('#bp-total'),/\$200\.00/);
  assert.equal(await p.locator('#bp-avance .bp-luna').count(),2);
  assert.equal(await p.locator('#bp-editor #bp-pueblo').count(),0);
  assert.match(await p.innerText('#bp-saldo'),/disponible|exceso/i);
  assert.equal(await p.textContent('#t-cantidad'),numero);
  assert.equal(await p.evaluate(()=>document.activeElement.id),'bp-abrir');
  await foto('287-guardado');
  await p.click('#bm-antes');
  assert.ok(await p.locator('#bp-plan').isHidden());
  await p.click('#bm-despues');
  // La cuenta puede llegar después de la primera tarjeta, entre dos
  // turnos de apertura. El precio fijo no va a provocar otro repintado.
  await p.addInitScript(()=>{
    const original=globalThis.scheduler.yield.bind(globalThis.scheduler);
    globalThis.scheduler.yield=()=>{
      if(!globalThis.reanudarTarjetas&&document.querySelector('#sk-cards')?.hidden){
        return new Promise(fin=>{globalThis.reanudarTarjetas=fin;});
      }
      return original();
    };
  });
  let entregar;
  const espera=new Promise(fin=>{entregar=fin;});
  await p.route('**/api/yo',async r=>{await espera;await r.continue();},{times:1});
  try{
    await p.reload({waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>!!globalThis.reanudarTarjetas,null,{timeout:30000});
    assert.ok(await p.locator('#toca').isHidden());
    entregar();
    await p.waitForSelector('#cuenta-btn');
    await p.evaluate(()=>globalThis.reanudarTarjetas());
    await p.waitForSelector('#balance-mes');
    assert.equal(await p.getAttribute('#toca','data-estado'),'pausa','la primera tarjeta incorpora el plan tardío');
  } finally {entregar();}
  await p.waitForSelector('#toca[data-estado=pausa]');
  await p.locator('#balance-mes').scrollIntoViewIfNeeded();
  await p.click('#bm-abrir');
  await p.click('#bp-abrir');
  assert.equal(await semanal.inputValue(),'50.00');
  const revision=await p.evaluate(async()=>{
    const {plan}=await (await fetch('/api/yo',{headers:{'X-Libro':'1'}})).json();
    const cambio=await fetch('/api/plan',{method:'PUT',headers:{'Content-Type':'application/json','X-Libro':'1'},
      body:JSON.stringify({revision:plan.revision,plan:{...plan.plan,semanal:7000}})});
    return cambio.status;
  });
  assert.equal(revision,200);
  await p.click('#bp-guardar');
  await p.waitForSelector('#bp-cargar');
  assert.equal(await p.evaluate(()=>document.activeElement.id),'bp-revision');
  assert.match(await p.textContent('#bp-guardado'),/70\.00.*14 dic 2026.*21 dic 2026/);
  assert.match(await p.textContent('#bp-borrador'),/50\.00.*14 dic 2026.*21 dic 2026/);
  assert.equal(await semanal.inputValue(),'50.00');
  await p.click('#bp-cargar');
  await p.waitForFunction(()=>document.getElementById('bp-semanal').value==='70.00');
  await p.setViewportSize({width:320,height:680});
  await p.evaluate(()=>{document.documentElement.dataset.letra='muy-grande';});
  await p.locator('#bp-fechas').scrollIntoViewIfNeeded();
  assert.ok(await p.locator('#bp-editor').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await foto('287-grande');
  await p.uncheck('#bp-pausar');
  await p.click('#bp-guardar');
  await p.waitForSelector('#bp-editor',{state:'hidden'});
  assert.equal(await p.locator('#toca[data-estado=pausa]').count(),0);
  assert.equal(await p.textContent('#t-cantidad'),numero);
  // Un borrado que compite con otro equipo requiere revisar la versión nueva.
  const planActual=()=>p.evaluate(async()=>(await (await fetch('/api/yo',{headers:{'X-Libro':'1'}})).json()).plan);
  const otro=async semanal=>{
    const {revision,plan}=await planActual();
    const codigo=await p.evaluate(async cuerpo=>(await fetch('/api/plan',{
      method:'PUT',headers:{'Content-Type':'application/json','X-Libro':'1'},body:JSON.stringify(cuerpo),
    })).status,{revision,plan:semanal===null?null:{...plan,semanal,dia:3,extras:1750}});
    assert.equal(codigo,200);
  };
  await p.click('#bp-abrir');
  await p.click('#bp-borrar');
  assert.equal(await p.locator('#bp-guardar').isHidden(),true);
  await semanal.press('Enter');
  assert.equal(await p.locator('#bp-pregunta').isVisible(),true);
  await otro(8000);
  await p.click('#bp-confirmar');
  await p.waitForSelector('#bp-revision');
  assert.equal(await p.locator('#bp-pregunta').isVisible(),false);
  assert.match(await p.textContent('#bp-guardado'),/\$80\.00.*Miércoles.*17\.50/);
  assert.match(await p.textContent('#bp-borrador'),/\$70\.00.*Lunes.*100\.00/);
  assert.ok(await p.locator('#bp-revision').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await semanal.fill('68.32');
  await semanal.press('Enter');
  assert.match(await p.textContent('#bp-borrador'),/68\.32/);
  assert.equal((await planActual()).plan.semanal,8000,'Intro no reemplaza nada');
  await otro(9100);
  await p.click('#bp-sustituir');
  await p.waitForFunction(()=>document.getElementById('bp-guardado').textContent.includes('91.00'));
  assert.equal(await semanal.inputValue(),'68.32','si vuelve a cambiar, el borrador sobrevive');
  assert.equal((await planActual()).plan.semanal,9100);
  await p.click('#bp-sustituir');
  await p.waitForSelector('#bp-editor',{state:'hidden'});
  assert.equal((await planActual()).plan.semanal,6832);
  // La comparación puede quedarse sin red. El reintento solo vuelve a leer.
  await p.click('#bp-abrir');
  await otro(null);
  await p.route('**/api/yo',r=>r.fulfill({status:503,json:{error:'Reintenta más tarde.'}}),{times:1});
  await p.click('#bp-guardar');
  await p.waitForSelector('#bp-reintentar');
  assert.equal(await semanal.inputValue(),'68.32');
  await p.click('#bp-reintentar');
  await p.waitForSelector('#bp-revision');
  assert.equal(await p.innerText('#bp-guardado'),'Sin presupuesto');
  assert.equal((await planActual()).plan,null);
  await p.click('#bp-sustituir');
  await p.waitForSelector('#bp-editor',{state:'hidden'});
  assert.equal((await planActual()).plan.semanal,6832);
  await p.click('#bp-abrir');
  await p.click('#bp-borrar');
  await p.click('#bp-confirmar');
  await p.waitForSelector('#bp-editor',{state:'hidden'});
  assert.equal(await p.evaluate(async()=>(await (await fetch('/api/yo',{headers:{'X-Libro':'1'}})).json()).plan.plan),null);
  await cerrar();
  console.log('287, 293, 422 y 423 · agenda, pausas, dos conflictos, reintento, reanudación y borrado');
}finally{s.parar();await b.close();}

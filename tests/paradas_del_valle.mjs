// 258–262 · Pruebas de la ruta personal con movimientos solo en memoria.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {pagina,servidor} from './segunda_base.mjs';

const habitual = Array.from({length:9},(_,i)=>({
  id:i+1,fecha:new Date(Date.UTC(2026,9,17+i*7)).toISOString().slice(0,10),
  monto:50,sats:76923,precio:65000,tipo:'compra',creado:i+100,destino:'exchange',
}));
const apertura={...habitual[0],id:10,fecha:'2026-10-05',sats:2280000,monto:1140,precio:50000,extra:true};
const libro=[apertura,...habitual];

async function mostrar(p,datos) {
  return p.evaluate(async datos=>{
    const modulo=n=>import(document.querySelector('link[href^="/'+n+'.js"]').href);
    const estado=await modulo('estado'),{pintar}=await modulo('pintar');
    Object.assign(estado.S,{precioTs:Date.now(),fuente:'Coinbase'},datos);
    pintar({montana:true});
    return {sats:estado.R.sats,paradas:estado.rutaCercana().paradas};
  },datos);
}

async function revisar(p,selector='#d-ruta') {
  const errores=await p.locator(selector).evaluate(async e=>{
    const {violations}=await axe.run(e,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
    const anchos=[document.documentElement,e,...e.querySelectorAll('#ru-contenido,#ru-ajustes,#ru-plan,#ru-estimacion')];
    return {infracciones:violations.map(r=>[r.id,r.nodes.map(n=>n.target)]),
      desbordes:anchos.filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>n.id||n.nodeName)};
  });
  assert.deepEqual(errores,{infracciones:[],desbordes:[]});
}

const simular=async(p,lector)=>{
  const boton=p.locator('#t-ruta');
  const importe=p.locator('#ru-aporte'), extra=p.locator('#ru-extra');
  const abrir=()=>boton.press('Enter');
  const valor=async()=>Promise.all(['aporte','unidad','cada','extra'].map(id=>p.inputValue('#ru-'+id)));
  await abrir();
  await p.selectOption('#ru-destino','3500000');
  await p.locator('#ru-probar').press('Enter');
  assert.deepEqual(await valor(),['50','usd','semana','']);
  await p.locator('#ru-doble').press('Enter');
  assert.equal(await extra.inputValue(),'100');
  assert.equal(await p.getAttribute('#ru-doble','aria-pressed'),'true');
  assert.match(await p.innerText('#ru-razon'),/5 aportes/);
  assert.match(await p.innerText('#ru-supuesto'),/no se guarda/i);
  await revisar(p);
  await extra.fill('500');
  assert.match(await p.innerText('#ru-llegada'),/hoy/i);
  await extra.fill('2.011');
  assert.equal(await p.innerText('#ru-llegada'),'Revisa la extra');
  await extra.fill('-15');
  assert.equal(await p.innerText('#ru-llegada'),'Revisa la extra');
  await p.click('#ru-sin-extra');
  assert.equal(await extra.inputValue(),'');
  assert.match(await p.innerText('#ru-razon'),/7 aportes/);
  await p.click('#ru-igual');
  await p.selectOption('#ru-unidad','sats');
  assert.deepEqual(await valor(),['','sats','semana','']);
  await importe.fill('45000');
  await extra.fill('21500');
  await p.selectOption('#ru-cada','dos-semanas');
  assert.match(await p.innerText('#ru-razon'),/12 aportes/);
  await mostrar(p,{precio:null});
  assert.match(await p.innerText('#ru-razon'),/12 aportes/);
  await p.selectOption('#ru-unidad','usd');
  assert.equal(await p.innerText('#ru-llegada'),'Dólares sin cotización');
  await mostrar(p,{precio:60000,viejo:true});
  await importe.fill('50');
  await extra.fill('100');
  assert.match(await p.innerText('#ru-precio'),/sin actualizar/);
  assert.match(await p.innerText('#ru-supuesto'),/sin actualizar/);
  assert.equal(await p.isVisible('#ru-carta'),!lector);
  await revisar(p);
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>document.querySelector('#ru-extra').value==='');
  assert.equal(await importe.inputValue(),'');
  await mostrar(p,{precio:65000,viejo:false});
  await abrir();
  await p.click('#ru-probar');
  assert.deepEqual(await valor(),['50','usd','semana','']);
  await p.keyboard.press('Escape');
};

const browser=await chromium.launch(),s=await servidor('portafolio');
try{
  for(const [width,height,lector] of [[390,844,false],[320,685,true],[1360,898,false]]){
    const {p,abrir,cerrar}=await pagina(browser,s.url,{width,height,lector,muestra:true,
      tema:lector?'claro':'oscuro',dia:'2026-12-13',efectos:lector?'ninguno':'todos',config:lector?{letra:'muy-grande'}:{}});
    p.setDefaultTimeout(18000);
    try {
      await p.clock.setFixedTime(new Date('2026-12-13T18:00:00Z'));
      await abrir();
      await p.evaluate(axe.source);
      const peticiones=[];
      p.on('request',r=>{if (r.method()!=='GET')peticiones.push(r.method())});
      const {sats}=await mostrar(p,{compras:libro,traslados:[],precio:65000,viejo:false,errorPrecio:false});
      assert.equal(sats,2972307);
      await simular(p,lector);
      assert.deepEqual(peticiones,[],'La prueba de aportes no escribe en el servidor');
      const final=await p.evaluate(async()=>{
        const {R,S}=await import(document.querySelector('link[href^="/estado.js"]').href);
        return [R.sats,S.compras,Object.keys(localStorage).filter(k=>/ru-extra|ru-aporte/.test(k))];
      });
      assert.deepEqual(final,[sats,libro,[]]);
      console.log('OK · mapa y simulación',width,lector?'lectura':'administración');
    }finally{await cerrar()}
  }
}finally{await browser.close();s.parar()}

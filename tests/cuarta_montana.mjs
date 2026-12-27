import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { escalaMontana, altitud, satsEnAltitud } from '../app/static/lib.js';
import { pagina, servidor } from './segunda_base.mjs';

for (const n of [1, 99000, 100000, 1000000]) {
  const esc = escalaMontana(n);
  let anterior = -1;
  for (const s of [0,1,10,100,500,5000,9999,10000,10001,48000,99999,100000]) {
    const a = altitud(s,esc);
    assert.ok(a>anterior);
    assert.ok(Math.abs(s-satsEnAltitud(a,esc))<.0001);
    anterior = a;
  }
}
const browser = await chromium.launch({args:['--enable-unsafe-swiftshader']});
const srv = await servidor('anio');
try {
  for (const efectos of ['todos','ninguno']) {
    const {p,abrir,cerrar,foto} = await pagina(browser,srv.url,{width:390,height:844,efectos});
    await abrir();
    const pintar = (s,desde=null)=>p.evaluate(async ([s,desde])=>{
      const mod = async nombre => import(document.querySelector('link[href*="/'+nombre+'.js"]').href);
      const {S}=await mod('estado'), pi=await mod('pintar');
      S.compras=s?[{tipo:'compra',fecha:'2026-01-03',id:1,sats:s,monto:s/1000,precio:100000}]:[];
      pi.pintar({montana:true,desde,festejo:desde?{antes:desde,delta:s-desde}:null});
      return document.querySelector('#m-yo').getAttribute('transform');
    },[s,desde]);
    const posiciones=[];
    for (const n of [0,1,1200,9999,10000,0]) {
      posiciones.push(await pintar(n));
      assert.equal(await p.locator('#m-refugio-bajo.abierto').count(),n>=10000 ? 1 : 0);
      if (n===9999) await foto('111-tramo');
    }
    // De 9,999 a 10,000 hay un sat: es el mismo punto del sendero. Antes cambiaba porque «Faltan …» crecía arriba y movía la montaña (695).
    // Lo que importa: los cuatro primeros son sitios distintos y cada uno más arriba, y con 10,000 no baja.
    assert.equal(new Set(posiciones.slice(0,4)).size,4,JSON.stringify(posiciones));
    const alturas=posiciones.slice(0,5).map(t=>Number(t.match(/translate\([-\d.]+[ ,]+([-\d.]+)/)[1]));
    assert.ok(alturas.every((y,i)=>!i || y<=alturas[i-1]) && alturas[3]<alturas[0],JSON.stringify(posiciones));
    assert.equal(posiciones[0],posiciones[5]);
    for (const n of [1e5,1e6,1e7,1e8]) {
      await pintar(n-1);
      await pintar(n,n-1);
      const flag=p.locator('.campo[data-m="'+n+'"] .insignia');
      assert.equal(await flag.evaluate(e=>e.getAnimations().length),efectos==='todos'?1:0);
      await p.waitForFunction(()=>!document.querySelector('#m-yo.anda'));
      assert.equal(await flag.evaluate(e=>getComputedStyle(e).opacity),'1');
      assert.ok(await flag.evaluate(e=>e.getBBox().width>13 && e.getBBox().height>16));
      assert.equal(await p.locator('.campo.es-cima').getAttribute('data-m'),String(n*10));
      if (n===1e5) await foto('112-cima');
    }
    await cerrar();
    console.log('111 y 112 · Primer tramo y cuatro cambios de escala',efectos);
  }
  const {p,abrir,cerrar}=await pagina(browser,srv.url,{width:430,height:873,efectos:'todos'});
  await p.addInitScript(()=>{Object.defineProperty(navigator,'deviceMemory',{get:()=>8});Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});});
  let seguir;
  const espera=new Promise(resolve=>{seguir=resolve;});
  await p.route('**/pixi-valle.js*',async r=>{await espera;await r.continue();});
  await abrir('/?motor=pixi');
  assert.equal(await p.locator('canvas.sierra-gl').count(),0);
  await p.setViewportSize({width:873,height:430});
  await p.waitForTimeout(480);
  const anclas=()=>p.evaluate(()=>[...document.querySelectorAll('#m-campos .campo,#m-yo,#m-osos,#m-hecho')].map(e=>[e.getAttribute('transform'),e.getAttribute('d'),e.querySelectorAll('path').length]));
  await p.waitForFunction(()=>!document.querySelector('#m-yo.anda'));
  const svg=await anclas();
  seguir();
  await p.waitForSelector('#montana[data-motor=pixi] .sierra-gl',{timeout:30000});
  assert.deepEqual(await anclas(),svg);
  await p.setViewportSize({width:430,height:873});
  await p.waitForFunction(()=>document.querySelector('.sierra-gl')?.clientWidth===430);
  await p.waitForTimeout(500);
  const pixi=await anclas();
  await p.evaluate(()=>document.querySelector('.sierra-gl').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await p.waitForSelector('.sierra-gl',{state:'detached'});
  assert.equal(await p.locator('#montana[data-motor]').count(),0);
  assert.deepEqual(await anclas(),pixi);
  assert.ok(await p.isVisible('#montana .via-ferrea'));
  await cerrar();
  console.log('125 · Rotación durante la carga de Pixi y pérdida real del contexto WebGL de prueba.');
} finally { srv.parar(); await browser.close(); }

import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

// Se retienen a propósito los lienzos del ensayo para comprobar que en
// Safari tampoco haga falta esperar al recolector para soltar los píxeles.
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']});
const srv=await servidor('portafolio');
try {
  const {p,abrir,cerrar}=await pagina(b,srv.url,{muestra:true,efectos:'todos',width:430,hora:9,dia:'2026-12-12'});
  p.setDefaultTimeout(35000);
  await p.addInitScript(()=>{
    const contexto=HTMLCanvasElement.prototype.getContext;
    window.laminas=new Set();
    HTMLCanvasElement.prototype.getContext=function(tipo,cfg,...mas){
      if(tipo==='2d' && cfg?.willReadFrequently && new Error().stack.includes('/sierra.js')) laminas.add(this);
      return contexto.call(this,tipo,cfg,...mas);
    };
  });
  await abrir('/?motor=pixi');
  const selector='#montana[data-motor="pixi"] .sierra-gl';
  await p.waitForSelector(selector);
  const inicial=await p.evaluate(()=>{window.primero=document.querySelector('.sierra-gl');return laminas.size;});
  assert.ok(inicial>=6);
  for(let i=0;i<6;i++) {
    await p.evaluate(()=>document.querySelector('#m-pueblo').click());
    await p.waitForSelector('#d-pueblo[open]');
    assert.equal(await p.locator('#montana[data-en-pueblo]').count(),1);
    await p.evaluate(()=>document.querySelector('#pu-cerrar').click());
    await p.waitForFunction(()=>!document.querySelector('#montana[data-en-pueblo]'));
    await p.waitForFunction(()=>!document.querySelector('#pu-paisaje > *')); // se vacía cuando la ventana termina de irse (642)
  }
  assert.deepEqual(await p.evaluate(()=>[document.querySelector('.sierra-gl')===primero,laminas.size]),[true,inicial]);
  for(let i=0;i<3;i++){
    await p.evaluate(()=>window.libroEfectos.fijar('esenciales'));
    await p.waitForSelector('.sierra-gl',{state:'detached'});
    assert.equal(await p.evaluate(()=>[...laminas].filter(c=>c.width*c.height>0).length),0);
    await p.evaluate(()=>window.libroEfectos.fijar('todos'));
    await p.waitForSelector(selector);
    assert.equal(await p.locator('.sierra-gl').count(),1);
  }
  await cerrar();
  console.log('307 · 6 regresos a la sierra y 3 cambios de motor, sin duplicar ni retener lienzos');
} finally {await b.close();srv.parar();}

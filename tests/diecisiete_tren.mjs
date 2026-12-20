// 376 · El arco se mide desde la vía. Comprobar también el relevo de la
// textura con PIXI=1 en una máquina con WebGL2 o SwiftShader.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { CRUCE, horarioTren, viajeTren } from '../app/static/sierra.js';
import { pagina, servidor } from './segunda_base.mjs';

const cerca = (a,b,tol=.00001) => assert.ok(Math.abs(a-b)<tol, `${a} no coincide con ${b} (tolerancia ${tol})`);
for (const trazado of [{tunel:23,k:.5},{tunel:346.83,k:1.13},{tunel:812,k:1.6}]) {
  const {duracion} = horarioTren(trazado);
  const ciclo = viajeTren(trazado,0);
  let x = ciclo.mover(51);
  cerca(x,-160*trazado.k);
  for (let i=1;i<100;i++) {
    const nuevo = ciclo.mover(51+duracion*i/100);
    cerca(nuevo-x, i<=60 ? .01*duracion*30*trazado.k : 0);
    x = nuevo;
  }
  cerca(x,trazado.tunel+18*trazado.k);
  ciclo.salida();
  cerca(ciclo.mover(51+duracion*.991),-160*trazado.k);
  ciclo.mover(53);
  const antes=ciclo.fase();
  ciclo.salida();
  ciclo.mover(53);
  cerca(ciclo.fase(),antes);
  ciclo.mover(61,false,true);
  cerca(ciclo.fase(),antes);
  ciclo.mover(62,true);
  ciclo.mover(64,false);
  cerca(ciclo.fase(),CRUCE+.001/duracion);
}

const gl=Boolean(process.env.PIXI);
const b=await chromium.launch(gl?{args:['--enable-unsafe-swiftshader']}:{});
const s=await servidor('portafolio');
try {
  const {p,abrir,cerrar}=await pagina(b,s.url,{width:1440,height:920,hora:15,dia:'2026-12-14',muestra:true});
  p.setDefaultTimeout(gl?65000:35000);
  if (gl) {
    // Fijar la hora de los fotogramas sin tocar los cálculos del viaje.
    await p.route(/\/motor\.js\?v=/,async r=>{
      const response=await r.fetch(), js=await response.text();
      const body=js.replaceAll('motor.escena.mover(reloj,','motor.escena.mover(window.__hora ?? 0,');
      assert.notEqual(body,js);
      await r.fulfill({response,body});
    });
    await p.route(/\/sierra\.js\?v=/,async r=>{
      const response=await r.fetch(), js=await response.text(), antes='if (tren.visible && vagones.frame.width';
      assert.ok(js.includes(antes));
      await r.fulfill({response,body:js.replace(antes,
        'window.__via={tren,vagones,humo,t,tunel,k,via,W,fase:viaje.fase()};'+antes)});
    });
  }
  await abrir('/?motor='+(gl?'pixi':'svg'));
  await p.waitForSelector('#m-yo.anda',{state:'detached'});
  await p.waitForSelector('.via-convoy',{state:'attached'});
  const faseSVG = () => p.evaluate(()=>{
    const {delay,duration}=document.querySelector('.via-convoy').getAnimations()[0].effect.getTiming();
    return -delay/duration;
  });
  const girar = async (width,height,fase)=>{
    await p.setViewportSize({width,height});
    await p.waitForFunction(([w,gl])=>{
      const m=document.querySelector('#montana');
      return m.querySelector('svg[role=img]')?.viewBox.baseVal.width===w &&
        (gl ? window.__via?.W===w : m.querySelector('.via-convoy')?.getAnimations().length);
    },[width,gl]);
    cerca(gl ? await p.evaluate(()=>window.__via.fase) : await faseSVG(),fase);
  };
  if (gl) {
    await p.waitForFunction(()=>window.__via && document.querySelector('#montana[data-motor=pixi]'));
    for (const objetivo of [.015,.27,.417,.526,.61,.83,.24]) {
      const t=await p.evaluate(f=>{
        const dur=parseFloat(document.querySelector('#montana').style.getPropertyValue('--via-espera'));
        window.__hora=(window.__hora??0)+dur*((f-window.__via.fase+1)%1);
        return window.__hora;
      },objetivo);
      await p.waitForFunction(t=>window.__via.t===t,t);
      const v=await p.evaluate(()=>{
        const {tren,vagones,humo,tunel,k,via,fase}=window.__via;
        return {fase,visible:tren.visible,contacto:tren.y+25*k-via,
          lado:tren.x+tren.width,limite:tunel+12*k,escala:tren.width/vagones.frame.width,k,
          nubes:humo.filter(n=>n.visible).map(n=>[n.x<tunel,n.y<tren.y,n.alpha<=1])};
      });
      cerca(v.fase,objetivo);
      cerca(v.contacto,0);
      assert.equal(v.visible,objetivo<CRUCE);
      if (v.visible) {
        cerca(v.escala,v.k/2);
        assert.ok(v.lado<=v.limite+.26*v.k);
        if (objetivo>=.417) cerca(v.lado,v.limite,.26*v.k);
      }
      assert.ok(v.nubes.flat().every(Boolean));
      if (objetivo===.27 || objetivo===.417) assert.ok(v.nubes.length);
      if (objetivo>=.526) assert.equal(v.nubes.length,0);
      if (objetivo===.526) await girar(1439,920,objetivo);
      if (objetivo===.83) await girar(768,1024,objetivo);
    }
    await p.evaluate(()=>document.querySelector('canvas.sierra-gl').getContext('webgl2')
      .getExtension('WEBGL_lose_context').loseContext());
    await p.waitForFunction(()=>!document.querySelector('#montana[data-motor]') && document.querySelector('.via-convoy').getAnimations().length);
    cerca(await faseSVG(),.24);
  } else {
    const quieto = await p.evaluate(()=>{
      const r=document.documentElement, turno=r.dataset.turno;
      const convoy=document.querySelector('.via-convoy');
      const a=convoy.getAnimations()[0], {delay,duration}=a.effect.getTiming();
      a.currentTime=delay+1.75*duration;
      r.dataset.turno='ss-silencio';
      const oculto=getComputedStyle(convoy).visibility==='hidden';
      document.dispatchEvent(new Event('libro:salida-tren'));
      const espera=oculto && a.playState==='paused' && a.effect.getComputedTiming().progress>.7;
      if (turno==null) delete r.dataset.turno;
      else r.dataset.turno=turno;
      return espera && a===convoy.getAnimations()[0];
    });
    assert.ok(quieto,'la señal respeta el silencio y conserva el reloj');
    for (const [width,height,guardar] of [[1439,920,.418],[1100,920,.22],[1099,920,.424],[390,844,.816],[844,390,.302],[1280,810,.549]]) {
      const v=await p.evaluate(f=>{
        const q=s=>document.querySelector('#montana '+s);
        const convoy=q('.via-convoy'), viaje=convoy.getAnimations()[0];
        const {duration,delay}=viaje.effect.getTiming();
        viaje.pause();
        const portal=q('.via-portal').getCTM(), via=q('.via-ferrea').getCTM();
        const x=(portal.e-via.e)/via.a;
        const dentro=(a,b)=>q('#m-entrada path').isPointInFill(new DOMPoint(x+a,b));
        const cortes=[dentro(11,-7),dentro(13,-7),dentro(-16,-20),dentro(0,-36)];
        const posiciones=[];
        for (const t of [.0001,.03,.21,.38,.52,.6,.74,.98,f]) {
          viaje.currentTime=delay+duration*(1+t);
          const m=convoy.getCTM();
          posiciones.push([t,(m.e-via.e)/via.a,(m.f-via.f)/via.d]);
        }
        const riel=q('.via-ferrea').getScreenCTM(), boca=q('.via-portal').getScreenCTM();
        const arboles=[...document.querySelectorAll('#m-bosque .pino-2')].map(a=>a.getBoundingClientRect());
        const encima=arboles.filter(r=>r.right>0 && r.left<boca.e && r.top<riel.f-1);
        return {x,cortes,posiciones,encima:encima.length,arboles:arboles.length};
      },guardar);
      assert.deepEqual(v.cortes,[true,false,true,false]);
      for(const [fase,x,y] of v.posiciones){
        cerca(x,Math.min(1,fase/CRUCE)*(v.x+178)-160,.02);
        cerca(y,0,.02);
      }
      assert.ok(v.arboles>0);
      assert.equal(v.encima,0,'los pinos de compra dejan libre el riel a '+p.viewportSize().width);
      await girar(width,height,guardar);
    }
  }
  await cerrar();
  console.log('376 · '+(gl?'WebGL y relevo al SVG':'SVG')+' · viaje, espera, ruedas, humo y cambio de encuadre');
} finally { s.parar(); await b.close(); }

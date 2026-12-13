import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { servidor,pagina } from './segunda_base.mjs';
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']}),s=await servidor('portafolio');
try{
  const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width:430,height:873,muestra:true,hora:21,dia:'2026-04-21',tema:'oscuro',config:{incursion:1}});
  p.setDefaultTimeout(30000);
  const webgl=process.env.WEBGL==='1';
  await abrir(webgl?'/?motor=pixi':'/?motor=svg');
  if (webgl) await p.waitForSelector('#montana[data-motor=pixi]');
  await p.waitForSelector('#montana .in-cosmos');
  await p.waitForFunction(()=>document.querySelector('#s-sats').getAnimations({subtree:true}).length===0);
  for(const [width,height] of [[430,873],[873,430],[320,640],[800,1024],[1440,900]]) {
    await p.setViewportSize({width,height});
    await p.waitForFunction(w=>document.querySelector('#montana .par-cielo').getAttribute('width')===String(w),width);
    await p.waitForFunction(()=>!document.querySelector('#m-yo.anda'));
    const r=await p.evaluate(()=>{
      const m=document.getElementById('montana');
      const tablero=document.querySelector('#m-retrato');
      const centro=e=>{const t=e.getBoundingClientRect();return [Math.round(t.x+t.width/2),Math.round(t.y+t.height/2)]};
      const solape=!tablero.hidden && ['#m-pueblo','#m-agua','#m-fauna','.m-bandera'].some(sel=>[...document.querySelectorAll(sel)].some(el=>{
        const r=tablero.getBoundingClientRect(), t=el.getBoundingClientRect();
        return t.width && r.left<t.right && r.right>t.left && r.top<t.bottom && r.bottom>t.top;
      }));
      return {motor:m.dataset.motor??'svg',torre:centro(m.querySelector('.in-torre')),cartel:!tablero.hidden,solape,
        filas:[...document.querySelectorAll('#s-sats .od-col')].map(c=>{
          const fin=c.children[Number(c.style.getPropertyValue('--fila'))];
          return Math.abs(fin.getBoundingClientRect().y-c.parentElement.getBoundingClientRect().y);
        }),
        grupos:['.in-torre','.in-castillo','.in-cosmos'].map(k=>m.querySelectorAll(k).length)};
    });
    console.log(width,r.motor,'· cartel',r.cartel,'· solape',r.solape);
    assert.equal(r.motor,webgl?'pixi':'svg');
    assert.deepEqual(r.grupos,[1,1,1]);
    assert.ok(!r.solape);
    assert.ok(r.filas.length && r.filas.every(d=>d<1),'el saldo queda alineado al girar');
    await foto((webgl?'pixi-':'cielo-')+width);
  }
  await cerrar();
}finally{await b.close();s.parar()}

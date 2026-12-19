// 377 · Una parada que coincide con una marca del camino. El cartel,
// «Tú» y el oso deben poder leerse a la vez, desde el día hasta la noche.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const b=await chromium.launch(), s=await servidor('portafolio');
try {
  const {p,abrir,cerrar}=await pagina(b,s.url,{width:1440,height:940,hora:15,tema:'oscuro',muestra:true,dia:'2026-12-20'});
  p.setDefaultTimeout(35000);
  const total=3735000;
  // El ritmo de 35 semanas coloca el siguiente objetivo en 4M.
  const filas=Array.from({length:35},(_,i)=>{
    const sats=Math.floor(total/35)+(i===34?total%35:0);
    return {id:i+1,tipo:'compra',sats,monto:sats*.0005,precio:50000,extra:0,
      fecha:new Date(Date.parse('2026-12-10')-604800000*(34-i)).toISOString().slice(0,10)};
  });
  await p.route('**/api/compras',r=>r.fulfill({json:filas}));
  await abrir();
  let repeticiones=0;
  for (const [width,height,hora] of [[1440,940,15],[1280,720,17.5],[1920,1080,21],[1100,785,6.5],[960,730,9],[390,844,15],[430,873,21],[320,620,15],[844,390,12]]) {
    await p.setViewportSize({width,height});
    await p.waitForFunction(ancho=>document.querySelector('#montana > svg[role=img]')?.viewBox.baseVal.width===ancho,width);
    await p.evaluate(h=>window.libroCielo.fijarHora(h),hora);
    await p.waitForSelector('#m-yo.anda',{state:'detached'});
    await p.waitForSelector('#montana .yo-txt');
    await p.waitForSelector('#m-parada:not([data-subiendo])');
    const datos=await p.evaluate(()=>{
      const q=sel=>document.querySelector(sel);
      const r=sel=>q(sel).getBoundingClientRect();
      const distancia=(a,b)=>Math.max(b.left-a.right,a.left-b.right,b.top-a.bottom,a.top-b.bottom);
      const placa=r('.eti-yo'), oso=r('#m-yo .oso-tu'), poste=r('#m-parada'), cima=r('.campo-cumbre');
      const luz=rgb=>{
        const [r,g,b]=rgb.match(/\d+/g).map(n=>n/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
        return r*.2126+g*.7152+b*.0722;
      };
      const contraste=(uno,dos)=>{
        const a=luz(uno), b=luz(dos);
        return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
      };
      const halos=[...document.querySelectorAll('#m-etiquetas .campo-txt')].map(n=>{
        const {stroke,fill}=getComputedStyle(n);
        return contraste(fill,stroke);
      });
      const nombre=contraste(getComputedStyle(q('.yo-txt')).fill,getComputedStyle(q('.eti-yo')).fill);
      const cartel=q('#m-parada b');
      return {
        separacion:Math.min(distancia(placa,oso),distancia(placa,poste),distancia(placa,cima),distancia(oso,poste),distancia(oso,cima),distancia(poste,cima)),
        toque:Math.min(poste.width,poste.height),desborde:cartel.scrollWidth-cartel.clientWidth,
        cartel:cartel.textContent,ayuda:q('#m-parada').getAttribute('aria-label'),cumbre:q('.campo-cumbre').textContent,
        repetida:q('.etapa-txt.en-poste')?.textContent ?? '', doble:Boolean(q('.etapa-txt.en-poste')?.getBoundingClientRect().width),
        contraste:Math.min(...halos,nombre)
      };
    });
    const detalle=width+' · '+JSON.stringify(datos);
    assert.ok(datos.separacion>=3 && datos.contraste>=4.5,detalle);
    assert.ok(datos.toque>=48 && datos.desborde<=0,detalle);
    assert.equal(datos.cartel,'4M sats',detalle);
    assert.ok(datos.ayuda.includes('4,000,000 sats'),detalle);
    assert.equal(datos.cumbre,'10M sats',detalle);
    assert.ok(!datos.doble,detalle);
    if (datos.repetida) {
      assert.equal(datos.repetida,'4M');
      repeticiones++;
    }
  }
  assert.ok(repeticiones>0,'el caso debe incluir al menos una marca que repetía la parada');
  await p.setViewportSize({width:1440,height:940});
  await p.goto(s.url+'/?motor=svg#tv');
  await p.waitForSelector('html[data-tv] .campo-cumbre');
  await p.waitForSelector('#m-yo.anda',{state:'detached'});
  assert.ok(!await p.isVisible('#m-parada'));
  assert.equal(await p.textContent('.campo-cumbre'),'10M sats');
  assert.equal(await p.locator('.etapa-txt:visible').textContent(),'4M');
  await cerrar();
  console.log('377 · Nueve tamaños, cuatro luces, meta compartida y rótulo independiente en TV.');
} finally {s.parar();await b.close();}

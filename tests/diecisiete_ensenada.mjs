// 378 · Gestos del kiosco y el lago sin abrir ninguna ficha.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {programaCalle,coreografia,instante,pausaEnPlaza,ecoDeNavidad} from '../app/static/calle-viva.js';
import {pagina,servidor} from './segunda_base.mjs';

const calle={W:430,H:793,yg:749,limites:[4,269],u:2.4,kiosko:[88,745,2.4],fuente:[70,764,2.4],centro:124,iglesia:43,puertas:[178,234]};
const tarde=programaCalle('2026-03-10',15);
function gestos(programa,t,tren){
  const obra=coreografia(calle,programa),v=instante(obra,t,t);
  const posiciones=()=>v.map(a=>[a.x,a.y,a.rol,a.tipo]);
  const antes=posiciones();
  pausaEnPlaza(obra,v,t,()=>tren);
  assert.deepEqual(posiciones(),antes);
  return [0,1].map(r=>v.find(a=>a.rol===r)?.trato).filter(Boolean);
}
assert.deepEqual(gestos(tarde,18.1,false),['descanso']);
assert.deepEqual(gestos(tarde,20.3,false),['descanso','conversa']);
assert.deepEqual(gestos(tarde,20.3,true),['silbato','saluda']);
assert.deepEqual(gestos(tarde,22,true),[]);
for(const turno of [['2026-03-10',13,'aguacero'],['2026-03-10',22],['2026-12-19',18],['2026-04-03',12,'despejado','ss-silencio']]){
  assert.deepEqual(gestos(programaCalle(...turno),20.3,true),[]);
}
assert.deepEqual([5.9,6,9,40,44,45,95,98].map(ecoDeNavidad),['','saludo','','','juego','','','saludo']);
assert.equal(Array.from({length:91},(_,t)=>ecoDeNavidad(t)).filter(Boolean).length,6);

const s=await servidor('portafolio'),b=await chromium.launch();
try{
  const {p,abrir,cerrar}=await pagina(b,s.url,{muestra:true,width:1440,height:900,dia:'2026-12-10',hora:15});
  p.setDefaultTimeout(38000);
  await p.addInitScript(()=>{
    Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});
    Object.defineProperty(navigator,'deviceMemory',{get:()=>8});
    // Observar la primera pasada del reloj de los vecinos, incluso si
    // el resto de las tarjetas del libro tarda en descargarse.
    window.addEventListener('DOMContentLoaded',()=>{
      const agua=document.querySelector('#m-laguna');
      if(!agua)return;
      const mirar=new MutationObserver(()=>{
        if(agua.dataset.invierno!=='saludo')return;
        window.saludoDelLago=agua.querySelector('.lago-miton').getAnimations().map(a=>a.animationName);
        mirar.disconnect();
      });
      mirar.observe(agua,{attributeFilter:['data-invierno']});
    });
  });
  await abrir();
  await p.waitForFunction(()=>window.saludoDelLago);
  assert.deepEqual(await p.evaluate(()=>window.saludoDelLago),['miton-saluda']);
  await p.waitForSelector('#m-laguna:not([data-invierno])');
  assert.equal(await p.locator('.lago-invierno').evaluate(g=>g.getAnimations({subtree:true}).length),0);

  for(const [width,height] of [[1440,900],[1920,1080],[1280,720],[430,873],[320,640],[844,390]]){
    await p.setViewportSize({width,height});
    await p.waitForFunction(w=>document.querySelector('#montana > svg[role=img]')?.viewBox.baseVal.width===w,width);
    await p.waitForFunction(()=>document.querySelector('.lago-oso')?.getBoundingClientRect().width>2);
    const medir=await p.evaluate(()=>{
      const q=s=>document.querySelector(s);
      const caja=s=>q(s).getBoundingClientRect();
      const margen=(a,b)=>Math.max(a.left-b.right,b.left-a.right,a.top-b.bottom,b.top-a.bottom);
      const lago=caja('#m-laguna');
      const isla=caja('.lago-invierno');
      const agua=q('#m-laguna');
      const pato=q('.lago-patos').getAnimations()[0];
      let pesca=Infinity;
      if(pato&&q('.lo-cana')?.getBoundingClientRect().width){
        pato.pause();
        for(const t of [0,5200,13000]){
          pato.currentTime=t;
          pesca=Math.min(pesca,margen(caja('.lo-cana'),caja('.lago-patos')));
        }
        pato.play();
      }
      // El pez responde al botón real. Muestrear el arco, la cola,
      // la manopla y la bola en altura, también con la garza al este.
      agua.removeAttribute('data-salto');
      q('#m-agua').click();
      const pez=q('.lago-pez').getAnimations()[0];
      pez.pause();
      agua.dataset.invierno='juego';
      const gestos=q('.lago-invierno').getAnimations({subtree:true});
      for(const a of gestos)a.pause();
      let salto=Infinity,nieve=Infinity;
      for(const t of [0,.27,.47,.79]){
        for(const a of gestos)a.currentTime=t*2700;
        nieve=Math.min(nieve,caja('.lago-copo').top-lago.top);
        const obstaculos=['.lago-oso','.lago-miton','.lago-copo','.v-gz','.v-gz-cuello','.v-cy-oso'].map(caja);
        for(let i=4;i<96;i+=4){
          pez.currentTime=i*9.2;
          const r=caja('.lago-pez');
          for(const otro of obstaculos)salto=Math.min(salto,margen(r,otro));
        }
      }
      delete agua.dataset.invierno;
      pez.play();
      return {salto,nieve,pesca,orilla:lago.right-isla.right,gestos:gestos.map(a=>a.animationName).sort()};
    });
    assert.deepEqual(medir.gestos,['copo-vuela','miton-lanza']);
    for(const c of ['salto','nieve','pesca','orilla'])assert.ok(medir[c]>=0,`${width} · ${c} · ${medir[c]} px`);
  }
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.waitForSelector('#montana canvas.v-paseantes',{state:'detached'});
  await p.evaluate(()=>{document.querySelector('#m-laguna').dataset.invierno='juego';});
  assert.equal(await p.locator('.lago-invierno').evaluate(g=>g.getAnimations({subtree:true}).length),0);
  for(const [dia,visible] of [['2026-11-30',false],['2026-12-01',true],['2027-01-06',true],['2027-01-07',false]]){
    await p.evaluate(d=>{localStorage.setItem('libro.dia',d);window.libroCielo.fijarHora(14);},dia);
    assert.equal(await p.locator('.lago-invierno').isVisible(),visible,dia);
  }
  await cerrar();
  console.log('378 · Kiosco, temporada, dos gestos, espacio para la pesca y movimiento reducido en seis tamaños.');
}finally{s.parar();await b.close();}

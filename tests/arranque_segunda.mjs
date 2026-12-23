// REFERENCIA=/ruta/archivo-del-PR node tests/arranque_segunda.mjs
// Cada visita empieza sin caché en el navegador. La traza no sale del proceso.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { tocarAjuste } from './cuenta.mjs';

async function medir(browser,url,todo){
  const {p,abrir,cerrar}=await pagina(browser,url,{escala:3,config:{pestanas:todo?'todo':'si'}});
  await p.addInitScript(()=>{
    performance.setResourceTimingBufferSize(1000);
    const m={};
    window.carga=m;
    const o=new MutationObserver(()=>{
      const el=s=>document.getElementById(s);
      if(!m.saldo&&/\d/.test(el('s-sats')?.textContent??''))m.saldo=Math.round(performance.now());
      if(!m.menu&&el('principal')&&!el('principal').inert)m.menu=Math.round(performance.now());
      if(!m.valle&&el('m-yo'))m.valle=Math.round(performance.now());
      if(m.valle&&m.menu&&el('sk-cards').hidden){m.tarjetas=Math.round(performance.now());o.disconnect();}
    });
    o.observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','inert']});
  });
  const cdp=await p.context().newCDPSession(p), traza=[];
  cdp.on('Tracing.dataCollected',({value})=>{for(const e of value) if(e.name==='v8.evaluateModule'&&e.dur)traza.push(e.dur);});
  await cdp.send('Tracing.start',{categories:'devtools.timeline,v8,v8.execute',transferMode:'ReportEvents'});
  await abrir();
  const fin=new Promise(resolve=>cdp.once('Tracing.tracingComplete',resolve));
  await cdp.send('Tracing.end');
  await fin;
  await p.waitForTimeout(2000);
  const m=await p.evaluate(async junto=>{
    const info=window.carga,rec=performance.getEntriesByType('resource');
    const recursos=re=>rec.filter(r=>re.test(new URL(r.name).pathname));
    const ultimo=re=>Math.round(Math.max(...recursos(re).map(r=>r.responseEnd)));
    info.datos=ultimo(/api\/(yo|compras|precio)$/);
    info.descargaJS=ultimo(/\.js$/);
    info.bytesJS=recursos(/\.js$/).reduce((s,r)=>s+r.encodedBodySize,0);
    info.nodosGraficos=document.querySelectorAll('[id$="-lienzo"] svg *,#lienzo svg *').length;
    const medirClic=async (btn,sel)=>{
      const inicio=performance.now();
      document.querySelector(btn).click();
      await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
      if(!document.querySelector(sel)?.checkVisibility())throw new Error('Contenido pendiente en '+sel);
      return Math.round(performance.now()-inicio);
    };
    if(!junto)info.graficos=await medirClic('#pestanas [data-pestana="graficos"]','#vistas');
    await new Promise(ok=>setTimeout(ok,700));
    if(junto) document.querySelector('#cuenta-btn').click();
    if(!junto)info.historia=await medirClic('#pestanas [data-pestana="historia"]','#dh-anuario');
    return info;
  },todo);
  if(todo){
    await tocarAjuste(p, '#dc-historia-btn');
    await p.waitForSelector('#dh-anuario');
  }
  m.evaluacionJS=Math.round(traza.reduce((s,x)=>s+x,0)/1000);
  assert.ok(m.saldo && m.menu && m.valle && traza.length,JSON.stringify(m));
  await cerrar();
  return m;
}

const browser=await chromium.launch();
try{
  for(const [esc,todo] of [['anio',false],['mil',false],['anio',true]]){
    const servicios=[];
    try{
      if(process.env.REFERENCIA)servicios.push(['base',await servidor(esc,process.env.REFERENCIA)]);
      servicios.push(['rama',await servidor(esc)]);
      for(let i=0;i<Number(process.env.VUELTAS||3);i++){
        for(const [version,srv] of servicios){
          const m=await medir(browser,srv.url,todo);
          console.log(JSON.stringify({version,esc,todo,...m}));
        }
      }
    }finally{ for(const [,s] of servicios)s.parar(); }
  }
}finally{await browser.close();}

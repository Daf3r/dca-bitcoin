// 206 · Comparación de lecturas SVG. Solo el navegador de esta prueba
// recibe la variante. En cada dibujo se descarta el mapa de cajas anterior.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const rondas=Number(process.env.RONDAS||2);
assert.ok(Number.isSafeInteger(rondas)&&rondas>0);
const medir=(codigo,reusar)=>{
  const sustituir=(antes,despues)=>{
    assert.ok(codigo.includes(antes),antes);
    codigo=codigo.replace(antes,despues);
  };
  const pre=`
  let cajas11=new WeakMap();
  const informe=window.medicion11={texto:0,primerCaja:0,consultas:0,ahorradas:0,camino:0,busqueda:0};
  function medirCaja(el) {
    const guardada=cajas11.get(el);
    if(${reusar}&&guardada){informe.ahorradas++;return guardada}
    const inicio=performance.now(),r=el.getBBox();
    if(informe.consultas++===0) informe.primerCaja=performance.now()-inicio;
    if(${reusar})cajas11.set(el,r);
    return r;
  }
  `;
  sustituir('  const bb = t.getBBox();','  const bb = medirCaja(t);');
  sustituir('    const q = t.getBBox();','    const q = medirCaja(t);');
  sustituir('].map((t) => t.getBBox()).filter((q)','].map(t=>medirCaja(t)).filter((q)');
  sustituir('function etiquetar(yo, sats = estado.sats) {',pre+'function etiquetar(yo, sats = estado.sats) { const reloj11=performance.now();cajas11=new WeakMap();');
  sustituir('    caja.insertBefore(r, t);\n  }','    caja.insertBefore(r, t);\n  }\n  informe.texto+=performance.now()-reloj11;');
  sustituir('  const sendero = [];\n  for (let l = 0; l <= L; l += 3)', '  const sendero = [], relojCamino=performance.now();\n  for (let l = 0; l <= L; l += 3)');
  sustituir('  const { x, y } = cima.p;\n  const meta =','  informe.camino+=performance.now()-relojCamino;\n  const { x, y } = cima.p;\n  const meta =');
  sustituir('  let sitio = sitioOsos(', '  const inicioBusqueda=performance.now();\n  let sitio = sitioOsos(');
  sustituir("  if (!sitio) return null;\n  host.querySelector('#m-aleros')", "  informe.busqueda+=performance.now()-inicioBusqueda;\n  if (!sitio) return null;\n  host.querySelector('#m-aleros')");
  return codigo;
};
const b=await chromium.launch(),s=await servidor('portafolio');
try {
  for(const width of [412,320]){
    const conjuntos=new Map(), formas=new Map();
    for(let i=0;i<rondas*2;i++){
      const reusar=(i%4===1||i%4===2);
      const {p,cerrar}=await pagina(b,s.url,{width,height:823,muestra:true,efectos:'ninguno',hora:13,config:width===320?{letra:'muy-grande'}:{}});
      p.setDefaultTimeout(45000);
      try {
        await p.route(/\/montana\.js\?v=/,async ruta=>{
          const r=await ruta.fetch();
          await ruta.fulfill({response:r,body:medir(await r.text(),reusar)});
        });
        await p.goto(s.url+'/?motor=svg',{waitUntil:'domcontentloaded'});
        await p.waitForFunction(()=>window.medicion11?.consultas>0 && document.querySelector('#m-yo') && document.querySelector('#sk-cards').hidden);
        await p.evaluate(()=>document.fonts.ready);
        await p.waitForTimeout(800);
        for(const giro of [false,true]){
          if(giro){
            await p.setViewportSize({width:823,height:width});
            await p.waitForTimeout(1200);
            const n=await p.evaluate(()=>window.medicion11.consultas);
            await p.setViewportSize({width,height:823});
            await p.waitForFunction(n=>window.medicion11.consultas>n,n);
            await p.waitForTimeout(650);
          }
          await p.waitForSelector('#m-etiquetas .eti-yo',{state:'attached'});
          const resultado=await p.evaluate(()=>{
            const m=document.querySelector('#montana');
            const firma=[...m.querySelectorAll('#m-etiquetas text,#m-etiquetas rect,#m-osos,#m-osos > *,#m-yo')].map(e=>
              [e.nodeName,e.getAttribute('class'),e.getAttribute('x'),e.getAttribute('y'),e.getAttribute('width'),e.getAttribute('height'),e.getAttribute('transform'),e.dataset.zona,e.textContent]);
            firma.push([...document.querySelectorAll('.m-banderas button')].map(e=>e.getAttribute('aria-label')));
            const tiempos={...window.medicion11};
            for (const k in tiempos) window.medicion11[k]=0;
            return {firma,tiempos};
          });
          assert.ok(resultado.firma.length>5);
          if (!formas.has(giro)) formas.set(giro,resultado.firma);
          assert.deepEqual(resultado.firma,formas.get(giro));
          const k=(giro?'giro':'inicio')+(reusar?' con mapa':' base');
          if(!conjuntos.has(k))conjuntos.set(k,[]);
          conjuntos.get(k).push(resultado.tiempos);
          console.log(width,k,JSON.stringify(resultado.tiempos,(_,v)=>typeof v==='number'?Number(v.toFixed(2)):v));
        }
      } finally {await cerrar()}
    }
    for(const [k,lista] of conjuntos) {
      const t={};
      for(const clave of Object.keys(lista[0])){
        const v=lista.map(x=>x[clave]).sort((a,b)=>a-b);
        t[clave]=Number(((v[Math.floor(v.length/2)]+v[Math.floor((v.length-1)/2)])/2).toFixed(2));
      }
      console.log('Mediana',width,k,JSON.stringify(t));
    }
  }
}finally{await b.close();s.parar()}

// Diagnóstico local sobre datos ficticios. Los cronómetros se añaden solo a
// las respuestas interceptadas por esta prueba. Nunca al código de la app.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';
import {mapaPausas} from '../app/static/lib.js';

const rondas=Number(process.env.RONDAS||3);
assert.ok(Number.isSafeInteger(rondas)&&rondas>=1);
const mediana=v=>v.sort((a,b)=>a-b)[Math.floor(v.length/2)];
const redondear=n=>Math.round(n*100)/100;
for (const n of [420,1680,8192]) {
  const alturas=Int32Array.from({length:n},(_,i)=>Math.round(1800*Math.sin(i/n*Math.PI)));
  const d=Array.from({length:n-1},(_,i)=>i%3===0?70:16);
  let suma=0;
  const lote=()=>{
    const t=performance.now();
    for(let i=0;i<500;i++) suma+=mapaPausas(d,alturas,800).valle;
    return (performance.now()-t)*1000/500;
  };
  lote();
  console.log(n,'cuadros · µs por mapa',redondear(mediana(Array.from({length:11},lote))));
  assert.ok(suma>0);
}

function medir(js,funcion) {
  if(funcion==='alturaEscena'){
    const origen='anchoMontana = host.clientWidth;', fin='techoDibujado = techo;';
    assert.ok(js.includes(origen) && js.includes(fin));
    return js.replace(origen,'const relojAltura=performance.now();'+origen)
      .replace(fin,fin+"performance.measure('decima-alturaEscena',{start:relojAltura});");
  }
  const i=js.indexOf('function '+funcion+'(');
  assert.ok(i>=0,funcion);
  const a=js.indexOf('\n',i), b=js.indexOf('\n}',a);
  assert.ok(a>i && b>a && js.slice(i,a).trim().endsWith('{'),funcion);
  return js.slice(0,a)+'\nconst inicioDecima=performance.now();try{'+js.slice(a,b)+
    `\n}finally{performance.measure('decima-${funcion}',{start:inicioDecima})}`+js.slice(b);
}
const b=await chromium.launch(),s=await servidor('portafolio');
const ficheros={'cuenta.js':['encajarSaludo'],'montana.js':['colocarOsos','etiquetar'],'pintar.js':['alturaEscena']};
try {
  for(const width of [412,320]) {
    const muestras=[];
    for(let i=0;i<rondas;i++){
      const {p,cerrar}=await pagina(b,s.url,{width,height:823,hora:13,muestra:true,config:width===320?{letra:'muy-grande'}:{}});
      p.setDefaultTimeout(45000);
      try {
        await p.route(/\/(cuenta|montana|pintar)\.js\?v=/,async r=>{
          const response=await r.fetch();
          const archivo=new URL(r.request().url()).pathname.slice(1);
          const body=ficheros[archivo].reduce(medir,await response.text());
          await r.fulfill({response,body});
        });
        await p.addInitScript(()=>{
          document.addEventListener('pointerdown',e=>{
            if(e.target.closest('#m-fauna'))performance.mark('toque-fauna');
          },true);
          document.addEventListener('click',e=>{
            if(e.target.closest('#m-fauna'))requestAnimationFrame(()=>requestAnimationFrame(()=>{
              performance.measure('decima-toque',{start:'toque-fauna'});
            }));
          },true);
        });
        await p.goto(s.url+'/?motor=svg',{waitUntil:'domcontentloaded'});
        await p.waitForFunction(()=>document.querySelector('#m-yo') && !document.querySelector('#m-fauna').hidden);
        await p.tap('#m-fauna');
        await p.waitForSelector('#d-fauna[open]');
        await p.waitForFunction(()=>performance.getEntriesByName('decima-toque').length && document.querySelector('#sk-cards').hidden);
        await p.keyboard.press('Escape');
        await p.evaluate(()=>document.fonts.ready);
        await p.waitForTimeout(900);
        const datos=await p.evaluate(()=>{
          const r={};
          for(const x of performance.getEntriesByType('measure')) if(x.name.startsWith('decima-')){
            const k=x.name.slice(7);
            r[k]=(r[k]||0)+x.duration;
          }
          return r;
        });
        const verificar=async w=>{
          await p.waitForFunction(w=>innerWidth===w && document.querySelector('#m-yo') && !document.querySelector('#montana .anda'),w);
          await p.waitForTimeout(430);
          assert.ok(await p.evaluate(()=>{
            const saludo=document.querySelector('#saludo'), saldo=document.querySelector('#t-saldo');
            return (saludo.hidden || saludo.getBoundingClientRect().bottom<=saldo.getBoundingClientRect().top+2) &&
              document.documentElement.scrollWidth<=innerWidth+1 && !!document.querySelector('#m-banderas .m-bandera');
          }));
        };
        await verificar(width);
        await p.setViewportSize({width:823,height:width});
        await verificar(823);
        await p.setViewportSize({width,height:823});
        await verificar(width);
        await p.locator('.m-bandera').first().press('Enter');
        await p.waitForSelector('#m-interior');
        console.log(width,i+1,JSON.stringify(datos,(_,v)=>typeof v==='number'?redondear(v):v));
        for(const k of Object.values(ficheros).flat())assert.ok(Object.hasOwn(datos,k),k);
        muestras.push(datos);
      }finally{await cerrar()}
    }
    console.log(width,'medianas en ms',Object.fromEntries(Object.keys(muestras[0]).map(k=>[k,redondear(mediana(muestras.map(m=>m[k])))])));
  }
}finally{await b.close();s.parar()}

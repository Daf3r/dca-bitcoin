// 147 · Primera apertura a cinco mil compras y coste síncrono de la portada.
// No incluye datos de las compras en la salida. Alterna el orden de las ramas.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';
const b=await chromium.launch(),libros=new Map();
const ramas=process.env.REFERENCIA?['quinta','sexta']:['sexta'];
try{
  for(const rama of ramas)libros.set(rama,await servidor('miles5000',rama==='quinta'?process.env.REFERENCIA:undefined));
  console.log('version,ancho,ronda,elegir_ms,redibujar_ms,apertura_ms');
  for(const width of [430,1440])for(let i=0;i<3;i++)for(const rama of (i+(width===430?0:1))%2?ramas.slice().reverse():ramas){
    const {p,abrir,cerrar}=await pagina(b,libros.get(rama).url,{width,height:873,dia:'2026-12-12'});
    p.setDefaultTimeout(45000);
    await abrir();
    await p.waitForFunction(()=>!document.querySelector('#m-yo.anda'));
    await p.waitForTimeout(1000);
    const r=await p.evaluate(async()=>{
      const q=s=>document.querySelector(s);
      const cuadro=()=>new Promise(r=>requestAnimationFrame(r));
      const medir=async(n,fn)=>{
        const lecturas=[];
        for(let k=0;k<n;k++){
          await cuadro();
          const t=performance.now();
          fn();
          lecturas.push(performance.now()-t);
        }
        return Number(lecturas.sort((a,b)=>a-b)[Math.floor(n/2)].toFixed(2));
      };
      const modulo=nombre=>import(q('link[href*="/'+nombre+'.js"]').href);
      const {R}=await modulo('estado'),{dibujosListos}=await modulo('lib'),{pintarHistoria}=await modulo('historia');
      const t=performance.now();
      q('#pestanas [data-pestana="historia"]').click();
      while(!q('#dh-memoria .lb')?.checkVisibility()){
        if(performance.now()-t>8000)throw Error('No apareció la portada');
        await cuadro();
      }
      await cuadro(); await cuadro();
      const total=Math.round(performance.now()-t);
      await new Promise(r=>setTimeout(r,600));
      const dibujo=await medir(11,()=>dibujosListos(R.items,'2026-12-12'));
      const render=await medir(5,()=>pintarHistoria());
      return {total,dibujo,render,completo:R.nCompras>=5000&&!!q('#dh-pasaporte li')&&!!q('#dh-linea time')};
    });
    assert.ok(r.completo);
    await cerrar();
    console.log([rama,width,i+1,r.dibujo,r.render,r.total].join(','));
  }
}finally{for(const s of libros.values())s.parar();await b.close()}

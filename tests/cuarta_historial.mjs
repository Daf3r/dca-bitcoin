// 134 · Tiempo síncrono del controlador y resto hasta dos cuadros de pantalla.
// Tres contextos fríos por tamaño, en orden rotado. No guarda datos del libro.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina,servidor } from './segunda_base.mjs';
const navegador=await chromium.launch(), libros=new Map();
const tamanos=[52,1000,5000],width=Number(process.env.ANCHO||1440);
try {
  const versiones=process.env.REFERENCIA?['antes','ahora']:['ahora'];
  for(const version of versiones) for (const n of tamanos) {
    libros.set(version+n,await servidor('miles'+n,version==='antes'?process.env.REFERENCIA:undefined));
  }
  for (let i=0;i<3;i++) for (const n of [...tamanos.slice(i),...tamanos.slice(0,i)]) {
    for (const version of (i+tamanos.indexOf(n))%2 ? versiones.slice().reverse() : versiones) {
    const {p,abrir,cerrar}=await pagina(navegador,libros.get(version+n).url,{width,height:873,dia:'2026-12-12'});
    p.setDefaultTimeout(45000);
    try {
      await abrir('/');
      await p.waitForFunction(()=>!document.querySelector('#m-yo.anda'));
      await p.waitForTimeout(950);
      const datos=await p.evaluate(async()=>{
        const q=s=>document.querySelector(s);
        const pausa=ms=>new Promise(r=>setTimeout(r,ms));
        const cuadro=()=>new Promise(r=>requestAnimationFrame(r));
        const cifras=[];
        const cambiar=vista=>q('#pestanas [data-pestana="'+vista+'"]').click();
        async function medir(paso,accion,ver) {
          const t=performance.now();
          accion();
          const evento=performance.now()-t;
          await cuadro();
          while(!q(ver)?.checkVisibility()) {
            if(performance.now()-t>8000) throw Error('No llegó '+ver);
            await cuadro();
          }
          await cuadro();
          const total=performance.now()-t;
          cifras.push([paso,Math.round(evento),Math.round(total-evento),Math.round(total)]);
          await pausa(600);
        }
        const estado=await import(q('link[href*="/estado.js"]').href);
        for(const vuelta of [1,2]) {
          await medir('historia'+vuelta,()=>cambiar('historia'),'#dh-memoria .lb');
          await medir('movimientos'+vuelta,()=>cambiar('movimientos'),'#lista .fila');
          if(q('#l-tabla').checkVisibility()) {
            await medir('tabla'+vuelta,()=>q('#l-tabla').click(),'#dt tbody tr');
            q('#d-tabla').close();
            await pausa(200);
          }
          const mes=q('#l-mes');
          await medir('mes'+vuelta,()=>{
            mes.value=Array.from(mes.options).find(o=>o.value).value;
            mes.dispatchEvent(new Event('change'));
          },'#lista .fila');
          mes.value='';
          mes.dispatchEvent(new Event('change'));
          cambiar('resumen');
          await pausa(700);
        }
        return {width:innerWidth,n:estado.R.nCompras,cifras};
      });
      assert.equal(datos.n,n);
      console.log(JSON.stringify({version,...datos}));
    } finally {await cerrar();}
    }
  }
} finally {for(const s of libros.values())s.parar();await navegador.close();}

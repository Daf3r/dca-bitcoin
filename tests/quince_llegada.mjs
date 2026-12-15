// La cifra de la compra comparte el cielo con las tres generaciones,
// el escalador, el próximo destino y las cotas del sendero.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';
const b=await chromium.launch(), s=await servidor('portafolio');
const fallos=[];
try {
  for(const [width,height,letra] of [[320,568,'normal'],[430,873,'normal'],[390,664,'muy-grande'],[844,390,'normal'],[1360,896,'normal']]){
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height,dia:'2026-12-14',hora:11,efectos:'todos',tema:'oscuro',muestra:true,config:{letra}});
    p.setDefaultTimeout(35000);
    try{
      await abrir();
      await p.waitForSelector('#m-yo:not(.anda) ~ #m-etiquetas .yo-txt');
      const resultado=await p.evaluate(async()=>{
        const modulo=nombre=>import(performance.getEntriesByType('resource').find(r=>r.name.includes('/'+nombre+'.js')).name);
        const {subir}=await modulo('montana'),{R}=await modulo('estado');
        const e=document.getElementById('montana'),d=e.getBoundingClientRect();
        const cruces=[];
        for(const delta of [12059,102367,R.sats]){
          const antes=e.querySelectorAll('.flota').length;
          subir(R.sats-delta,R.sats,1,{nivel:'compra',delta});
          const t=await new Promise((resuelve,falla)=>{
            const inicio=performance.now();
            const listo=()=>{
              const a=e.querySelectorAll('.flota');
              if(a.length>antes)return resuelve(a[a.length-1]);
              if(performance.now()-inicio>12000)return falla(new Error('Falta la cifra de la llegada'));
              requestAnimationFrame(listo);
            };
            listo();
          });
          const {x,y,width:w,height:h}=t.getBBox();
          const q=new DOMRect(x+d.x,y+d.y-26,w,h+34);
          if(x<0||x+w>d.width||y-26<0||y+h+8>d.height)cruces.push([delta,'borde']);
          const vistos='#m-yo .yo-anillo,#m-osos:not([visibility=hidden]) .oso,#m-etiquetas text,#m-parada,.saldo-v,.saldo-d,#prox';
          for(const n of document.querySelectorAll(vistos)){
            const r=n.getBoundingClientRect();
            if(r.width && q.left<r.right && q.right>r.left && q.top<r.bottom && q.bottom>r.top)
              cruces.push([delta,n.id||n.getAttribute('class'),Math.round(x),Math.round(y)]);
          }
          t.remove();
        }
        return cruces;
      });
      console.log('Llegada',width,letra,JSON.stringify(resultado));
      if(resultado.length)fallos.push([width,resultado]);
    } finally {await cerrar()}
  }
  assert.deepEqual(fallos,[]);
} finally {await b.close();s.parar()}

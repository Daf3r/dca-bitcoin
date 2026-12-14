import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
import {pagina,servidor} from './segunda_base.mjs';
import {capitulo} from '../app/static/familia-lente.js';

// El mismo teléfono de principio a fin. Solo cambian el calendario y el
// pronóstico. La plaza del Resumen se encarga de todo lo demás.
const s=await servidor('portafolio'),b=await chromium.launch();
try {
  for(const [width,height] of [[430,873],[1440,900]]){
    const {p,abrir,cerrar}=await pagina(b,s.url,{muestra:true,width,height,escala:width===430?2:1,
      dia:'2026-10-12',hora:10,tema:'oscuro',config:{delDia:'2026-10-12'}});
    if(process.env.CAPTURAS)await mkdir(process.env.CAPTURAS,{recursive:true});
    const errores=[];
    p.on('pageerror',e=>errores.push(e.message));
    await abrir();
    const selector='#montana > canvas.v-paseantes';
    const calle=p.locator(selector);
    await calle.waitFor();
    await p.evaluate(()=>{
      window.tocado=false;
      for(const tipo of ['pointerdown','keydown'])document.addEventListener(tipo,()=>{window.tocado=true;});
    });
    const fechas=[['2026-03-10',4,'siesta'],['2026-03-10',6,'chocolate'],['2026-03-10',8,'pesca'],
      ['2026-03-10',10,'mapa'],['2026-03-10',12,'comal'],['2026-03-10',15,'futbol'],
      ['2026-03-14',15,'paseo'],['2026-12-14',15,'nieve']];
    for(const [dia,hora,id] of fechas){
      await p.evaluate(({dia,hora})=>{
        const c=window.libroCielo;
        localStorage.setItem('libro.dia',dia);
        c.tiempo=()=>({estado:'despejado'});
        c.fijarHora(hora+3/60);
        window.dispatchEvent(new Event('libro:dia'));
      },{dia,hora});
      await p.waitForFunction(([s,id])=>{
        const l=document.querySelector(s);
        return l?.dataset.escena==='familia'&&l.dataset.actividad===id;
      },[selector,id],{timeout:4600});
      assert.equal(await calle.count(),1);
      if(id==='pesca')assert.ok(await calle.evaluate(l=>{
        const lago=document.querySelector('#m-laguna')?.getBoundingClientRect();
        const {left,right,top,bottom}=l.getBoundingClientRect();
        return lago&&lago.right>left&&lago.left<right&&lago.bottom>top&&lago.top<bottom;
      }),'la pesca cae en el lago del valle');
      if(id==='pesca')assert.ok(await calle.evaluate(el=>{
        // Ver el orden de pintura en la propia lámina. Solo durante la
        // consulta, dar participación en el hit test al agua y al lienzo.
        const lago=document.getElementById('m-laguna');
        const {x,y,width,height}=lago.getBoundingClientRect();
        const [a,b]=[el.style.pointerEvents,lago.style.pointerEvents];
        try{
          el.style.pointerEvents=lago.style.pointerEvents='auto';
          const capas=document.elementsFromPoint(x+width*.34,y+height*.74);
          return capas.includes(el)&&capas.indexOf(lago)>capas.indexOf(el);
        }finally{
          el.style.pointerEvents=a;
          lago.style.pointerEvents=b;
        }
      }),'los patos, los nenúfares y las ondas quedan detrás de las caras');
      const geometria=await calle.evaluate(el=>{
        const {left,right,top,bottom}=el.getBoundingClientRect();
        return left>=-1&&right<=innerWidth+1&&bottom>0&&top<innerHeight&&el.width*el.height<=440000;
      });
      assert.ok(geometria,'el patio completo ocupa una sola capa pequeña');
      if(process.env.CAPTURAS){
        await p.waitForTimeout(Number(process.env.ESCENA_MS||700));
        const clip=await p.evaluate(()=>{
          const m=document.getElementById('montana');
          const {left,bottom,width}=m.getBoundingClientRect();
          return {x:left,y:bottom-176,width,height:176};
        });
        await p.screenshot({clip,path:process.env.CAPTURAS+'/320-'+width+'-'+id+'.png'});
      }
    }
    if(width===430){
      const todos=process.env.SEMANA==='toda';
      for(let i=0;i<28;i++){
        if(!todos&&i%7!==6)continue;
        const dia=new Date(Date.UTC(2026,10,2+i)).toISOString().slice(0,10),{pieza}=capitulo(dia);
        await p.evaluate(d=>{
          localStorage.setItem('libro.dia',d);
          window.libroCielo.fijarHora(15+4/60);
          window.dispatchEvent(new Event('libro:dia'));
        },dia);
        await p.waitForFunction(([s,p,c])=>{
          const el=document.querySelector(s);
          return el?.dataset.escena==='cuento'&&el.dataset.cuento===p&&Number(el.dataset.capitulo)===c;
        },[selector,pieza,1+i%7],{timeout:4500}).catch(async error=>{
          console.error(dia,pieza,await calle.evaluateAll(ls=>ls.map(l=>({...l.dataset}))),errores);
          throw error;
        });
        if(process.env.CAPTURAS){
          await p.waitForTimeout(Number(process.env.CUENTO_MS||450));
          const rect=await p.locator('#montana').boundingBox();
          await p.screenshot({clip:{x:0,y:rect.y+rect.height-133,width:282,height:133},
            path:process.env.CAPTURAS+'/321-'+pieza+'-'+(1+i%7)+'.png'});
        }
      }
    }
    assert.equal(await p.locator('dialog[open]').count(),0);
    assert.equal(await p.evaluate(()=>window.tocado),false);
    assert.deepEqual(errores,[]);
    await cerrar();
    console.log('320 · Ocho escenas automáticas en el valle',width);
  }
}finally{await b.close();s.parar();}

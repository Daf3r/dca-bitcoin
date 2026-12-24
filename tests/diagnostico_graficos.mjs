// 219 · Cronómetros locales de Gráficos. Solo se instrumenta el servidor ficticio.
// RONDAS=3 node tests/diagnostico_graficos.mjs. No guarda peticiones, cifras ni trazas.
import assert from 'node:assert/strict';
import {setTimeout as esperar} from 'node:timers/promises';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const rondas=Number(process.env.RONDAS||3);
assert.ok(Number.isSafeInteger(rondas)&&rondas>=1);
const medidas={'mercado.js':['pintarMercado','pintarCosto','pintarValor','pintarSatsAcum'],
  'red.js':['pintarTarjeta','actualizarPuente','mostrarMarcas'],'pestanas.js':['irAPestana']};
function reloj(js,funcion){
  const i=js.indexOf('function '+funcion+'('),a=js.indexOf('\n',i),b=js.indexOf('\n}',a);
  assert.ok(i>=0&&a>i&&b>a&&js.slice(i,a).trim().endsWith('{'),funcion);
  return js.slice(0,a)+'\nconst inicioG=performance.now();try{'+js.slice(a,b)
    +`\n}finally{performance.measure('g-${funcion}',{start:inicioG})}`+js.slice(b);
}
function anios(js){
  const antes="const mesesConCompra =", fin="pintarConstancia(R, lb);";
  assert.ok(js.includes(antes) && js.includes(fin));
  return js.replace(antes,'const inicioA=performance.now();'+antes)
    .replace(fin,"performance.measure('g-calendario',{start:inicioA});"+fin);
}
const b=await chromium.launch(),s=await servidor('portafolio',process.env.CANDIDATA);
let control;
try{
  // CONTROL y CANDIDATA son directorios de trabajo completos y locales.
  // Alternar el orden para que ambas versiones compartan las mismas condiciones.
  const versiones=[['actual',s]];
  if(process.env.CONTROL){
    control=await servidor('portafolio',process.env.CONTROL);
    versiones.push(['base',control]);
  }
  for(const width of [390,1440]){
    const grupos=new Map();
    const casos=width===390?['normal','lenta']:['normal','lenta','atajo'];
    for(let i=0;i<rondas;i++)for(const caso of casos)for(const [nombre,sitio] of i%2?[...versiones].reverse():versiones){
      const clave=control?caso+' '+nombre:caso;
      const {p,abrir,cerrar}=await pagina(b,sitio.url,{width,height:width===390?844:900,hora:10,muestra:true,tema:'oscuro'});
      try{
        p.setDefaultTimeout(45000);
        await p.route(/\/(red|reportes|mercado|pestanas)\.js\?v=/,async r=>{
          const response=await r.fetch(), archivo=new URL(r.request().url()).pathname.slice(1);
          const js=await response.text();
          const body=archivo==='reportes.js'?anios(js):medidas[archivo].reduce(reloj,js);
          await r.fulfill({response,body});
        });
        // La red lenta aquí retiene solo el módulo de arte. El nodo ya respondió.
        if(caso==='lenta')await p.route(/\/arte-red\.js\?v=/,async r=>{await esperar(600);await r.continue();});
        await abrir();
        await p.waitForFunction(()=>!document.querySelector('#red').hidden && !document.querySelector('#m-yo.anda'));
        assert.equal(await p.locator('#red-motor svg').count(),0);
        const boton=caso==='atajo'?'#esc-datos [data-salto="costo"]':'#pestanas [data-pestana="graficos"]';
        const grafico=caso==='atajo'?'#c-lienzo svg':'#lienzo svg';
        await p.evaluate(({boton,grafico})=>{
          const tiempo=(nombre)=>performance.measure('g-'+nombre,{start:'primer-toque'});
          document.querySelector(boton).addEventListener('click',()=>{
            performance.mark('primer-toque');
            const revisar=()=>{
              const tiene=s=>document.querySelector(s)&&!performance.getEntriesByName('g-'+s).length;
              if(tiene(grafico))tiempo(grafico);
              if(tiene('#red-hora use'))tiempo('#red-hora use');
              if(tiene('#red-motor .re-conductor'))tiempo('#red-motor .re-conductor');
              else requestAnimationFrame(revisar);
            };
            requestAnimationFrame(()=>requestAnimationFrame(revisar));
          },{capture:true,once:true});
        },{boton,grafico});
        await p.locator(boton).press('Enter');
        await p.locator('#pu-red').press('Enter');
        await p.waitForFunction(()=>performance.getEntriesByName('g-#red-motor .re-conductor').length);
        await p.waitForSelector(grafico);
        const datos=await p.evaluate(grafico=>{
          const suma=(k)=>performance.getEntriesByName('g-'+k).reduce((s,x)=>s+x.duration,0);
          return {curva:suma(grafico), marcas:suma('#red-hora use'), arte:suma('#red-motor .re-conductor'),
            cambio:suma('irAPestana'), calendario:suma('calendario'), precio:suma('pintarMercado'),
            costo:suma('pintarCosto'), tarjeta:suma('pintarTarjeta'), puente:suma('actualizarPuente'), horario:suma('mostrarMarcas')};
        },grafico);
        assert.ok(datos.curva>0&&datos.arte>0&&datos.marcas>0);
        if(caso==='atajo' && nombre==='actual')assert.equal(datos.precio,0,'Precio ya no participa en el atajo');
        if(!grupos.has(clave))grupos.set(clave,[]);
        grupos.get(clave).push(datos);
        if(process.env.MUESTRAS)console.log(width,clave,i,JSON.stringify(datos));
      }finally{await cerrar();}
    }
    for(const [caso,grupo] of grupos){
      const mediana={};
      for(const k of Object.keys(grupo[0])){
        const v=grupo.map(m=>m[k]).sort((a,b)=>a-b);
        mediana[k]=Number(((v[Math.floor(v.length/2)]+v[Math.floor((v.length-1)/2)])/2).toFixed(2));
      }
      console.log(width,caso,JSON.stringify(mediana));
    }
  }
}finally{await b.close();s.parar();control?.parar();}

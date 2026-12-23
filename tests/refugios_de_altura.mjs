// 239–240 · Cotas artificiales en memoria. Nunca se graban en el libro.
// Se llega a 10 millones de BTC y se deja la última cumbre en el horizonte.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {pagina,servidor} from './segunda_base.mjs';
import {refugioDeHito,nombreRefugio,nombreHito,rotuloHito} from '../app/static/lib.js';

// Al minuto el libro vuelve a pedir las compras. También en una pasada
// lenta debe leer la cota que se está visitando, sin cambiar de montaña.
const libros=new WeakMap();
async function pintarCota(p,sats,{dia='2027-02-03',hora=11,primera=0}={}){
  const compra=(x,id,tipo,fecha)=>({id,tipo,sats:x,fecha,monto:x*.0005,precio:50000,extra:0});
  const total=Math.max(primera,sats);
  const compras=total?[compra(total,1,'compra','2026-09-02')]:[];
  if(primera>sats)compras.push(compra(primera-sats,2,'venta','2026-09-12'));
  libros.set(p,compras);
  const info=await p.evaluate(async({compras,dia,hora})=>{
    const modulo=n=>import(document.querySelector('link[href^="/'+n+'.js"]').href);
    const {S}=await modulo('estado'),{pintar}=await modulo('pintar');
    localStorage.setItem('libro.dia',dia);
    window.libroCielo.fijarHora(hora);
    window.dispatchEvent(new Event('libro:clima'));
    S.compras=compras;
    pintar({montana:true});
    return Array.from(document.querySelectorAll('#m-campos .campo'),e=>Number(e.dataset.m));
  },{dia,hora,compras});
  await p.waitForFunction(m=>document.querySelectorAll('.m-bandera').length===m.length && m.every(x=>document.querySelector('.m-bandera[data-m="'+x+'"]')),info);
  return info;
}
const b = await chromium.launch(), s = await servidor('portafolio');
const recorridos = [
  [390, [[1e12,14],[1e15,21],[1e9,8],[1e6,18]]],
  [320, [[99999,10],[100000,18],[1e6-1,14,1e6],[1e7,8],[1e15,22]]],
  [1360,[[1e7-1,10],[1e7,15],[1e8,7],[1e15,20]]],
];

async function comprobarInterior(p,m,tipo) {
  const lamina = p.locator('#rf-lamina');
  // Esperar la entrada de la ficha sin parar el humo ni los osos. En el
  // faro también se prueba volver desde el botón al borde de la pantalla.
  await p.locator('#m-tarjeta').evaluate(el=>Promise.allSettled(el.getAnimations().map(a=>a.finished)));
  const visita=p.locator('#m-interior');
  if (m===1e8) await visita.evaluate(b=>b.scrollIntoView({block:'start',inline:'center'}));
  await visita.click();
  await p.waitForSelector('#d-refugio[open]');
  assert.equal(await p.getAttribute('#d-refugio','data-estancia'),tipo);
  assert.equal(await p.innerText('#rf-t'),nombreRefugio(tipo));
  assert.equal(await lamina.locator(`.rf-cuarto.rf-${tipo}`).count(),1);
  assert.ok(await lamina.locator('.rf-ventana .vl').count());
  assert.equal(await lamina.locator('svg').count(),0);
  assert.ok(await p.locator('#d-refugio').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  if (tipo==='reloj') {
    // La esfera y su movimiento responden al control, no a la hora local.
    const manecillas=()=>lamina.locator('.rf-agujas i').evaluateAll(n=>n.map(x=>x.style.rotate));
    assert.deepEqual(await manecillas(),['187.5deg','90deg']);
    await p.locator('#rf-instante').press('ArrowRight');
    await p.waitForSelector('#rf-instante[aria-valuetext^="06:30"]');
    assert.deepEqual(await manecillas(),['195deg','180deg']);
    const fallos=await p.evaluate(async()=> (await axe.run('#d-refugio',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(x=>x.id));
    assert.deepEqual(fallos,[]);
  }
  assert.ok((await p.innerText('#rf-cota')).toLowerCase().includes(nombreHito(m).toLowerCase()));
  await p.keyboard.press('Escape');
  await p.waitForSelector('#m-interior:focus');
  await p.waitForSelector('#rf-lamina .rf-cuarto',{state:'detached'});
}

try {
  for(const [width,casos] of recorridos) {
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height:width===320?660:936,muestra:true,
      tema:width===320?'claro':'oscuro',efectos:width===390?'todos':'ninguno',
      lector:width===320,config:width===320?{letra:'muy-grande'}:{}});
    p.setDefaultTimeout(18000);
    try {
      await abrir();
      await p.route('**/api/compras',r=>r.request().method()==='GET' && libros.has(p)
        ?r.fulfill({json:libros.get(p)}):r.continue());
      if(width===390)await p.evaluate(axe.source);
      const visitados=new Set();
      for(const [total,hora,primera] of casos) {
        const valores=await pintarCota(p,total,{hora,primera});
        if (width===390 && total===1e9) {
          const mismaCota=await p.evaluate(async()=>{
            const {actualizarSuave}=await import(document.querySelector('link[href^="/datos.js"]').href);
            const faro=document.querySelector('.m-bandera[data-refugio="faro"]');
            await actualizarSuave();
            return faro?.isConnected;
          });
          assert.equal(mismaCota,true,'el refresco debe conservar el faro');
        }
        const etiquetas=await p.locator('#m-etiquetas .campo-txt:not(.etapa-txt)').allTextContents();
        assert.ok(etiquetas.length>=valores.length-(width===320?1:0),`${width} · ${total} · ${etiquetas}`);
        // Los trazos se comparten sin perder ninguna muesca ni duplicar
        // la sombra de la siguiente. Las menores solo la reciben al activarse.
        const sombras=await p.locator('#m-etapas').evaluate(caja=>{
          const marcas=Array.from(caja.querySelectorAll('.etapa'));
          const visibles=marcas.filter(g=>g.matches('.sig,:not(.menor)'));
          const lineas=visibles.map(g=>{
            const l=g.querySelector('.etapa-tick');
            return `M${l.getAttribute('x1')} ${l.getAttribute('y1')}L${l.getAttribute('x2')} ${l.getAttribute('y2')}`;
          });
          const trazos=Array.from(caja.querySelectorAll('.etapa-sombra'),p=>p.getAttribute('d')||'');
          return [trazos.length<=2,lineas.every(d=>trazos.some(t=>t.includes(d))),
            trazos.join('').split('M').length-1===lineas.length,
            !!caja.querySelector('.sig')===!!caja.querySelector('.sig .etapa-sombra')];
        });
        assert.deepEqual(sombras,[true,true,true,true],`sombras en ${width} · ${total}`);
        for(const m of valores) {
          const tipo=refugioDeHito(m), rotulo=rotuloHito(m);
          const bandera=p.locator(`.m-bandera[data-m="${m}"]`);
          assert.equal(await bandera.getAttribute('data-refugio'),tipo);
          const nombre=await bandera.getAttribute('aria-label');
          assert.ok(nombre.includes(nombreRefugio(tipo))&&nombre.includes(nombreHito(m)));
          const campo=p.locator(`.campo[data-m="${m}"]`);
          assert.equal(await campo.getAttribute('data-refugio'),tipo);
          const texto=m<1e8 && await campo.evaluate(el=>el.classList.contains('es-cima')) ? rotulo+' sats' : rotulo;
          if(width!==320) assert.ok(etiquetas.includes(texto),`${width} · ${m} · ${etiquetas}`);
          // Las dos cajas se miden en el mismo fotograma. Al volver de la
          // ficha todavía puede estar desplazándose la página hacia el foco.
          const acierto=await bandera.evaluate((b,probar)=>{
            const casa=document.querySelector(`.campo[data-m="${b.dataset.m}"]`);
            const boton=b.getBoundingClientRect();
            const dentro=el=>{
              const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
              const visible=!probar || document.elementFromPoint(x,y)===b;
              return visible && r.width>0 && r.height>0 && boton.left<=x && x<boton.right && boton.top<=y && y<boton.bottom;
            };
            return [boton.width>=44 && boton.height>=44,dentro(casa.querySelector('.campo-ico')),dentro(casa.querySelector('.banderin,.insignia'))];
          },width===1360 && total===1e7-1);
          assert.deepEqual(acierto,[true,true,true],`toque de ${m} a ${width} px`);
          if(width===1360 && m!==1e7 || width===320 && m!==(primera||valores.at(-1))) continue;
          await bandera.click();
          const ficha=p.locator('#m-tarjeta');
          await ficha.waitFor();
          assert.equal(await ficha.getAttribute('data-refugio'),tipo);
          assert.equal(await ficha.getAttribute('data-estado'),m<=total?'alcanzado':m<=primera?'regreso':'futuro');
          assert.equal(await p.innerText('#m-puesto strong'),rotulo);
          assert.ok(await ficha.evaluate(el=>el.scrollWidth<=el.clientWidth+1),`ancho de ${rotulo} en ${width}`);
          if(width===390 || primera || width===320 && m===1e16) await comprobarInterior(p,m,tipo);
          visitados.add(tipo);
          await p.keyboard.press('Escape');
          await p.waitForSelector('.m-bandera:focus');
          // Al salir del interior y de la ficha, la bandera ha de seguir
          // bajo el dedo. El relieve y las casas conservan el encuadre.
          const regreso = await bandera.evaluate(b=>{
            const marco=b.closest('.escena'), r=b.getBoundingClientRect();
            const centro=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
            return [marco.scrollLeft,marco.scrollTop,document.activeElement===b,centro===b];
          });
          assert.deepEqual(regreso,[0,0,true,true],`regreso a ${rotulo} en ${width} px`);
        }
      }
      if(width===390)assert.equal(visitados.size,12);
      if(width===1360){
        for(const [ancho,alto] of [[820,540],[1440,780]]){
          await p.setViewportSize({width:ancho,height:alto});
          await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
          await pintarCota(p,1e6,{hora:10});
          const destino=await p.evaluate(()=>{
            const centro=el=>{
              const r=el.getBoundingClientRect();
              return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
            };
            const cima=document.querySelector('#m-campos .es-cima');
            return [
              centro(cima.querySelector('.banderin'))?.dataset.m,
              centro(cima.querySelector('.campo-ico'))?.dataset.m,
              centro(document.querySelector('#s-ocultar'))?.closest('button')?.id,
              centro(document.querySelector('#s-sats'))?.closest('[role=button]')?.id,
            ];
          });
          assert.deepEqual(destino,['10000000','10000000','s-ocultar','s-saldo-v'],`controles de cabecera y cima en ${ancho} × ${alto}`);
        }
      }
      console.log('OK · refugios de altura',width,[...visitados].join(' '));
    }finally{await cerrar()}
  }
}finally{await b.close();s.parar()}

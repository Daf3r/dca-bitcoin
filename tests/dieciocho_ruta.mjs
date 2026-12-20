// 392 · La miniatura y el farol deben coincidir con el dato y con el botón,
// aunque lectura, tamaño de letra, barra reducida y ancho sean distintos.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

// Una cantidad puede romperse en dos líneas sin producir scroll horizontal.
// Medimos las líneas de texto y verificamos que la postal sigue siendo táctil.
async function comprobarResumen(p) {
  const estado=await p.evaluate(()=>{
    const lineas=n=>{
      const rango=document.createRange();
      rango.selectNodeContents(n);
      return rango.getClientRects().length;
    };
    const figuras=[...document.querySelectorAll('#t-pueblos > svg')];
    const botones=[...document.querySelectorAll('#t-paradas button')];
    document.querySelector('.tr-valle').scrollIntoView({block:'center',behavior:'instant'});
    const paradas=botones.map((boton,i)=>{
      const r=figuras[i].getBoundingClientRect();
      const area=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      return [lineas(boton),area===boton,boton.getBoundingClientRect().height>=44];
    });
    const insignias=[...document.querySelectorAll('#res-med-lista b')].map(b=>lineas(b)<=b.textContent.trim().split(/\s+/).length);
    return {paradas,insignias};
  });
  assert.deepEqual(estado.paradas,Array.from({length:3},()=>[1,true,true]));
  assert.ok(estado.insignias.length>=2&&estado.insignias.every(Boolean));
  await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
}

// Probar el recorte que ejecuta el navegador. Comprobar solo el atributo d
// no descubre un recorte desplazado al origen de la caja de los mares.
async function comprobarLuna(p) {
  const muestras=await p.evaluate(async()=>{
    const {luna}=await import(document.querySelector('link[href^="/montana.js"]').href);
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 160 120');
    Object.assign(svg.style,{position:'fixed',left:'0',top:'0',zIndex:10000,width:'160px',height:'120px'});
    document.body.append(svg);
    try {
      return [false,true].flatMap(local=>[0,.25,.5,.75].map(fase=>{
        // El andén y la plaza dibujan en coordenadas locales. La escena
        // principal utiliza directamente las del cielo.
        svg.innerHTML=local ? '<g transform="translate(100 70)">'+luna(0,0,40,fase)+'</g>' : luna(100,70,40,fase);
        const mares=svg.querySelector('.luna-mares path');
        mares.style.pointerEvents='fill';
        return [84,117].map(x=>document.elementFromPoint(x,65)===mares);
      }));
    } finally {svg.remove();}
  });
  const ciclo=[[false,false],[false,true],[true,true],[true,false]];
  assert.deepEqual(muestras,[...ciclo,...ciclo]);
}

const nav = await chromium.launch(), libro = await servidor('portafolio');
try {
  for (const [lector, tema, letra, medidas] of [
    [true, 'claro', 'muy-grande', [[320,640],[760,840]]],
    [false, 'oscuro', '', [[390,844],[320,660],[844,390],[1280,800]]],
  ]) {
    const {p, abrir, cerrar, foto} = await pagina(nav, libro.url, {
      width:medidas[0][0],height:medidas[0][1],lector,muestra:true,tema,
      efectos:'ninguno',config:{letra,pestanas:'si'},dia:'2026-12-20',hora:17,
    });
    try {
      p.setDefaultTimeout(40_000);
      await p.clock.setFixedTime(new Date('2026-12-20T17:00:00-06:00'));
      await abrir();
      if (!lector) await comprobarLuna(p);
      assert.equal(await p.locator('#anotar').isVisible(),!lector);
      for (const [width,height] of medidas) {
        await p.setViewportSize({width,height});
        await p.evaluate(()=>document.fonts.ready);
        await p.click('#pestanas [data-pestana="resumen"]');
        await p.waitForSelector('#tramo');
        await comprobarResumen(p);
        const movil=width<1100;
        for (const tab of ['graficos','historia','movimientos']) {
          await p.click('#pestanas [data-pestana="'+tab+'"]');
          await p.waitForSelector('#principal[data-pestana="'+tab+'"]');
          await p.waitForSelector('#minicab:visible');
          await p.evaluate(()=>new Promise(fin=>requestAnimationFrame(()=>requestAnimationFrame(()=>fin()))));
          const geometria = await p.evaluate(()=>{
            const el=s=>document.querySelector(s), caja=s=>el(s).getBoundingClientRect();
            const mini=caja('#minicab'), alt=caja('#minicab-alt'), punto=caja('.mc-punto');
            const precio=caja('#minicab-precio'), saldo=caja('#minicab-saldo');
            const avance=Number(el('#minicab-alt').style.getPropertyValue('--p'));
            const boton=caja('#pestanas [aria-current="true"]'), barra=caja('#pestanas');
            const luz=getComputedStyle(el('#pestanas'),'::before');
            const foco=barra.left + el('#pestanas').clientLeft + parseFloat(luz.left)
              + parseFloat(luz.width)/2 + new DOMMatrixReadOnly(luz.transform).m41;
            return {
              desborde:document.documentElement.scrollWidth-innerWidth,
              margen:caja('#principal').top - mini.bottom,
              cabe:saldo.left>=0 && saldo.right<=alt.left && alt.right<=precio.left && precio.right<=innerWidth,
              avance:avance>=0 && avance<=1 && punto.width>0 && Math.abs(punto.left+punto.width/2 - (alt.left+avance*alt.width))<1,
              farol:luz.display==='none' || luz.content==='none'?null:Math.abs(foco-boton.left-boton.width/2),
              indicador:parseFloat(luz.width)<=boton.width+1,
              quieta:el('.mc-punto').getAnimations().length===0,
            };
          });
          const aviso=[lector,width,tab,JSON.stringify(geometria)].join(' ');
          assert.ok(geometria.desborde<=0 && geometria.cabe && geometria.avance && geometria.quieta,aviso);
          if(movil)assert.ok(Math.abs(geometria.margen)<2,aviso);
          if(!movil || height>520)assert.ok(geometria.farol!==null && geometria.farol<=1.5 && geometria.indicador,aviso);
          else assert.equal(geometria.farol,null,aviso);
          if(tab==='movimientos')await foto('ruta-'+width+'-'+tema);
        }
        await p.locator('#minicab').click();
        await p.waitForFunction(()=>scrollY<1);
        console.log('392 ·',tema,width,'altitud, lectura, farol y vuelta a la cima');
      }
    } finally {await cerrar();}
  }
} finally {
  await nav.close();
  libro.parar();
}

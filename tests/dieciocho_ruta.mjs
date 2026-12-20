// 392 · La miniatura y el farol deben coincidir con el dato y con el botón,
// aunque lectura, tamaño de letra, barra reducida y ancho sean distintos.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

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
      await abrir();
      assert.equal(await p.locator('#anotar').isVisible(),!lector);
      for (const [width,height] of medidas) {
        await p.setViewportSize({width,height});
        await p.evaluate(()=>document.fonts.ready);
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

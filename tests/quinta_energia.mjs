// 145 · Detecta regresiones visuales e interactivas, sin simular ahorro
// del sistema operativo ni medir consumo eléctrico o fps de hardware real.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';
const casos=[
  ['lluvia','2026-07-10','15'],
  ['farolitos','2026-09-14','19'],
  ['nochebuena','2026-12-24','23.92'],
];
const b=await chromium.launch(),s=await servidor('portafolio');
try {
  console.log('escena,efectos,dpr,animaciones,posiciones_oso,gesto_ms,animaciones_cabecera,animaciones_fuera');
  for(const [nombre,dia,hora] of casos) for(const efectos of ['todos','esenciales']){
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width:430,height:873,escala:3,tema:'oscuro',muestra:true,efectos,dia,hora});
    p.setDefaultTimeout(35000);
    // Solo contar posiciones distintas durante el ascenso de apertura.
    await p.addInitScript(()=>{
      let previo;
      window.pasos=0;
      const seguir=()=>{
        const oso=document.querySelector('#m-yo'), pos=oso?.getAttribute('transform');
        if(pos && pos!==previo){window.pasos++;previo=pos}
        if(!oso || oso.classList.contains('anda') || window.pasos<2) requestAnimationFrame(seguir);
      };
      requestAnimationFrame(seguir);
    });
    await abrir();
    await p.waitForFunction(()=>document.querySelector('#m-yo:not(.anda)'));
    const alFrente=()=>p.evaluate(()=>document.querySelector('#montana').getAnimations({subtree:true}).filter(a=>a.playState==='running').length);
    const inicial=await p.evaluate(()=>{
      const r=document.documentElement, C=window.libroCielo;
      return {dpr:devicePixelRatio,efectos:r.dataset.efectos,pasos:window.pasos,
        lluvia:r.hasAttribute('data-lluvia'),farolitos:C.turnoDelAnio(C.dia(),C.hora())==='p14-farolitos',
        nochebuena:r.hasAttribute('data-navidad') && r.hasAttribute('data-cohetes') && Boolean(document.querySelector('#montana .cohetes'))};
    });
    assert.equal(inicial.efectos,efectos);
    assert.ok(inicial[nombre] && inicial.pasos>1,nombre+' '+JSON.stringify(inicial));
    const anim=await alFrente();
    if(efectos==='todos') await foto('valle-'+nombre);
    const boton=p.locator('.m-bandera').first();
    await boton.evaluate(e=>e.addEventListener('pointerdown',()=>{window.gesto=performance.now()},{once:true}));
    await boton.tap();
    await p.waitForSelector('#m-tarjeta:visible');
    const gesto=await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(Math.round(performance.now()-window.gesto))))));
    assert.ok(Number.isFinite(gesto));
    await p.keyboard.press('Escape');
    await p.tap('#pestanas [data-pestana="movimientos"]');
    await p.waitForSelector('#lista .fila');
    await p.waitForTimeout(800);
    // La pestaña deja como máximo 56 px detrás de la cabecera y su margen.
    await p.waitForSelector('html[data-minicab][data-escena-fuera]',{state:'attached'});
    const cabecera=await alFrente();
    assert.equal(cabecera,0);
    assert.ok(await p.evaluate(()=>document.querySelector('.escena').getBoundingClientRect().bottom<=60));
    await p.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
    await p.waitForSelector('html[data-escena-fuera]',{state:'attached'});
    await p.waitForTimeout(450);
    const fuera=await alFrente();
    if(fuera)console.error(nombre,efectos,await p.evaluate(()=>document.querySelector('#montana').getAnimations({subtree:true}).filter(a=>a.playState==='running').map(a=>a.animationName)));
    assert.equal(fuera,0);
    await p.tap('#pestanas [data-pestana="resumen"]');
    await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    await p.waitForSelector('html:not([data-escena-fuera]) #m-yo:visible');
    assert.equal(await p.locator('#m-yo').count(),1);
    if(efectos==='todos') {
      await p.waitForFunction(()=>document.querySelector('#montana').getAnimations({subtree:true}).some(a=>a.playState==='running'));
    }
    console.log([nombre,efectos,inicial.dpr,anim,inicial.pasos,gesto,cabecera,fuera].join(','));
    await cerrar();
  }
}finally{await b.close();s.parar()}

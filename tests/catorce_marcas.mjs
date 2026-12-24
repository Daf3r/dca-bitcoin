// Solo el cambio de vista pedido en la barra o por deslizamiento
// recuerda el lugar de lectura. Un atajo de otra sección conserva su destino.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const s=await servidor('portafolio'),b=await chromium.launch();
try{
  for(const [width,height,lector] of [[390,640,false],[320,640,true],[1440,620,false]]){ // 502 · bajo, para que el Diario pueda subir hasta la cabecera
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height,muestra:true,lector,
      tema:lector?'claro':'oscuro',efectos:lector?'ninguno':'todos',dia:'2026-12-14',hora:8});
    p.setDefaultTimeout(25000);
    if(lector)await p.emulateMedia({reducedMotion:'reduce'});
    await abrir();
    const ir=v=>p.locator('#pestanas button[data-pestana="'+v+'"]');
    const y=id=>p.locator(id).evaluate(e=>Math.round(e.getBoundingClientRect().top));
    const situar=(id,margen)=>p.locator(id).evaluate((e,m)=>{
      window.scrollBy({top:e.getBoundingClientRect().top-m,behavior:'instant'});
    },margen);
    const asentar=async()=>{
      await p.waitForFunction(()=>!document.querySelector('#principal[data-entra], #principal.entra, #m-yo.anda'));
      await p.evaluate(async()=>{
        let estable=0, y=scrollY;
        for(let i=0;i<150&&estable<3;i++){
          await new Promise(requestAnimationFrame);
          estable=scrollY===y?estable+1:0;
          y=scrollY;
        }
        if(estable<3)throw new Error('scroll sin asentarse');
      });
      // La primera entrada de una tarjeta comienza en IntersectionObserver,
      // tras el primer fotograma del desplazamiento. Esperar también su final.
      await p.waitForFunction(()=>!document.querySelector('#principal [data-aparece]'));
    };
    await asentar();
    const margen=width<1100?78:162;
    await situar('#diario',margen);
    await asentar();
    const antes=await y('#diario');
    assert.ok(Math.abs(antes-margen)<15,'la noticia se coloca bajo la cabecera: '+width+' '+antes);
    // Aquí el teclado ya está en la barra. locator.press() llamaría a
    // focus() centrando el botón fijo del escritorio antes de pulsarlo.
    await ir('resumen').evaluate(e=>e.focus({preventScroll:true}));
    await p.keyboard.press('ArrowRight');
    await p.keyboard.press('ArrowRight');
    assert.equal(await y('#diario'),antes,'el foco recorre la barra sin mover la lectura');
    await p.keyboard.press('Enter');
    await asentar();
    assert.ok(await ir('historia').evaluate(e=>e===document.activeElement));
    if(lector)assert.ok(!await p.evaluate(()=>document.getAnimations().some(a=>a.animationName==='pe-entra')));
    await situar('#historia',-245);
    await asentar();
    const vuelta=await y('#historia');
    await p.keyboard.press('End');
    assert.ok(await ir('movimientos').evaluate(e=>e===document.activeElement));
    await p.keyboard.press('Home');
    assert.ok(await ir('resumen').evaluate(e=>e===document.activeElement));
    assert.equal(await y('#historia'),vuelta,'Inicio y Fin conservan la posición');
    await p.keyboard.press('Enter');
    await asentar();
    assert.ok(Math.abs(await y('#diario')-antes)<4,'regreso al Diario en '+width);
    assert.ok(await ir('resumen').evaluate(e=>e===document.activeElement));
    const pulsar=async vista=>{
      // La barra pegajosa ya es visible. Un clic real en el icono evita
      // que el controlador centre a la fuerza el contenedor que lo aloja.
      const r=await ir(vista).boundingBox();
      assert.ok(r.y>=0&&r.y+r.height<=height+1);
      await p.mouse.click(r.x+r.width/2,r.y+r.height/2);
      await asentar();
    };
    await pulsar('historia');
    assert.ok(Math.abs(await y('#historia')-vuelta)<4,'posición independiente de Historia en '+width);
    await pulsar('resumen');
    assert.ok(Math.abs(await y('#diario')-antes)<4,'misma noticia también con el ratón en '+width);
    if(width<1100){
      // El gesto sale de un botón con foco. Ese foco no puede quedar en el panel que desaparece.
      await p.locator('#dia-abrir').evaluate(e=>e.focus({preventScroll:true}));
      await p.locator('#diario').evaluate(el=>{
        const mover=(tipo,x)=>el.dispatchEvent(new TouchEvent(tipo,{bubbles:true,
          touches:tipo==='touchend'?[]:[new Touch({identifier:1,target:el,clientX:x,clientY:250})]}));
        mover('touchstart',212);mover('touchmove',99);mover('touchend',99);
      });
      await asentar();
      assert.ok(await ir('graficos').evaluate(e=>e===document.activeElement));
      await ir('graficos').click();
      await p.waitForFunction(()=>scrollY<2);
      await ir('resumen').click();
      await asentar();
      assert.ok(Math.abs(await y('#diario')-antes)<4);
    }
    const datos=await p.evaluate(async()=>{
      const {irAPestana,fijarModoPestanas}=await import(document.querySelector('link[href^="/pestanas.js"]').href);
      fijarModoPestanas(false);fijarModoPestanas(true);
      irAPestana('historia',{desplazar:false});
      return [...Object.keys(localStorage),...Object.keys(sessionStorage)].filter(k=>/pestana.*(posicion|scroll|marca)/.test(k));
    });
    assert.deepEqual(datos,[]);
    await ir('resumen').click();
    await p.waitForFunction(()=>document.getElementById('principal').getBoundingClientRect().top>=30);
    await cerrar();
    console.log('297 · ida y vuelta al Diario, foco, gesto y cambio de presentación',width);
  }
}finally{s.parar();await b.close();}

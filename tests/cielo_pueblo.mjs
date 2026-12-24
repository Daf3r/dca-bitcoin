// 230 · Una misma noche en las cuatro paradas. Solo se mueve la estela
// en el horario del calendario del valle y con todos los efectos.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  for(const [width,efectos] of [[390,'todos'],[1440,'todos'],[320,'ninguno'],[768,'esenciales']]){
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height:1000,dia:'2026-12-13',hora:18.5,
      muestra:true,tema:'oscuro',efectos,lector:width===320,config:width===320?{letra:'muy-grande'}:{}});
    try{
      p.setDefaultTimeout(40000);
      await abrir();
      await p.click('#m-pueblo');
      const paisaje=p.locator('#pu-paisaje'), luna=paisaje.locator('#pu-fase'), sol=paisaje.locator('.pu-sol');
      const cambiar=async (h,dia='2026-12-13')=>p.evaluate(({h,dia})=>{
        localStorage.setItem('libro.dia',dia);
        window.libroCielo.fijarHora(h);
        window.dispatchEvent(new Event('libro:clima'));
      },{h,dia});
      const foto=async nombre=>{
        if(process.env.CAPTURAS)await paisaje.screenshot({path:process.env.CAPTURAS+'/cielo-'+nombre+'-'+width+'.png'});
      };
      const fase=async ()=>{
        assert.ok(await luna.isVisible() && !await sol.isVisible());
        assert.ok(await luna.evaluate(async el=>{
          const {luna}=await import(document.querySelector('link[href^="/montana.js"]').href);
          const C=window.libroCielo, g=document.createElementNS('http://www.w3.org/2000/svg','g');
          g.innerHTML=luna(0,0,19,C.faseLunar(),{conejo:C.conejo(C.dia(),C.hora())});
          return el.querySelector('.astro')?.getAttribute('d')===g.querySelector('.astro').getAttribute('d') &&
            el.querySelector('.luna-mares path')?.getAttribute('d')===g.querySelector('.luna-mares path').getAttribute('d');
        }),'fase y mares de la misma noche que la montaña');
        assert.ok(await paisaje.evaluate(e=>e.querySelector('#pu-recorte path').getAttribute('d')===e.querySelector('#pu-fase .astro').getAttribute('d')),'la foto de la luna se recorta con esa fase');
      };
      const trazos=async (hay,mueve=false)=>{
        assert.equal(await paisaje.evaluate(e=>e.hasAttribute('data-geminidas')),hay);
        const fugaces=paisaje.locator('.pu-fugaz');
        assert.equal(await fugaces.evaluateAll(a=>a.filter(e=>e.getAnimations().length).length),mueve?2:0);
        // El modo discreto oculta el texto del diálogo aunque se conserve la descripción.
        assert.equal((await p.textContent('#pu-texto')).includes('Gemínidas'),hay);
      };

      assert.ok(await sol.isVisible() && !await luna.isVisible());
      await trazos(false);
      await cambiar(19);
      await fase();
      await trazos(true,efectos==='todos');
      const luz=p.locator('#pu-luces');
      await luz.focus();
      await paisaje.locator('svg').first().evaluate(el=>el.dataset.marca='misma');
      const antes=await luna.locator('.astro').getAttribute('d');
      await cambiar(21.5);
      await fase();
      assert.notEqual(await luna.locator('.astro').getAttribute('d'),antes);
      assert.equal(await paisaje.locator('svg').first().getAttribute('data-marca'),'misma');
      assert.ok(await luz.evaluate(el=>document.activeElement===el));
      assert.equal(await paisaje.locator('[data-figura]').getAttribute('data-figura'),'orion');
      await foto('plaza');
      if(width===390){
        await p.click('#pu-clima');
        await p.waitForSelector('#d-tiempo[open]');
        assert.equal(await paisaje.locator('.pu-fugaz').first().evaluate(e=>getComputedStyle(e).animationPlayState),'paused');
        await p.click('#mt-cerrar');
        await p.waitForSelector('#d-tiempo[open]',{state:'detached'});
        assert.equal(await paisaje.locator('.pu-fugaz').first().evaluate(e=>getComputedStyle(e).animationPlayState),'running');
        for(const atributo of ['data-ligero','data-discreto']){
          await p.evaluate(a=>document.documentElement.toggleAttribute(a,true),atributo);
          await trazos(true);
          if(atributo==='data-discreto')assert.equal(await p.innerText('#pu-texto'),'');
          await p.evaluate(a=>document.documentElement.toggleAttribute(a,false),atributo);
        }
        await p.emulateMedia({reducedMotion:'reduce'});
        await trazos(true);
        await p.emulateMedia({reducedMotion:'no-preference'});
        await trazos(true,true);
      }
      for(let i=1;i<4;i++){
        await p.click('#pu-despues');
        await fase();
        await trazos(true,efectos==='todos');
        if(i===2){
          // La luna no atraviesa el área de giro de las aspas ni siquiera al rotar.
          assert.ok(await luna.evaluate(g=>{
            // (494) Las aspas giran alrededor de su eje; la más larga mide media foto.
            const m=g.closest('.pu-calle').querySelector('.pu-aspas'), eje=getComputedStyle(m).transformOrigin.split(' ').map(parseFloat);
            const caja=m.offsetParent.getBoundingClientRect(), l=g.closest('.pu-luna').getBoundingClientRect();
            const dx=l.x+l.width/2-(caja.x+m.offsetLeft+eje[0]), dy=l.y+l.height/2-(caja.y+m.offsetTop+eje[1]);
            return Math.hypot(dx,dy) > l.width/2 + m.offsetWidth/2;
          }),'la luna debe quedar fuera de las aspas');
        }
        if(width===390)await foto('parada-'+i);
      }
      await cambiar(4.99,'2026-12-14');
      await fase();
      await trazos(true,efectos==='todos');
      await cambiar(5,'2026-12-14');
      assert.ok(await sol.isVisible() && !await luna.isVisible());
      await trazos(false);
      await cambiar(3,'2026-12-15');
      await trazos(true,efectos==='todos');
      await cambiar(21,'2026-12-15');
      await trazos(false);
      if(width===390){
        await cambiar(21,'2026-07-07');
        await fase();
        assert.equal(await paisaje.locator('[data-figura]').getAttribute('data-figura'),'alacran');
        await cambiar(21,'2026-09-07');
        assert.equal(await paisaje.locator('[data-figura]').count(),0);
        await cambiar(21,'2029-06-25');
        await fase();
        // (494) La luna es una foto recortada por su fase; en el eclipse se tiñe de cobre.
        assert.match(await paisaje.locator('.pu-disco').evaluate(e=>getComputedStyle(e).backgroundImage),/^linear-gradient\(rgba\(216, 98, 58.+foto-pueblo-luna\.webp/);
      }
      await cambiar(21,'2026-12-24');
      await fase();
      await trazos(false);
      assert.ok(await paisaje.evaluate(e=>e.scrollWidth<=e.clientWidth+1 &&
        document.documentElement.scrollWidth<=innerWidth+1));
      await p.click('#pu-cerrar');
      await p.waitForSelector('#pu-paisaje .pu-calle',{state:'detached'});
      console.log('OK · Cielo del pueblo',width,efectos);
    }finally{await cerrar()}
  }
}finally{await b.close();s.parar()}

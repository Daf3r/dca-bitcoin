// 232–236 · El mismo pueblo en la portada y al entrar en cada calle.
// Un libro de muestra o una cuenta de lectura, sin orígenes externos.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  for(const [width,height,efectos] of [[390,844,'todos'],[320,768,'ninguno'],[1280,960,'esenciales'],[1920,1080,'todos']]){
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height,dia:'2026-12-01',hora:9,
      tema:width===1280?'claro':'oscuro',muestra:true,lector:width===320,efectos,config:width===320?{letra:'muy-grande'}:{}});
    try{
      p.setDefaultTimeout(40000);
      await abrir();
      await p.waitForSelector('#montana .v-pino-nav.v-pn',{state:'attached'});
      // Las dos pinturas se usan, sin añadir capas al follaje.
      for(const color of [0,1])assert.ok((await p.getAttribute('.v-pn-esfera.v-pe-'+color,'d')).length>0);
      await p.click('#m-pueblo');
      const plaza=p.locator('#pu-paisaje'), luz=p.locator('#pu-luces'), calle=plaza.locator(':scope > .pu-calle');
      const ir=async i=>p.locator('#pu-menu button').nth(i).click();
      const momento=async(dia,hora,espera)=>{
        await p.evaluate(({dia,hora})=>{
          localStorage.setItem('libro.dia',dia);
          window.libroCielo.fijarHora(hora);
          window.dispatchEvent(new Event('libro:clima'));
        },{dia,hora});
        assert.equal(await calle.getAttribute('data-fiesta'),espera||null,dia+' a las '+hora);
        assert.equal(await plaza.locator('.pu-diciembre').count(),espera?1:0);
        // (494) El pino, las guirnaldas y las flores de pascua van en la foto de diciembre.
        const fondo=await plaza.locator('.pu-fondo').evaluate(e=>getComputedStyle(e).backgroundImage);
        assert.equal(/foto-pueblo-plaza-navidad-(dia|tarde|noche|lluvia)\.webp\?v=/.test(fondo),Boolean(espera),fondo);
        assert.equal(await plaza.locator('.pu-f-plaza-posada').count(),espera==='posada'?1:0);
        assert.ok(await p.locator('#d-pueblo').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      };
      await momento('2026-12-01',9,'mercado');
      assert.equal(await plaza.locator('.pu-canasta').count(),1);
      assert.ok(await plaza.evaluate(el=>{
        const r=cl=>el.querySelector(cl).getBoundingClientRect();
        const a=r('.pu-campana'), b=r('#pu-luces');
        return a.x>=b.x && a.right<=b.right && a.y>=b.y && a.bottom<=b.bottom && b.width>=44;
      }),'el botón y la campana coinciden');
      await luz.focus();
      for(const estado of ['true','false']){
        await p.keyboard.press('Space');
        assert.equal(await luz.getAttribute('aria-pressed'),estado);
        assert.equal(await plaza.locator('.pu-destello.pu-farol').isVisible(),estado==='true');
      }
      await calle.evaluate(el=>el.dataset.prueba='misma');
      await momento('2026-12-01',9.5,'mercado');
      assert.equal(await calle.getAttribute('data-prueba'),'misma');
      assert.ok(await luz.evaluate(el=>document.activeElement===el));
      await momento('2026-12-16',19,'posada');
      assert.ok((await p.textContent('#pu-texto')).includes('posada'));
      const gestos=()=>plaza.evaluate(el=>el.getAnimations({subtree:true})
        .filter(a=>['pu-guia','pu-madera'].includes(a.animationName)).length);
      assert.equal(await gestos(),efectos==='todos'?2:0);
      if(width===390){
        await p.click('#pu-clima');
        assert.equal(await plaza.locator('.pu-destello.pu-farol').evaluate(el=>getComputedStyle(el).animationPlayState),'paused');
        await p.click('#mt-cerrar');
        await p.waitForSelector('#d-tiempo[open]',{state:'detached'});
        for(const atributo of ['data-discreto','data-ligero']){
          await p.evaluate(a=>document.documentElement.toggleAttribute(a,true),atributo);
          assert.equal(await gestos(),0);
          if(atributo==='data-discreto')assert.equal(await p.innerText('#pu-texto'),'');
          await p.evaluate(a=>document.documentElement.toggleAttribute(a,false),atributo);
        }
        await p.emulateMedia({reducedMotion:'reduce'});
        assert.equal(await gestos(),0);
        await p.emulateMedia({reducedMotion:'no-preference'});
        assert.equal(await gestos(),2);
        // El final de cada turno se prueba con el mismo diálogo abierto.
        await momento('2026-12-13',19,'mercado');
        const fugaz=await plaza.locator('.pu-fugaz').first().elementHandle();
        assert.equal(await plaza.locator('.pu-rasgueo').count(),1);
        await momento('2026-12-13',21.5,'mercado');
        assert.equal(await plaza.locator('.pu-rasgueo').count(),0);
        assert.ok(await fugaz.evaluate(el=>el.isConnected),'al marcharse el guitarrista la estela sigue en su lugar');
        for(const [dia,hora,escena] of [
          ['2026-11-30',19,''], ['2026-12-01',0,'mercado'], ['2026-12-15',19,'mercado'],
          ['2026-12-16',18.49,'mercado'], ['2026-12-16',18.5,'posada'], ['2026-12-23',19.99,'posada'],
          ['2026-12-23',20,'mercado'], ['2026-12-24',11.5,'tamales'], ['2026-12-24',17.75,'cena'],
          ['2026-12-24',21,'misa'], ['2026-12-24',23+40/60,'abrazo'], ['2026-12-25',.9,'abrazo'],
          ['2026-12-25',1,'mercado'], ['2026-12-25',9,'regalos'], ['2026-12-25',12,'cena'],
          ['2026-12-31',19,'fiesta'], ['2026-12-31',23,'espera'], ['2027-01-01',0,'nuevo'],
          ['2027-01-01',12,'visitas'], ['2027-01-06',0,'reyes']]){
          await momento(dia,hora,escena);
        }
      }
      await momento('2027-01-06',15,'reyes');
      for(const [i,adorno] of [[1,'.pu-chocolate'],[2,'.pu-papel'],[3,'.pu-madera']]){
        await ir(i);
        assert.equal(await calle.getAttribute('data-fiesta'),'reyes');
        assert.ok(await plaza.locator(adorno).isVisible());
        assert.equal(await gestos(),i===3&&efectos==='todos'?1:0);
        assert.equal(await luz.count(),0);
      }
      await ir(0);
      await momento('2027-01-07',12,'');
      assert.equal(await gestos(),0);
      assert.equal(await plaza.locator('.pu-oficio').count(),1);
      assert.ok((await p.textContent('#pu-texto')).includes('pintor'));
      await p.click('#pu-cerrar');
      await p.waitForSelector('#d-pueblo[open]',{state:'detached'});
      assert.ok(await p.locator('#m-pueblo').evaluate(el=>el===document.activeElement));
      console.log(width+' px · campana, fiestas, cuatro calles, cambio de temporada y regreso');
    }finally{await cerrar()}
  }
}finally{await b.close();s.parar()}

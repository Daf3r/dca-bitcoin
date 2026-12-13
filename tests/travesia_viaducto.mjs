// 220 · El billete y las marcas siguen al bloque elegido. Datos de un nodo ficticio.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  for(const [width,hora,tema] of [[390,8,'oscuro'],[1440,19,'claro'],[320,18,'oscuro'],[768,9,'claro'],[844,21,'oscuro'],[2560,14,'claro']]){
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height:width===844?390:950,muestra:true,lector:width===320,hora,tema,
      efectos:width===320?'ninguno':width===844?'esenciales':'todos',config:width===320?{letra:'muy-grande',contraste:'alto'}:{}});
    try{
      p.setDefaultTimeout(35000);
      const red=p.locator('#red-ultima'), puente=red.locator('summary'), horas=red.getByRole('radio');
      const billete=red.locator('#red-billete'), eleccion=red.locator('[aria-checked="true"]');
      const cambiar=async estado=>p.evaluate(async estado=>{
        const modulo=n=>import(document.querySelector('link[href^="/'+n+'.js"]').href);
        const {S}=await modulo('estado'),{pintarRed}=await modulo('red');
        S.red={...S.red,...estado}; S.redRecibida=Date.now();pintarRed();
      },estado);
      const comprobar=async indice=>{
        assert.equal(await eleccion.count(),1);
        assert.equal(await red.locator('button[tabindex="0"]').count(),1);
        assert.ok(await horas.nth(indice).evaluate(el=>el===document.activeElement&&el.tabIndex===0));
        assert.ok(await red.locator('#red-aguja').isVisible());
        assert.equal(await red.locator('use[data-billete]').getAttribute('data-i'),String(indice));
        assert.ok(await red.evaluate(el=>el.scrollWidth<=el.clientWidth+1 &&
          document.documentElement.scrollWidth<=innerWidth+1 && [...el.querySelectorAll('button')].every(
            x=>x.offsetHeight>=48 && x.offsetWidth>=48 && x.scrollWidth<=x.clientWidth+1
          )));
      };
      const foto=async n=>{
        if(process.env.CAPTURAS)await red.screenshot({path:process.env.CAPTURAS+'/billete-'+n+'-'+width+'.png'});
      };
      // Al faltar la ilustración aún tienen que funcionar la vía, las horas y el teclado.
      if(width===768)await p.route(/\/arte-red\.js\?v=/,r=>r.abort());
      await abrir();
      await p.click('#pestanas [data-pestana=graficos]');
      await puente.waitFor();
      if(width!==768)await p.waitForSelector('#red-hora .re-puente');
      assert.equal(await red.locator('button').count(),0,'el horario no se prepara hasta abrir el puente');
      await puente.press('Enter');
      assert.equal(await horas.count(),8);
      await puente.press('Tab');
      await comprobar(0);
      assert.match(await billete.innerText(),/978,409/);
      await p.keyboard.press('ArrowRight');
      await comprobar(1);
      await foto('inicial');
      await p.keyboard.press('End');
      await comprobar(7);
      await p.keyboard.press('ArrowLeft');
      await comprobar(6);
      await p.keyboard.press('Home');
      await comprobar(0);
      const columnas=await horas.evaluateAll(ns=>ns.filter(n=>n.offsetTop===ns[0].offsetTop).length);
      await p.keyboard.press('ArrowDown');
      await comprobar(columnas===8?1:columnas);
      await p.keyboard.press('ArrowUp');
      await comprobar(0);
      // En El Salvador son las 00:02 del 1 de enero de 2027. La segunda y tercera
      // marca tienen la misma hora y distintas alturas, la primera está adelantada.
      const ahora=Date.parse('2027-01-01T06:02:00Z')/1000;
      const horaNodo=[ahora+300,ahora-180,ahora-180,ahora-3601,ahora-1700];
      const alturas=[1000003,1000002,1000001,1000000,999999];
      await cambiar({ahora,hora:horaNodo,alturas_hora:alturas,bloque:{altura:1000003,ts:ahora+300}});
      assert.equal(await horas.count(),4);
      await horas.first().click();
      assert.match(await billete.innerText(),/adelantada/i);
      assert.equal(await p.innerText('#red-t'),'Hora adelantada');
      assert.match(await billete.innerText(),/2027/);
      assert.match(await horas.first().getAttribute('aria-label'),/00:07:00.*adelantada/i);
      await horas.nth(1).click();
      assert.match(await billete.innerText(),/1,000,002/);
      assert.match(await billete.innerText(),/31 dic.*2026/);
      assert.equal(await horas.nth(1).locator('time').innerText(),'23:59:00');
      assert.equal(await horas.nth(2).locator('time').innerText(),'23:59:00');
      assert.notEqual(await horas.nth(1).getAttribute('aria-label'),await horas.nth(2).getAttribute('aria-label'));
      if (width===390) await horas.nth(2).tap();
      else await horas.nth(2).click();
      await comprobar(2);
      assert.match(await billete.innerText(),/1,000,001/);
      await foto('repetida');
      // Otro bloque no roba ni desplaza la elección. Se conserva al mudar el nodo de columna.
      await cambiar({ahora,hora:[ahora-5,...horaNodo],alturas_hora:[1000004,...alturas],bloque:{altura:1000004,ts:ahora-5}});
      await comprobar(3);
      assert.match(await billete.innerText(),/1,000,001/);
      if(width===1440){
        for(const w of [980,1600,1440]){
          await p.setViewportSize({width:w,height:950});
          await p.waitForFunction(w=>innerWidth===w && document.documentElement.hasAttribute('data-red-lado')===(w===1440),w);
          await comprobar(3);
        }
      }
      await p.evaluate(axe.source);
      assert.deepEqual(await p.evaluate(async()=>(await axe.run('#red-ultima',{
        runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
      })).violations.map(v=>[v.id,v.nodes[0]?.target,v.nodes[0]?.failureSummary])),[]);
      await p.keyboard.press('Escape');
      assert.ok(await puente.evaluate(e=>document.activeElement===e && !e.parentElement.open));
      assert.ok(await red.locator('#red-aguja').isHidden());
      await puente.press('Enter');
      await cambiar({hora:[ahora-20],alturas_hora:null});
      await horas.first().focus();
      await comprobar(0);
      assert.match(await billete.innerText(),/Altura sin datos/);
      assert.doesNotMatch(await billete.innerText(),/1,000,00/);
      await eleccion.dispatchEvent('keydown',{key:'BrowserBack',bubbles:true,cancelable:true});
      assert.ok(await puente.evaluate(e=>document.activeElement===e && !e.parentElement.open));
      await puente.press('Enter');
      await horas.first().focus();
      await cambiar({hora:[]});
      assert.ok(await billete.isHidden());
      assert.equal(await horas.count(),0);
      assert.ok(await puente.evaluate(e=>e===document.activeElement));
      assert.match(await red.innerText(),/Ningún bloque/i);
      await cambiar({hora:null});
      assert.ok(await red.isHidden());
      assert.ok(await p.locator('#red').evaluate(e=>e===document.activeElement));
      await cambiar({estado:'sin-conexion',edad:400});
      assert.ok(await p.locator('#red-vacia').evaluate(e=>e===document.activeElement));
      await cambiar({estado:'al-dia',edad:0,hora:[]});
      assert.ok(await p.locator('#red').evaluate(e=>e===document.activeElement));
      console.log('OK · Billetes',width);
    }finally{await cerrar();}
  }
}finally{await b.close();s.parar();}

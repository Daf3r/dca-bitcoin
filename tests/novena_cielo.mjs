import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {servidor,pagina} from './segunda_base.mjs';

const b=await chromium.launch(), s=await servidor('portafolio');
try {
  for(const [width,height] of [[1280,720],[320,640],[844,390]]){
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height,muestra:true,tema:'oscuro',lector:width===320,
      config:width===320?{letra:'muy-grande'}:{}});
    try{
      await abrir();
      await p.evaluate(axe.source);
      await p.click('#pestanas [data-pestana=historia]');
      await p.click('#dh-vistas [data-vh=constelacion]');
      await p.click('#dh-taller');
      await p.waitForSelector('#dv-tv');
      assert.equal(await p.locator('#dv-tv:disabled').count(),1);
      await p.click('#dv-brillo');
      const origen=await p.getAttribute('#dv-escena .dv-hebra','points');
      const almacen=()=>p.evaluate(()=>Object.entries(localStorage).filter(([k])=>/constela|trazo|proyeccion|estrella/i.test(k)));
      const antes=await almacen();
      const estrellas=()=>p.locator('#dv-taller .dv-estrellas').evaluate(e=>getComputedStyle(e).animationPlayState);
      assert.equal(await estrellas(),'running');
      await p.click('#dv-tv');
      const d=p.locator('#proyeccion');
      await d.waitFor();
      assert.equal(await estrellas(),'paused');
      const leyenda=await d.innerText();
      assert.doesNotMatch(leyenda,/[\d$@]|sats|btc|compra|Luna|Ana\b/i);
      assert.equal(await d.locator('.dv-hebra').getAttribute('points'),origen);
      const tecla=k=>p.keyboard.press(k);
      const anillo=()=>d.locator('.dv-brote circle').first().getAttribute('cx');
      const primero=await anillo();
      await tecla('Enter');
      assert.ok(await p.locator('#proyeccion[data-pausa]').count());
      await tecla('ArrowRight');
      assert.notEqual(await anillo(),primero);
      await tecla('ArrowLeft');
      assert.equal(await anillo(),primero);
      await foto('proyeccion-'+width);
      const campo=()=>d.locator('figure > svg').getAttribute('viewBox');
      const todo=await campo();
      await tecla('ArrowUp');
      assert.notEqual(await campo(),todo);
      await tecla('ArrowDown');
      assert.equal(await campo(),todo);
      assert.ok(await d.evaluate(el=>[...el.querySelectorAll('button:not([hidden]),h2,figure')].every(e=>{
        const r=e.getBoundingClientRect();return r.top>=0 && r.left>=0 && r.right<=innerWidth+1 && r.bottom<=innerHeight+1;
      })));
      const v=await p.evaluate(async()=>(await axe.run(document.querySelector('#proyeccion'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']},resultTypes:['violations']})).violations.map(v=>[v.id,v.nodes[0]?.target]));
      assert.deepEqual(v,[]);
      await tecla('Escape');
      await d.waitFor({state:'detached'}); // la ventana se quita cuando termina de irse (642)
      assert.equal(await estrellas(),'running');
      assert.equal(await p.evaluate(()=>document.activeElement.id),'dv-tv');
      await tecla('Escape');
      await p.waitForFunction(()=>!document.querySelector('.dv-hebra'));
      assert.deepEqual(await almacen(),antes);
      console.log('OK · cielo y mando',width);
    }finally{await cerrar();}
  }
}finally{s.parar();await b.close();}

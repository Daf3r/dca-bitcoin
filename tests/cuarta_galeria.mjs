// 137 · Recorrer una obra no altera el libro. La visita a Movimientos es reversible.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { pagina, servidor } from './segunda_base.mjs';

const browser = await chromium.launch();
const srv = await servidor('mil');
try {
  for (const width of [320,430,1440]) {
    const lector = width === 320;
    const {p, abrir, cerrar} = await pagina(browser, srv.url, {
      width, height: width === 320 ? 640 : 873, lector,
      efectos: lector ? 'ninguno' : 'todos', tema: width === 430 ? 'oscuro' : 'claro',
      config: lector ? {letra:'muy-grande', contraste:'alto'} : {},
    });
    // Con seis obras, el día 14 la portada muestra la partitura.
    if (lector) await p.clock.setFixedTime(new Date('2026-12-14T20:15:04Z'));
    await abrir();
    await p.evaluate(axe.source);
    await p.click('#pestanas [data-pestana="historia"]');
    const vistas = p.locator('#dh-vistas');
    await vistas.waitFor();
    // El adorno inferior sube 17 unidades en el SVG. Debe quedar
    // aire incluso con los días desplegados o con varias cifras.
    const comprobarPie = async id => {
      const margen = await p.locator(id+' .h-partitura').evaluate(svg=>{
        const textos=[...svg.querySelectorAll('.hp-num,.hp-eti')];
        return svg.viewBox.baseVal.height - Math.max(...textos.map(t=>{
          const r=t.getBBox();
          return r.y+r.height;
        }));
      });
      assert.ok(Number.isFinite(margen) && margen>=20,id+' · margen inferior de la partitura '+margen);
    };
    if (lector) {
      assert.equal(await p.locator('#dh-hoy-lienzo .h-partitura').count(),1);
      await comprobarPie('#dh-hoy-lienzo');
      assert.match(await p.innerText('#dh-hoy-desc'),/notas en \d+ semanas de 2026/);
      assert.equal(await p.locator('#dh-hoy-lienzo .hp-semana').count(),0,'la portada no ofrece tocar una semana');
    }
    assert.equal(await vistas.locator('button svg').count(),6);
    assert.equal(await p.locator('#dh-v-linea > details').count(),4,'el bosque del año, el pasaporte, las llegadas (522) y el camino, dentro del libro (504)');
    const actual = () => vistas.locator('[aria-pressed="true"]').getAttribute('data-vh');
    const accesible = async () => {
      // El contenedor de la pestaña se desliza y pasa de 0 a 1 de opacidad.
      // Medir los colores finales sin desactivar el efecto ni omitir contraste.
      await p.waitForFunction(() => !document.getElementById('principal').hasAttribute('data-entra'));
      assert.equal(await p.locator('#historia').evaluate(el => getComputedStyle(el).opacity), '1');
      const fallos = await p.evaluate(async () => {
        const r = await axe.run(document.querySelector('#dh-galeria'), {
          runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}, resultTypes:['violations'],
        });
        return r.violations.map(v => [v.id,v.nodes.slice(0,2).map(n => [n.target,n.failureSummary])]);
      });
      assert.deepEqual(fallos,[]);
    };
    await accesible();
    const campo = p.locator('#dh-recorrer');
    const contenido = async vista => {
      const r = await p.evaluate(() => {
        const g = document.querySelector('#dh-galeria');
        return {
          ancho:document.documentElement.scrollWidth - innerWidth,
          fuera:g.scrollWidth-g.clientWidth,
          texto:g.innerHTML.match(/NaN|undefined|Infinity/)?.[0] ?? '',
          nodos:g.querySelectorAll('#dh-lienzo *').length,
          toques:[...g.querySelectorAll(document.getElementById('dh-objeto').dataset.viaje==='camara'
            ? '#dh-fechas input, #dh-cortina input' : '#dh-pasos button')].every(b=>b.offsetWidth>=48 && b.offsetHeight>=48),
        };
      });
      if (vista==='partitura') await comprobarPie('#dh-lienzo');
      assert.ok(r.ancho<=1 && r.fuera<=1 && !r.texto && r.nodos<=400 && r.toques, vista+' '+width+' '+JSON.stringify(r));
    };
    await vistas.locator('[data-vh="tronco"]').press('End');
    assert.equal(await actual(),'partitura');
    await vistas.locator('[data-vh="partitura"]').press('ArrowRight');
    assert.equal(await actual(),'tronco');
    await vistas.locator('[aria-pressed="true"]').click();
    assert.equal(await vistas.locator('[aria-pressed="true"]').count(),0,'tocar el cuadro elegido lo cierra');
    for (const vista of ['tronco','constelacion','torre','manta','estratos','partitura']) {
      await vistas.locator('[data-vh="'+vista+'"]').click();
      assert.equal(await actual(), vista);
      await p.waitForSelector('#dh-lienzo > svg');
      await contenido(vista);
      const camara=vista==='tronco',rio=vista==='estratos';
      const valorInicial=camara?'50':rio?await campo.getAttribute('max'):'0';
      assert.equal(await campo.inputValue(),valorInicial);
      if (vista==='partitura') assert.equal(await p.locator('#dh-lienzo .hp-vacia').count(),1);
      if (camara) {
        assert.equal(await p.locator('#dh-cortina input').count(),1);
        const lectura=await p.textContent('#dh-detalle');
        await campo.press('ArrowRight');
        assert.equal(await campo.inputValue(),'51');
        assert.match(await campo.getAttribute('aria-valuetext'),/^51% del \d+ [a-z]{3} \d{4}, 49% del \d+ [a-z]{3} \d{4}$/);
        assert.equal(await p.textContent('#dh-detalle'),lectura);
        await p.fill('#dh-hasta',await p.inputValue('#dh-desde'));
        assert.equal(await p.innerText('#dh-diferencia strong'),'0 sats');
        await contenido(vista);
        await accesible();
      } else {
        const antes = await p.locator('#dh-sig').evaluate(b=>b.getBoundingClientRect().top + scrollY);
        await campo.press(rio?'Home':'ArrowRight');
        assert.equal(await campo.inputValue(),'1');
        if (vista==='partitura') assert.ok(await p.locator('#dh-lienzo .hp-dia').count()>0);
        assert.equal(await campo.getAttribute('aria-valuetext'),await p.textContent('#dh-detalle'));
        assert.ok(await p.isDisabled('#dh-ant'));
        const despues = await p.locator('#dh-sig').evaluate(b=>b.getBoundingClientRect().top + scrollY);
        assert.ok(Math.abs(antes-despues)<1,vista+' '+width+' '+antes+' → '+despues);
        await contenido(vista);
        if (vista==='partitura' || width===320 || rio) await accesible();
      }
      if (width===430 || vista==='partitura') {
        assert.ok(await p.isVisible('#dh-ver'),vista+' '+await p.innerText('#dh-detalle'));
        const detalle = await p.innerText('#dh-detalle');
        await p.click('#dh-ver');
        await p.waitForSelector('#db-volver');
        await p.waitForFunction(()=>document.activeElement?.id==='t-compras');
        assert.match(await p.inputValue('#l-desde'),/^\d{4}-\d\d-\d\d$/);
        assert.ok(await p.inputValue('#l-hasta') >= await p.inputValue('#l-desde'));
        assert.ok(await p.locator('#lista .fila').count()>0);
        await p.click('#db-volver');
        assert.equal(await actual(),vista);
        assert.equal(await p.evaluate(()=>document.activeElement?.id),'dh-ver');
        assert.equal(await p.innerText('#dh-detalle'),detalle);
      }
      if(!camara) {
        await campo.press('End');
        assert.ok(await p.isDisabled('#dh-sig'));
        if(rio)await campo.press('Home');
      }
      await p.click('#dh-limpiar');
      assert.equal(await campo.inputValue(),valorInicial);
      if(rio||camara)assert.ok(await p.isHidden('#dh-limpiar'));
      else assert.ok(await p.isHidden('#dh-ver'));
    }
    await p.click('#dh-anios [data-anio="todos"]');
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.anio),'todos');
    await comprobarPie('#dh-lienzo');
    await p.click('#dh-tocar');
    await p.waitForSelector('#dh-objeto[data-suena] .pieza.sonando');
    await p.waitForFunction(()=>document.querySelector('#dh-recorrer').valueAsNumber>1);
    assert.equal(await p.locator('.dh-rasgueo').evaluate(el=>getComputedStyle(el).animationName!=='none'), !lector);
    await p.click('#dh-tocar');
    assert.ok(await p.isHidden('#dh-objeto[data-suena]'));
    assert.equal(await campo.inputValue(),'0');
    await p.click('#dh-tocar');
    await p.click('#pestanas [data-pestana="resumen"]');
    assert.equal(await p.locator('#dh-objeto[data-suena],#dh-objeto .sonando').count(),0);
    if (lector) {
      // El mismo libro agrupa tanto las estrellas como las notas por semanas.
      await p.evaluate(()=>{ location.hash='tv'; });
      await p.waitForSelector('#tv-marco.vis #tvm-lienzo[data-vh="constelacion"] svg');
      assert.match(await p.innerText('#tvm-desc'),/por semana con compras/);
      assert.doesNotMatch(await p.innerText('#tvm-desc'),/elige/i);
      await p.clock.setFixedTime(new Date('2026-12-14T20:55:04Z'));
      await p.evaluate(async()=>{
        const tv=await import(document.querySelector('link[rel=modulepreload][href^="/tv.js"]').href);
        tv.latir();
      });
      await p.waitForSelector('#tv-marco.vis #tvm-lienzo .h-partitura');
      assert.match(await p.innerText('#tvm-desc'),/notas en \d+ semanas/);
      assert.equal(await p.locator('#tvm-lienzo .hp-semana').count(),0);
      await comprobarPie('#tvm-lienzo');
    }
    await cerrar();
    console.log('OK galería',width,lector?'lectura':'edición');
  }
} finally { srv.parar(); await browser.close(); }

import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { servidor,pagina } from './segunda_base.mjs';
const b=await chromium.launch(), s=await servidor('portafolio');
try {
  for (const width of [1120,430,320]) {
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height:width===320?630:875,muestra:true,
      lector:width===320,tema:width===430?'claro':'oscuro',efectos:width===320?'ninguno':'todos',
      config:width===320?{letra:'muy-grande'}:{}});
    p.setDefaultTimeout(22000);
    await abrir();
    await p.evaluate(axe.source);
    assert.equal(await p.locator('#rf-lamina > *').count(),0);
    const estaciones=await p.locator('.m-bandera').evaluateAll(bs=>bs.map(b=>Number(b.dataset.m)));
    const reloj=()=>p.evaluate(()=>[localStorage.getItem('libro.dia'),localStorage.getItem('libro.hora')]);
    const antes=await reloj();
    let conFecha=0;
    for(const m of estaciones) {
      const b=p.locator(`.m-bandera[data-m="${m}"]`);
      await b.focus();
      await b.press('Enter');
      assert.equal(await p.locator('#m-interior').count(),1);
      await p.click('#m-interior');
      await p.waitForSelector('#d-refugio[open]');
      assert.ok(await p.locator('#d-refugio').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
      // El cuarto y el lago son fotos del valle en 3D: ningún dibujo, y con su imagen cargada (500).
      assert.equal(await p.locator('#rf-lamina svg').count(),0);
      assert.match(await p.locator('#rf-lamina .rf-cuarto').evaluate(e=>getComputedStyle(e).backgroundImage),/foto-cuarto-/);
      assert.match(await p.locator('#rf-lamina .rf-ventana .vl').first().evaluate(e=>getComputedStyle(e).backgroundImage),/foto-vista-/);
      const tipo=await p.getAttribute('#d-refugio','data-estancia');
      assert.equal(tipo,m<1e6?'cabana':m<1e7?'mirador':'observatorio');
      const animaciones=()=>p.locator('#rf-lamina').evaluate(e=>e.getAnimations({subtree:true}).map(a=>a.animationName));
      if (width===320) assert.deepEqual(await animaciones(),[]);
      else assert.ok((await animaciones()).includes('rf-subir'));
      const hora=p.getByRole('slider',{name:'Hora del paisaje'});
      const lamina=p.locator('#rf-lamina');
      const inicial=await hora.inputValue();
      const fondo=()=>lamina.locator('.rf-ventana .vl').evaluateAll(l=>l.filter(e=>e.style.opacity!=='0').map(e=>e.className+e.style.opacity+e.style.zIndex).sort().join());
      const tarde=await fondo();
      await hora.press('Home');
      await p.waitForSelector('#rf-instante[aria-valuetext^="00:00"]');
      assert.equal(await p.getAttribute('#d-refugio','data-franja'),'noche');
      assert.match(await hora.getAttribute('aria-valuetext'),/00:00/);
      // El cielo de la ventana es el de la hora: a mediodía no es el de medianoche.
      const noche=await fondo();
      await hora.fill('48');
      await p.waitForSelector('#rf-instante[aria-valuetext^="12:00"]');
      assert.notEqual(await fondo(),noche);
      await hora.press('Home');
      await p.waitForSelector('#rf-instante[aria-valuetext^="00:00"]');
      await hora.press('ArrowRight');
      await p.waitForSelector('#rf-instante[aria-valuetext^="00:15"]');
      await hora.press('End');
      await p.waitForSelector('#rf-instante[aria-valuetext^="23:45"]');
      await p.click('#rf-restablecer');
      assert.equal(await hora.inputValue(),inicial);
      assert.equal(await fondo(),tarde);
      if(await p.isVisible('#rf-llegada')) {
        conFecha++;
        const actual = await p.innerText('#rf-fecha');
        await p.click('#rf-llegada');
        assert.notEqual(await p.innerText('#rf-fecha'),actual);
        assert.equal(await p.getAttribute('#rf-llegada','aria-pressed'),'true');
        assert.match(await p.innerText('#rf-fecha'),/seca|lluviosa/);
        assert.equal(await hora.inputValue(),inicial);
        await hora.press('Home');
        await p.waitForSelector('#rf-instante[aria-valuetext^="00:00"]');
        await p.click('#rf-hoy');
        assert.equal(await p.innerText('#rf-fecha'),actual);
        assert.equal(await hora.inputValue(),'0');
        await p.click('#rf-restablecer');
      }
      if(width===1120 || m===1e6) await foto('refugio-'+width+'-'+tipo);
      if(m===1e6) {
        const errores=await p.evaluate(async()=> (await axe.run('#d-refugio',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(x=>x.id));
        assert.deepEqual(errores,[]);
      }
      if (width===430) {
        await p.emulateMedia({reducedMotion:'reduce'});
        assert.ok(!(await animaciones()).some(n=>n?.startsWith('rf-')));
        await p.emulateMedia({reducedMotion:'no-preference'});
      }
      await p.keyboard.press('Escape');
      await p.waitForSelector('#m-interior:focus');
      await p.waitForSelector('#rf-lamina .rf-cuarto',{state:'detached'});
      await p.keyboard.press('Escape');
      await p.waitForSelector('.m-bandera:focus');
    }
    assert.ok(conFecha>0 && conFecha<estaciones.length);
    assert.deepEqual(await reloj(),antes);
    await cerrar();
    console.log('OK · refugios',width,estaciones);
  }
} finally { await b.close();s.parar() }

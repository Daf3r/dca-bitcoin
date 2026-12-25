// 154–161 · Todo sucede en libros de prueba, sin llamadas externas.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import axe from 'axe-core';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { semanaEnTelar } from '../app/static/arte-taller.js';

assert.equal(semanaEnTelar(53,52,{x:461,y:271}),52);
assert.equal(semanaEnTelar(53,52,{x:508,y:271}),-1);
assert.equal(semanaEnTelar(80,0,{x:132,y:86}),0);

async function accesible(p,selector) {
  await p.waitForTimeout(350);
  const fallos = await p.evaluate(async sel=>{
    const e = document.querySelector(sel);
    const r = await axe.run(e,{
      runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']},
      resultTypes:['violations'],
    });
    return r.violations.map(v=>[v.id,v.nodes.slice(0,2).map(n=>[n.target,n.failureSummary])]);
  },selector);
  assert.deepEqual(fallos,[]);
}
async function recorrido(b,libro,width) {
  const s=await servidor(libro);
  const lector=width===320, muestra=libro==='portafolio', unica=libro==='hoy';
  try {
    const {p,abrir,foto,cerrar}=await pagina(b,s.url,{
      width,height:lector?640:873,muestra,lector,dia:'2026-12-12',
      tema:muestra?'oscuro':'claro',efectos:lector?'ninguno':'todos',
      config:lector?{letra:'muy-grande',contraste:'alto'}:{},
    });
    const errores = [], escrituras = [];
    p.on('console',m=>{ if(m.type()==='error') errores.push(m.text().slice(0,150)); });
    p.on('request',r=>{ if(r.method()!=='GET' && /compras|mensajes|firmas/.test(r.url())) escrituras.push(r.method()); });
    p.setDefaultTimeout(18000);
    await abrir();
    await p.evaluate(axe.source);
    const banderas=p.locator('.m-bandera');
    assert.ok((await banderas.count())>0);
    await banderas.first().focus();
    await p.keyboard.press('Enter');
    await p.waitForSelector('#m-tarjeta:not([hidden])');
    assert.equal(await p.getAttribute('#m-tarjeta','data-estado'),'futuro');
    assert.match(await p.locator('#m-tarjeta .m-lugar').evaluate(e=>getComputedStyle(e).backgroundImage),/foto-firma-/,'la ficha lleva la foto de su refugio');
    assert.equal(await p.isVisible('#m-escribir'),!lector);
    if(!unica) await accesible(p,'#m-tarjeta');
    assert.ok(await p.locator('#m-tarjeta').evaluate(e=>{
      const r=e.getBoundingClientRect();
      return r.top>=0 && r.left>=0 && r.right<=innerWidth && e.scrollWidth<=e.clientWidth+1;
    }),'Campamento fuera de la escena');
    if(muestra) {
      await foto('cumbre');
      await p.click('#m-bajar');
      assert.equal(await p.locator('.m-bandera[aria-expanded=true]').count(),1);
      assert.equal(await p.getAttribute('#m-tarjeta','data-estado'),'alcanzado');
      await p.waitForTimeout(1100);
      await accesible(p,'#m-tarjeta');
      await foto('llegada');
      const hito=await p.getAttribute('.m-bandera[aria-expanded=true]','data-m');
      const fecha=(await p.innerText('#m-tarjeta-p')).match(/\d{1,2} (?:de )?[a-z]+ (?:de )?\d{4}/)?.[0];
      assert.ok(fecha,'la ficha dice cuándo se llegó');
      await p.click('#m-revivir');
      await p.waitForSelector('dialog[open] #pe-fecha');
      assert.ok((await p.textContent('#pe-fecha')).includes(fecha),[fecha,await p.textContent('#pe-fecha')]);
      await p.click('#pe-cerrar');
      await p.waitForSelector(`.m-bandera[data-m="${hito}"]:focus`);
    } else {
      await p.keyboard.press('Escape');
      await p.waitForSelector('.m-bandera:focus');
    }
    await p.click('#pestanas [data-pestana="historia"]');
    const valor=async(id,i)=>p.locator('#dv-'+id).evaluate((r,j)=>{
      r.valueAsNumber = j;
      r.dispatchEvent(new Event('input'));
    },i);
    const posicion=()=>p.inputValue('#dh-recorrer');
    for(const vista of ['tronco','constelacion','torre','manta','estratos','partitura']) {
      await p.click(`#dh-vistas [data-vh="${vista}"]`);
      if(vista==='partitura' && !unica) {
        await p.click('#dh-sig');
        const nota=await p.textContent('#dh-detalle');
        await p.click('#dh-tocar');
        await p.waitForSelector('#dh-objeto[data-suena]');
        assert.equal(await p.textContent('#dh-pieza-k'),'Suena');
        assert.match(await p.textContent('#dh-ver'),/selección · 1/);
        assert.equal(await p.textContent('#dh-detalle'),nota);
      }
      await p.click('#dh-taller');
      await p.waitForSelector('#dv-taller[open]');
      assert.equal(await p.locator('#dh-objeto[data-suena]').count(),0);
      const modal=p.locator('#dv-taller');
      assert.equal(await modal.getAttribute('data-taller'),vista);
      if(!unica) await accesible(p,'#dv-taller');
      assert.ok(await modal.evaluate(e=>e.scrollWidth<=e.clientWidth+1),vista+' desborda');
      assert.ok(await modal.evaluate(e=>!e.querySelector('[d*="NaN"],[d*="undefined"]')));
      if(lector) assert.equal(await modal.evaluate(e=>e.getAnimations({subtree:true}).length),0);
      if(vista==='tronco') {
        if(!unica) {
          await valor('mes',1);
          await p.click('#dv-pico');
          await p.click('#dv-reproducir');
          await p.click('#dv-reproducir');
        } else assert.match(await p.textContent('#dv-grande'),/36,578/);
      } else if(vista==='constelacion') {
        await p.click('#dv-unir');
        const primera=await p.textContent('#dv-grande');
        assert.ok(await p.isDisabled('#dv-unir'));
        if(!unica) {
          await valor('estrella',2);
          await p.click('#dv-unir');
          await p.click('#dv-deshacer');
          assert.equal(await p.textContent('#dv-grande'),primera);
        }
        await p.click('#dv-brillo');
        const pts = await p.locator('#dv-taller polyline').first().evaluate(e=>Array.from(e.points,p=>[p.x,p.y]));
        assert.equal(pts.length,unica?1:7);
        assert.ok(pts.every(([x,y])=>x>0 && x<640 && y>0 && y<480));
        if(muestra) {
          const [descarga]=await Promise.all([p.waitForEvent('download'),p.click('#dv-postal')]);
          assert.match(descarga.suggestedFilename(),/^[a-z-]+\.jpg$/);
          const arte=await readFile(await descarga.path());
          assert.deepEqual([...arte.subarray(0,3)],[255,216,255]);
          // Es solo la imagen: ni cifras ni fechas ni datos añadidos al archivo.
          assert.doesNotMatch(arte.toString('latin1'),/\d sats|2026-|Luna|Exif|http:/);
          // Leer el archivo fuera de la app. La página del libro solo
          // permite cargar imágenes del propio servidor.
          const visor=await b.newPage();
          assert.deepEqual(await visor.evaluate(async bytes=>{
            const imagen=new Image();
            imagen.src=URL.createObjectURL(new Blob([new Uint8Array(bytes)],{type:'image/jpeg'}));
            await imagen.decode();
            URL.revokeObjectURL(imagen.src);
            return [imagen.naturalWidth,imagen.naturalHeight];
          },[...arte]),[1600,1200]);
          await visor.close();
        }
      } else if(vista==='torre') {
        const total=await p.textContent('#dv-grande');
        assert.equal(await p.isVisible('#dv-op-1'),!unica);
        if(!unica) await p.click('#dv-op-1');
        const porcentaje=parseInt(await p.textContent('#dv-periodo'),10);
        assert.ok(porcentaje>=50 && porcentaje<=100);
        if(!unica) {
          await p.click('#dv-quitar');
          assert.ok(parseInt(await p.textContent('#dv-periodo'),10)<50);
        }
        if(!unica) await p.click('#dv-op-3');
        assert.equal(await p.textContent('#dv-grande'),total);
      } else if(vista==='manta') {
        if(muestra) {
          assert.match(await p.textContent('#dv-grande'),/^52 semanas/);
          await p.click('#dv-tejer');
          assert.equal(await p.textContent('#dv-periodo'),'En el telar');
          await p.click('#dv-tejer');
          assert.equal(await p.textContent('#dv-periodo'),'Racha más larga');
        }
        if(unica) assert.match(await p.textContent('#dv-grande'),/^1 semana · 36,578/);
        await valor('semana',1);
      } else if(vista==='estratos') {
        if(!unica) {
          const diferencia = async()=>Number((await p.textContent('#dv-grande')).replace(/[, ]|sats/g,''));
          const antes=await diferencia();
          await p.click('#dv-invertir');
          assert.equal((await diferencia())+antes,0);
        }
        await p.click('#dv-op-2');
        assert.match(await p.textContent('#dv-periodo'),/saldo/);
      } else {
        await p.click('#dv-tocar');
        await p.waitForSelector('#dv-escena .dv-suena');
        if(!unica) {
          await p.click('#dv-op-1');
          assert.equal(await p.locator('.dv-suena').count(),0);
          await valor('fin',9999);
          assert.ok(Number(await p.inputValue('#dv-fin'))-Number(await p.inputValue('#dv-inicio'))<=15);
          await p.click('#dv-tocar');
        }
      }
      await foto(vista+'-'+width);
      if(vista==='partitura'){
        await p.keyboard.press('Escape');
        await p.waitForSelector('#dh-taller:focus');
        assert.equal(await posicion(),unica?'0':'1');
      } else {
        await p.click('#dv-volver');
        await p.waitForSelector('#dh-recorrer:focus');
        assert.ok(Number(await posicion())>0);
      }
      await modal.waitFor({state:'detached'}); // la ventana se quita cuando termina de irse (642)
      console.log('OK',libro,vista,width);
    }
    if(!unica) {
      // Una fecha de compra real cruza la semana de Año Nuevo sin
      // convertirse en el lunes de esa semana ni en el cierre del año.
      await p.click('#dh-vistas [data-vh="constelacion"]');
      let dia = null;
      for(const destino of ['manta','tronco','estratos','partitura','torre','constelacion']) {
        await p.click('#dh-taller');
        await p.click('#dv-otra');
        const enlace=await p.textContent('#dv-dia');
        if (dia===null) {
          dia=enlace;
          await accesible(p,'#dv-taller');
          assert.ok(await p.locator('#dv-taller').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
        }
        assert.equal(enlace,dia,destino);
        await p.click('#dv-ir-'+destino);
        await p.waitForSelector('#dh-lienzo:focus');
        assert.equal(await p.getAttribute('#dh-objeto','data-arte'),destino);
        assert.ok(Number(await posicion())>0,destino);
      }
      console.log('OK mismo día',libro);
    }
    assert.deepEqual(errores,[]);
    assert.deepEqual(escrituras,[]);
    await cerrar();
  } finally { s.parar(); }
}

const b=await chromium.launch();
try {
  await recorrido(b,'portafolio',430);
  await recorrido(b,'miles5000',320);
  await recorrido(b,'hoy',1280);
} finally { await b.close(); }

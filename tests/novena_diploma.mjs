// node tests/novena_diploma.mjs · en Linux, con pdftotext y pdfinfo de Poppler.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const b = await chromium.launch(), s = await servidor('portafolio');
try {
  for (const [width,lector] of [[1050,false],[320,true]]) {
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height:800,lector,muestra:true,
      tema:lector?'claro':'oscuro',efectos:'ninguno',config:lector?{letra:'muy-grande'}:{}});
    await abrir();
    const abrirCertificado=async()=>{
      await p.click('#dh-cert');
      await p.waitForSelector('#d-cert[open]');
    };
    const papel=async(format)=>{
      const pdf=await p.pdf({format,landscape:true,printBackground:true});
      const cmd=(nombre,...args)=>execFileSync(nombre,args,{input:pdf,encoding:'utf8',env:{...process.env,LC_ALL:'C'}});
      const meta=cmd('pdfinfo','-');
      assert.match(meta,/Pages:\s+1\b/);
      assert.match(meta,/Title:\s+Certificado de altitud · Libro DCA/);
      const texto=cmd('pdftotext','-','-').replace(/\s+/g,' ');
      assert.match(texto,/Certificado de altitud/);
      assert.doesNotMatch(texto,/Resumen|Estampas|Imprimir|Cerrar|Movimientos/);
      return texto;
    };
    await p.click('#pestanas [data-pestana=historia]');
    const titulo=await p.title();
    await abrirCertificado();
    const original=await p.innerText('#cert-lienzo');
    assert.match(original,/sats/);
    assert.equal(original.includes('Luna'),!lector);
    assert.equal(await p.title(),'Certificado de altitud · Libro DCA');
    if (!lector) {
      assert.doesNotMatch(await papel('A4'),/Luna|Ana|sats|BTC|racha|compras/i);
      assert.equal(await p.innerText('#cert-lienzo'),original);
    }
    await p.click('#cert-preparar');
    const copia=()=>p.locator('#cert-lienzo, #cert-desc, #cert-valores').allTextContents().then(a=>a.join(' '));
    assert.doesNotMatch(await copia(),/Luna|Ana\b|sats|BTC|racha|compras/i);
    assert.equal(await p.isVisible('#cert-nombres'),!lector);
    assert.equal(await p.locator('#cert-cifras').isChecked(),false);
    assert.ok(await p.locator('#d-cert').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await foto('diploma-'+width);
    if (!lector) {
      assert.doesNotMatch(await papel('Letter'),/Luna|Ana\b|sats|BTC|racha|compras/i);
      await p.check('#cert-nombres');
      const conNombre=await papel('A4');
      assert.match(conNombre,/Luna/);
      assert.doesNotMatch(conNombre,/sats|BTC|racha|compras/i);
      await p.uncheck('#cert-nombres');
    }
    await p.check('#cert-cifras');
    assert.match(await copia(),/BTC/);
    assert.doesNotMatch(await copia(),/Luna|Ana\b/i);
    if(!lector) assert.match(await papel('Letter'),/BTC/);
    await p.click('#cert-preparar');
    assert.equal(await p.innerText('#cert-lienzo'),original);
    await p.click('#cert-ok');
    await p.waitForFunction(t=>document.title===t,titulo);
    await abrirCertificado();
    await p.click('#cert-preparar');
    assert.equal(await p.locator('#cert-cifras').isChecked(),false);
    await p.click('#cert-ok');
    await cerrar();
    console.log('OK · diploma',width);
  }
} finally {await b.close();s.parar()}

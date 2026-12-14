import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {readFile} from 'node:fs/promises';
import axe from 'axe-core';
import {servidor,pagina} from './segunda_base.mjs';
import {archivoAnimado} from '../app/static/ritmo-postal.js';
import {postalDelDia} from '../app/static/estaciones-tv.js';

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  for(const width of [390,320,1360]){
    const quieto=width===320;
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height:width===320?690:868,muestra:true,
      lector:quieto,efectos:quieto?'ninguno':'todos',dia:'2026-12-24',hora:17,
      tema:quieto?'claro':'oscuro',config:quieto?{letra:'muy-grande'}:{}});
    p.setDefaultTimeout(30000);
    try{
      let solicita=0;
      p.on('request',r=>{if(r.url().includes('/estaciones-tv.js'))solicita++;});
      await abrir();
      await p.click('#pestanas [data-pestana=historia]');
      await p.click('#dh-anuario');
      await p.click('#an-tab-familia');
      await p.click('#an-postales');
      const dialogo=p.locator('#d-postales'),estampa=p.locator('#po-arte svg');
      assert.equal(solicita,0);
      assert.equal(await p.locator('#po-motivos [data-paisaje="fecha"]').count(),1);
      const nuevo=p.locator('#po-motivos [data-paisaje="fecha"]');
      const guardar=p.locator('#po-guardar'),fecha=p.locator('#po-fecha');
      if(width===390){
        // Abandonar durante la descarga del módulo no roba la selección.
        let liberar;
        const espera=new Promise(ok=>{liberar=ok;});
        await p.route('**/estaciones-tv.js*',async r=>{await espera;await r.continue();},{times:1});
        const visto=p.waitForRequest('**/estaciones-tv.js*');
        await nuevo.click();
        await visto;
        await p.click('#po-motivos [data-paisaje=flor]');
        liberar();
        assert.equal(await guardar.getAttribute('download'),'valle-flor.svg');
      }
      await nuevo.press('Enter');
      await p.waitForSelector('#po-guardar[download="valle-2026-12-24.svg"]');
      assert.equal(await fecha.inputValue(),'2026-12-24');
      const enMarcha=()=>estampa.evaluate(e=>e.getAnimations({subtree:true}).filter(a=>a.playState==='running').length);
      if(quieto)assert.equal(await enMarcha(),0);
      else{
        assert.ok(await enMarcha()>0);
        await p.locator('#po-pausa').press('Enter');
        assert.equal(await enMarcha(),0);
        await p.locator('#po-pausa').press('Enter');
        assert.ok(await enMarcha()>0);
      }
      await foto('252-'+width);
      await p.evaluate(axe.source);
      assert.deepEqual(await dialogo.evaluate(async d=>(await axe.run(d,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])),[]);
      assert.ok(await dialogo.evaluate(d=>d.scrollWidth<=d.clientWidth+1));
      const vieja=await guardar.getAttribute('href');
      await fecha.fill('');
      assert.equal(await guardar.getAttribute('href'),null);
      assert.equal(await estampa.count(),0);
      await fecha.fill('2024-02-29');
      assert.equal(await guardar.getAttribute('download'),'valle-2024-02-29.svg');
      assert.notEqual(await guardar.getAttribute('href'),vieja);
      const descarga=p.waitForEvent('download');
      await guardar.click();
      const archivo=await descarga;
      assert.equal(archivo.suggestedFilename(),'valle-2024-02-29.svg');
      const svg=await readFile(await archivo.path(),'utf8');
      assert.equal(svg,archivoAnimado(postalDelDia('2024-02-29')));
      assert.ok(await p.evaluate(txt=>!new DOMParser().parseFromString(txt,'image/svg+xml').querySelector('parsererror'),svg));
      assert.equal(solicita,1);
      if(width===390){
        const copia=await b.newPage();
        const peticiones=[];
        copia.on('request',r=>peticiones.push(r.url()));
        await copia.setContent(svg);
        assert.ok(await copia.evaluate(()=>document.getAnimations().length>0));
        await copia.emulateMedia({reducedMotion:'reduce'});
        assert.equal(await copia.evaluate(()=>document.getAnimations().length),0);
        assert.deepEqual(peticiones,[]);
        await copia.close();
      }
      await p.keyboard.press('Escape');
      await p.waitForSelector('#an-postales:focus');
      // El diálogo devuelve el foco antes de emitir el evento close.
      await p.waitForSelector('#po-arte svg',{state:'detached'});
      assert.equal(await guardar.getAttribute('href'),null);
      assert.equal(await fecha.inputValue(),'');
      assert.equal(await estampa.count(),0);
      console.log('252 · postal animada, fecha, archivo autónomo, privacidad y retorno',width);
    }finally{await cerrar();}
  }
}finally{await b.close();s.parar();}

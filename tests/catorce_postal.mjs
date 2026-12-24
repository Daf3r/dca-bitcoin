import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {readFile} from 'node:fs/promises';
import axe from 'axe-core';
import {servidor,pagina} from './segunda_base.mjs';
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
        await p.waitForSelector('#po-guardar[download="valle-flor.jpg"]');
      }
      await nuevo.press('Enter');
      await p.waitForSelector('#po-guardar[download="valle-2026-12-24.jpg"]');
      // (498) Una foto del valle en 3D, sin ningún trazo dibujado, y se acerca despacio.
      assert.deepEqual(await estampa.evaluate(e=>[e.querySelectorAll('*').length,e.querySelector('image').getAttribute('href').split('?')[0]]),[1,'/foto-'+postalDelDia('2026-12-24').foto+'.webp']);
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
      await p.waitForSelector('#po-guardar[download="valle-2024-02-29.jpg"]');
      assert.notEqual(await guardar.getAttribute('href'),vieja);
      const descarga=p.waitForEvent('download');
      await guardar.click();
      const archivo=await descarga;
      assert.equal(archivo.suggestedFilename(),'valle-2024-02-29.jpg');
      // El archivo es una imagen suelta, con su borde de papel y sin ningún dato del libro.
      const bytes=await readFile(await archivo.path());
      assert.deepEqual([...bytes.subarray(0,3)],[0xff,0xd8,0xff]);
      assert.ok(bytes.length>40000);
      assert.doesNotMatch(bytes.toString('latin1'),/sats|BTC|2024-02-29/);
      const medida=await p.evaluate(async datos=>{
        const i=await createImageBitmap(new Blob([new Uint8Array(datos)]));
        const c=new OffscreenCanvas(1,1).getContext('2d');
        c.drawImage(i,4,4,1,1,0,0,1,1);
        return [i.width>900&&i.height>500,[...c.getImageData(0,0,1,1).data].slice(0,3)];
      },[...bytes]);
      assert.ok(medida[0]);
      assert.ok(medida[1].every((n,k)=>Math.abs(n-[255,240,207][k])<8),'borde de papel '+medida[1]);
      assert.equal(solicita,1);
      await p.keyboard.press('Escape');
      await p.waitForSelector('#an-postales:focus');
      // El diálogo devuelve el foco antes de emitir el evento close.
      await p.waitForSelector('#po-arte svg',{state:'detached'});
      assert.equal(await guardar.getAttribute('href'),null);
      assert.equal(await fecha.inputValue(),'');
      assert.equal(await estampa.count(),0);
      console.log('252 y 498 · postal por fecha en 3D, archivo con su borde, privacidad y retorno',width);
    }finally{await cerrar();}
  }
}finally{await b.close();s.parar();}

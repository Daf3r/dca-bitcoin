import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { pagina, servidor } from './segunda_base.mjs';

const browser=await chromium.launch(), srv=await servidor('mil');
try {
  for (const width of [390,320,1440]) {
    const {p,abrir,cerrar,foto}=await pagina(browser,srv.url,{width,lector:width===320,efectos:width===320?'ninguno':'todos',tema:width===390?'oscuro':'claro'});
    await p.addInitScript(()=>{
      window.frases=[];
      Object.defineProperty(window,'speechSynthesis',{value:{
        getVoices:()=>[{lang:'es-SV',localService:true,name:'Voz de prueba'}],
        speak:u=>window.frases.push(u.text),cancel:()=>window.frases.push('fin'),speaking:true,addEventListener:()=>{}
      }});
      window.SpeechSynthesisUtterance = class { constructor(text){ this.text=text; } };
    });
    await abrir();
    await p.evaluate(axe.source);
    const accesible=async()=>{
      const fallos=await p.evaluate(async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']},resultTypes:['violations']})).violations.map(v=>[v.id,v.nodes[0].target]));
      assert.deepEqual(fallos,[]);
    };
    await p.locator('#m-pueblo').evaluate(b=>b.click());
    await p.waitForSelector('#pu-escuchar');
    assert.equal(await p.evaluate(()=>window.frases.length),0);
    await p.click('#pu-escuchar');
    assert.match(await p.evaluate(()=>window.frases.join(' ')),/plaza/);
    await p.click('#pu-despues');
    assert.equal(await p.evaluate(()=>window.frases.at(-1)),'fin');
    await p.click('#pu-escuchar');
    await p.click('#pu-cerrar');
    await p.waitForFunction(()=>document.querySelector('#pu-escuchar').getAttribute('aria-pressed')==='false');
    await p.click('#pestanas [data-pestana="historia"]');
    await p.click('#dh-bosque summary');
    const comprobarDialogo=async(id,nombre)=>{
      const dialogo=p.getByRole('dialog',{name:nombre,exact:true});
      assert.equal(await dialogo.getAttribute('id'),id);
      assert.equal(await dialogo.getByRole('banner').count(),0);
      assert.equal(await dialogo.getByRole('contentinfo').count(),0);
    };
    const postal=async (btn,archivo,w,h)=>{
      await p.click('#'+btn);
      await p.waitForSelector('#gb-vista canvas');
      await comprobarDialogo('d-grabado',btn==='dh-estaciones'?'Cuatro estaciones':'Dos bosques');
      await p.waitForSelector('#gb-guardar:enabled');
      const v=await p.locator('#gb-vista canvas').evaluate(c=>[c.width,c.height,c.getAttribute('aria-label')]);
      assert.deepEqual(v.slice(0,2),[w,h]);
      assert.doesNotMatch(v[2],/\d|sats|BTC|Daf3r|Ana/);
      await foto(archivo+width);
      if(width!==1440) await accesible();
      const [d]=await Promise.all([p.waitForEvent('download'),p.click('#gb-guardar')]);
      assert.equal(d.suggestedFilename(),archivo+'.png');
      if (process.env.CAPTURAS && width===390) await d.saveAs(process.env.CAPTURAS+'/'+archivo+'.png');
      const datos=await readFile(await d.path());
      assert.equal(datos.readUInt32BE(16),w);
      assert.equal(datos.readUInt32BE(20),h);
      const bloques=[];
      for(let i=8;i<datos.length;i+=12+datos.readUInt32BE(i)) bloques.push(datos.toString('ascii',i+4,i+8));
      assert.ok(bloques.every(x=>['IHDR','sRGB','pHYs','IDAT','IEND'].includes(x)),bloques);
      assert.equal(await p.evaluate(async ()=> {
        const cn=document.querySelector('#gb-vista canvas');
        const raw=await new Promise(r=>cn.toBlob(r));
        return raw.size;
      }),datos.length);
      await p.click('#gb-cerrar');
      await p.waitForSelector('#gb-vista canvas',{state:'detached'});
    };
    await postal('dh-estaciones','estaciones-del-valle',...(width===1440?[3172,1660]:[1600,3292]));
    await p.click('#dh-comparar');
    await p.waitForSelector('#db-regla');
    await comprobarDialogo('d-bosques','Dos años en el valle');
    await p.locator('#db-regla').evaluate(el=>{el.value=32;el.dispatchEvent(new Event('input'));});
    await postal('db-postal','dos-bosques',1504,1416);
    await p.click('#db-lista');
    await p.waitForTimeout(600);
    const b=p.locator('.db-mes').last();
    await b.focus();
    await p.waitForTimeout(350);
    const mes=await b.getAttribute('data-mes');
    const memoria=()=>p.evaluate(()=>['db-antes','db-despues','db-regla'].map(k=>document.getElementById(k).value).concat(document.querySelector('#d-bosques').scrollTop));
    const antes=await memoria();
    await b.press('Enter');
    await p.waitForSelector('#db-volver:focus');
    assert.equal(await p.inputValue('#l-desde'),mes+'-01');
    assert.equal((await p.inputValue('#l-hasta')).slice(0,7),mes);
    await p.locator('#db-dibujos').evaluate(el=>{
      const cambios=new MutationObserver(registros=>{
        for(const r of registros)for(const n of r.addedNodes)if(n.matches?.('.db-lamina'))el.cuenta++;
      });
      el.cuenta=0;
      cambios.observe(el,{childList:true});
    });
    await p.click('#db-volver');
    await p.waitForSelector('.db-mes:focus');
    assert.equal(await p.getAttribute('.db-mes:focus','data-mes'),mes);
    assert.deepEqual(await memoria(),antes);
    const dibujos=()=>p.locator('#db-dibujos').evaluate(el=>el.cuenta);
    assert.equal(await dibujos(),2,'al regresar se construye cada año una sola vez');
    await p.click('#db-sin');
    assert.equal(await dibujos(),2,'ocultar las cifras conserva el paisaje y sus animaciones');
    assert.equal(await p.locator('.db-mes').count(),0);
    assert.doesNotMatch(await p.innerText('#d-bosques'),/\d|sats|BTC/);
    await cerrar();
    console.log(width,'· Guía, dos PNG locales, foco y regreso al mes.');
  }
} finally { srv.parar();await browser.close(); }

// 336 · La cumbre habla con los refugios, sin abrir el observatorio.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';
const b=await chromium.launch(),s=await servidor('portafolio');
try {
  for(const [width,height,efectos] of [[430,873,'todos'],[1360,896,'todos'],[390,844,'esenciales']]){
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height,dia:'2026-12-19',hora:20,efectos,muestra:true,tema:'oscuro'});
    p.setDefaultTimeout(35000);
    await abrir();
    await p.waitForSelector('#m-yo:not(.anda)');
    const prueba=await p.evaluate(async()=>{
      const {saludarGuia,terminarSaludo,pasoDelGuia}=await import(document.querySelector('link[href^="/vigias.js"]').href);
      const host=document.getElementById('montana'), g=host.querySelector('#m-osos'), guia=host.querySelector('#m-yo .oso-tu');
      terminarSaludo(g);
      const baston=()=>guia.querySelector('.oso-palo').getAttribute('d');
      const vidrio=campo=>getComputedStyle(campo.querySelector('.farol-cuerpo')).fill;
      const luces=()=>[...host.querySelectorAll('#m-campos .campo')].map(vidrio).join();
      const normal=baston(),reposo=luces();
      const original=()=>[...host.querySelectorAll('#m-osos .oso-brazos,#m-yo .oso-palo')].map(el=>el.getAttribute('d')).join();
      const piezas=()=>host.querySelectorAll('#m-osos *,#m-yo *,#m-campos *').length;
      const trazos=original(),n=piezas();
      const despejado=()=>!host.querySelector('[data-responde],[data-vigia],[data-relevo],[data-senal]')&&original()===trazos&&luces()===reposo;
      if(!saludarGuia(g))return {quietos:despejado()};
      terminarSaludo(g);
      if(!despejado())return 'quedó una luz al cancelar';
      const raiz=document.documentElement;
      for(const k of ['discreto','escena-fuera','reposo']) {
        raiz.setAttribute('data-'+k,'');
        const inicia=saludarGuia(g);
        raiz.removeAttribute('data-'+k);
        if(inicia||!despejado())return k;
      }
      const instantes=[],avisos=[], t0=performance.now();
      const result=await new Promise(resolver=>{
        const limite=setTimeout(()=>{m.disconnect();resolver(false)},12500);
        const m=new MutationObserver(()=>{
          if(!g.dataset.relevo){
            clearTimeout(limite);m.disconnect();
            resolver(true);return;
          }
          const marca=host.querySelector('#m-campos [data-senal]');
          const edad=Number(host.querySelector('#m-huellas')?.dataset.desde);
          if(g.dataset.relevo==='estrella')pasoDelGuia(host,20,edad+21000);
          avisos.push(marca&&vidrio(marca));
          instantes.push([g.dataset.relevo,!!marca?.classList.contains('alcanzado'),guia.dataset.pausa??'',guia.dataset.responde??'',n===piezas(),baston()!==normal]);
        });
        m.observe(g,{attributes:true,attributeFilter:['data-relevo']});
        saludarGuia(g);
      });
      return {result,instantes,avisos,limpio:despejado(),tiempo:performance.now()-t0};
    });
    if(efectos==='todos') {
      assert.equal(prueba.result,true,JSON.stringify(prueba));
      assert.deepEqual(prueba.instantes,[['farol',true,'','',true,false],['estrella',true,'','',true,false],['saludo',true,'','faro',true,true]]);
      assert.deepEqual(prueba.avisos,Array(3).fill('rgb(255, 251, 212)'),'cada relevo enciende su cristal');
      assert.equal(prueba.limpio,true);
      assert.ok(prueba.tiempo>=3700);
      await foto('cumbre-reposo-'+width);
      await p.emulateMedia({reducedMotion:'reduce'});
      assert.equal(await p.evaluate(async()=>{
        const {saludarGuia}=await import(document.querySelector('link[href^="/vigias.js"]').href);
        return saludarGuia(document.querySelector('#m-osos'));
      }),false);
    }else assert.deepEqual(prueba,{quietos:true});
    await cerrar();
    console.log('336 · Luces, respuesta y descanso',width,efectos);
  }
} finally { await b.close(); s.parar(); }

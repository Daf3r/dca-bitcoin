// 211 y 215 · Misma hora, misma plaza. Una sola llegada y relevo de luces.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina, servidor} from './segunda_base.mjs';
const b = await chromium.launch(), s=await servidor('portafolio');
try {
  for(const [width,dia,carga] of [[390,'2026-02-20','flor'],[1280,'2026-08-11','milpa'],[320,'2026-12-13','regalos'],[430,'2026-03-11','cafe']]){
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height:850,muestra:true,dia,hora:12,tema:'oscuro',efectos:width===320?'ninguno':'todos'});
    p.setDefaultTimeout(40000);
    const plaza=p.locator('#pu-paisaje');
    const hora=async h=>p.evaluate(h=>window.libroCielo.fijarHora(h),h);
    const luces=async fase=>p.waitForSelector('#pu-paisaje[data-alumbrado="'+fase+'"]');
    const foto=async sufijo=>{
      if(process.env.CAPTURAS) await plaza.screenshot({path:process.env.CAPTURAS+'/estacion-'+sufijo+'.png'});
    };
    try{
      await abrir();
      await p.click('#m-pueblo');
      await luces('ninguna');
      assert.equal(await plaza.locator('.pu-linea').getAttribute('data-carga'),carga);
      const tren=plaza.locator('.pu-vagon');
      const repeticiones=await tren.evaluate(v=>v.getAnimations().map(a=>a.effect.getTiming().iterations));
      assert.deepEqual(repeticiones,width===320?[]:[1]);
      // 217 · El tren frena, un viajero levanta la pata y la familia responde.
      const gestos=()=>plaza.evaluate(e=>e.getAnimations({subtree:true})
        .filter(a=>['pu-asoma','pu-responde','pu-saludo'].includes(a.animationName))
        .map(a=>[a.animationName,a.effect.getTiming().delay,a.effect.getTiming().iterations]));
      const intercambio=await gestos();
      assert.equal(await tren.locator('.pu-viajero').count(),3);
      if(width===320)assert.deepEqual(intercambio,[]);
      else{
        assert.equal(intercambio.filter(([n])=>n==='pu-asoma').length,3);
        assert.equal(intercambio.filter(([n])=>n==='pu-responde').length,3);
        assert.equal(intercambio.filter(([n])=>n==='pu-saludo').length,1);
        assert.ok(intercambio.every(([,ms,veces])=>ms>=2800 && ms<=4500 && veces===1));
      }
      await tren.evaluate(v=>Promise.allSettled(v.getAnimations().map(a=>a.finished)));
      await foto(carga);
      await p.click('#pu-luces');
      await p.waitForSelector('#montana[data-plaza="si"]',{state:'attached'});
      await p.click('#pu-cerrar');
      await p.waitForSelector('#pu-paisaje .pu-calle',{state:'detached'});
      assert.equal(await p.locator('#montana').getAttribute('data-plaza'),'si');
      await p.click('#m-pueblo');
      await luces('todas');
      await hora(17);
      await luces('ninguna');
      assert.equal(await p.locator('#montana').getAttribute('data-plaza'),null);
      if(width===390){
        await hora(17.75); await luces('templo');
        assert.equal(await plaza.locator('.pu-farol').isVisible(),false);
        await hora(18); await luces('iglesia');
        assert.equal(await plaza.locator('.pu-farol').isVisible(),true);
        await hora(18.25); await luces('todas');
        await hora(22); await luces('iglesia');
        await hora(23); await luces('faroles');
        // (879) Cada capa trae sus tres luces apiladas: la de noche es la última, entera. A medio camino salían los osos partidos.
        assert.match(await plaza.locator('.pu-f').first().evaluate(e=>getComputedStyle(e).backgroundPosition),/ 100%$/);
        await foto('noche');
        assert.equal(await tren.count(),0);
      }
      if(width===1280) {
        await hora(16);
        await p.evaluate(()=>window.libroCielo.elegirClima('aguacero'));
        await p.waitForSelector('.pu-estacion');
        await tren.evaluate(v=>Promise.allSettled(v.getAnimations().map(a=>a.finished)));
        await foto('lluvia');
        await p.emulateMedia({reducedMotion:'reduce'});
        assert.deepEqual(await gestos(),[]);
      }
      await p.click('#pu-despues');
      assert.equal(await tren.count(),0);
      console.log('OK · Plaza',width,carga);
    }finally{await cerrar()}
  }
}finally{await b.close();s.parar()}

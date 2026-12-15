// El SVG definitivo y el lienzo tienen que convivir en Resumen.
// Se usan datos de demostración y el reloj público de la app.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {servidor,pagina} from './segunda_base.mjs';

const s=await servidor('portafolio'),b=await chromium.launch();
try{
  for(const [width,height] of [[1440,900],[1360,768],[320,568],[430,873]]){
    const pc=width>1000,dia=pc?'2026-03-10':'2026-12-15';
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height,escala:1,dia,hora:pc?8.05:15,muestra:true,tema:'oscuro'});
    const errores=[];
    p.on('pageerror',e=>errores.push(e.message));
    try{
      await abrir('/?motor=svg');
      const escena=p.locator('#montana > canvas.v-paseantes[data-escena]');
      await escena.waitFor();
      assert.equal(await escena.count(),1);
      assert.equal(await p.locator('dialog[open]').count(),0);
      if(pc){
        await p.waitForSelector('#montana > .v-paseantes[data-escena="familia"][data-actividad="pesca"]');
        const libre=await p.locator('#montana .lago').evaluate(lago=>{
          const cx=Number(lago.dataset.gz)/2;
          const rio=lago.querySelector('.desague');
          const rx=lago.querySelector('.lago-agua').getBBox().width/2;
          const longitud=rio.getTotalLength();
          let libre=Infinity;
          // El claro de la pareja incluye la cubeta a su derecha.
          for(let l=0;l<=longitud;l++)libre=Math.min(libre,Math.abs(rio.getPointAtLength(l).x-cx)/rx);
          return libre;
        });
        assert.ok(libre>.71,`${width} px · el cauce cruza el puesto de pesca (${libre.toFixed(2)})`);
      }else{
        for(const id of ['pan','aula']){
          assert.equal(await p.locator(`#montana .v-portada[href$="#portada-${id}"]`).count(),1,'conservar '+id);
        }
        const orden=await escena.evaluate(el=>getComputedStyle(el).zIndex);
        assert.ok(Number(orden)>0,'los zapatos se ven delante del fundido del paisaje');
      }
      assert.deepEqual(errores,[]);
      console.log('332 · Pueblo a la vista desde Resumen',width);
    }finally{await cerrar();}
  }
}finally{await b.close();s.parar();}

// 219 y 221 · Cambiar de pestaña no desplaza la página, y «Anotar» sigue dentro al girar. (695) Los atajos del saldo se quitaron de la portada.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  for(const [width,lector,junto] of [[1440,false,false],[1100,true,false],[2560,false,true]]){
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height:900,hora:lector?21:10,muestra:true,lector,
      tema:lector?'claro':'oscuro',config:junto?{pestanas:'todo'}:{}});
    try{
      p.setDefaultTimeout(35000);
      await abrir();
      // Probar el rebote entre extremos aunque el navegador salte
      // directamente al cuadro final en una máquina con mucha carga.
      if(!junto){
        const rebote=await p.evaluate(async()=>{
          const nav=document.querySelector('#pestanas');
          const entrar=id=>nav.querySelector('[data-pestana="'+id+'"]').click();
          const ancho=()=>document.documentElement.scrollWidth-innerWidth;
          // El farol se coloca en el cuadro siguiente al clic.
          const cuadros=async()=>{for(let i=0;i<3;i++)await new Promise(requestAnimationFrame)};
          entrar('resumen');
          await cuadros();
          // El farolero parpadea sin parar: eso no se termina.
          for(const a of nav.getAnimations({subtree:true}))if(a.effect.getComputedTiming().endTime!==Infinity)a.finish();
          nav.getBoundingClientRect();
          entrar('movimientos');
          await cuadros();
          const marcas=nav.getAnimations({subtree:true}).filter(a=>a.transitionProperty==='transform');
          if(!marcas.some(a=>a.effect.pseudoElement==='::before'))throw new Error('Sin indicador animado');
          let exceso=0;
          for(const t of [0,.2,.3,.35,.4,.5,.62,.7,.8,.9,1]){
            for(const a of marcas){a.pause();a.currentTime=t*a.effect.getTiming().duration}
            exceso=Math.max(exceso,ancho());
          }
          for(const a of marcas)a.finish();
          entrar('resumen');
          return exceso;
        });
        assert.ok(rebote<=1,'El indicador desplaza la página '+rebote+' px a '+width+' px');
        await p.waitForFunction(()=>!document.querySelector('#principal[data-entra]'));
      }else{
        // En «Todo junto», Anotar pasa del centro al borde al girar.
        // Medir en el propio resize descubre el primer cuadro, antes de que termine la transición.
        for(const [w,h] of [[390,844],[844,390],[320,568]]){
          const giro=await p.evaluateHandle(()=>{
            const medida={};
            window.addEventListener('resize',()=>{
              const {left,right}=document.getElementById('anotar').getBoundingClientRect();
              Object.assign(medida,{left,right,ancho:innerWidth});
            },{once:true});
            return medida;
          });
          try{
            await p.setViewportSize({width:w,height:h});
            await p.waitForFunction(m=>m.ancho,giro);
            const {left,right,ancho}=await giro.jsonValue();
            assert.ok(ancho===w && left>=0 && right<=ancho && right-left>=48,
              `Anotar al girar a ${w} px ocupa de ${left} a ${right}`);
          }finally{await giro.dispose()}
        }
      }
      console.log('OK · Pestañas y giro',width);
    }finally{await cerrar();}
  }
}finally{await b.close();s.parar();}

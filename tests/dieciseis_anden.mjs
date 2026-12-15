// 364 · La vía que no cabe en el suelo pasa al letrero de la estación.
// El relevo comparte el pulso de la sala, incluso al cambiar de orientación.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try {
  const {p,abrir,cerrar}=await pagina(b,s.url,{
    width:390,height:844,dia:'2026-12-14',hora:13,lector:true,efectos:'ninguno',
  });
  try{
    await p.clock.setFixedTime(new Date('2026-12-14T19:12:00Z'));
    await abrir('/?motor=svg#tv');
    await p.waitForFunction(()=>document.querySelector('#tvred-v').textContent && !document.querySelector('#m-yo.anda'));
    await p.evaluate(async()=>{
      const mod=k=>import(document.querySelector('link[rel=modulepreload][href^="/'+k+'.js"]').href);
      const [tv,red,{S},{chocan}]=await Promise.all([mod('tv'),mod('red'),mod('estado'),mod('lib')]);
      window.prueba={tv,red,S,chocan};
    });
    const girar=async(width,height)=>{
      await p.setViewportSize({width,height});
      await p.waitForFunction(w=>{
        const s=document.querySelector('#montana > svg[role="img"]');
        return s?.viewBox.baseVal.width===w && !document.querySelector('#m-yo.anda');
      },width);
    };
    for(const [width,height] of [[390,844],[320,568],[360,740],[360,800],[430,873],[540,900],[600,960],[768,1024]]){
      await girar(width,height);
      const datos=await p.evaluate(()=>{
        const {tv,red,S,chocan}=window.prueba,q=s=>document.querySelector(s);
        const cartel=q('#tv-red'),via=q('#tvred-via');
        const recorrido=[],derivas=new Set();
        // En la pantalla más justa, cada posición de la protección contra
        // el quemado debe conservar los dos turnos sin cubrir los rótulos.
        for(let paso=0;paso<(innerWidth===320?9:1);paso++){
          const ahora=Date.now()+paso*600000;
          for(const tiempo of [0,20,40,60,80,100]){
            tv.latir(ahora+tiempo*1000);
            tv.colocarTarjetas();
            const estilo=document.documentElement.style;
            const deriva=estilo.getPropertyValue('--tv-dx')+','+estilo.getPropertyValue('--tv-dy');
            derivas.add(deriva);
            const caja=tiempo===80?q('#tv-ultimo'):cartel;
            const {x,y,width:w,height:h}=caja.getBoundingClientRect();
            const libre=!tv.obstaculosTV().duros.some(o=>chocan({x,y,w,h},o,0));
            recorrido.push([tiempo,caja.dataset.sitio,libre,caja.scrollWidth<=caja.clientWidth+1,deriva]);
          }
        }
        tv.latir(Date.now());
        const ahora=S.red.ahora;
        S.redRecibida=Date.now();
        S.red.hora=Array(19).fill(ahora);
        red.girarFechaTV();
        tv.colocarTarjetas();
        const tren=via.querySelector('use');
        const datos={recorrido,derivas:derivas.size,cantidad:via.getAttribute('aria-label'),iconos:via.querySelectorAll('use').length,
          locomotoras:via.querySelectorAll('use[href="#tv-locomotora"]').length,
          doble:!!q('#montana .tv-camino'),ancho:via.getBoundingClientRect().width,
          jefe:q('.tvb-reloj').getBoundingClientRect().width};
        tv.colocarTarjetas();
        datos.estable=tren?.isConnected;
        S.red.hora=[];
        red.girarFechaTV();
        tv.colocarTarjetas();
        datos.vacio=!via.querySelector('use') && via.getAttribute('aria-label');
        return datos;
      });
      const ver=width+' · '+JSON.stringify(datos);
      if(width===320)assert.equal(datos.derivas,9,ver);
      assert.ok(datos.recorrido.every(([,sitio,libre,cabe])=>sitio==='1'&&libre&&cabe),ver);
      assert.ok(datos.ancho>0 && datos.jefe>0 && datos.estable && !datos.doble,ver);
      assert.equal(datos.iconos,15);
      assert.equal(datos.locomotoras,1);
      assert.equal(datos.cantidad,'19 bloques en la última hora');
      assert.equal(datos.vacio,'Ningún bloque en la última hora');
      console.log('364 · '+width+' · estación, último movimiento y vía compacta');
    }
    await girar(1280,720);
    await p.waitForSelector('#montana > svg.tv-camino',{state:'attached'});
    assert.ok(await p.locator('#tvred-via').isHidden());
    await girar(390,844);
    await p.waitForSelector('#tvred-via');
    await p.evaluate(()=>{
      const {tv,red,S}=window.prueba;
      S.red.estado='sin-conexion'; S.red.edad=600;
      red.girarFechaTV(); tv.colocarTarjetas();
    });
    assert.ok(await p.locator('#tv-red').isHidden());
    assert.equal(await p.locator('#montana > svg.tv-camino').count(),0);
    console.log('364 · Una sola vía al girar y ninguna sin datos vigentes');
  }finally{await cerrar();}
}finally{await b.close();s.parar();}

// 364 · La vía que no cabe en el suelo pasa al letrero de la estación.
// El relevo comparte el pulso de la sala, incluso al cambiar de orientación.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

// El precio se apoya en un fondo marino incluso con el tema claro. Comprobar
// la parada más clara del degradado con una nube blanca justo detrás.
async function contrastePrecio(p) {
  const tonos=await p.evaluate(()=>{
    const raiz=document.documentElement, el=document.querySelector('#precio-24');
    const modo=raiz.dataset.ganancia, anterior=el.dataset.tono;
    try {
      return [false,true].flatMap(color=>{
        if(color) raiz.dataset.ganancia='color'; else delete raiz.dataset.ganancia;
        return ['','sube','baja'].map(tono=>{
          el.dataset.tono=tono;
          return getComputedStyle(el).color;
        });
      });
    } finally {
      if(modo==null)delete raiz.dataset.ganancia; else raiz.dataset.ganancia=modo;
      if(anterior==null)delete el.dataset.tono; else el.dataset.tono=anterior;
    }
  });
  const luz=rgb=>rgb.reduce((s,v,i)=>{
    const c=v/255;
    return s + [0.2126,0.7152,0.0722][i]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
  },0);
  const fondo=luz([25,64,72].map(v=>.96*v+.04*255));
  for(const tono of tonos){
    const razon=(luz(tono.match(/\d+/g).map(Number))+.05)/(fondo+.05);
    assert.ok(razon>=4.5,`Contraste en TV de ${tono} sobre la tarjeta de precio: ${razon.toFixed(2)}`);
  }
  assert.equal(new Set(tonos.slice(0,3)).size,1,'el tono neutro conserva la flecha sin usar color');
  assert.equal(new Set(tonos.slice(3)).size,3,'el ajuste de color distingue alzas, bajas y estabilidad');
}

const b=await chromium.launch(),s=await servidor('portafolio');
try {
  const {p,abrir,cerrar}=await pagina(b,s.url,{
    width:390,height:844,dia:'2026-12-14',hora:13,lector:true,efectos:'ninguno',
  });
  try{
    await p.clock.setFixedTime(new Date('2026-12-14T19:12:00Z'));
    await abrir('/?motor=svg#tv');
    await contrastePrecio(p);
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
      if(width===320){
        // Un tipo de reserva o el espaciado de la TV pueden partir el
        // título. También cabe la altura de siete dígitos con el tren.
        const prueba=await p.evaluate(()=>{
          const {tv,red,S,chocan}=window.prueba,q=s=>document.querySelector(s);
          const titulo=q('.tvb-k'),letrero=q('#tv-red'),antes=S.red.bloque;
          const malos=[];
          try{
            titulo.style.letterSpacing='.14em';
            S.red.bloque={...antes,altura:1000001};
            S.red.hora=Array(19).fill(S.red.ahora);
            for(const segundos of [10,240,3600]){
              S.red.bloque.ts=S.red.ahora-segundos;
              red.girarFechaTV();
              for(let i=0;i<9;i++){
                tv.latir(Date.now()+i*600000);
                tv.colocarTarjetas();
                const {x,y,width:w,height:h}=letrero.getBoundingClientRect();
                const filas=[titulo,q('.tvb-t'),q('#tvred-v'),q('#tvred-cuenta')];
                const cabe=filas.every(n=>n.clientWidth>0 && n.clientHeight>0 && n.scrollWidth<=n.clientWidth+1
                  && n.clientHeight<=parseFloat(getComputedStyle(n).lineHeight)+1);
                if(!cabe||letrero.dataset.sitio!=='1'||tv.obstaculosTV().duros.some(o=>chocan({x,y,w,h},o,0)))
                  malos.push([segundos,i,w,h,letrero.dataset.sitio,cabe]);
              }
            }
          }finally{
            titulo.style.removeProperty('letter-spacing');
            S.red.bloque=antes;
            tv.latir(Date.now());red.girarFechaTV();tv.colocarTarjetas();
          }
          return malos;
        });
        assert.deepEqual(prueba,[]);
      }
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
  await nochebuena();
}finally{await b.close();s.parar();}

// Las posiciones del papel picado, la luna y la cumbre cambian con la
// orientación. Medir las figuras pintadas, no solo la caja del SVG.
async function nochebuena(){
  const dia='2026-12-24';
  const {p,abrir,cerrar}=await pagina(b,s.url,{
    width:1280,height:720,dia,hora:20,tema:'oscuro',lector:true,muestra:true,efectos:'ninguno',config:{delDia:dia},
  });
  try{
    await p.clock.setFixedTime(new Date(dia+'T20:12:00-06:00'));
    await abrir('/?motor=svg#tv');
    await contrastePrecio(p);
    await p.waitForFunction(()=>document.querySelector('#tvred-v').textContent && !document.querySelector('#m-yo.anda'));
    await p.evaluate(async()=>{ window.tv=await import(document.querySelector('link[href^="/tv.js"]').href); });
    for(const [width,height,compacta] of [[1280,720,false],[844,390,true],[568,320,true],[960,540,true],[1024,768,true],[1366,768,false]]){
      await p.setViewportSize({width,height});
      await p.waitForFunction(([w,h])=>{
        const v=document.querySelector('#montana > svg[role="img"]')?.viewBox.baseVal;
        return v?.width===w && v.height===h && !document.querySelector('#m-yo.anda');
      },[width,height]);
      const datos=await p.evaluate(()=>{
        window.tv.colocarTarjetas();
        const q=k=>document.querySelector(k), caja=k=>q(k).getBoundingClientRect();
        const papel=caja('.papel-picado'), cartel=caja('#tv-red');
        const distancia=(r,b)=>Math.max(b.x-r.right,r.x-b.right,b.y-r.bottom,r.y-b.bottom);
        const formas=Array.from(document.querySelectorAll('#m-etiquetas > *, .tv-camino :is(path,use,text)'),
          el=>el.getBoundingClientRect()).filter(r=>r.width);
        const mini=caja('#tvred-via').width>0;
        return {
          sitio:q('#tv-red').dataset.sitio, mini, puente:!!q('#montana > svg.tv-camino'),
          cuenta:mini && caja('#tvred-cuenta').width>0 && !!q('#tvred-cuenta').textContent,
          margen:Math.min(...formas.map(r=>distancia(r,papel))),papel:papel.width,
          luna:distancia(cartel,caja('.luna .luna-sombra')),
          ancho:q('#tv-red').scrollWidth-q('#tv-red').clientWidth,
        };
      });
      const ver=width+' · '+JSON.stringify(datos);
      assert.ok(datos.sitio==='1' && datos.ancho<=1,ver);
      assert.ok(datos.papel>0 && datos.margen>0,ver);
      assert.equal(datos.mini,compacta,ver);
      assert.equal(datos.puente,!compacta,ver);
      assert.equal(datos.cuenta,compacta,ver);
      if(width===960)assert.ok(datos.luna>0,ver);
    }
    console.log('364 · Nochebuena, seis tamaños y una sola vía sin cruzar los banderines');
  }finally{await cerrar();}
}

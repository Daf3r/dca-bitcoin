// 357–358 · El andén debe caber al cambiar la hora, los precios y la densidad
// del tráfico. La descarga del arte es exclusiva de la pantalla grande.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const b=await chromium.launch(), s=await servidor('portafolio');
try {
  for (const [width,height] of [[1280,720],[1366,768],[1920,1080]]) {
    const {p,abrir,cerrar}=await pagina(b,s.url,{
      width,height,dia:'2026-10-12',hora:18,tema:'oscuro',muestra:true,lector:true,
      efectos:width===1366?'ninguno':'todos',
    });
    let cargas=0;
    p.on('request',r=>{if(new URL(r.url()).pathname==='/arte-estacion-tv.js') cargas++;});
    // El pase automático de Historia no debe depender del minuto en que arranca el CI.
    await p.clock.setFixedTime(new Date('2026-10-13T00:12:00Z'));
    await abrir();
    assert.equal(cargas,0);
    const inicio=await p.evaluate(async()=>{
      const mod=k=>import(document.querySelector('link[rel=modulepreload][href^="/'+k+'.js"]').href);
      const [tv,red,{S}]=await Promise.all([mod('tv'),mod('red'),mod('estado')]);
      window.salaPrueba={tv,red,S};
      if (innerWidth===1920) await red.cargarRed();
      await tv.entrarTV({pantallaCompleta:false});
      // El tamaño de la caja ya cambió, pero el ResizeObserver del
      // paisaje aún no ha reemplazado la montaña de Resumen.
      tv.colocarTarjetas();
      const host=document.getElementById('montana');
      const alto=host.querySelector(':scope > svg[role="img"]').viewBox.baseVal.height;
      return {
        cambio:Math.abs(alto-host.clientHeight)>2,
        estacion:document.getElementById('tv-red').dataset.sitio==='1',
        via:!!host.querySelector('.tv-camino'),
      };
    });
    if(inicio.cambio)assert.ok(!inicio.estacion&&!inicio.via,'espera el relieve de TV · '+JSON.stringify(inicio));
    await p.waitForSelector('html[data-tv-grabados] #tv-red[data-sitio="1"]');
    await p.waitForSelector('#montana > svg.tv-camino',{state:'attached'});
    await p.waitForFunction(()=>!document.querySelector('#m-yo.anda'));
    assert.equal(cargas,1);
    const intentos=await p.evaluate(()=>{
      const {tv,red}=window.salaPrueba;
      const q=s=>document.querySelector(s);
      const resultado=[];
      for (const dy of [0,12]) {
        document.documentElement.style.setProperty('--tv-dy',dy+'px');
        for (let i=0;i<3;i++) {
          red.girarFechaTV();
          tv.colocarTarjetas();
          for (const el of document.querySelectorAll('.tv-tarjeta')) for (const a of el.getAnimations()) a.finish();
          const estacion=q('#tv-red').getBoundingClientRect(), ultimo=q('#tv-ultimo').getBoundingClientRect();
          const sol=q('#montana .sol .sol-disco').getBoundingClientRect();
          const cruza=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
          const cometas=[...document.querySelectorAll('#montana .v-pis-a')].map(e=>e.getBoundingClientRect());
          resultado.push({
            dy,fecha:q('#tvred-f').textContent,
            alturas:[...document.querySelectorAll('#montana .campo-txt')].map(e=>e.getBoundingClientRect().top),
            cabecera:q('header.cima').getBoundingClientRect().top,
            cajas:[estacion,ultimo,sol].map(r=>[r.x,r.y,r.width,r.height].map(Math.round)),
            salida:[q('#tv-red').dataset.x,q('#tv-red').dataset.y],
            etiquetas:q('#m-etiquetas')?.children.length,
            visible:q('#tv-red').dataset.sitio==='1',
            arriba:estacion.top>ultimo.bottom, libre:estacion.right<sol.left||estacion.top>sol.bottom,
            entero:estacion.left>=0&&estacion.right<=innerWidth&&estacion.bottom<=innerHeight,
            cometas:cometas.every(r=>!cruza(estacion,r)&&!cruza(ultimo,r)),
          });
        }
      }
      return resultado;
    });
    assert.equal(new Set(intentos.map(x=>x.fecha)).size,3);
    const inicioDeriva=intentos.find(i=>i.dy===0), finDeriva=intentos.find(i=>i.dy===12);
    assert.ok(inicioDeriva.alturas.length>0);
    assert.equal(finDeriva.cabecera-inicioDeriva.cabecera,12,'la protección de la pantalla mueve la cabecera');
    assert.deepEqual(finDeriva.alturas,inicioDeriva.alturas,'los rótulos se quedan con sus banderas');
    for(const i of intentos)assert.ok(i.visible&&i.entero&&i.arriba&&i.libre&&i.cometas,width+' · '+JSON.stringify(i));

    // Al encogerse la cabecera, el bloque aparece justo donde estaba
    // el apunte. Comprobar la transición, además de los destinos finales.
    const libre=await p.evaluate(()=>{
      const {tv}=window.salaPrueba;
      const q=s=>document.querySelector(s);
      const saldo=q('#s-valor');
      const anterior=saldo.style.paddingBottom;
      saldo.style.paddingBottom='66px';
      tv.colocarTarjetas();
      const tarjetas=[...document.querySelectorAll('.tv-tarjeta')];
      for(const el of tarjetas)for(const a of el.getAnimations())a.finish();
      saldo.style.paddingBottom=anterior;
      tv.colocarTarjetas();
      return [0,.2,.5,.9,1].every(t=>{
        for(const el of tarjetas) for(const a of el.getAnimations()) {
          if(a.transitionProperty==='translate')a.currentTime=t*a.effect.getComputedTiming().duration;
        }
        const r=q('#tv-red').getBoundingClientRect(),u=q('#tv-ultimo').getBoundingClientRect();
        return r.top>=u.bottom||r.left>=u.right||r.right<=u.left;
      });
    });
    assert.ok(libre,'el bloque no atraviesa el último movimiento');
    const cambio=await p.evaluate(()=>{
      const {tv,red,S}=window.salaPrueba;
      const q=s=>document.querySelector(s);
      const altura=S.red.bloque.altura, ahora=S.red.ahora;
      const antes=q('.tv-camino');
      S.redRecibida=Date.now();
      S.red.hora=Array(19).fill(ahora);
      S.red.bloque={...S.red.bloque,altura:altura+1,ts:ahora};
      red.girarFechaTV();
      tv.colocarTarjetas();
      const via=q('.tv-camino'), farol=q('#tvred-luz');
      const llegada={
        nueva:!antes.isConnected, texto:via.getAttribute('aria-label'),
        total:via.querySelectorAll('use').length, motor:via.querySelectorAll('use[href="#tv-locomotora"]').length,
        destello:farol.getAnimations().length,
      };
      red.girarFechaTV();
      tv.colocarTarjetas();
      llegada.misma=via.isConnected&&llegada.destello===farol.getAnimations().length;
      S.red.bloque.ts=ahora-1440;
      S.red.hora=[];
      red.girarFechaTV();
      tv.colocarTarjetas();
      llegada.intervalos=(q('#tvred-va').getAttribute('stroke-dasharray').match(/7\.6 /g)||[]).length;
      llegada.sinTren=!q('.tv-camino use')&&q('.tv-camino').getAttribute('aria-label');
      S.red.estado='sin-conexion';
      S.red.edad=600;
      red.girarFechaTV();
      tv.colocarTarjetas();
      llegada.sinDatos=!q('.tv-camino')&&q('#tv-red').hidden;
      return llegada;
    });
    assert.deepEqual(cambio,{
      nueva:true,texto:'19 bloques en la última hora',total:15,motor:1,destello:width===1366?0:1,
      misma:true,intervalos:10,sinTren:'Ningún bloque en la última hora',sinDatos:true,
    });
    const perfil=await p.evaluate(()=>{
      const {tv,S}=window.salaPrueba;
      for (const k of [1,2,3]) {
        S.precio=70000+k/100;
        S.precioTs=Date.now()+k;
        tv.pintarTV();
      }
      tv.colocarTarjetas();
      const grafica=document.querySelector('#tv-sismo .sm-tinta');
      return grafica.getBBox().width;
    });
    assert.ok(perfil>=573,'la gráfica aprovecha la tira incluso al recibir precios muy próximos');
    if(width===1280) {
      await p.clock.setFixedTime(new Date('2026-10-13T06:00:01Z'));
      const nueva=await p.evaluate(()=>{
        const {tv,S}=window.salaPrueba;
        const caja=document.querySelector('#tv-sismo');
        const entrada=[];
        for (const n of [1,2,3]) {
          S.precio=65000; S.precioTs=Date.now()+n;
          tv.pintarTV();
          entrada.push([caja.hidden,caja.classList.contains('arranca')]);
        }
        return {entrada,linea:caja.querySelector('.sm-tinta').getBBox().height};
      });
      assert.deepEqual(nueva,{entrada:[[true,false],[false,true],[false,false]],linea:0});
    }
    console.log('357–358 · Estación, tres fechas, farol, perfil, 19 bloques y desconexión a',width);
    await cerrar();
  }
} finally {await b.close();s.parar();}

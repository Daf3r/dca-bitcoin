import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {servidor,pagina} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  for(const [width,height,hora,dia,tema] of [[430,873,6.166,'2026-12-14','oscuro'],[320,630,19,'2026-12-20','claro'],[1360,890,10,'2026-03-03','claro']]){
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height,hora,dia,escala:width===430?2:1,muestra:true,tema});
    await abrir();
    const escenario='#montana > canvas.v-paseantes';
    const pista=p.locator(escenario);
    await pista.waitFor({timeout:6500});
    assert.equal(await pista.count(),1);
    const ver=()=>pista.evaluate(c=>c.toDataURL());
    // El reloj de Node puede avanzar sin que Chromium llegue a pintar
    // otro cuadro. Muestrear tiempo en pantalla incluso con CPU ocupada.
    const esperarCuadros=ms=>p.evaluate(duracion=>new Promise((resolver,rechazar)=>{
      const limite=setTimeout(()=>rechazar(new Error('la vista dejó de entregar cuadros')),8500);
      let comienzo,cuadros=0;
      function siguiente(t){
        comienzo??=t;
        if(++cuadros>=4&&t-comienzo>=duracion){clearTimeout(limite);resolver();}
        else requestAnimationFrame(siguiente);
      }
      requestAnimationFrame(siguiente);
    }),ms);
    await p.waitForSelector(escenario+'[data-escena]');
    const primera=await ver();
    const a=await pista.evaluate(c=>{
      const {y,height,x,width}=c.getBoundingClientRect(), aviso=document.querySelector('#aviso[data-efemeride]:not([hidden])')?.getBoundingClientRect();
      return {visible:x>=-1&&x+width<=innerWidth+1&&y<innerHeight,ciego:getComputedStyle(c).pointerEvents,teg:!!aviso&&aviso.bottom>y+height*.67&&aviso.top<y+height,area:c.width*c.height};
    });
    assert.ok(a.visible);
    assert.equal(a.ciego,'none');
    assert.equal(a.teg,false,'el aviso del día deja ver la calle');
    assert.ok(a.area<440000);
    if(dia.includes('-12-')){
      const despeje=await p.evaluate(()=>{
        const camino=document.querySelector('#m-sendero');
        const cierres=[...document.querySelectorAll('.v-pueblo :is(.v-ig-torre,.v-ig-cupula,.v-pino-nav,.v-ig-frente)')].map(el=>el.getBBox());
        const L=camino.getTotalLength();
        let margen=Infinity;
        for(let i=0;i<L;i+=2){
          const {x,y}=camino.getPointAtLength(i);
          for(const r of cierres)if(r.width&&x>r.x-3&&x<r.x+r.width+3)margen=Math.min(margen,r.y-y);
        }
        return margen;
      });
      assert.ok(despeje>6,'el camino despeja la copa y el campanario a '+width+' px ('+despeje+')');
    }
    if(width===320){
      const etiquetas=await p.evaluate(()=>{
        const r=document.querySelector('#montana .papel-picado')?.getBoundingClientRect();
        return !!r&&[...document.querySelectorAll('#m-etiquetas text')].every(t=>{
          const s=t.getBoundingClientRect();
          return r.left>=s.right||r.right<=s.left||r.top>=s.bottom||r.bottom<=s.top;
        });
      });
      assert.ok(etiquetas,'las banderitas y los números de las metas tienen su espacio');
    }
    await p.waitForFunction(()=>{
      const v=[...document.querySelectorAll('#montana .v-portada')];
      return v.length&&v.every(u=>u.getBBox().width>0);
    });
    assert.equal(await p.locator('#montana .v-portada[href$="#portada-aula"]').count(),1);
    await foto('309-'+width+'-uno');
    await esperarCuadros(740);
    assert.notEqual(primera===await ver(),true,'la plaza se mueve sin tener que entrar');
    if(dia.startsWith('2026-12')) {
      const coronas=await p.locator('#montana .campo').evaluateAll(campos=>campos.map(c=>{
        const aro=c.querySelector('.nav-hito')?.getBBox();
        return aro?.width>0&&aro.height>0;
      }));
      assert.ok(coronas.length>0&&coronas.every(Boolean),'cada refugio conserva su corona');
    }
    const escucha=await p.evaluate(()=>document.getElementById('m-pueblo').getAttribute('aria-label'));
    assert.ok(escucha);
    await p.locator('#m-pueblo').evaluate(e=>e.click());
    await p.waitForTimeout(160);
    const quieto=await ver();
    await esperarCuadros(530);
    assert.ok(quieto===await ver(),'detener los fotogramas tras el paseo ampliado');
    await p.click('#pu-cerrar');
    await esperarCuadros(910);
    assert.ok(quieto!==await ver());
    await foto('309-'+width+'-dos');
    await p.evaluate(()=>window.libroEfectos.fijar('ninguno'));
    await pista.waitFor({state:'detached'});
    assert.equal(await p.locator('#montana .v-tiendita:not([href])').count(),1,'el sitio del puesto sigue en la fachada aun en reposo');
    await p.evaluate(()=>window.libroEfectos.fijar('todos'));
    await pista.waitFor();
    const anterior=await pista.elementHandle();
    await p.setViewportSize({width:width+15,height});
    // El contenedor cambia de tamaño antes del aviso de ResizeObserver.
    // Esperar al dibujo de ese ancho y a su propio lienzo, no al saliente.
    await p.waitForFunction(({ancho,viejo})=>!viejo.isConnected&&
      document.querySelector('#montana > svg[role=img]')?.viewBox.baseVal.width===ancho&&
      document.querySelector('#montana > .v-paseantes')?.width>1,{ancho:width+15,viejo:anterior});
    assert.equal(await anterior.evaluate(c=>c.width*c.height),1,'el giro suelta el lienzo anterior');
    await anterior.dispose();
    assert.equal(await pista.count(),1);
    await cerrar();
    console.log('309 · plaza en el resumen, descanso al entrar y vuelta',width,dia);
  }
}finally{await b.close();s.parar();}

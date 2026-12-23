// 141 · El día seleccionado no cambia el reloj ni consulta el precio.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { pagina,servidor } from './segunda_base.mjs';
const b=await chromium.launch(),s=await servidor('portafolio');
try {
  for(const width of [430,320,1280]){
    const lector=width===320;
    const {p,abrir,foto,cerrar}=await pagina(b,s.url,{width,height:lector?660:873,lector,muestra:true,tema:width===1280?'claro':'oscuro',
      dia:'2026-12-11',hora:'12',efectos:lector?'ninguno':'todos',config:lector?{contraste:'alto',letra:'muy-grande'}:{}});
    await abrir();
    await p.evaluate(axe.source);
    await p.click('#pestanas [data-pestana="historia"]');
    await p.click('#dh-vistas [data-vh="linea"]');
    const seccion=p.locator('#dh-sec-linea');
    if(!await seccion.evaluate(e=>e.open)) await seccion.locator('summary').first().click();
    const reloj=()=>p.evaluate(()=>[window.libroCielo.dia(),window.libroCielo.hora(),document.documentElement.dataset.epoca]);
    // El servidor rellena el histórico en segundo plano. El primer GET
    // puede contestar «cargando» y programar otra lectura tres segundos
    // después. Desconectar antes confunde ese sondeo con una visita al lago.
    const estado=await p.evaluateHandle(async()=>{
      const {S}=await import(document.querySelector('link[href*="/estado.js"]').href);
      return S;
    });
    try{
      await p.waitForFunction(s=>s.animoDia && s.histEstado==='ok' && !s.histError,estado,{timeout:40000});
    }finally{await estado.dispose()}
    const antes=await reloj(), red=[];
    await p.context().setOffline(true);
    // El lector de bloques de red.js reintenta GET /api/red en segundo plano.
    p.on('request',r=>{
      const path=new URL(r.url()).pathname;
      if(path.startsWith('/api/') && !(r.method()==='GET' && path==='/api/red')) red.push(r.method()+' '+path);
    });
    await p.click('#dh-recuerdo');
    await p.waitForSelector('#dr-dia:focus');
    const dias=await p.locator('#dr-dia option').evaluateAll(l=>l.map(o=>o.value));
    assert.equal(dias.length,new Set(dias).size);
    const estaciones=new Set();
    for(const m of ['10','12']){
      const d=dias.find(d=>d.slice(5,7)===m);
      assert.ok(d,JSON.stringify(dias));
      await p.selectOption('#dr-dia',d);
      for(const h of ['6','12','17.6','22']){
        await p.click('#dr-luces [value="'+h+'"]');
        const t=await p.innerText('#dr-nota');
        assert.match(t,/Recreación sin cotización/);
        estaciones.add(t.includes('lluviosa')?'lluviosa':'seca');
        assert.equal(await p.locator('#dr-arte .luna-mares').count(),h==='22'?1:0);
        const lamina=await p.locator('#dr-arte > .foto').getAttribute('class');
        assert.equal(lamina.includes('-navidad'),m==='12',lamina);
        if(h==='12'&&m==='10') assert.match(lamina,/foto-estacion-lluvia/);
        assert.equal(await p.locator('#dr-luces [aria-pressed=true]').count(),1);
        if((h==='17.6'&&m==='10')||(h==='22'&&m==='12')) await foto('lago'+m+'-'+width);
      }
    }
    assert.equal(estaciones.size,2);
    const datos=await p.locator('#d-recuerdo').evaluate(async d=>{
      const a=await axe.run(d,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']},resultTypes:['violations']});
      return {ancho:d.scrollWidth-d.clientWidth,violaciones:a.violations.map(x=>[x.id,x.nodes[0].target,x.nodes[0].failureSummary])};
    });
    assert.deepEqual(datos,{ancho:0,violaciones:[]});
    await p.keyboard.press('Escape');
    await p.waitForSelector('#dh-recuerdo:focus');
    await p.waitForSelector('#dr-arte svg',{state:'detached'});
    assert.deepEqual(await reloj(),antes);
    assert.deepEqual(red,[]);
    await p.context().setOffline(false);
    await cerrar();
    console.log('OK 141',width,dias.length,'fechas');
  }
}finally{await b.close();s.parar()}

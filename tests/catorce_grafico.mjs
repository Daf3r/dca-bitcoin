import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';
import axe from 'axe-core';
const b=await chromium.launch(),s=await servidor('portafolio');
const hoy=await (await b.newPage({timezoneId:'America/El_Salvador'})).evaluate(()=>new Date(Date.now()-6*36e5).toISOString().slice(0,10));
const precios=Array.from({length:151},(_,i)=>[new Date(Date.parse(hoy)-(150-i)*864e5).toISOString().slice(0,10),40000+i*180+Math.sin(i/5)*1400]);
try{
  for(const [width,height] of [[390,844],[320,720],[1440,900],[844,390]]){
    const lector=width===320;
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{diaReal:true,width,height,muestra:true,lector,tema:lector?'claro':'oscuro',
      dia:hoy,efectos:lector?'ninguno':'todos',config:{delDia:hoy,...lector?{letra:'muy-grande',contraste:'alto'}:{}}});
    p.setDefaultTimeout(45000);
    await p.route('**/api/historico?*',ruta=>ruta.fulfill({json:{precios}}));
    await abrir();
    await p.click('#pestanas [data-pestana="graficos"]');
    await p.waitForSelector('#lienzo .g-linea');
    await p.click('#rangos [data-r="30"]');
    await p.click('#g-ampliar');
    await p.waitForSelector('#dg-lienzo .g-linea');
    const desliza=p.locator('#dg-desplazar'),graf=p.locator('#dg-lienzo');
    assert.ok(await desliza.isVisible(),'Ventana para recorrer el histórico');
    assert.equal(await desliza.inputValue(),'120');
    await p.locator('#dg-comparar').press('Enter');
    await p.waitForSelector('#dg-lienzo .g-anterior');
    assert.match(await p.textContent('#dg-par'),/%/);
    assert.equal(await p.locator('#dg-lienzo #dg-trend').count(),1,'escala independiente');
    const sitio=async()=>{
      const r=await p.locator('#d-grafico').evaluate(d=>{
        const graf=d.querySelector('#dg-lienzo').getBoundingClientRect();
        const cajas=[...d.querySelectorAll('button,input')].filter(e=>e.offsetWidth).map(e=>e.getBoundingClientRect());
        return [d.scrollWidth-d.clientWidth,d.scrollHeight-d.clientHeight,graf.height,
          cajas.every(r=>r.left>=-1&&r.right<=innerWidth+1&&r.height>=44&&r.width>=44)];
      });
      assert.ok(r[0]<=1&&r[1]<=1&&r[2]>=(height<440?170:220)&&r[3],width+' '+r);
    };
    await foto('300-'+width);
    await sitio();
    await graf.press('+');
    assert.equal(await desliza.inputValue(),'135');
    await desliza.press('Home');
    assert.equal(await desliza.inputValue(),'0');
    assert.equal(await graf.locator('.g-anterior,.g-pulso,.g-max').count(),0);
    assert.doesNotMatch(await p.textContent('#dg-lectura'),/hoy/);
    assert.match(await p.textContent('#dg-par'),/Faltan/);
    await desliza.press('End');
    await graf.press('-');
    assert.equal(await desliza.inputValue(),'120');
    await graf.press('Home');
    assert.ok((await p.textContent('#dg-sr')).length>0);
    if(width===390){
      const cliente=await p.context().newCDPSession(p);
      // La transición nativa puede seguir encima aunque el teclado ya funcione.
      // CDP envía los dos dedos sin comprobar qué capa recibiría el gesto.
      await graf.tap({trial:true});
      const caja=await graf.boundingBox();
      const dedos=(type,k)=>cliente.send('Input.dispatchTouchEvent',{type,touchPoints:k?[-1,1].map((lado,i)=>({
        x:caja.x+caja.width*(.5+lado*k),y:caja.y+caja.height*.5,id:i+1})):[]});
      await dedos('touchStart',.12);
      await dedos('touchMove',.28);
      await dedos('touchMove',.35);
      await dedos('touchEnd',0);
      await p.waitForFunction(()=>Number(document.getElementById('dg-desplazar').max)>120);
      assert.equal(await graf.locator('.g-anterior').count(),1);
      assert.notEqual(await p.getAttribute('#dg-tarjeta','data-modo'),'fija');
    }
    await p.click('#dg-rangos [data-r="365"]');
    assert.equal(await p.getAttribute('#rangos [data-r="365"]','aria-pressed'),'true');
    assert.ok(await desliza.isDisabled());
    await p.click('#dg-mas');
    assert.ok(!await desliza.isDisabled());
    if(width===390||lector){
      await p.evaluate(axe.source);
      assert.deepEqual(await p.evaluate(async()=> (await axe.run('#d-grafico',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes[0]?.target])),[]);
    }
    await p.keyboard.press('Escape');
    await p.waitForFunction(()=>!document.querySelector('#d-grafico').open);
    await p.click('#g-ampliar');
    await p.waitForSelector('#dg-lienzo .g-linea');
    assert.equal(await p.getAttribute('#dg-comparar','aria-pressed'),'false');
    await p.click('#dg-cerrar');
    await cerrar();
    console.log('300 · Fechas, escala, comparación y regreso',width);
  }
  // Un día ausente en cada periodo conserva la escala temporal, separa
  // los dos trazos y las áreas sombreadas y mantiene la fecha del extremo.
  const huecos=await pagina(b,s.url,{diaReal:true,width:390,height:844,muestra:true,dia:hoy,efectos:'ninguno',tema:'oscuro'});
  const p=huecos.p;
  p.setDefaultTimeout(40000);
  try{
    const incompletos=precios.filter((_,i)=>i!==106&&i!==135);
    await p.route('**/api/historico?*',r=>r.fulfill({json:{precios:incompletos}}));
    await huecos.abrir();
    await p.click('#pestanas [data-pestana="graficos"]');
    await p.waitForSelector('#lienzo .g-linea');
    await p.click('#rangos [data-r="30"]');
    await p.click('#g-ampliar');
    await p.waitForSelector('#dg-lienzo .g-linea');
    await p.locator('#dg-comparar').press('Enter');
    const texto=await p.textContent('#dg-par');
    assert.match(texto,/Anterior .*%/);
    assert.match(texto,/sin cierre/i);
    for(const [sel,n] of [['.g-linea',2],['.g-anterior',2],['.g-area',2],['#dg-mini',3]]){
      const ruta=await p.getAttribute(sel==='#dg-mini'?sel:'#dg-lienzo '+sel,'d');
      assert.equal((ruta.match(/M/g)||[]).length,n,sel);
      assert.doesNotMatch(ruta,/NaN|undefined/);
      if(sel==='.g-area')assert.equal((ruta.match(/Z/g)||[]).length,n);
    }
    assert.ok(await p.locator('#dg-cerrar').isVisible());
    await huecos.foto('300-huecos');
    console.log('308 · dos tramos por periodo y tres en la vista general, sin unir días ausentes');
  }finally{await huecos.cerrar();}

}finally{await b.close();s.parar();}

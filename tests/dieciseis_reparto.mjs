// 365 · El vecino comparte reloj con la calle y solo sube por terreno ganado.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { tramoReparto } from '../app/static/reparto.js';

const recta={punto:l=>({x:l,y:120}),final:210,casa:{x:210,y:120},k:1,W:260,H:180};
const libre=tramoReparto(recta,[]);
assert.ok(libre.de>10 && libre.hasta<=recta.final && libre.hasta>150);
const obstaculo={x:170,y:91,w:12,h:11};
const corto=tramoReparto(recta,[obstaculo]);
assert.ok(corto.hasta<156 && corto.hasta>125,'deja paso a la etiqueta');
assert.equal(tramoReparto(recta,[{...obstaculo,x:75}]),null,'sin sitio para acercarse al porche');
assert.equal(tramoReparto({...recta,final:33},[]),null,'no inventa un camino corto');
// Si el refugio queda lejos, el otro oso puede recibir un saludo.
// El encuentro no permite atravesar un rótulo para alcanzarlo.
const eco={x:119,y:102},barrera={x:104,y:81,w:19,h:41};
assert.equal(tramoReparto(recta,[barrera]),null);
const saludo=tramoReparto(recta,[barrera],eco);
assert.deepEqual(saludo?.eco,eco);
assert.ok(saludo.hasta+23<barrera.x);
assert.equal(tramoReparto(recta,[barrera],{x:200,y:33}),null);
assert.deepEqual(tramoReparto(recta,[],eco),libre,'la entrega tiene prioridad');
const vuelta={...recta,punto:l=>({x:260-l,y:120}),casa:{x:50,y:120}};
assert.deepEqual(tramoReparto(vuelta,[]),libre);
// Un rótulo justo encima de la curva de TV corta la ruta a tamaño normal.
// Con un 10 % menos de altura caben tanto el farol como la gorra.
const rotulo={x:139,y:70,w:50,h:17};
const ajustado=tramoReparto(recta,[rotulo]);
assert.ok(ajustado && ajustado.hasta>=libre.hasta-2 && ajustado.k===.9,'cabe bajo el rótulo');
assert.ok(120-33*ajustado.k-2>=rotulo.y+rotulo.h);
assert.equal(tramoReparto(recta,[{...rotulo,h:21}]),null,'nunca atraviesa una placa más baja');

// Mirar las superficies pintadas. Un lienzo transparente o una tira
// recortada también tendrían el tamaño y las clases esperadas.
function atuendo(c){
  const {width:w,height:h}=c;
  const rgba=c.getContext('2d').getImageData(0,0,w,h).data;
  let tela=0,cesta=0,luz=0,opacos=0;
  for(let i=0;i<rgba.length;i+=4){
    const x=(i/4%w+.5)*46/w-23,y=(Math.floor(i/4/w)+.5)*40/h-33;
    const [r,g,b,a]=rgba.subarray(i,i+4);
    if(x>13&&a>6&&r>170&&g>100&&b<180)luz++;
    if(a<180)continue;
    opacos++;
    if(y>-11&&g>65&&g<145&&r<75&&b>80)tela++;
    if(x< -11&&y> -14&&y< -5)cesta++;
  }
  return {
    visible:opacos>w*h*.14,
    chaquetaVerde:tela>opacos*.046,
    cesta:cesta>opacos*.013,
    farol:luz>opacos*.05,
  };
}

const s=await servidor('portafolio'),b=await chromium.launch();
const oso='#montana .m-reparto',carga='/reparto.js';
try{
  for (const [width,height,dia,hora,tele] of [
    [430,873,'2026-03-10',9,false],[320,568,'2026-12-01',14,false],
    [390,844,'2026-12-24',20,true],[1280,720,'2027-01-06',21,true],
    [768,1024,'2026-12-24',20,true],
  ]){
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height,escala:2,muestra:true,lector:tele,dia,hora,tema:'oscuro',config:{delDia:dia}});
    const pedidos=[];
    p.on('request',r=>{const u=new URL(r.url());if(u.pathname===carga)pedidos.push(u.search);});
    if(hora===20)await p.clock.setFixedTime(new Date('2026-12-24T20:12:00-06:00'));
    await abrir('/?motor=svg'+(tele?'#tv':''));
    const saldo=()=>p.locator('#s-saldo-v').textContent();
    const antes=await saldo();
    await p.waitForSelector(oso+'[data-tramo="ida"] .rep-camina',{timeout:25000});
    const vecino=p.locator(oso);
    assert.equal(await vecino.count(),1);
    assert.ok(await vecino.evaluate(e=>e.parentElement.id==='montana'
      && e.querySelectorAll('*').length===2
      && [...e.children].every(s=>s.tagName==='CANVAS' && s.clientWidth<=57 && s.clientHeight<=50)),
      'la marcha y el porche se pintan en dos capas pequeñas');
    assert.equal(await vecino.getAttribute('aria-hidden'),'true');
    assert.equal(await vecino.evaluate(e=>getComputedStyle(e).pointerEvents),'none');
    assert.deepEqual(await vecino.locator('.rep-camina').evaluate(atuendo),{
      visible:true,chaquetaVerde:hora===9,cesta:true,farol:tele,
    },'la cesta, la chaqueta de temporada y el farol se ven al salir');
    assert.equal(pedidos.length,1);
    assert.match(pedidos[0],/^\?v=[a-f0-9]+$/);
    if(width===768){
      await p.waitForSelector(oso+'[data-tramo="saludo"] .rep-camina',{timeout:27000});
      await p.waitForFunction(()=>Number(document.querySelector('.rep-corazon')?.style.opacity)>.6);
      assert.equal(await vecino.getAttribute('data-tramo'),'saludo');
      assert.equal(await vecino.locator('.rep-porche').count(),0);
      const libre=await vecino.evaluate(el=>{
        const r=el.querySelector('.rep-camina').getBoundingClientRect();
        const c=el.querySelector('.rep-corazon').getBoundingClientRect();
        const ocupado=[...document.querySelectorAll('.eco-anillo,.eco-txt')];
        return ocupado.length===2 && c.x>=r.x && c.y>=r.y && c.right<=r.right && c.bottom<=r.bottom &&
          ocupado.every(e=>{
            const b=e.getBoundingClientRect();
            return r.right<=b.left||r.left>=b.right||r.bottom<=b.top||r.top>=b.bottom;
          });
      });
      assert.ok(libre,'el corazón deja ver al otro oso y su fecha');
      await p.waitForSelector(oso+'[data-tramo="vuelta"] .rep-camina',{timeout:8000});
      assert.equal((await vecino.locator('.rep-camina').evaluate(atuendo)).cesta,true,'después de saludar conserva la cesta');
      assert.equal(await saldo(),antes);
    }else if(width===390){
      // El «hace 1 año» cruza la curva de este libro. Ni su larga estela
      // debe bloquear la marcha ni el repartidor debe tapar al otro oso.
      const eco=p.locator('#m-eco .eco-anillo');
      await eco.waitFor({state:'attached'});
      await p.waitForSelector(oso+'[data-tramo="entrega"] .rep-camina',{timeout:27000});
      const [a,b]=await Promise.all([vecino.locator('.rep-camina').boundingBox(),eco.boundingBox()]);
      assert.ok(a.x+a.width<b.x || a.x>b.x+b.width || a.y+a.height<b.y || a.y>b.y+b.height,JSON.stringify({miel:a,eco:b}));
      await p.evaluate(async()=>{
        localStorage.setItem('libro.hora','23.5');
        const tv=await import(document.querySelector('link[rel=modulepreload][href^="/tv.js"]').href);
        tv.latir();
      });
      await p.waitForSelector('html[data-tv-duerme]',{state:'attached'});
      await p.waitForSelector(oso,{state:'detached'});
    }else if(width===430){
      const inicio=await vecino.locator('.rep-camina').boundingBox();
      await p.waitForSelector(oso+'[data-tramo="entrega"] .rep-camina',{timeout:27000});
      const llegada=await vecino.locator('.rep-camina').boundingBox();
      assert.ok(Math.hypot(llegada.x-inicio.x,llegada.y-inicio.y)>55);
      await p.waitForFunction(()=>Number(document.querySelector('.rep-porche')?.style.opacity)>.6);
      await p.waitForSelector(oso+'[data-tramo="vuelta"] .rep-camina',{timeout:8000});
      assert.deepEqual(await vecino.locator('.rep-camina').evaluate(atuendo),{
        visible:true,chaquetaVerde:true,cesta:false,farol:false,
      },'vuelve sin la cesta');
      assert.equal(await saldo(),antes);
      await p.evaluate(()=>document.documentElement.setAttribute('data-discreto',''));
      await p.waitForSelector(oso,{state:'detached'});
    }else{
      if(width===320){
        await p.setViewportSize({width:844,height:390});
        await p.waitForFunction(()=>document.querySelector('#montana > svg')?.viewBox.baseVal.width===844);
        await p.setViewportSize({width,height});
        await p.waitForFunction(()=>document.querySelector('#montana > svg')?.viewBox.baseVal.width===320);
        await p.waitForSelector(oso+' .rep-camina',{timeout:25000});
        assert.equal(await vecino.count(),1);
        assert.equal(pedidos.length,1);
      }
      await p.emulateMedia({reducedMotion:'reduce'});
      await p.waitForSelector(oso,{state:'detached'});
    }
    await cerrar();
    console.log('365 ·',width,width===768?'saludo al eco y regreso con la cesta':width===390?'eco de un año y apagado':tele?'regalos y farol en TV':hora===9?'ida, entrega y vuelta':'regalos en la curva pequeña');
  }
  // El pueblo se mueve incluso cuando la primera etapa sigue pendiente.
  // Debe pasar el momento de la salida sin pedir el módulo del reparto.
  const comienzo=await servidor('hoy');
  try{
    const {p,abrir,cerrar}=await pagina(b,comienzo.url,{width:390,height:844,dia:'2026-12-02',hora:10});
    let peticiones=0;
    p.on('request',r=>{if(new URL(r.url()).pathname===carga)peticiones++;});
    await abrir();
    await p.waitForSelector('#montana .v-paseantes[data-actividad]',{state:'attached'});
    await p.waitForTimeout(5500);
    assert.match(await p.locator('#m-etiquetas').textContent(),/100k/);
    assert.equal(peticiones,0,'con 36 578 sats todavía no se alcanza el primer campamento');
    assert.equal(await p.locator(oso).count(),0);
    await cerrar();
    console.log('365 · Plaza activa antes del primer campamento, sin descarga del reparto');
  }finally{comienzo.parar();}
}finally{await b.close();s.parar();}

// 434 · Lo pequeño que se nota en el monitor. Libros de prueba, sin red.
//   La franja de arriba se quita al volver, aunque los avisos lleguen juntos.
//   El saludo del calendario no cae sobre ningún botón.
//   El balance va en tinta y la meta es la misma en los tres sitios.
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { pagina, raiz, servidor } from './segunda_base.mjs';

// El navegador entrega varios avisos de golpe, del más viejo al más nuevo. Quien lee solo el primero se queda con el estado anterior.
for (const f of (await readdir(raiz+'app/static')).filter(n=>n.endsWith('.js') && !/^(pixi-valle|valle-3d.*)\.js$/.test(n))) {
  const texto=await readFile(raiz+'app/static/'+f,'utf8');
  assert.doesNotMatch(texto,/IntersectionObserver\(\s*\(\s*\[/,f+': usa el último aviso (`avisos.at(-1)`), no el primero');
}
console.log('434 · ningún módulo lee el primer aviso del observador');

const nav=await chromium.launch(), libro=await servidor('anio');
const modulo=`k=>import(document.querySelector('link[href^="/'+k+'.js"]').href)`;

async function franja() {
  const {p,abrir,cerrar}=await pagina(nav,libro.url,{width:1920,height:1080,movil:false});
  await p.addInitScript(()=>{
    const Real=window.IntersectionObserver;
    window.observados=[];
    window.IntersectionObserver=class extends Real {
      constructor(fn,opciones) {super(fn,opciones);this.fn=fn;}
      observe(el) {window.observados.push({fn:this.fn,el,obs:this});super.observe(el);}
    };
  });
  await abrir();
  // Los dos avisos en la misma entrega: primero «ya no se ve», después «se ve».
  const puesta=await p.evaluate(()=>{
    const raizDoc=document.documentElement, estados=[];
    const mio=window.observados.filter(o=>o.el.matches('.saldo'));
    const fuera={isIntersecting:false,boundingClientRect:{bottom:-40}}, dentro={isIntersecting:true,boundingClientRect:{bottom:320}};
    for (const serie of [[fuera],[fuera,dentro],[dentro,fuera],[fuera,dentro,fuera,dentro]]) {
      for (const {fn,obs} of mio) fn(serie.map(e=>({...e,target:obs})),obs);
      estados.push(raizDoc.hasAttribute('data-minicab'));
    }
    return estados;
  });
  assert.deepEqual(puesta,[true,false,true,false],'manda el último aviso');
  // Y de verdad, bajando y subiendo deprisa con el procesador frenado.
  const cdp=await p.context().newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:6});
  for (let i=0;i<14;i++) {
    await p.evaluate(async()=>{
      const cuadro=()=>new Promise(requestAnimationFrame);
      scrollTo({top:1500,behavior:'instant'}); await cuadro();
      scrollTo({top:0,behavior:'instant'}); await cuadro(); await cuadro();
    });
    await p.waitForFunction(()=>!document.documentElement.hasAttribute('data-minicab'),null,{timeout:4000});
  }
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
  assert.ok(await p.evaluate(()=>{
    const b=document.getElementById('cuenta-btn'), r=b.getBoundingClientRect();
    return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  }),'«Tu cuenta» queda libre');
  await cerrar();
  console.log('434 · la franja se quita siempre al volver arriba');
}

async function saludo() {
  for (const [width,height] of [[1100,760],[1440,900],[1920,945],[1920,1080],[2560,1440]]) {
    const {p,abrir,foto,cerrar}=await pagina(nav,libro.url,{width,height,movil:false,dia:'2027-02-17',hora:'14',config:{delDia:'2027-02-17'}});
    await abrir();
    await p.evaluate(`(async()=>{const {avisar}=await (${modulo})('avisar');scrollTo(0,0);avisar('');avisar('La Ceiba amaneció con flores. Hoy el pueblo sale a la plaza.',null,true,{ms:20000,efemeride:true,titular:'Día de la plaza'});})()`);
    await p.waitForSelector('#aviso[data-efemeride]');
    const ver=()=>p.evaluate(()=>{
      const caja=document.getElementById('aviso'), a=caja.getBoundingClientRect();
      const toca=[...document.querySelectorAll('button,a[href],summary,input,select')].filter(e=>{
        const r=e.getBoundingClientRect();
        // El animal de la hora vive en la escena: el saludo puede rozar su caja, pero deja pasar el toque (se comprueba abajo).
        return !caja.contains(e) && !e.closest('.escena') && e.checkVisibility({visibilityProperty:true}) && r.width && r.left<a.right && r.right>a.left && r.top<a.bottom && r.bottom>a.top;
      }).map(e=>e.id||e.textContent.trim());
      const letrero=['m-parada','cotizacion'].filter(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.width && r.left<a.right && r.right>a.left && r.top<a.bottom && r.bottom>a.top;});
      return {toca,letrero,cielo:caja.hasAttribute('data-en-cielo'),arriba:a.top+scrollY,pie:a.bottom,borde:document.getElementById('montana').getBoundingClientRect().bottom,alto:innerHeight,ancho:document.documentElement.scrollWidth-innerWidth,derecha:a.right<=innerWidth,pasa:getComputedStyle(caja).pointerEvents==='none'};
    });
    const uno=await ver(), donde=width+'×'+height+' '+JSON.stringify(uno);
    assert.deepEqual(uno.toca,[],donde);
    assert.ok(uno.pie<=uno.alto && uno.derecha && uno.pasa && uno.ancho<=0,donde);
    // (699) Si ahí está el letrero del prado, sale en el cielo, a la derecha.
    assert.deepEqual(uno.letrero,[],'no tapa el letrero · '+donde);
    assert.ok(uno.cielo ? uno.arriba<90 : Math.abs(uno.pie-uno.borde)<40,'cuelga del paisaje, o del cielo · '+donde);
    await foto('434-saludo-'+width+'x'+height);
    await p.evaluate(()=>scrollTo({top:160,behavior:'instant'}));
    const dos=await ver();
    assert.ok(Math.abs(dos.arriba-uno.arriba)<1,'se desplaza con la página');
    assert.deepEqual(dos.toca,[]);
    // Un aviso del libro sigue fijo abajo, a la vista, aunque llegue encima del saludo.
    await p.evaluate(`(async()=>{const {avisar}=await (${modulo})('avisar');avisar('Movimiento corregido.',null,true,{ms:20000});})()`);
    assert.equal(await p.evaluate(()=>getComputedStyle(document.getElementById('aviso')).position),'fixed');
    await p.evaluate(`(async()=>{const {avisar}=await (${modulo})('avisar');avisar('');scrollTo({top:0,behavior:'instant'});avisar('Compra guardada: 5,731 sats.',()=>{},true,{ms:20000,etiqueta:'Deshacer'});})()`);
    const tres=await ver();
    assert.deepEqual([tres.letrero,tres.toca],[[],[]],'el aviso de una compra no tapa el letrero ni la barra · '+donde);
    await cerrar();
  }
  console.log('434 · el saludo del día y los avisos no tapan ningún botón ni el letrero, de 1100 a 2560 px');
}

async function tinta() {
  for (const tema of ['claro','oscuro']) {
    const {p,abrir,foto,cerrar}=await pagina(nav,libro.url,{width:1920,height:1080,movil:false,tema});
    await abrir();
    await p.locator('#balance-mes').scrollIntoViewIfNeeded();
    await p.waitForFunction(()=>document.querySelector('#bm-valor')?.textContent.includes('$'));
    const colores=()=>p.evaluate(()=>{
      const raizDoc=document.documentElement, valor=document.getElementById('bm-valor'), previo=valor.dataset.signo;
      const muestra=document.createElement('i');
      document.body.append(muestra);
      const de=v=>{muestra.style.color='var('+v+')';return getComputedStyle(muestra).color;};
      const tonos={txt:de('--txt'),sube:de('--sube'),baja:de('--baja')};
      const leer=signo=>{valor.dataset.signo=signo;return getComputedStyle(valor).color;};
      const r={};
      for (const modo of ['','color']) {
        if(modo)raizDoc.dataset.ganancia=modo; else delete raizDoc.dataset.ganancia;
        r[modo||'tinta']=[leer('positivo'),leer('negativo')];
      }
      delete raizDoc.dataset.ganancia;
      valor.dataset.signo=previo;
      muestra.remove();
      return {tonos,...r};
    });
    const c=await colores();
    assert.deepEqual(c.tinta,[c.tonos.txt,c.tonos.txt],'sube y baja van en la misma tinta');
    assert.deepEqual(c.color,[c.tonos.sube,c.tonos.baja],'el color vuelve si se pide en «Tu cuenta»');
    await foto('434-balance-'+tema);
    await cerrar();
  }
  console.log('434 · el balance del mes, en tinta en los dos temas');
}

async function meta() {
  // La lectora ve las novedades. Las tres cifras se leen en la misma visita.
  const {p,abrir,foto,cerrar}=await pagina(nav,libro.url,{width:1920,height:1080,movil:false,lector:true});
  await p.goto(libro.url+'/?motor=svg',{waitUntil:'domcontentloaded'});
  await p.waitForSelector('#d-novedades[open]',{timeout:25_000});
  await foto('434-novedades');
  const avance=await p.evaluate(()=>{
    const dt=[...document.querySelectorAll('#nov-resumen dt')].find(n=>n.textContent==='Avance');
    return dt.nextElementSibling.textContent;
  });
  await p.click('#nov-ok');
  await abrir();
  const {parada,ultima}=await p.evaluate(`(async()=>{
    const {R,rutaCercana}=await (${modulo})('estado'), {textoMeta}=await (${modulo})('lib');
    return {parada:textoMeta(rutaCercana().paradas[0].m),ultima:R.items.filter(c=>c.tipo!=='venta').at(-1).id};
  })()`);
  assert.ok(avance.startsWith('Parada de '+parada+' · '),avance);
  assert.ok((await p.textContent('#tramo')).includes(parada.replace(/ sats?$/,'')),'el Resumen');
  await p.evaluate(`(async()=>(await (${modulo})('comprobante')).abrirComprobante('c${ultima}'))()`);
  await p.waitForSelector('#d-comp[open]');
  const recibo=await p.textContent('#cp-alt-t');
  assert.ok(recibo.includes(parada) || /llegó a/.test(recibo),recibo);
  await foto('434-comprobante');
  await cerrar();
  console.log('434 · la misma meta en el Resumen, en Novedades y en el comprobante:',parada);
}

try {
  await Promise.all([saludo(),tinta(),meta()]);
  await franja(); // sola: frena el procesador
} finally {
  await nav.close();
  libro.parar();
}

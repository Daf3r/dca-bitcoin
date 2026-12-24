// Pruebas relativas al trabajo realizado, sin umbrales que dependan del equipo.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const b=await chromium.launch(), s=await servidor('portafolio');
try {
  const {p,abrir,cerrar}=await pagina(b,s.url,{muestra:true,efectos:'todos',dia:'2026-12-14',hora:21});
  // Los enlaces de la plantilla se insertan después del saldo.
  // Observar las incorporaciones al head sin cambiar la red del navegador.
  await p.addInitScript(()=>{
    window.grupos=[];
    window.relevo=[];
    window.retiradas=0;
    // La fase de captura ocurre antes del manejador que retira inicio.css.
    // Aplicar la hoja grande antes de ese punto recalcula la cabecera dos veces.
    document.addEventListener('load',e=>{
      if(!e.target.matches?.('link[rel="stylesheet"][href^="/styles.css"]'))return;
      window.relevo.push([!!document.getElementById('estilos-inicio'),matchMedia(e.target.sheet.media.mediaText||'all').matches]);
    },true);
    new MutationObserver(rs=>{
      const cabecera=rs.filter(r=>r.target===document.head);
      for(const r of cabecera)if(Array.from(r.removedNodes).some(a=>a.id==='estilos-inicio'))window.retiradas++;
      const nuevos=cabecera.flatMap(r=>Array.from(r.addedNodes));
      const n=nuevos.filter(a=>a.rel==='modulepreload').length;
      if(nuevos.some(a=>a.matches?.('link[rel="stylesheet"][href^="/styles.css"]')))window.precargasConLaHoja=n;
      if(n)window.grupos.push(n);
    }).observe(document,{childList:true,subtree:true});
  });
  const solicitudes=new Map();
  p.on('request',r=>{
    const ruta=new URL(r.url()).pathname;
    solicitudes.set(ruta,(solicitudes.get(ruta)??0)+1);
  });
  let soltar;
  const espera=new Promise(ok=>{soltar=ok;});
  // Mantener la interceptación durante todo el arranque deja la caché
  // desactivada y permite detectar otra descarga al activar la hoja.
  await p.route('**/styles.css*',async ruta=>{await espera;await ruta.continue();});
  const completa=abrir();
  await p.waitForFunction(()=>performance.getEntriesByName('libro:saldo').length>0);
  // Al cambiar la hoja siguen las mismas caras activas. Repetir las
  // declaraciones puede requerir dos maquetaciones aunque se use caché.
  await p.evaluate(()=>{window.tipos=[...document.fonts].filter(f=>/^(Bricolage|Fraunces)$/.test(f.family));});
  const cssInicial=await p.evaluate(()=>[...document.getElementById('estilos-inicio').sheet.cssRules]
    .filter(r=>!r.selectorText?.includes('data-espera3d')) // (499) la foto mientras llega el 3D sí va con lo primero
    .map(r=>r.cssText).join(' ').match(/#pv-postal|#vv-accion|\.pt-astilla|#m-retrato|insignias\.svg/g));
  const medirMeta=()=>p.locator('#prox button').evaluate(b=>({
    alto:b.getBoundingClientRect().height, estilo:getComputedStyle(b).display,
    rueda:getComputedStyle(b,'::before').content, letra:getComputedStyle(b).fontSize,
  }));
  const metaInicial=await medirMeta();
  // El degradado de la barra y el plano que recibirá el valle
  // deben estar en su posición definitiva antes de cargar el paisaje.
  const medirSuelo=()=>p.evaluate(()=>{
    const pie=getComputedStyle(document.body,'::after');
    return [pie.height,pie.backgroundImage];
  });
  const sueloInicial=await medirSuelo();
  // 408 · La sierra inicial ya es SVG. El grano del ::after solo se
  // activa en equipos grandes y no debe decidir si el plano está completo.
  const plano = () => p.locator('#montana').evaluate(el => {
    const {x,y,width,height} = el.getBoundingClientRect();
    return {x,y,width,height};
  });
  const suelo = await plano();
  const primerPlano = p.locator('#montana > .albor');
  const dibujo = await primerPlano.evaluate(e => {
    const {x,y,width,height} = e.getBoundingClientRect();
    return {x,y,width,height,soporte:!!e.querySelector('svg use[href="#alb-valle"]'),
      libre:getComputedStyle(e).pointerEvents === 'none'};
  });
  const temprano=await p.evaluate(()=>({
    tarjeta:document.querySelector('#toca-txt').getBoundingClientRect().width>0,
    otros:document.querySelector('#principal').inert,
    montana:!!document.querySelector('#m-yo'),
  }));
  await p.evaluate(()=>{
    // La división entre sierra y frente se hace en la plantilla, antes
    // de exponer los nodos al árbol de estilos de la página.
    const montana=document.querySelector('#montana');
    let reubicadas=0;
    const traslados=new MutationObserver(lote=>{
      for(const m of lote) for(const nodo of m.removedNodes)
        if(nodo.id==='m-luzhecha'||nodo.classList?.contains('par')) reubicadas++;
    });
    traslados.observe(montana,{subtree:true,childList:true});
    window.reubicadas=()=>{traslados.disconnect();return reubicadas;};
    const op=Object.getOwnPropertyDescriptor(HTMLElement.prototype,'offsetParent');
    const lecturas=[];
    const ancho=Object.getOwnPropertyDescriptor(Element.prototype,'clientWidth');
    Object.defineProperty(Element.prototype,'clientWidth',{...ancho,get(){
      if(['v-lienzo','lienzo','s-lienzo','c-lienzo'].includes(this.id)&&new Error().stack.includes('/mercado.js'))
        lecturas.push(this.id);
      return ancho.get.call(this);
    }});
    window.medidas=()=>{
      Object.defineProperty(Element.prototype,'clientWidth',ancho);
      Object.defineProperty(HTMLElement.prototype,'offsetParent',op);
      return lecturas;
    };
    Object.defineProperty(HTMLElement.prototype,'offsetParent',{...op,get(){
      if(this.matches('#toca, #diario, #tramo, #reportes, #res-medallas')&&new Error().stack.includes('/entrada.js'))
        lecturas.push(this.id);
      return op.get.call(this);
    }});
    // Tras medir la campana y el cayuco queda resuelta la calle. Leer el
    // lugar de la parada en el mismo lote evita recalcular la escena.
    const bbox=SVGGraphicsElement.prototype.getBBox, rect=Element.prototype.getBoundingClientRect;
    // El primer farol aprovecha las medidas de la propia entrega de tamaños.
    const Observador=window.ResizeObserver;
    let enBarra=false;
    window.ResizeObserver=class extends Observador{
      constructor(fn){
        super((entradas,observador)=>{
          enBarra=entradas.some(e=>e.target.id==='pestanas');
          try {fn(entradas,observador);}
          finally {enBarra=false;}
        });
      }
    };
    window.primerFarol=null;
    const escrituras=new MutationObserver(()=>{});
    const cima=new MutationObserver(()=>{});
    const calle=new MutationObserver(()=>{});
    window.entreCimaYCalle=null;
    let placaPendiente=false,ventanaInicial;
    window.placaInicial=()=>ventanaInicial===document.querySelector('#m-etiquetas .yo-txt');
    let esperando=false, entre=null;
    window.antesDeOsos=null;
    SVGGraphicsElement.prototype.getBBox=function(...args){
      const bb=bbox.apply(this,args);
      // El rótulo de Tú y las reservas de los osos comparten el cálculo
      // de la escena. La placa se imprime cuando terminan de medir.
      if(this.matches('#m-etiquetas .yo-txt')&&window.antesDeOsos==null&&!placaPendiente){
        ventanaInicial=this;
        placaPendiente=true;
        calle.observe(document.querySelector('.escena'),{subtree:true,childList:true,attributes:true});
        cima.observe(document.querySelector('#montana'),{subtree:true,childList:true,attributes:true});
      }
      if(this.closest('#m-v-pie')&&new Error().stack.includes('medirPueblo')){
        if(window.entreCimaYCalle==null&&ventanaInicial){
          window.entreCimaYCalle=calle.takeRecords().length;
          calle.disconnect();
        }
        esperando=true;
        escrituras.observe(document.querySelector('.escena'),{childList:true,subtree:true,attributes:true});
        escrituras.takeRecords();
      }
      return bb;
    };
    Element.prototype.getBoundingClientRect=function(){
      if(this.id==='pestanas'&&window.primerFarol==null&&new Error().stack.includes('colocarIndicador')){
        window.primerFarol=enBarra;
        window.ResizeObserver=Observador;
      }
      if(placaPendiente&&this.id==='montana'&&new Error().stack.includes('colocarOsos')){
        window.antesDeOsos=cima.takeRecords().length;
        cima.disconnect();
        placaPendiente=false;
      }
      if(esperando&&this.id==='montana'&&new Error().stack.includes('ponerPoste')){
        entre=escrituras.takeRecords().length;
        escrituras.disconnect();
        esperando=false;
      }
      // El valle y el farol de las pestañas pueden llegar en cualquier orden.
      if(entre!=null&&window.antesDeOsos!=null&&window.primerFarol!=null){
        SVGGraphicsElement.prototype.getBBox=bbox;
        Element.prototype.getBoundingClientRect=rect;
      }
      return rect.call(this);
    };
    window.entreMedidas=()=>entre;
    window.cabeceraTemprana=['#precio','#s-unidad','#s-valor .sd-gan [data-tono]','#s-valor .sd-v b','#toca-txt']
      .map(s=>[s,document.querySelector(s)?.firstChild]);
  });
  soltar();
  await completa;
  assert.deepEqual(metaInicial,await medirMeta(),'la meta se reconoce y se puede tocar desde el primer saldo');
  assert.ok(metaInicial.alto>=47.5);
  assert.deepEqual(await medirSuelo(),sueloInicial,'al llegar el libro no cambia el fundido sobre la barra');
  assert.ok(suelo.width>0 && suelo.height>0);
  assert.deepEqual(dibujo,{...suelo,soporte:true,libre:true},'la sierra cubre el plano inicial sin bloquear los gestos');
  assert.deepEqual(await plano(),suelo,'al montar el valle se conserva el encuadre');
  assert.equal(await primerPlano.count(),0,'la sierra inicial se retira al montar la interactiva');
  assert.deepEqual(await p.evaluate(()=>window.relevo),[[true,false]],'un solo relevo entre la cubierta y el libro');
  assert.equal(await p.evaluate(()=>window.retiradas),1,'la cubierta se retira una sola vez');
  assert.equal(await p.locator('link[rel="stylesheet"][href^="/styles.css"]').count(),1);
  assert.equal(await p.evaluate(()=>{
    const hoja=document.querySelector('link[rel="stylesheet"][href^="/styles.css"]');
    return !!hoja.sheet&&!hoja.sheet.disabled&&matchMedia(hoja.sheet.media.mediaText||'all').matches;
  }),true,'estilos completos activos al entrar');
  assert.equal(solicitudes.get('/styles.css'),1);
  assert.equal(cssInicial,null,'los estilos de las visitas y de las ilustraciones interiores esperan su turno');
  assert.deepEqual(temprano,{tarjeta:true,otros:true,montana:false});
  assert.equal(await p.evaluate(()=>window.precargasConLaHoja),0,'primero sale la hoja del libro, luego las precargas');
  const grupos=await p.evaluate(()=>window.grupos);
  assert.ok(grupos.length>1&&Math.max(...grupos)<=32,`Las precargas se reparten entre turnos: ${grupos}`);
  assert.equal(await p.locator('script[src^="/app.js"]').count(),1);
  assert.equal(await p.locator('#modulos, #estilos-inicio').count(),0);
  for(const ruta of ['/api/yo','/api/precio','/api/compras'])assert.equal(solicitudes.get(ruta),1,ruta);
  await p.evaluate(async()=>{ await document.fonts.ready; });
  assert.deepEqual(await p.evaluate(()=>window.tipos.map(f=>document.fonts.has(f)&&f.status==='loaded')),[true,true],
    'la hoja completa conserva las fuentes que ya pintaron el saldo');
  const cambios=await p.evaluate(()=>window.cabeceraTemprana
    .filter(([s,n])=>!n||n!==document.querySelector(s)?.firstChild).map(([s])=>s));
  assert.deepEqual(cambios,[],'se mantienen las cifras del primer fotograma al montar el libro');
  assert.deepEqual(await p.evaluate(()=>window.medidas()),[],'la entrada no mide el libro tras cada actualización');
  assert.equal(await p.locator('#montana > svg.frente #m-luzhecha').count(),1);
  assert.equal(await p.evaluate(()=>window.reubicadas()),0,'el frente y el paralaje se montan una vez en su capa');
  assert.equal(await p.evaluate(()=>window.entreCimaYCalle),0,'333 · la placa y el pueblo comparten la primera medición sin escrituras entre ellas');
  assert.equal(await p.evaluate(()=>window.entreMedidas()),0,'la plaza y la parada comparten el cálculo de estilo');
  assert.equal(await p.evaluate(()=>window.primerFarol),true,'el primer farol utiliza la maquetación de la propia barra');
  assert.equal(await p.evaluate(()=>window.antesDeOsos),0,'el rótulo y los osos no fuerzan dos maquetaciones');
  await p.waitForSelector('#m-etiquetas .eti-yo',{state:'attached'});
  const encaje=await p.evaluate(()=>{
    const a=document.querySelector('#m-etiquetas .yo-txt').getBBox(),b=document.querySelector('#m-etiquetas .eti-yo').getBBox();
    return Math.abs(b.x-a.x+6)<.11&&Math.abs(b.y-a.y+1.5)<.11&&Math.abs(b.width-a.width-12)<.11&&Math.abs(b.height-a.height-3)<.11;
  });
  assert.ok(encaje,'la placa se ajusta al nombre después de la subida');
  assert.ok(await p.evaluate(()=>window.placaInicial()),'al llegar se reutiliza la placa inicial');
  const tarjeta=await p.locator('#toca').evaluate(el=>{
    const quien=el.querySelector('strong');
    return {
      lineas: Math.round(quien.getBoundingClientRect().height/parseFloat(getComputedStyle(quien).lineHeight)),
      fecha:el.querySelector('time')?.dateTime,
    };
  });
  assert.equal(tarjeta.lineas,1,'la racha conserva su propio renglón');
  assert.match(tarjeta.fecha,/^\d{4}-\d\d-\d\d$/);
  const estado=await p.evaluate(async()=>{
    const modulo=n=>import(document.querySelector(`link[rel=modulepreload][href^="/${n}.js"]`).href);
    const {pintarOdometro}=await modulo('odometro');
    const {consultarPrecio}=await modulo('datos');
    const {S}=await modulo('estado');
    const el=document.createElement('div');
    document.body.append(el);
    const ancho=Object.getOwnPropertyDescriptor(HTMLElement.prototype,'offsetWidth');
    let lecturas=0;
    Object.defineProperty(HTMLElement.prototype,'offsetWidth',{...ancho,get(){
      if(el.contains(this)) lecturas++;
      return ancho.get.call(this);
    }});
    try {pintarOdometro(el,102,89,String);}
    finally {Object.defineProperty(HTMLElement.prototype,'offsetWidth',ancho);}
    const giros=el.getAnimations({subtree:true}).length;
    const texto=el.querySelector('.sr').textContent;
    el.remove();
    const titulo=document.querySelector('#t-meta');
    const precio=S.precio;
    const anterior=titulo.firstChild;
    await consultarPrecio();
    if (S.precio!==precio) throw Error('Se necesita una cotización fija.');
    return {lecturas,giros,texto,estable:titulo.firstChild===anterior};
  });
  assert.deepEqual(estado,{lecturas:0,giros:2,texto:'89',estable:true});
  const precio=await p.evaluate(async()=>{
    const modulo=n=>import(document.querySelector(`link[rel=modulepreload][href^="/${n}.js"]`).href);
    const {pintarPrecio}=await modulo('saldo');
    const {S}=await modulo('estado');
    const valor=S.precio,el=document.getElementById('precio');
    const muestra=()=>[el.textContent,!!el.querySelector('svg'),document.getElementById('cotizacion').dataset.estado];
    const antes=muestra();
    S.precio=null;
    S.errorPrecio=true;
    pintarPrecio();
    const error=muestra();
    S.errorPrecio=false;
    pintarPrecio();
    const espera=muestra();
    S.precio=valor;
    pintarPrecio();
    return {antes,error,espera,despues:muestra()};
  });
  assert.deepEqual(precio.error,['—',true,'error']);
  assert.deepEqual(precio.espera,['—',false,'cargando']);
  assert.deepEqual(precio.antes,precio.despues);
  const pausas=await p.evaluate(async()=>{
    const ver=async()=>{
      await Promise.resolve();
      return ['dh-postal','m-laguna','pu-paisaje'].map(id=>
        getComputedStyle(document.getElementById(id)).getPropertyValue('--bajo-dialogo').trim()==='paused');
    };
    // Una hoja que se crea al entrar y otra fija que cubre dos escenas.
    const d=document.createElement('dialog'),estatico=document.getElementById('d-fauna');
    document.body.append(d);
    d.show();
    const a=await ver();
    estatico.show();
    const b=await ver();
    estatico.close();
    const c=await ver();
    d.remove();
    return [a,b,c,await ver()];
  });
  assert.deepEqual(pausas,[[true,false,false],[true,true,true],[true,false,false],[false,false,false]]);
  // La geometría sigue el nuevo encuadre sin clonar las tintas de las
  // laderas cada vez que se gira el teléfono.
  const escala=await p.evaluate(()=>{
    window.laderas=['m-lejos','m-medio','m-ladera','m-cara'].map(id=>document.getElementById(id));
    return document.getElementById('m-cara').getAttribute('x2');
  });
  await p.setViewportSize({width:1032,height:620});
  await p.waitForFunction(a=>document.getElementById('m-cara')?.getAttribute('x2')!==a,escala);
  const unica=await p.evaluate(()=>window.laderas.every(el=>
    el.isConnected&&el.closest('#m-tintas')&&document.querySelectorAll('#'+el.id).length===1));
  assert.ok(unica,'un solo juego de colores para las cuatro siluetas');
  const {readFile}=await import('node:fs/promises');
  const css=await readFile(new URL('../app/static/styles.css',import.meta.url),'utf8');
  assert.ok(!/body:has\(> dialog\[open\]\)|\.escena:has\(#m-yo\.anda\)/.test(css),
    'un paso del escalador no invalida la búsqueda de diálogos en todo el libro');
  // Al abrir una ficha sin teclado el botón puede quedar sin foco.
  // El desplazamiento debe seguir siendo inmediato hasta cerrar la ficha.
  const desplazamiento=()=>p.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior);
  await p.evaluate(()=>document.activeElement.blur());
  assert.equal(await desplazamiento(),'smooth','el libro sin foco conserva el desplazamiento suave');
  await p.locator('.m-bandera').first().click();
  await p.waitForSelector('#m-tarjeta:not([hidden])');
  await p.evaluate(()=>document.activeElement.blur());
  assert.equal(await desplazamiento(),'auto','una ficha abierta mantiene la bandera a la vista');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#m-tarjeta[hidden]',{state:'attached'});
  await p.keyboard.press('Tab');
  assert.ok(await p.evaluate(()=>document.activeElement.matches(':focus-visible')));
  assert.equal(await desplazamiento(),'auto','el tabulador lleva enseguida al siguiente control');
  await p.evaluate(()=>document.activeElement.blur());
  assert.equal(await desplazamiento(),'smooth','al salir se recupera el desplazamiento suave');
  assert.ok(!/html:has\(\s*:focus-visible/.test(css),
    'la búsqueda de foco visible solo se hace cuando algún elemento tiene foco');
  const detalles = () => p.evaluate(()=>[
    document.querySelectorAll('#anios details').length,
    document.querySelectorAll('#extremos [data-recibo]').length,
  ]);
  assert.deepEqual(await detalles(),[0,0],'Resumen deja el detalle anual y las postales hasta abrir Gráficos');
  await p.click('#pestanas [data-pestana=graficos]');
  const [cerrados,postales]=await detalles();
  assert.ok(!cerrados && postales>0,'las postales aparecen al entrar; los años esperan detrás de su puerta (503)');
  await p.click('#pu-anios');
  assert.ok((await detalles()).every(n=>n>0),'el detalle aparece al abrirla con los datos actuales');
  await cerrar();
  console.log('305 · Odómetro sin forzar medidas y consulta sin rehacer la portada');
  // Entre 700 y 1099 px el recordatorio usa las dos columnas en
  // Resumen y solo la primera en «Todo junto», desde la primera cifra.
  for(const todo of [false,true]){
    const vista=await pagina(b,s.url,{width:820,height:1180,muestra:true,dia:'2026-12-14',
      efectos:'ninguno',config:todo?{pestanas:'todo'}:{}});
    const q=vista.p;
    // Si la montaña llega antes que la cuenta, su rótulo aparece antes
    // que la cabecera en el árbol. El saludo debe seguir a la cabecera.
    await q.addInitScript(()=>{
      window.cabeceraMedida=false;
      const observar=ResizeObserver.prototype.observe;
      ResizeObserver.prototype.observe=function(nodo,...opciones){
        if(nodo.matches('header.cima'))window.cabeceraMedida=true;
        return observar.call(this,nodo,...opciones);
      };
    });
    let reanudar;
    const retenida=new Promise(fin=>{reanudar=fin;});
    await q.route('**/styles.css*',async ruta=>{await retenida;await ruta.continue();});
    try {
      await q.goto(s.url+'/',{waitUntil:'domcontentloaded'});
      await q.waitForSelector('#toca-plazo');
      await q.evaluate(()=>document.fonts.ready);
      const medir=()=>q.evaluate(()=>['toca','toca-plazo'].map(id=>{
        const r=document.getElementById(id).getBoundingClientRect();
        return [r.x,r.width];
      }));
      await q.evaluate(()=>scrollTo({top:200,behavior:'instant'}));
      const antes=await medir();
      assert.equal(antes[0][1]>410,!todo,'solo en Resumen la semana ocupa ambas columnas');
      assert.ok(await q.locator('#principal').evaluate(el=>el.inert));
      reanudar();
      await q.waitForFunction(()=>!document.getElementById('principal').inert&&document.getElementById('sk-cards').hidden);
      assert.deepEqual(await medir(),antes,'la tarjeta semanal y la fecha conservan su columna');
      assert.ok(await q.evaluate(()=>window.cabeceraMedida),'el saludo mide la cabecera');
      assert.equal(await q.locator('#montana .cima').count(),0,'el rótulo de cumbre no recibe estilos de cabecera');
    }finally{reanudar();await vista.cerrar();}
  }
} finally {await b.close();s.parar();}

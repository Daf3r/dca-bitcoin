// node docs/campamentos/897/sondas/deslizar.mjs valle
// Instrumenta sólo una página local del servidor ficticio. No parchea ni sirve versiones distintas de la app.
import {createRequire} from 'node:module';
import {mkdir} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {toma} from './trazas.mjs';
// La rama que se mide puede tener un catálogo y un servidor de prueba más recientes.
const origen=fileURLToPath(new URL('../../../../',import.meta.url));
const raiz=process.env.VILLA_897?resolve(process.env.VILLA_897):origen;
const modulo=ruta=>import(pathToFileURL(join(raiz,ruta)).href);
const {servidor,pagina}=await modulo('tests/segunda_base.mjs');
const {appSinTarjeta,sinTarjeta}=await modulo('tests/sin_tarjeta.mjs');
const {LISTOS}=await modulo('app/static/mapa.js');
const {chromium}=createRequire(join(raiz,'tests/package.json'))('playwright');
const mundo=process.argv[2] || 'valle', numero=Number(process.env.PASOS || 64);
const modo=process.env.DIBUJO || 'logico', dir=process.env.TRAZAS && resolve(process.env.TRAZAS);
const variantes=(process.env.CASOS || 'reposo,normal,observadores,normal,oyentes,normal,estatico,normal,oculto,normal').split(',');
assert(LISTOS.some(m=>m.id===mundo));
assert(Number.isInteger(numero) && numero>=8 && numero<=200);
assert(!process.env.MUNDO && ['logico','superficie','completo'].includes(modo));
if (dir) {
  assert(!dir.startsWith(raiz)&&!dir.startsWith(origen),'Guarda las trazas fuera del repositorio');
  await mkdir(dir,{recursive:true});
}
const width=Number(process.env.ANCHO||1920),height=Number(process.env.ALTO||1080);
const nivel=Number(process.env.NIVEL??3);
assert(Number.isInteger(nivel) && nivel>=0 && nivel<=3);
const s=await servidor('anio',raiz,'al-dia',mundo);
let b;
function microscopio(continuo) {
  const nuevo=()=>({porOrigen:{},mini:0,scroll:0,pideIO:0,entregaIO:0,pideRO:0,entregaRO:0,medidas:0,envios:0,tri:0,
    lienzo:0,oculto:0,fuera:0,pausas:0,detenciones:0,vuelo:0,minicab:0,elevada:0,marcas:0,principal:0,recalcula:0,desliza:0,aparece:0,franja:0,retenidas:0,pideVuelo:0,escuchas:0,omitidas:0});
  const q=window.microscopio={variante:'',n:nuevo(),nuevo};
  for (const [clase,sigla] of [['IntersectionObserver','IO'],['ResizeObserver','RO']]) {
    const Clase=window[clase];
    window[clase]=class extends Clase {
      constructor(f,op) {
        // Solo se conserva el módulo de la app y su línea. Nunca la URL de la página.
        const m=/\/([a-z0-9_-]+\.js)(?:\?[^:() ]*)?:(\d+):/i.exec(new Error().stack);
        const modulo=m?m[1]:'otro',clave=sigla+' '+modulo+(m?' '+m[2]:'');
        super(function(lista,o) {
          q.n.porOrigen[clave]=(q.n.porOrigen[clave]||0)+lista.length;
          if (q.variante==='sinmini' && modulo==='minicab.js')return;
          q.n['pide'+sigla]+=lista.length;
          if (q.variante==='observadores' || q.variante===sigla) return;
          q.n['entrega'+sigla]+=lista.length;
          return f.call(this,lista,o);
        },op);
      }
    };
  }
  window.addEventListener('scroll',e=>{
    if (e.target!==document) return;
    q.n.scroll++;
    if (q.variante==='oyentes') e.stopImmediatePropagation();
  },{passive:true,capture:true});
  // Aislar el temporizador del gesto sin retrasar las demás alarmas de la aplicación.
  const retardo=window.setTimeout;
  if(continuo)window.setTimeout=function(f,t,...a) {
    if (q.corriendo && t===200 && f?.name==='soltar' && new Error().stack.includes('/efectos.js')) {
      q.n.retenidas++;
      const id=retardo.call(window,f,1200000,...a);
      q.soltar=()=>{clearTimeout(id);f(...a);};
      return id;
    }
    return retardo.call(window,f,t,...a);
  };
  const alta=window.addEventListener, baja=window.removeEventListener,envueltos=new WeakMap();
  window.addEventListener=function(k,f,op) {
    if(k==='scroll' && typeof f==='function' && new Error().stack.includes('/lugares-pestana.js')) {
      const g=function() {
        q.n.escuchas++;
        if(q.variante==='sinfranja'){q.n.omitidas++;return;}
        return f.apply(this,arguments);
      };
      envueltos.set(f,g);
      return alta.call(this,k,g,op);
    }
    return alta.apply(this,arguments);
  };
  window.removeEventListener=function(k,f,op){
    return baja.call(this,k,k==='scroll' && envueltos.has(f)?envueltos.get(f):f,op);
  };
  const proto=HTMLCanvasElement.prototype;
  for (const k of ['width','height']) {
    const d=Object.getOwnPropertyDescriptor(proto,k);
    Object.defineProperty(proto,k,{...d,set(x){
      if (this.matches('canvas.valle-3d')) q.n.lienzo++;
      return d.set.call(this,x);
    }});
  }
  // En 'superficie' quedan el contexto WebGL, las capas, el borrado y el tamaño real.
  for (const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','drawRangeElements']) {
    const fn=WebGL2RenderingContext.prototype[k];
    WebGL2RenderingContext.prototype[k]=function(...a) {
      if (!q.sinRaster || !this.canvas?.classList?.contains('valle-3d')) return fn.apply(this,a);
    };
  }
}
async function instala() {
  const {orilla3d}=await import(document.querySelector('link[href^="/tresd.js"]').href);
  const q=window.microscopio;
  q.valle=orilla3d.valle;
}
function medir() {
  const q=window.microscopio, v=q.valle(), {r,e,cam}=v.tele.presta;
  const c=r.domElement,escena=document.querySelector('.escena'), raiz=document.documentElement;
  const nativo=r.render, pausa=v.pausa, mide=v.mide, ve=v.ve;
  const altura=escena.offsetHeight, yMax=document.scrollingElement.scrollHeight-innerHeight;
  const tick=()=>new Promise(requestAnimationFrame);
  q.datos={altura,yMax,an:c.width,al:c.height,area:c.width*c.height,anCSS:c.clientWidth,alCSS:c.clientHeight,
    mapa:raiz.dataset.mapa||raiz.dataset.mundo||'valle',animaciones:document.getAnimations().length,
    lineas:document.getAnimations().filter(a=>a.timeline instanceof ScrollTimeline).length};
  r.render=function(s,k) {
    const antes=r.info.render.calls, t=r.info.render.triangles;
    const res=nativo.apply(this,arguments);
    if (s===e && k===cam && !r.getRenderTarget()) {
      q.n.principal++;q.n.envios+=r.info.render.calls-antes;q.n.tri+=r.info.render.triangles-t;
    }
    return res;
  };
  v.mide=function(...a){q.n.medidas++;return mide.apply(this,a);};
  v.ve=function(...a){
    q.n.pideVuelo++;
    if(q.variante==='sinviaje')return;
    q.n.vuelo++;return ve.apply(this,a);
  };
  window.addEventListener('scroll',()=>{
    if(q.variante==='sinestilo' && raiz.hasAttribute('data-franja'))delete raiz.dataset.franja;
  },{passive:true});
  v.pausa=function(si){q.n.pausas++;if(si||q.variante==='estatico')q.n.detenciones++;return pausa.call(this,si || q.variante==='estatico');};
  const mirar=new MutationObserver(lista=>{
    for (const x of lista) {
      q.n.marcas++;
      if (x.attributeName==='data-escena-fuera')q.n.fuera++;
      if (x.attributeName==='data-desliza')q.n.desliza++;
      if (x.attributeName==='data-aparece')q.n.aparece++;
      if (x.attributeName==='data-franja')q.n.franja++;
      if (x.attributeName==='data-agachado')q.n.elevada++;
      if (x.target.id==='minicab')q.n.minicab++;
      if (x.target===raiz && x.attributeName==='data-minicab')q.n.mini++;
      if (x.target.id==='principal')q.n.recalcula++;
    }
  });
  for (const o of [raiz,escena,c,document.querySelector('#minicab'),document.querySelector('#pestanas'),document.querySelector('#principal')])
    if (o) mirar.observe(o,{attributes:true});
  for (const o of document.querySelectorAll('.tramo,.diario,.rep-ganancia,.rep-const,.dh-hoy,.capsulas,.rep-anios,#dh-cifras,#dh-cordillera'))
    mirar.observe(o,{attributes:true,attributeFilter:['data-aparece']});
  raiz.style.scrollBehavior='auto';
  // Control en el escritorio. Se comprueban los valores de los tres usos de --pe-top con
  // y sin minicabecera antes de medir. Los cambios de CSS sólo viven en esta página.
  const localiza=(inversa)=>{
    if(!matchMedia('(min-width:1100px) and (min-height:560px)').matches)throw Error('La variante local requiere escritorio');
    const k='data-minicab',anterior=raiz.getAttribute(k);
    const posiciones=()=>{
      try {
        return [false,true].map(activa=>{
          raiz.toggleAttribute(k,activa);
          return [getComputedStyle(raiz).getPropertyValue('--pe-top').trim(),getComputedStyle(raiz).scrollPaddingTop,
            ...[...document.querySelectorAll('.barra,.pestanas')].map(o=>getComputedStyle(o).top)];
        });
      } finally {if(anterior===null)raiz.removeAttribute(k);else raiz.setAttribute(k,anterior);}
    };
    const de=posiciones();
    const reglas=[];
    const amplia='html[data-minicab]',acotada=amplia+':is([data-tv],:not([data-pestanas]))';
    for(const hoja of document.styleSheets){
      if(hoja.href && new URL(hoja.href).origin!==location.origin)continue;
      if(inversa){
        // En 019ad21a se vuelve a heredar la variable solo durante el contraste.
        for(const h of hoja.cssRules)if(h.selectorText?.replace(/\s/g,'')===acotada&&h.style.getPropertyValue('--pe-top')&&h.style.length===1)reglas.push(h);
      }else for(const medio of hoja.cssRules)if(medio.media && matchMedia(medio.conditionText).matches){
        for (const h of medio.cssRules)if(h.selectorText==='html[data-minicab]' && h.style.getPropertyValue('--pe-top'))reglas.push(h);
      }
    }
    if(reglas.length!==1 || !raiz.matches('[data-pestanas]:not([data-tv])'))throw Error('Revisar la regla de --pe-top');
    // En el escritorio con el menú de abajo las tres posiciones ya tienen reglas propias.
    // La cabecera sigue entrando y saliendo. Sólo se impide heredar una variable sin uso.
    const [regla]=reglas,original=regla.selectorText;
    regla.selectorText=inversa?amplia:acotada;
    const restituye=()=>{regla.selectorText=original;};
    const ahora=posiciones();
    const usos=l=>JSON.stringify(l.map(q=>q.slice(1)));
    const cambia=l=>l[0][0]!==l[1][0];
    if(usos(de)!==usos(ahora) || de[0].length<4 || cambia(de)===inversa || cambia(ahora)!==inversa){
      restituye();throw Error('No coincide el espacio de la cabecera '+JSON.stringify([de,ahora]));
    }
    return {restituye,de:{antes:de,despues:ahora}};
  };
  q.prepara=async(variante)=>{
    q.variante='';
    q.soltar?.();q.soltar=null;
    scrollTo(0,0);
    if(q.restituye) q.restituye();
    if(q.estatico) pausa.call(v,false);
    q.estatico=false;q.restituye=null;
    await new Promise(ok=>setTimeout(ok,500));
    for(let i=0;i<6;i++)await tick();
    const cambiar=(el,prop,val)=>{
      const valor=el.style.getPropertyValue(prop),prioridad=el.style.getPropertyPriority(prop),anterior=q.restituye;
      el.style.setProperty(prop,val,'important');
      q.restituye=()=>{if(valor)el.style.setProperty(prop,valor,prioridad);else el.style.removeProperty(prop);anterior?.();};
    };
    q.variante=variante;
    if (variante==='pausa' || variante==='continua') {
      // Con el procesador del laboratorio, un solo paso puede durar más que el temporizador de 200 ms.
      // Comparamos sin cambio de estado y con una sola pausa que dura todo el gesto.
      const sin=raiz.dataset.sin,previo=escena.dataset.desliza;
      raiz.dataset.sin=[sin,'pausa'].filter(Boolean).join(' ');
      if(variante==='continua')escena.dataset.desliza='1';
      q.restituye=()=>{
        if (sin==null)delete raiz.dataset.sin;else raiz.dataset.sin=sin;
        if(previo==null)delete escena.dataset.desliza;else escena.dataset.desliza=previo;
      };
    }
    if (variante==='local'||variante==='hereda'){
      const {de,restituye}=localiza(variante==='hereda');
      q.restituye=restituye;q.posiciones=de;
    }else q.posiciones=null;
    if (variante==='estatico') {q.estatico=true;pausa.call(v,true);}
    if (variante==='oculto') cambiar(c,'visibility','hidden');
    if (variante==='velo') cambiar(document.querySelector('.escena-velo'),'visibility','hidden');
    if (variante==='cabecera') cambiar(document.querySelector('#minicab'),'visibility','hidden');
    if (variante==='rotulos') cambiar(document.querySelector('.v3-rotulos'),'visibility','hidden');
    if (variante==='bajo') cambiar(document.querySelector('#principal'),'visibility','hidden');
    if (variante==='barra') cambiar(document.querySelector('#barra'),'position','relative');
    for(let i=0;i<6;i++)await tick();
    return {yMax:document.scrollingElement.scrollHeight-innerHeight,an:c.width,al:c.height,nivel:v.info.nivel};
  };
  q.corre=async(num,zona)=>{
    const ajuste=()=>Math.min(yMax,Math.max(0,altura-140));
    const [desde,hasta]=zona==='arriba'?[0,ajuste()]:zona==='abajo'?[Math.min(yMax,altura+80),yMax]:
      zona==='borde'?[Math.max(0,altura-180),Math.min(yMax,altura+100)]:[0,Math.min(2*innerHeight,yMax)];
    if (!(hasta>desde)) throw Error('La página no permite este tramo');
    scrollTo(0,desde);await tick();await tick();
    q.n=q.nuevo();q.corriendo=true;
    let pasos=0, estaciones=0,anterior=-1,real=0;
    performance.mark('b897-inicio');
    for (let i=0;i<num;i++) {
      const y=q.variante==='reposo'?desde:Math.round(desde+(hasta-desde)*(1-Math.cos((2*Math.PI*(i+1))/num))/2);
      scrollTo(0,y);
      await tick();
      const lugar=scrollY;
      if (lugar!==anterior) pasos++;
      if(Math.abs(lugar-y)>1) estaciones++;
      real=Math.max(real,lugar);
      anterior=lugar;
      if ('escenaFuera' in raiz.dataset) q.n.oculto++;
    }
    await tick();await tick();
    performance.mark('b897-fin');q.corriendo=false;
    return {...q.n,posiciones:q.posiciones,desde,hasta,pasos,estaciones,real,an:c.width,al:c.height,nivel:v.info.nivel};
  };
  return q.datos;
}
try {
  b=await chromium.launch({args:['--disable-gpu-watchdog','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
  const {p,abrir}=await pagina(b,s.url,{width,height,escala:Number(process.env.ESCALA||1),hora:11,
    config:{tresd:'3d',solas:'0',calidad:String(nivel)}});
  p.setDefaultTimeout(360000);
  const errores=[];
  p.on('pageerror',e=>errores.push(e.name));
  const continuo=process.env.CONTINUO==='1';
  await p.addInitScript(microscopio,continuo);
  if (modo==='logico') {
    await p.addInitScript(sinTarjeta);await p.addInitScript(appSinTarjeta);
  }
  if (modo==='superficie') await p.addInitScript(()=>{window.microscopio.sinRaster=true;});
  await abrir('/?mundo='+mundo+'&valle=3d');
  await p.evaluate(instala);
  await p.waitForFunction(()=>microscopio.valle()?.llego && microscopio.valle().info.geometrias>0);
  const datos=await p.evaluate(medir);
  assert.equal(datos.mapa,mundo);
  const cdp=await p.context().newCDPSession(p);
  let capas=[];
  cdp.on('LayerTree.layerTreeDidChange',q=>{capas=q.layers||[];});
  await cdp.send('LayerTree.enable');
  const zona=process.env.ZONA||'larga';
  console.log(JSON.stringify({mundo,modo,numero,zona,continuo,width,height,nivelInicial:nivel,version:b.version(),...datos}));
  if (process.env.CALIENTA==='1') {
    await p.evaluate(async({n,z})=>{await microscopio.prepara('normal');await microscopio.corre(n,z);},{n:numero,z:zona});
  }
  for(const [i,variante] of variantes.entries()) {
    assert(['reposo','normal','observadores','IO','RO','oyentes','estatico','oculto','velo','cabecera','rotulos','bajo','barra','pausa','continua','sinfranja','sinviaje','sinestilo','sinmini','local','hereda'].includes(variante));
    const nombre=[mundo,modo,zona,numero,i,variante].join('-');
    assert(/^[a-z0-9-]+$/i.test(nombre));
    const previo=await p.evaluate(k=>microscopio.prepara(k),variante);
    const antes=capas.filter(l=>l.drawsContent);
    const traza=await toma(cdp,()=>p.evaluate(({numero,zona})=>microscopio.corre(numero,zona),{numero,zona}),
      dir && join(dir,nombre+'.json.gz'));
    const comparable=traza.nivel===previo.nivel && previo.an===traza.an && previo.al===traza.al && !traza.estaciones;
    console.log(JSON.stringify({nombre,i,variante,previo,comparable,capas:antes.length,
      superficie:antes.reduce((s,l)=>s+l.width*l.height,0),...traza,errores:errores.length}));
    if(continuo && traza.scroll && variante==='normal' && zona==='arriba')assert(traza.retenidas>0,'No se identificó el temporizador del gesto');
    if(variante==='sinmini')assert(Object.keys(traza.porOrigen).some(k=>k.includes('minicab.js')) && !traza.mini,'No se aisló la minicabecera');
    if(variante==='local'||variante==='hereda')assert(traza.mini>0 && traza.posiciones,'La minicabecera no cambió');
    if(variante==='sinfranja')assert(traza.omitidas>0,'No se identificó el cambio de lugar');
  }
  assert.deepEqual(errores,[]);
} finally {await b?.close();s.parar();}

// 265–267 · Se comparte solo dentro de la prueba, con otro navegador
// sin sesión. El enlace y la clave nunca se imprimen ni se capturan.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { pagina, servidor } from './segunda_base.mjs';
import { tieneAjuste, tocarAjuste, verAjuste } from './cuenta.mjs';

async function auditoria(p,selector) {
  await p.evaluate(axe.source);
  const hallazgos=await p.locator(selector).evaluate(async el=>{
    const errores=(await axe.run(el,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations;
    const botones=[...el.querySelectorAll('button,a')].filter(b=>b.getClientRects().length);
    // La sierra tiene un 5 % de margen para el paralaje. Lo que sí
    // debe caber es el documento, el mando y cada punto interactivo.
    const paisaje=el.id==='vv-escena';
    const panel=paisaje?el.querySelector('#am-mando'):el;
    return {
      fuera:paisaje?botones.filter(e=>{
        const r=e.getBoundingClientRect();
        return r.left < -1 || r.right>innerWidth+1 || r.top < -1 || r.bottom>innerHeight+1;
      }).map(e=>e.id||e.dataset.sitio):[],
      axe:errores.map(v=>[v.id,v.nodes.map(n=>n.target)]),
      cortes:[panel,document.documentElement,...botones].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.id),
      chicos:botones.filter(e=>e.offsetHeight<44||e.offsetWidth<44).map(e=>e.id),
    };
  });
  assert.deepEqual(hallazgos,{fuera:[],axe:[],cortes:[],chicos:[]});
}
async function compartir(p,url,width) {
  p.setDefaultTimeout(12000);
  const abrir=async()=>{
    await p.click('#cuenta-btn');
    await verAjuste(p, '#dc-invitar-btn');
    await p.locator('#dc-invitar-btn').press('Enter');
    await p.waitForSelector('#dc-invitar:not([hidden])');
    await p.waitForSelector('#dc-invitar:not([aria-busy=true])');
  };
  // El enlace ya se puede enfocar mientras entra la hoja. Comprobar
  // también su contraste en ese instante, sin depender de la carga del CI.
  const hoja=p.locator('#d-cuenta');
  if(width===390)await hoja.evaluate(d=>{d.style.animationPlayState='paused';});
  await abrir();
  if(width===390){
    await hoja.evaluate(d=>{
      const entrada=d.getAnimations().find(a=>a.animationName==='dlg-entra');
      if(entrada)entrada.currentTime=18;
    });
    await auditoria(p,'#d-cuenta');
    await hoja.evaluate(async d=>{
      d.style.removeProperty('animation-play-state');
      await Promise.allSettled(d.getAnimations().map(a=>a.finished));
    });
  }
  await auditoria(p,'#d-cuenta');
  assert.ok(await p.isVisible('#pv-crear'));
  await p.locator('#pv-crear').press('Enter');
  await p.waitForSelector('#pv-copiar');
  await auditoria(p,'#d-cuenta');
  await p.click('#pv-copiar');
  await p.waitForFunction(()=>window.copiaPrueba);
  const link=await p.evaluate(()=>window.copiaPrueba);
  const u=new URL(link);
  assert.equal(u.origin,url);
  assert.equal(u.pathname,'/visita');
  assert.equal(u.search,'');
  assert.ok(/^#[a-zA-Z0-9_-]{43}$/.test(u.hash));
  assert.ok(await p.evaluate(()=>![localStorage,sessionStorage].some(s=>JSON.stringify(s).includes(window.copiaPrueba.split('#')[1]))));
  if(width===390) {
    await p.click('#pv-enviar');
    await p.waitForFunction(()=>window.compartidoPrueba===window.copiaPrueba);
  } else assert.equal(await p.isVisible('#pv-enviar'),false);
  const qr=p.locator('#pv-qr');
  assert.ok(await qr.isVisible(),'QR solo con un pase que acaba de crearse');
  assert.equal(await p.locator('#pv-matriz canvas').count(),0);
  await qr.press('Enter');
  await p.waitForSelector('#pv-matriz canvas');
  assert.equal(await qr.getAttribute('aria-expanded'),'true');
  assert.ok(await p.evaluate(()=>{
    const c=document.querySelector('#pv-matriz canvas');
    const ancho=c.width, ctx=c.getContext('2d');
    const modulo=ancho/45;
    const oscuro=(x,y)=>ctx.getImageData(Math.floor((x+.5)*modulo),Math.floor((y+.5)*modulo),1,1).data[0]<64;
    return c.width===c.height && c.clientWidth>=152 && !oscuro(3,7) && oscuro(4,7)
      && !oscuro(5,7) && oscuro(7,7) && !document.querySelector('#pv-matriz img')
      && !document.getElementById('dc-invitar').innerHTML.includes(window.copiaPrueba.split('#')[1]);
  }),'lienzo local, margen de cuatro módulos y localizador');
  if(width===320)await auditoria(p,'#d-cuenta');
  await qr.press('Enter');
  assert.equal(await qr.getAttribute('aria-expanded'),'false');
  assert.equal(await p.locator('#pv-matriz canvas').count(),0);
  if(width===390){
    const tono=p.locator('#pv-ocaso');
    assert.equal(await tono.getAttribute('aria-pressed'),'false');
    await tono.click();
    assert.ok(await p.isVisible('#pv-juntos'));
    await p.click('#pv-copiar');
    assert.ok(await p.evaluate(original=>window.copiaPrueba===original+'.ocaso',link),'el momento viaja solo en el fragmento');
    await qr.click();
    await p.waitForSelector('#pv-matriz canvas');
    await tono.click();
    assert.equal(await p.locator('#pv-matriz canvas').count(),0,'sin código obsoleto al cambiar de luz');
    await p.click('#pv-copiar');
    assert.ok(await p.evaluate(original=>window.copiaPrueba===original,link));
  }
  if(width===320) await alternativas(p,link);
  else {
    await qr.click();
    await p.waitForSelector('#pv-matriz canvas');
  }
  await p.locator('#dc-volver').press('Enter');
  await p.waitForFunction(()=>document.activeElement.id==='dc-invitar-btn');
  await tocarAjuste(p, '#dc-invitar-btn');
  await p.waitForSelector('#pv-anular');
  assert.equal(await p.locator('#pv-matriz canvas').count(),0,'no se conserva el QR');
  assert.equal(await p.isVisible('#pv-qr'),false);
  assert.equal(await p.isVisible('#pv-crear'),false);
  assert.equal(await p.isVisible('#pv-copiar'),false,'al salir del panel se borra la dirección');
  await p.click('#pv-anular');
  await p.waitForSelector('#pv-confirmar');
  await auditoria(p,'#d-cuenta');
  await p.locator('#pv-cancelar').press('Enter');
  await p.waitForFunction(()=>document.activeElement.id==='pv-anular');
  return link;
}
async function alternativas(p,link) {
  await p.evaluate(()=>{
    navigator.clipboard.writeText=async()=>{throw new DOMException('Permiso denegado','NotAllowedError')};
    document.execCommand=()=>{throw new DOMException('No disponible','NotSupportedError')};
  });
  await p.click('#pv-copiar');
  await p.waitForSelector('#pv-url');
  assert.equal(await p.locator('.copia-tmp').count(),0);
  assert.ok(await p.evaluate(url=>{
    const t=document.getElementById('pv-url');
    return t.value===url && t.selectionStart===0 && t.selectionEnd===url.length && t===document.activeElement;
  },link));
  await p.click('#dc-volver');
  await p.waitForSelector('#dc-invitar-btn');
  assert.ok(await p.locator('#pv-url').evaluate(t=>!t.value));
  await tocarAjuste(p, '#dc-invitar-btn');
  await p.waitForSelector('#pv-anular');
}

async function fijarAtajo(p) {
  await p.click('#cuenta-btn');
  await p.click('#dc-editar');
  await p.click('[data-opcion="tv"]');
  await p.click('[data-opcion="invitar"]');
  await p.click('#dc-fijar');
  await p.locator('[data-acceso="invitar"]').press('Enter');
  await p.waitForSelector('#pv-crear');
  await p.locator('#dc-volver').press('Enter');
  await p.waitForFunction(()=>document.activeElement?.dataset.acceso==='invitar');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#d-cuenta',{state:'hidden'});
}
async function otraPantalla(p) {
  await p.click('#cuenta-btn');
  await tocarAjuste(p, '#dc-invitar-btn');
  await p.waitForSelector('#pv-crear');
  const gestionar=(method,id='')=>p.evaluate(async({method,id})=>{
    const r=await fetch('/api/valle/invitacion'+(id?'/'+id:''),{method,headers:{'X-Libro':'1'}});
    if(!r.ok) throw new Error('Respuesta al gestionar el pase '+r.status);
    return (await r.json()).activa?.id;
  },{method,id});
  const crear=()=>gestionar('POST');
  const viejo=await crear();
  await p.click('#pv-crear');
  await p.waitForSelector('#pv-anular');
  assert.equal(await p.isVisible('#pv-copiar'),false);
  await p.click('#pv-anular');
  await gestionar('DELETE',viejo);
  const nuevo=await crear();
  await p.click('#pv-confirmar');
  await p.waitForSelector('#pv-anular');
  assert.equal(await gestionar('GET'),nuevo);
  await gestionar('DELETE',nuevo);
  await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await p.waitForSelector('#pv-crear');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#d-cuenta',{state:'hidden'});

  // Respuesta perdida tras un alta exitosa. Una comprobación recupera el estado.
  await p.click('#cuenta-btn');
  await tocarAjuste(p, '#dc-invitar-btn');
  await p.waitForSelector('#pv-crear');
  await p.route('**/api/valle/invitacion',async r=>{await r.fetch();await r.abort();},{times:1});
  await p.click('#pv-crear');
  await p.waitForSelector('#pv-revisar');
  await p.click('#pv-revisar');
  await p.waitForSelector('#pv-anular');
  assert.equal(await p.isVisible('#pv-copiar'),false);
  await anular(p);
}
async function anular(p) {
  await p.click('#pv-anular');
  await p.locator('#pv-confirmar').press('Enter');
  await p.waitForSelector('#pv-crear');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#d-cuenta',{state:'hidden'});
}

// Un perfil separado. No se transfiere ninguna cookie del administrador.
// Las aserciones nunca imprimen la dirección que contiene la invitación.
async function visitante(b,url,enlace,width) {
  const chico=width===320;
  const ctx=await b.newContext({
    viewport:{width,height:chico?650:860},isMobile:width<500,hasTouch:width<500,
    timezoneId:'America/El_Salvador',locale:'es-SV',colorScheme:chico?'light':'dark',
    reducedMotion:chico?'reduce':'no-preference',
  });
  const p=await ctx.newPage();
  p.setDefaultTimeout(18000);
  const errores=[], llamadas=[];
  const clave=new URL(enlace).hash.slice(1);
  const vigencia='/api/valle/visita';
  p.on('pageerror',()=>errores.push('error de navegador'));
  p.on('console',m=>{if(m.text().includes(clave))errores.push('clave en consola')});
  p.on('request',r=>{
    const u=new URL(r.url()),verificar=u.pathname===vigencia;
    if(u.origin!==url) errores.push('origen ajeno');
    if(r.url().includes(clave)) errores.push('clave en la petición');
    if(u.pathname.startsWith('/api/')&&!verificar) errores.push('API privada');
    if(['/','/login','/ambiente','/estado.js','/app.js','/datos.js','/cuenta.js','/reparto.js'].includes(u.pathname)) errores.push('libro');
    if(verificar) {
      if(r.method()!=='GET' || r.headers().referer || u.search) errores.push('petición de visita incorrecta');
    } else if(JSON.stringify(r.headers()).includes(clave)) errores.push('clave fuera de la comprobación');
    llamadas.push(u.pathname);
  });
  await p.addInitScript(chico=>{
    localStorage.setItem('libro.dia',chico?'2026-06-30':'2026-12-13');
    localStorage.setItem('libro.hora',chico?'1':'20');
    localStorage.setItem('libro.rol','admin'); // pista vieja del aparato
    if(chico)localStorage.setItem('libro.letra','muy-grande');
  },chico);
  const titulo=texto=>p.waitForFunction(t=>document.getElementById('vv-titulo')?.textContent===t, texto);
  async function abrir(u) {
    await p.goto(u,{waitUntil:'domcontentloaded'}).catch(()=>{throw new Error('No se pudo abrir la portada')});
  }
  async function privado() {
    assert.ok(p.url()===url+'/visita','se borra el fragmento');
    assert.ok(await p.evaluate(secreto=>{
      const d=document.documentElement, datos=[document.title,d.innerText,...[...d.querySelectorAll('[aria-label]')].map(e=>e.getAttribute('aria-label'))].join(' ');
      return !document.querySelector('a[href],#s-sats,#cuenta-btn,#m-etiquetas > *,.m-reparto,[data-cuenta],[data-boton],[data-lector]')
        && !/Luna|\bAna\b|\bsats?\b|\bBTC\b|\bsaldo\b|\bcompras?\b/i.test(datos)
        && ![d.outerHTML,JSON.stringify(localStorage),JSON.stringify(sessionStorage),JSON.stringify(history.state)].some(v=>v?.includes(secreto));
    },clave),'sin nombres, cifras, enlaces al libro o clave en pantalla y almacenamiento');
    assert.equal((await ctx.cookies()).length,0);
    assert.deepEqual(errores,[]);
  }
  const enValle=async()=>{
    await p.waitForSelector('#vv-escena:not([hidden]) #am-juegos [data-sitio="familia"]');
    await privado();
  };
  try {
    if(chico) {
      await abrir(url+'/visita');
      await p.waitForFunction(()=>document.getElementById('vv-texto').textContent.includes('original'));
      assert.equal(await p.isVisible('#vv-accion'),false);
      await abrir(url+'/visita#corto');
      await titulo('Esta visita terminó');
      assert.ok(!llamadas.includes(vigencia),'el enlace mal formado no se envía');
      await abrir(url+'/visita#'+'0'.repeat(43));
      await titulo('Esta visita terminó');
      assert.ok(!llamadas.includes('/ambiente.js'));
      await privado();
    }
    await abrir(enlace);
    await p.waitForSelector('#vv-accion');
    await titulo('Te invitaron al valle');
    await privado();
    assert.ok(!llamadas.includes('/ambiente.js'));
    await auditoria(p,'#vv-portada');
    await p.locator('#vv-accion').press('Enter');
    await enValle();
    assert.equal(await p.getAttribute('#am-sonido','aria-pressed'),'false');
    await p.locator('#am-luz').press('Enter');
    await p.waitForSelector('#am-prado[data-actividad]');
    assert.equal(await p.textContent('#am-franja'),'Alba');
    await p.locator('#am-hora-btn').press('Enter');
    assert.equal(await p.isVisible('#am-reloj'),false);
    await auditoria(p,'#vv-escena');
    await p.locator('#am-lente').press('Enter');
    await p.waitForSelector('#d-lente[open] #lv-iglesia');
    await p.locator('#lv-mapa [data-sitio=rio]').press('Enter');
    await p.locator('#lv-planes [data-plan=fauna]').press('Enter');
    await p.locator('#lv-fauna [data-especie=ave]').press('Enter');
    await p.locator('#lv-cerrar').press('Enter');
    await p.waitForSelector('#d-lente',{state:'detached'});
    await p.locator('#am-juegos [data-sitio="familia"]').press('Enter');
    assert.ok(await p.textContent('#am-aviso'));
    if(chico)assert.equal(await p.locator('#am-juegos button svg').count(),0);
    assert.ok(llamadas.filter(x=>x===vigencia).length>=2);
    const libro=await ctx.request.get(url+'/api/compras');
    assert.equal(libro.status(),401);
    assert.equal((await ctx.request.get(url+'/ambiente',{maxRedirects:0})).status(),302);
    if(width===390) {
      await p.locator('#am-lente').press('Enter');
      await p.waitForSelector('#d-lente[open] #lv-iglesia');
      await ctx.setOffline(true);
      await titulo('El valle está en pausa');
      await p.waitForSelector('#d-lente',{state:'detached'});
      assert.equal(await p.isVisible('#montana'),false);
      assert.equal(await p.getAttribute('#am-sonido','aria-pressed'),'false');
      await p.keyboard.press('ArrowRight');
      assert.equal(await p.textContent('#am-franja'),'Alba');
      await ctx.setOffline(false);
      await p.locator('#vv-accion').press('Enter');
      await enValle();
    } else if(chico) {
      // El servidor ya se probó con el reloj en la fecha de caducidad.
      // Acortar solo esta respuesta permite observar el límite local.
      await p.route('**'+vigencia,r=>r.fulfill({json:{segundos:1}}),{times:1});
      await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
      await titulo('Esta visita terminó');
      assert.equal(await p.isVisible('#montana'),false);
      await auditoria(p,'#vv-portada');
    } else {
      await p.keyboard.press('Escape');
      await titulo('¡Hasta pronto!');
      assert.equal(await p.isVisible('#montana'),false);
      await p.reload();
      await p.waitForFunction(()=>document.getElementById('vv-texto')?.textContent.includes('original'));
      await privado();
    }
    return {
      async anulada(){
        if(width===390) {
          await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
          await titulo('Esta visita terminó');
          assert.equal(await p.isVisible('#montana'),false);
        }
        const antes=llamadas.filter(x=>x==='/ambiente.js').length;
        await abrir(enlace);
        await titulo('Esta visita terminó');
        assert.equal(await p.isVisible('#vv-accion'),false);
        assert.equal(llamadas.filter(x=>x==='/ambiente.js').length,antes,'revocado, no se vuelve a cargar el paisaje');
        await privado();
      },
      cerrar:()=>ctx.close(),
    };
  } catch(e) { await ctx.close();throw e }
}

const b=await chromium.launch(),s=await servidor('portafolio');
try {
  for(const width of [390,320,1360]) {
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height:width===320?650:880,muestra:true,dia:'2026-12-13',
      tema:width===320?'claro':'oscuro',efectos:width===320?'ninguno':'todos',config:width===320?{letra:'muy-grande'}:{}});
    try {
      await p.addInitScript(simular=>{
        Object.defineProperty(navigator,'clipboard',{value:{async writeText(x){ window.copiaPrueba=x; }}});
        Object.defineProperty(navigator,'share',{value:simular?async data=>{window.compartidoPrueba=data.url}:undefined});
      },width===390);
      await abrir();
      const enlace=await compartir(p,s.url,width);
      const v=await visitante(b,s.url,enlace,width);
      try {
        await anular(p);
        await v.anulada();
      } finally {await v.cerrar()}
      if(width===390) { await otraPantalla(p); await fijarAtajo(p); }
      console.log('265–267 · dos perfiles, paisaje, privacidad y anulación',width);
    } finally { await cerrar() }
  }
  const lector=await pagina(b,s.url,{lector:true,muestra:true,config:{'cuenta.accesos':'["invitar","metas"]'}});
  try {
    await lector.abrir();
    await lector.p.click('#cuenta-btn');
    await lector.p.waitForSelector('#dc-menu');
    assert.equal(await tieneAjuste(lector.p, '#dc-invitar-btn'),false);
    assert.equal(await lector.p.locator('[data-acceso="invitar"]').count(),0);
    await lector.p.click('#dc-editar');
    assert.equal(await lector.p.locator('[data-opcion="invitar"]').count(),0);
  } finally {await lector.cerrar()}
  console.log('265 · la cuenta lectora no ofrece invitaciones');
} finally { await b.close();s.parar() }
